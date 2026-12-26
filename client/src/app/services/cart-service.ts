import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { toast } from 'ngx-sonner';
import { IProduct } from '../models/iproduct';
import { AuthService } from './auth-service';
import { productImage, productStock } from '../utils/product-media';

export interface ICartItem {
  key: string;
  /** The product id the API needs; key also carries the chosen option. */
  productId?: string;
  name: string;
  price: number;
  image?: string;
  category?: string;
  quantity: number;
  /** The chosen size, shade or volume, shown with the line in cart and checkout. */
  optionLabel?: string;
  optionValue?: string;
}

// The shop API has no cart endpoint, so the cart is kept client-side in localStorage only.
@Injectable({
  providedIn: 'root'
})
export class CartService {
  private authService = inject(AuthService);
  private router = inject(Router);

  private storageKey = 'lamsa-cart';

  items = signal<ICartItem[]>(this.read());
  count = computed(() => this.items().reduce((total, item) => total + item.quantity, 0));
  total = computed(() => this.items().reduce((total, item) => total + item.quantity * item.price, 0));

  private read(): ICartItem[] {
    try {
      return JSON.parse(localStorage.getItem(this.storageKey) ?? '[]') as ICartItem[];
    } catch (error) {
      return [];
    }
  }

  private save(items: ICartItem[]) {
    this.items.set(items);
    localStorage.setItem(this.storageKey, JSON.stringify(items));
  }

  keyOf(product: IProduct, optionValue = '') {
    const base = product._id ?? product.id ?? product.key ?? product.name;
    return optionValue ? `${base}::${optionValue}` : base;
  }

  /** Guests cannot fill a cart: send them to login and back to this page afterwards. */
  add(product: IProduct, quantity = 1, option?: { label: string; value: string }): boolean {
    if (!this.authService.isLogged()) {
      toast.error('Please sign in to add items to your cart');
      this.router.navigate(['/auth/login'], { queryParams: { returnUrl: this.router.url } });
      return false;
    }

    if (productStock(product) < 1) {
      toast.error('this product is out of stock');
      return false;
    }

    const key = this.keyOf(product, option?.value ?? '');
    const items = this.items().map(item => ({ ...item }));
    const existing = items.find(item => item.key === key);
    if (existing) {
      existing.quantity += quantity;
    } else {
      items.push({
        key,
        productId: product._id ?? product.id ?? product.key ?? product.name,
        name: product.name,
        price: product.price,
        image: productImage(product),
        category: product.category,
        quantity,
        optionLabel: option?.label,
        optionValue: option?.value
      });
    }
    this.save(items);
    toast.success(`${product.name} added to cart`);
    return true;
  }

  setQuantity(key: string, quantity: number) {
    const next = Math.max(1, Math.floor(quantity || 1));
    this.save(this.items().map(item => item.key === key ? { ...item, quantity: next } : item));
  }

  increase(key: string) {
    const item = this.items().find(entry => entry.key === key);
    if (item) this.setQuantity(key, item.quantity + 1);
  }

  decrease(key: string) {
    const item = this.items().find(entry => entry.key === key);
    if (item) this.setQuantity(key, item.quantity - 1);
  }

  remove(key: string) {
    this.save(this.items().filter(item => item.key !== key));
  }

  clear() {
    this.save([]);
  }
}
