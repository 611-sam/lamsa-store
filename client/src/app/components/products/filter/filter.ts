import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../services/product-service';

@Component({
  selector: 'app-filter',
  imports: [FormsModule],
  templateUrl: './filter.html'
})
export class Filter {
  productService = inject(ProductService);

  setMin(value: number | string | null) {
    this.productService.priceMin.set(value === null || value === '' ? null : Number(value));
    this.productService.page.set(1);
  }

  setMax(value: number | string | null) {
    this.productService.priceMax.set(value === null || value === '' ? null : Number(value));
    this.productService.page.set(1);
  }

  clear() {
    this.productService.priceMin.set(null);
    this.productService.priceMax.set(null);
    this.productService.page.set(1);
  }
}
