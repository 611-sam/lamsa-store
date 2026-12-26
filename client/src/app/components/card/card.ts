import { Component, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { IProduct } from '../../models/iproduct';
import { productImage, productStock } from '../../utils/product-media';

@Component({
  selector: 'app-card',
  imports: [CurrencyPipe],
  templateUrl: './card.html'
})
export class Card {
  product = input<IProduct>();

  img() {
    return productImage(this.product());
  }

  stock() {
    return productStock(this.product());
  }
}
