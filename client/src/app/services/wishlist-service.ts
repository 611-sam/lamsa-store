import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { toast } from 'ngx-sonner';
import { environment } from '../../environments/environment';
import { ApiList } from '../models/api-response';
import { IProduct } from '../models/iproduct';
import { AuthService } from './auth-service';

@Injectable({
  providedIn: 'root'
})
export class WishlistService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private router = inject(Router);

  private apiLink = `${environment.apiLink}/users/me/wishlist`;

  items = signal<IProduct[]>([]);
  loaded = signal(false);

  ids() {
    return this.items().map((product) => product._id ?? '');
  }

  has(id: string) {
    return this.ids().includes(id);
  }

  async load() {
    if (!this.auth.isLogged()) {
      this.items.set([]);
      this.loaded.set(true);
      return;
    }
    try {
      const res = await firstValueFrom(this.http.get<ApiList<IProduct>>(this.apiLink));
      this.items.set(res.data ?? []);
      this.loaded.set(true);
    } catch (error) {
      this.items.set([]);
      this.loaded.set(true);
    }
  }

  async toggle(product: IProduct) {
    const id = product._id;
    if (!id) return;
    if (!this.auth.isLogged()) {
      toast.error('sign in to save pieces to your wishlist');
      this.router.navigate(['/auth/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }

    try {
      if (this.has(id)) {
        const res = await firstValueFrom(this.http.delete<ApiList<IProduct>>(`${this.apiLink}/${id}`));
        this.items.set(res.data ?? []);
        toast.success('removed from your wishlist');
      } else {
        const res = await firstValueFrom(this.http.post<ApiList<IProduct>>(`${this.apiLink}/${id}`, {}));
        this.items.set(res.data ?? []);
        toast.success('saved to your wishlist');
      }
    } catch (error) {
      toast.error('could not update your wishlist');
    }
  }

  reset() {
    this.items.set([]);
    this.loaded.set(false);
  }
}
