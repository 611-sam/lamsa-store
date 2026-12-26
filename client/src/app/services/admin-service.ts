import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiItem, ApiList } from '../models/api-response';
import { ICoupon } from '../models/coupon';
import { IOrder } from '../models/order';
import { IProduct } from '../models/iproduct';

export interface IOverview {
  products: number;
  users: number;
  reviews: number;
  orders: number;
  revenue: number;
  itemsSold: number;
  averageOrderValue: number;
  ordersByStatus: { status: string; count: number }[];
  lowStock: IProduct[];
  topProducts: IProduct[];
  recentOrders: IOrder[];
  daily: { date: string; revenue: number; orders: number }[];
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private http = inject(HttpClient);

  async overview() {
    const res = await firstValueFrom(this.http.get<ApiItem<IOverview>>(`${environment.apiLink}/stats/overview`));
    return res.data;
  }

  async coupons() {
    const res = await firstValueFrom(this.http.get<ApiList<ICoupon>>(`${environment.apiLink}/coupons`));
    return res.data ?? [];
  }

  async createCoupon(body: Partial<ICoupon>) {
    const res = await firstValueFrom(this.http.post<ApiItem<ICoupon>>(`${environment.apiLink}/coupons`, body));
    return res.data;
  }

  async updateCoupon(id: string, body: Partial<ICoupon>) {
    const res = await firstValueFrom(this.http.patch<ApiItem<ICoupon>>(`${environment.apiLink}/coupons/${id}`, body));
    return res.data;
  }

  async deleteCoupon(id: string) {
    return await firstValueFrom(this.http.delete<void>(`${environment.apiLink}/coupons/${id}`));
  }

  async validateCoupon(code: string, subtotal: number) {
    const res = await firstValueFrom(
      this.http.post<ApiItem<{ code: string; type: string; value: number; discount: number }>>(
        `${environment.apiLink}/coupons/validate`,
        { code, subtotal }
      )
    );
    return res.data;
  }
}
