import { Component, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { ProductService } from '../../services/product-service';
import { CartService } from '../../services/cart-service';
import { IProduct } from '../../models/iproduct';
import { toast } from 'ngx-sonner';
import { productImage } from '../../utils/product-media';

type Tab = 'all' | 'clothing' | 'makeup' | 'skincare';

@Component({
  selector: 'app-home',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './home.html'
})
export class Home {
  private productService = inject(ProductService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cart = inject(CartService);

  // Every product, so the home page can show a full row and the tabs can filter.
  all = computed<IProduct[]>(() => this.productService.adminProducts.value()?.products ?? []);

  featured = computed(() => this.all().slice(0, 4));

  heroProduct = computed<IProduct | null>(() => {
    const list = this.all();
    // The oldest clothing piece is the linen dress, whose photo reads best at hero size.
    return list[list.length - 1] ?? list[0] ?? null;
  });

  heroImage = computed(() => {
    const product = this.heroProduct();
    return product ? productImage(product) : '';
  });

  /** The small round inset the hero points at with a dashed line. */
  insetImage = computed(() => {
    const list = this.all();
    const makeup = list.find((product) => product.category === 'makeup') ?? list[0];
    return makeup ? productImage(makeup) : '';
  });

  email = signal('');

  joinList() {
    const value = this.email().trim();
    if (!value || !value.includes('@')) {
      toast.error('Please add your email address');
      return;
    }
    toast.success('You are on the list');
    this.email.set('');
  }

  ctaImage = computed(() => {
    const list = this.all();
    const product = list[list.length - 1];
    return product ? productImage(product) : '';
  });

  tab = signal<Tab>('all');

  constructor() {
    this.syncTabToUrl();
  }
  tabs: { id: Tab; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'clothing', label: 'Clothing' },
    { id: 'makeup', label: 'Makeup' },
    { id: 'skincare', label: 'Skincare' }
  ];

  bestsellers = computed(() => {
    const tab = this.tab();
    const list = this.all().filter(product => tab === 'all' || product.category === tab);
    return list.slice(0, 3);
  });

  // The star row is a carousel over the whole catalogue, four at a time.
  // One clothing, one makeup, one skincare, repeated, so the row never shows a
  // single category at a time.
  private mixed = computed<IProduct[]>(() => {
    const list = this.all();
    const groups = ['clothing', 'makeup', 'skincare'].map(category =>
      list.filter(product => product.category === category)
    );
    const out: IProduct[] = [];
    for (let i = 0; out.length < list.length; i += 1) {
      let added = false;
      for (const group of groups) {
        if (group[i]) {
          out.push(group[i]);
          added = true;
        }
      }
      if (!added) break;
    }
    return out;
  });

  private offset = signal(0);
  starRow = computed(() => {
    const list = this.mixed();
    if (list.length <= 3) return list;
    const start = this.offset() % list.length;
    return [...list.slice(start), ...list.slice(0, start)].slice(0, 3);
  });

  shift(step: number) {
    const length = this.mixed().length;
    if (!length) return;
    this.offset.set((this.offset() + step + length) % length);
  }

  add(product: IProduct) {
    this.cart.add(product);
  }

  /** The chosen bestseller tab lives in the address bar, like the shop filters. */
  private syncTabToUrl() {
    const query = this.route.snapshot.queryParamMap.get('category');
    if (query === 'clothing' || query === 'makeup' || query === 'skincare') {
      this.tab.set(query as Tab);
    }
    effect(() => {
      const tab = this.tab();
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { category: tab === 'all' ? null : tab },
        replaceUrl: true
      });
    });
  }

  img(product: IProduct) {
    return productImage(product);
  }

  features = [
    { n: '01', title: 'Vegan formulas', desc: 'No animal ingredients in makeup or skincare.' },
    { n: '02', title: 'Cruelty free', desc: 'Never tested on animals, at any stage.' },
    { n: '03', title: 'Safe ingredients', desc: 'Short lists, checked for sensitive skin.' },
    { n: '04', title: 'Clinically approved', desc: 'Dermatologist reviewed before it ships.' }
  ];

  quotes = [
    { name: 'Nour H.', role: 'Cairo', text: 'الفستان وصل أسرع من المتوقع والقماش أحسن من الصور. طلبت تاني بعدها بأسبوع.' },
    { name: 'Salma A.', role: 'Alexandria', text: 'السيروم خفيف على البشرة ومش لزج، والبقع بدأت تخف بعد شهر استخدام.' },
    { name: 'Mariam K.', role: 'Giza', text: 'أحمر الشفاه ثابت طول اليوم ومش بينشف، والدرجة زي ما هي في الصورة بالظبط.' }
  ];
}
