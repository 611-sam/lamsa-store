import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { toast } from 'ngx-sonner';
import { AdminService } from '../../../services/admin-service';
import { ICoupon } from '../../../models/coupon';
import { errorMessage } from '../../../utils/http-error';

@Component({
  selector: 'app-admin-coupons',
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './admin-coupons.html'
})
export class AdminCoupons {
  private admin = inject(AdminService);

  coupons = signal<ICoupon[]>([]);
  loading = signal(true);
  saving = signal(false);

  code = signal('');
  type = signal<'percent' | 'fixed'>('percent');
  value = signal(10);
  minSubtotal = signal(0);
  maxUses = signal(0);
  description = signal('');

  async ngOnInit() {
    await this.load();
  }

  async load() {
    this.loading.set(true);
    try {
      this.coupons.set(await this.admin.coupons());
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  async create() {
    if (!this.code().trim()) {
      toast.error('enter a code');
      return;
    }
    this.saving.set(true);
    try {
      await this.admin.createCoupon({
        code: this.code().trim().toUpperCase(),
        type: this.type(),
        value: Number(this.value()),
        minSubtotal: Number(this.minSubtotal()),
        maxUses: Number(this.maxUses()),
        description: this.description().trim(),
        isActive: true
      });
      toast.success('coupon created');
      this.code.set('');
      this.description.set('');
      await this.load();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      this.saving.set(false);
    }
  }

  async toggle(coupon: ICoupon) {
    if (!coupon._id) return;
    try {
      const updated = await this.admin.updateCoupon(coupon._id, { isActive: !coupon.isActive });
      this.coupons.update((list) => list.map((item) => (item._id === coupon._id ? updated : item)));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  async remove(coupon: ICoupon) {
    if (!coupon._id) return;
    try {
      await this.admin.deleteCoupon(coupon._id);
      this.coupons.update((list) => list.filter((item) => item._id !== coupon._id));
      toast.success('coupon deleted');
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }
}
