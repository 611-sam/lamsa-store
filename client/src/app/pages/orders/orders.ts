import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../services/order-service';
import { IOrder } from '../../models/order';

@Component({
  selector: 'app-orders',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './orders.html'
})
export class Orders {
  private orderService = inject(OrderService);

  orders = signal<IOrder[]>([]);
  loading = signal(true);
  open = signal<string | null>(null);

  total = computed(() => this.orders().reduce((sum, order) => sum + order.total, 0));

  async ngOnInit() {
    try {
      this.orders.set(await this.orderService.mine());
    } finally {
      this.loading.set(false);
    }
  }

  toggle(id?: string) {
    this.open.set(this.open() === id ? null : id ?? null);
  }

  itemsCount(order: IOrder) {
    return order.items.reduce((sum, item) => sum + item.quantity, 0);
  }
}
