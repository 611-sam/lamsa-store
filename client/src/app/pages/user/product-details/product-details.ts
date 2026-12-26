import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { toast } from 'ngx-sonner';
import { ProductService } from '../../../services/product-service';
import { CartService } from '../../../services/cart-service';
import { ReviewService } from '../../../services/review-service';
import { WishlistService } from '../../../services/wishlist-service';
import { AuthService } from '../../../services/auth-service';
import { IProduct } from '../../../models/iproduct';
import { IReview } from '../../../models/review';
import { productImage, productStock } from '../../../utils/product-media';
import { errorMessage } from '../../../utils/http-error';

@Component({
  selector: 'app-product-details',
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './product-details.html'
})
export class ProductDetails {
  private productService = inject(ProductService);
  private router = inject(Router);
  private reviewService = inject(ReviewService);
  cart = inject(CartService);
  wishlist = inject(WishlistService);
  auth = inject(AuthService);

  id = input<string>();
  product = signal<IProduct | null>(null);
  added = signal(false);
  /** The chosen value for the product's first option group (size, shade, volume). */
  chosen = signal('');
  private addedTimer?: ReturnType<typeof setTimeout>;

  reviews = signal<IReview[]>([]);
  ratingAverage = signal(0);
  ratingCount = signal(0);
  myRating = signal(5);
  myComment = signal('');
  savingReview = signal(false);

  stars = [1, 2, 3, 4, 5];

  related = computed<IProduct[]>(() => {
    const current = this.product();
    if (!current) return [];
    const key = this.productService.key(current);
    return (this.productService.heroProducts.value()?.products ?? [])
      .filter((item) => this.productService.key(item) !== key && item.category === current.category)
      .slice(0, 4);
  });

  optionLabel = computed(() => this.product()?.options?.[0]?.label ?? '');
  optionValues = computed(() => this.product()?.options?.[0]?.values ?? []);

  choose(value: string) {
    this.chosen.set(value);
  }

  constructor() {
    effect(() => {
      const id = this.id();
      if (!id) return;
      this.productService
        .getProduct(id)
        .then((product) => {
          this.product.set(product);
          // Preselect the first size or shade so ADD TO CART works on the first click.
          this.chosen.set(product?.options?.[0]?.values?.[0] ?? '');
        })
        .catch(() => this.product.set(null));
      this.loadReviews(id);
    });
  }

  async loadReviews(id: string) {
    try {
      const page = await this.reviewService.list(id);
      this.reviews.set(page.reviews);
      this.ratingAverage.set(page.ratingAverage);
      this.ratingCount.set(page.ratingCount);
      const mine = page.reviews.find((review) => review.name === this.auth.getUser()?.name);
      if (mine) {
        this.myRating.set(mine.rating);
        this.myComment.set(mine.comment ?? '');
      }
    } catch (error) {
      this.reviews.set([]);
    }
  }

  img(product: IProduct) {
    return productImage(product);
  }

  stock(product: IProduct) {
    return productStock(product);
  }

  add(product: IProduct) {
    const values = this.optionValues();
    if (values.length && !this.chosen()) {
      toast.error('Please pick an option first');
      return;
    }
    const option = values.length
      ? { label: this.optionLabel(), value: this.chosen() }
      : undefined;
    if (!this.cart.add(product, 1, option)) return;
    this.added.set(true);
    clearTimeout(this.addedTimer);
    this.addedTimer = setTimeout(() => this.added.set(false), 1600);
  }

  async submitReview() {
    const id = this.id();
    if (!id) return;
    if (!this.auth.isLogged()) {
      toast.error('sign in to write a review');
      this.router.navigate(['/auth/login'], { queryParams: { returnUrl: `/products/${id}` } });
      return;
    }
    this.savingReview.set(true);
    try {
      await this.reviewService.save(id, { rating: this.myRating(), comment: this.myComment().trim() });
      toast.success('thanks for reviewing this piece');
      await this.loadReviews(id);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      this.savingReview.set(false);
    }
  }

  open(product: IProduct) {
    this.router.navigateByUrl('/products/' + this.productService.key(product));
  }
}
