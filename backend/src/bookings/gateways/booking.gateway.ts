import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({ cors: { origin: '*' }, namespace: '/bookings' })
export class BookingGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(BookingGateway.name);

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('joinBooking')
  handleJoinBooking(
    @MessageBody() data: { bookingId: string },
    @ConnectedSocket() client: Socket,
  ) {
    client.join(`booking:${data.bookingId}`);
    this.logger.log(`Client ${client.id} joined room booking:${data.bookingId}`);
    return { event: 'joinedBooking', data: { bookingId: data.bookingId } };
  }

  @SubscribeMessage('leaveBooking')
  handleLeaveBooking(
    @MessageBody() data: { bookingId: string },
    @ConnectedSocket() client: Socket,
  ) {
    client.leave(`booking:${data.bookingId}`);
  }

  emitConfirmationUpdate(bookingId: string, update: Record<string, any>) {
    this.server.to(`booking:${bookingId}`).emit('confirmationUpdate', {
      bookingId,
      ...update,
      timestamp: new Date().toISOString(),
    });
  }

  emitBookingStatusChange(bookingId: string, status: string) {
    this.server.to(`booking:${bookingId}`).emit('bookingStatusChange', {
      bookingId,
      status,
      timestamp: new Date().toISOString(),
    });
  }
}
