import { Component, computed, effect, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ProductService } from '../../services/product-service';
import { IProduct } from '../../models/iproduct';
import { dominantColorFromImage, fallbackTint } from '../../utils/dominant-color';
import { productImage, productStock } from '../../utils/product-media';
import { CartService } from '../../services/cart-service';

@Component({
  selector: 'app-category-hero',
  imports: [CurrencyPipe],
  templateUrl: './category-hero.html'
})
export class CategoryHero {
  private productService = inject(ProductService);
  cart = inject(CartService);

  list = computed<IProduct[]>(() => this.productService.heroProducts.value()?.products ?? []);
  items = computed<IProduct[]>(() => this.list());

  active = signal(0);
  tint = signal('#1B2C4D');

  private readonly radius = 380;
  private readonly stepDeg = 30;

  front = computed<IProduct | null>(() => this.items()[this.active()] ?? null);

  categoryLabel = computed(() => {
    const category = this.productService.category();
    return category ? category.toUpperCase() : 'THE WHOLE COLLECTION';
  });

  constructor() {
    effect(() => {
      const items = this.items();
      if (!items.length) return;
      if (this.active() > items.length - 1) this.active.set(0);
      const front = items[this.active()];
      this.tint.set(fallbackTint(front?.category));
      const image = productImage(front);
      if (!image) return;
      const id = front._id ?? front.id ?? front.key;
      dominantColorFromImage(image).then(color => {
        const current = this.front();
        const currentId = current ? (current._id ?? current.id ?? current.key) : null;
        if (color && currentId === id) this.tint.set(color);
      });
    });
  }

  pose(index: number): string {
    const offset = index - this.active();
    const rad = (offset * this.stepDeg * Math.PI) / 180;
    const x = Math.round(Math.sin(rad) * this.radius);
    const z = Math.round(Math.cos(rad) * this.radius - this.radius);
    const ry = Math.round(-offset * this.stepDeg * 0.5);
    const scale = offset === 0 ? 1.06 : Math.abs(offset) === 1 ? 0.96 : 0.84;
    return `translate3d(${x}px, 0, ${z}px) rotateY(${ry}deg) scale(${scale})`;
  }

  isFront(index: number) {
    return index === this.active();
  }

  isFar(index: number) {
    return Math.abs(index - this.active()) > 1;
  }

  isOffStage(index: number) {
    return Math.abs(index - this.active()) > 3;
  }

  counter() {
    const total = this.items().length;
    if (!total) return '00 / 00';
    return `${String(this.active() + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  }

  next() {
    const total = this.items().length;
    if (!total) return;
    this.active.set((this.active() + 1) % total);
  }

  prev() {
    const total = this.items().length;
    if (!total) return;
    this.active.set((this.active() - 1 + total) % total);
  }

  select(index: number) {
    this.active.set(index);
  }

  img(product: IProduct) {
    return productImage(product);
  }

  stock(product: IProduct) {
    return productStock(product);
  }
}
