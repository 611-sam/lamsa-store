import { HttpClient, httpResource } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiItem, ProductsPage } from '../models/api-response';
import { IProduct } from '../models/iproduct';

/** The list endpoints answer with `{ data, productsCount }`; pages want `products` + `count`. */
const toPage = (raw: unknown): ProductsPage => {
  const body = (raw ?? {}) as { data?: IProduct[]; productsCount?: number; page?: number; limit?: number };
  const products = Array.isArray(body.data) ? body.data : [];
  return {
    products,
    count: typeof body.productsCount === 'number' ? body.productsCount : products.length,
    page: body.page ?? 1,
    limit: body.limit ?? 12
  };
};

export interface ICategoryState {
  category: string;
  productsCount: number;
  minPrice: number;
  maxPrice: number;
  avgPrice: number;
  totalStock: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private http = inject(HttpClient);
  private apiLink = environment.apiLink + '/products';

  category = signal('');
  search = signal('');
  sort = signal('');
  priceMin = signal<number | null>(null);
  priceMax = signal<number | null>(null);
  limit = signal(9);
  page = signal(1);

  private query(): Record<string, string | number> {
    const params: Record<string, string | number> = { limit: this.limit(), page: this.page() };
    if (this.category()) params['category'] = this.category();
    if (this.search()) params['search'] = this.search();
    if (this.sort()) params['sort'] = this.sort();
    // ApiFeatures turns price[gte] / price[lte] into a real range filter.
    if (this.priceMin() !== null) params['price[gte]'] = this.priceMin() as number;
    if (this.priceMax() !== null) params['price[lte]'] = this.priceMax() as number;
    return params;
  }

  private heroQuery(): Record<string, string | number> {
    const params: Record<string, string | number> = { limit: 100, page: 1 };
    if (this.category()) params['category'] = this.category();
    return params;
  }

  products = httpResource<ProductsPage>(
    () => ({ url: this.apiLink, params: this.query() }),
    { parse: toPage, defaultValue: { products: [], count: 0, page: 1, limit: 9 } }
  );

  total = computed(() => this.products.value()?.count ?? 0);

  // Admin screens and the hero need every product, not just the first page.
  adminProducts = httpResource<ProductsPage>(
    () => ({ url: this.apiLink, params: { limit: 100, page: 1, sort: '-createdAt' } }),
    { parse: toPage, defaultValue: { products: [], count: 0, page: 1, limit: 100 } }
  );

  heroProducts = httpResource<ProductsPage>(
    () => ({
      url: this.apiLink,
      params: this.heroQuery()
    }),
    { parse: toPage, defaultValue: { products: [], count: 0, page: 1, limit: 100 } }
  );

  key(product: IProduct) {
    return product._id ?? product.id ?? product.key ?? '';
  }

  async getProduct(key: string) {
    const res = await firstValueFrom(this.http.get<ApiItem<IProduct>>(`${this.apiLink}/${key}`));
    return res?.data ?? null;
  }

  async createProduct(data: FormData) {
    return await firstValueFrom(this.http.post<ApiItem<IProduct>>(this.apiLink, data));
  }

  async updateProduct(key: string, data: FormData) {
    return await firstValueFrom(this.http.patch<ApiItem<IProduct>>(`${this.apiLink}/${key}`, data));
  }

  async deleteProduct(key: string) {
    return await firstValueFrom(this.http.delete<void>(`${this.apiLink}/${key}`));
  }

  async getStates() {
    const res = await firstValueFrom(this.http.get<ApiItem<ICategoryState[]>>(`${this.apiLink}/get-states`));
    return res?.data ?? [];
  }

  /** Reload every product view after a mutation. */
  reloadAll() {
    this.products.reload();
    this.adminProducts.reload();
    this.heroProducts.reload();
  }
}
