import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { Response } from 'express';
import * as admin from 'firebase-admin';
import { NotificationType } from '@prisma/client';

const DEMO_MODE = process.env.DEMO_MODE === 'true' || process.env.NODE_ENV === 'development';

let firebaseApp: admin.app.App | null = null;

function getFirebaseApp(): admin.app.App | null {
  if (!process.env.FCM_PROJECT_ID) return null;
  if (firebaseApp) return firebaseApp;
  try {
    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FCM_PROJECT_ID,
        privateKey: process.env.FCM_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        clientEmail: process.env.FCM_CLIENT_EMAIL,
      }),
    });
  } catch {
    firebaseApp = admin.apps[0] ?? null;
  }
  return firebaseApp;
}

export interface NotificationData {
  type: NotificationType;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  data?: Record<string, string | undefined>;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private readonly sseClients = new Map<string, Response[]>();

  constructor(private prisma: PrismaService) {}

  async send(userId: string, notification: NotificationData): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { fcmToken: true, language: true },
    });

    const lang = user?.language ?? 'ar';
    const title = lang === 'ar' ? notification.titleAr : notification.titleEn;
    const body = lang === 'ar' ? notification.bodyAr : notification.bodyEn;

    const record = await this.prisma.notification.create({
      data: {
        userId,
        type: notification.type,
        titleAr: notification.titleAr,
        titleEn: notification.titleEn,
        bodyAr: notification.bodyAr,
        bodyEn: notification.bodyEn,
        data: notification.data as any,
      },
    });

    if (DEMO_MODE) {
      this.logger.log(
        `[DEMO NOTIFICATION] ${userId} — ${notification.type}: ${title} / ${body}`,
      );
      this.broadcastSse(userId, { ...record, title, body });
    }

    if (user?.fcmToken) {
      await this.sendPush(user.fcmToken, title, body, notification.data ?? {});
    }
  }

  registerSseClient(userId: string, res: Response): void {
    if (!this.sseClients.has(userId)) this.sseClients.set(userId, []);
    this.sseClients.get(userId)!.push(res);
    res.on('close', () => {
      const clients = this.sseClients.get(userId) ?? [];
      const idx = clients.indexOf(res);
      if (idx !== -1) clients.splice(idx, 1);
    });
  }

  private broadcastSse(userId: string, payload: unknown): void {
    const clients = this.sseClients.get(userId) ?? [];
    const data = `data: ${JSON.stringify(payload)}\n\n`;
    for (const client of clients) {
      try { client.write(data); } catch { /* client disconnected */ }
    }
  }

  async sendPush(
    fcmToken: string,
    title: string,
    body: string,
    data: Record<string, string | undefined>,
  ): Promise<void> {
    const app = getFirebaseApp();
    if (!app) {
      this.logger.warn('Firebase not configured — skipping push notification');
      return;
    }

    try {
      const cleanData: Record<string, string> = {};
      for (const [k, v] of Object.entries(data)) {
        if (v !== undefined) cleanData[k] = v;
      }

      await admin.messaging(app).send({
        token: fcmToken,
        notification: { title, body },
        data: cleanData,
        android: { priority: 'high' },
        apns: { payload: { aps: { contentAvailable: true, sound: 'default' } } },
      });
    } catch (err) {
      this.logger.error(`FCM push failed for token ${fcmToken.slice(-8)}`, err);
    }
  }

  async getUserNotifications(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [notifications, total, unread] = await Promise.all([
      this.prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.notification.count({ where: { userId } }),
      this.prisma.notification.count({ where: { userId, isRead: false } }),
    ]);
    return { notifications, total, unread, page, limit };
  }

  async markRead(notificationId: string, userId: string) {
    return this.prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { isRead: true },
    });
  }

  async markAllRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }
}
