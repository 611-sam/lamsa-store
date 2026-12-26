import { Component, computed, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart-service';

@Component({
  selector: 'app-cart',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './cart.html'
})
export class Cart {
  cart = inject(CartService);

  freeShippingFrom = 2000;

  remainingForFreeShipping = computed(() => Math.max(0, this.freeShippingFrom - this.cart.total()));
  hasFreeShipping = computed(() => this.cart.total() >= this.freeShippingFrom);
}
