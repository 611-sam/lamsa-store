import { Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { WishlistService } from '../../services/wishlist-service';
import { CartService } from '../../services/cart-service';
import { IProduct } from '../../models/iproduct';
import { productImage, productStock } from '../../utils/product-media';

@Component({
  selector: 'app-wishlist',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './wishlist.html'
})
export class Wishlist {
  wishlist = inject(WishlistService);
  cart = inject(CartService);

  img(product: IProduct) {
    return productImage(product);
  }

  stock(product: IProduct) {
    return productStock(product);
  }

  async ngOnInit() {
    await this.wishlist.load();
  }
}
