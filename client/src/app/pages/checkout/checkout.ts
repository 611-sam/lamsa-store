import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { toast } from 'ngx-sonner';
import { CartService } from '../../services/cart-service';
import { OrderService } from '../../services/order-service';
import { AdminService } from '../../services/admin-service';
import { AuthService } from '../../services/auth-service';
import { IOrder } from '../../models/order';
import { errorMessage } from '../../utils/http-error';

interface ICheckoutForm {
  fullName: string;
  phone: string;
  city: string;
  street: string;
  notes: string;
}

@Component({
  selector: 'app-checkout',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './checkout.html'
})
export class Checkout {
  cart = inject(CartService);
  private orders = inject(OrderService);
  private admin = inject(AdminService);
  private auth = inject(AuthService);

  freeShippingFrom = 2000;
  shippingFlat = 60;

  form = signal<ICheckoutForm>(this.prefill());
  couponInput = signal('');
  coupon = signal<{ code: string; discount: number } | null>(null);
  placing = signal(false);
  placed = signal<IOrder | null>(null);

  subtotal = computed(() => this.cart.total());
  shipping = computed(() => (this.subtotal() >= this.freeShippingFrom || this.subtotal() === 0 ? 0 : this.shippingFlat));
  discount = computed(() => this.coupon()?.discount ?? 0);
  total = computed(() => Math.max(this.subtotal() + this.shipping() - this.discount(), 0));

  private prefill(): ICheckoutForm {
    const user = this.auth.getUser();
    return {
      fullName: user?.address?.fullName || user?.name || '',
      phone: user?.address?.phone || user?.phone || '',
      city: user?.address?.city || '',
      street: user?.address?.street || '',
      notes: ''
    };
  }

  update(field: keyof ICheckoutForm, value: string) {
    this.form.update((current) => ({ ...current, [field]: value }));
  }

  async applyCoupon() {
    const code = this.couponInput().trim();
    if (!code) {
      toast.error('enter a coupon code first');
      return;
    }
    try {
      const result = await this.admin.validateCoupon(code, this.subtotal());
      this.coupon.set({ code: result.code, discount: result.discount });
      toast.success(`coupon ${result.code} applied`);
    } catch (error) {
      this.coupon.set(null);
      toast.error(errorMessage(error));
    }
  }

  removeCoupon() {
    this.coupon.set(null);
    this.couponInput.set('');
  }

  async placeOrder() {
    if (!this.cart.items().length) {
      toast.error('your cart is empty');
      return;
    }
    const value = this.form();
    if (!value.fullName.trim() || !value.phone.trim() || !value.city.trim() || !value.street.trim()) {
      toast.error('fill in the delivery address first');
      return;
    }

    this.placing.set(true);
    try {
      const order = await this.orders.create({
        items: this.cart.items().map((item) => ({
          product: item.productId ?? item.key,
          quantity: item.quantity,
          option: item.optionValue ? `${item.optionLabel}: ${item.optionValue}` : ''
        })),
        couponCode: this.coupon()?.code ?? '',
        shippingAddress: {
          fullName: value.fullName.trim(),
          phone: value.phone.trim(),
          city: value.city.trim(),
          street: value.street.trim(),
          notes: value.notes.trim()
        }
      });
      this.placed.set(order);
      this.cart.clear();
      toast.success('order placed');
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      this.placing.set(false);
    }
  }
}
