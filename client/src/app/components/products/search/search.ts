import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../services/product-service';

@Component({
  selector: 'app-search',
  imports: [FormsModule],
  templateUrl: './search.html'
})
export class Search {
  productService = inject(ProductService);
}
