import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiItem, ApiList } from '../models/api-response';
import { IOrder, IShippingAddress, OrderStatus } from '../models/order';

export interface INewOrder {
  items: { product: string; quantity: number }[];
  couponCode?: string;
  shippingAddress: IShippingAddress;
  paymentMethod?: 'cash_on_delivery';
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private http = inject(HttpClient);
  private apiLink = `${environment.apiLink}/orders`;

  async create(order: INewOrder) {
    const res = await firstValueFrom(this.http.post<ApiItem<IOrder>>(this.apiLink, order));
    return res.data;
  }

  async mine() {
    const res = await firstValueFrom(this.http.get<ApiList<IOrder>>(`${this.apiLink}/my`));
    return res.data ?? [];
  }

  async get(id: string) {
    const res = await firstValueFrom(this.http.get<ApiItem<IOrder>>(`${this.apiLink}/${id}`));
    return res.data;
  }

  async listAll(params: { status?: string; page?: number; limit?: number } = {}) {
    const res = await firstValueFrom(
      this.http.get<ApiList<IOrder>>(this.apiLink, { params: { ...params } })
    );
    return { orders: res.data ?? [], count: res.ordersCount ?? 0 };
  }

  async remove(id: string) {
    await firstValueFrom(this.http.delete<ApiItem<null>>(`${this.apiLink}/${id}`));
  }

  async setStatus(id: string, status: OrderStatus) {
    const res = await firstValueFrom(
      this.http.patch<ApiItem<IOrder>>(`${this.apiLink}/${id}/status`, { status })
    );
    return res.data;
  }
}
