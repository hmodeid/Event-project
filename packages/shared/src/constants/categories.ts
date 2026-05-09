import { ServiceCategory } from '../types/vendor.types';

export interface CategoryMeta {
  key: ServiceCategory;
  labelEn: string;
  labelAr: string;
  icon: string;
  defaultCommissionRate: number;
}

export const SERVICE_CATEGORIES: CategoryMeta[] = [
  {
    key: ServiceCategory.DECORATION,
    labelEn: 'Decoration',
    labelAr: 'ديكور',
    icon: '🎀',
    defaultCommissionRate: 15,
  },
  {
    key: ServiceCategory.CATERING,
    labelEn: 'Catering & Dinner',
    labelAr: 'تقديم الطعام',
    icon: '🍽️',
    defaultCommissionRate: 12,
  },
  {
    key: ServiceCategory.CAKE,
    labelEn: 'Cake',
    labelAr: 'كعكة',
    icon: '🎂',
    defaultCommissionRate: 15,
  },
  {
    key: ServiceCategory.DJ_ENTERTAINMENT,
    labelEn: 'DJ & Entertainment',
    labelAr: 'دي جي وترفيه',
    icon: '🎵',
    defaultCommissionRate: 15,
  },
  {
    key: ServiceCategory.VENUE,
    labelEn: 'Venue & Event Center',
    labelAr: 'مكان الحفل',
    icon: '🏛️',
    defaultCommissionRate: 10,
  },
  {
    key: ServiceCategory.PHOTOGRAPHY,
    labelEn: 'Photography',
    labelAr: 'تصوير',
    icon: '📸',
    defaultCommissionRate: 15,
  },
  {
    key: ServiceCategory.VIDEOGRAPHY,
    labelEn: 'Videography',
    labelAr: 'تصوير فيديو',
    icon: '🎬',
    defaultCommissionRate: 15,
  },
  {
    key: ServiceCategory.FLOWERS,
    labelEn: 'Flowers & Bouquets',
    labelAr: 'زهور وباقات',
    icon: '💐',
    defaultCommissionRate: 15,
  },
  {
    key: ServiceCategory.INVITATIONS,
    labelEn: 'Invitations & Design',
    labelAr: 'دعوات وتصميم',
    icon: '💌',
    defaultCommissionRate: 18,
  },
  {
    key: ServiceCategory.KIDS_ENTERTAINMENT,
    labelEn: 'Kids Entertainment',
    labelAr: 'ترفيه الأطفال',
    icon: '🎠',
    defaultCommissionRate: 15,
  },
];

export const CATEGORY_MAP = new Map<ServiceCategory, CategoryMeta>(
  SERVICE_CATEGORIES.map((c) => [c.key, c]),
);
