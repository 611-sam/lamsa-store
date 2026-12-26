import { Component, computed, effect, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../../services/product-service';
import { Filter } from '../../../components/products/filter/filter';
import { Search } from '../../../components/products/search/search';
import { Sort } from '../../../components/products/sort/sort';
import { Pagination } from '../../../components/products/pagination/pagination';
import { CategoryHero } from '../../../components/category-hero/category-hero';
import { CartService } from '../../../services/cart-service';
import { WishlistService } from '../../../services/wishlist-service';
import { dominantColorFromImage, fallbackTint } from '../../../utils/dominant-color';
import { IProduct } from '../../../models/iproduct';
import { productImage, productStock } from '../../../utils/product-media';

@Component({
  selector: 'app-products',
  imports: [CurrencyPipe, Filter, Search, Sort, Pagination, CategoryHero],
  templateUrl: './products.html'
})
export class Products {
  productService = inject(ProductService);
  router = inject(Router);
  private route = inject(ActivatedRoute);
  cart = inject(CartService);
  wishlist = inject(WishlistService);

  res = computed(() => this.productService.products.value());
  list = computed(() => this.productService.products.value()?.products ?? []);
  total = computed(() => this.productService.total());

  tints = signal<Record<string, string>>({});
  addedKey = signal<string | null>(null);
  private addedTimer?: ReturnType<typeof setTimeout>;

  add(product: IProduct) {
    if (!this.cart.add(product)) return;
    const key = this.key(product);
    this.addedKey.set(key);
    clearTimeout(this.addedTimer);
    this.addedTimer = setTimeout(() => this.addedKey.set(null), 1600);
  }

  constructor() {
    this.wishlist.load();

    // The address bar owns the filters, so a copied link, a footer link and the
    // back button all land on the same filtered grid.
    const query = this.route.snapshot.queryParamMap;
    if (query.get('category')) this.productService.category.set(query.get('category') as string);
    if (query.get('search')) this.productService.search.set(query.get('search') as string);
    if (query.get('sort')) this.productService.sort.set(query.get('sort') as string);
    const pageParam = Number(query.get('page'));
    if (pageParam > 1) this.productService.page.set(pageParam);

    effect(() => {
      const params = {
        category: this.productService.category() || null,
        search: this.productService.search() || null,
        sort: this.productService.sort() || null,
        page: this.productService.page() > 1 ? this.productService.page() : null
      };
      this.router.navigate([], { relativeTo: this.route, queryParams: params, replaceUrl: true });
    });

    this.route.queryParamMap.subscribe(params => {
      const category = params.get('category') ?? '';
      const search = params.get('search') ?? '';
      const sort = params.get('sort') ?? '';
      const page = Number(params.get('page')) || 1;
      if (category !== this.productService.category()) this.productService.category.set(category);
      if (search !== this.productService.search()) this.productService.search.set(search);
      if (sort !== this.productService.sort()) this.productService.sort.set(sort);
      if (page !== this.productService.page()) this.productService.page.set(page);
    });
    effect(() => {
      for (const product of this.list()) {
        const id = this.key(product);
        const image = productImage(product);
        if (!id || this.tints()[id] || !image) continue;
        dominantColorFromImage(image).then(color => {
          if (color) this.tints.update(map => ({ ...map, [id]: color }));
        });
      }
    });
  }

  resetFilters() {
    this.productService.category.set('');
    this.productService.search.set('');
    this.productService.sort.set('');
    this.productService.page.set(1);
  }

  retry() {
    this.productService.reloadAll();
  }

  img(product: IProduct) {
    return productImage(product);
  }

  stock(product: IProduct) {
    return productStock(product);
  }

  key(product: IProduct) {
    return this.productService.key(product);
  }

  tint(product: IProduct) {
    return this.tints()[this.key(product)] ?? fallbackTint(product.category);
  }
}
