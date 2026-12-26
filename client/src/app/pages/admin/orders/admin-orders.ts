import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { toast } from 'ngx-sonner';
import { OrderService } from '../../../services/order-service';
import { IOrder, OrderStatus } from '../../../models/order';
import { errorMessage } from '../../../utils/http-error';

@Component({
  selector: 'app-admin-orders',
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './admin-orders.html'
})
export class AdminOrders {
  private orderService = inject(OrderService);

  orders = signal<IOrder[]>([]);
  statuses: OrderStatus[] = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
  filter = signal('');
  loading = signal(true);

  async ngOnInit() {
    await this.load();
  }

  async load() {
    this.loading.set(true);
    try {
      const { orders } = await this.orderService.listAll({ status: this.filter(), limit: 50 });
      this.orders.set(orders);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  async change(order: IOrder, status: string) {
    if (!order._id || order.status === status) return;
    try {
      const updated = await this.orderService.setStatus(order._id, status as OrderStatus);
      this.orders.update((list) => list.map((item) => (item._id === order._id ? updated : item)));
      toast.success(`order ${order.orderNumber} is now ${status}`);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  async remove(order: IOrder) {
    if (!order._id) return;
    if (!window.confirm(`Delete order ${order.orderNumber}? This cannot be undone.`)) return;
    try {
      await this.orderService.remove(order._id);
      this.orders.update((list) => list.filter((item) => item._id !== order._id));
      toast.success(`order ${order.orderNumber} deleted`);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  async setFilter(value: string) {
    this.filter.set(value);
    await this.load();
  }
}
