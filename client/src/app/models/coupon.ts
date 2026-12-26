export interface ICoupon {
  _id?: string;
  code: string;
  description?: string;
  type: 'percent' | 'fixed';
  value: number;
  minSubtotal?: number;
  maxUses?: number;
  usedCount?: number;
  expiresAt?: string;
  isActive: boolean;
}
