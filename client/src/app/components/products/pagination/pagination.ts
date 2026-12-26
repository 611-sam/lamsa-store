import { Component, inject, input } from '@angular/core';
import { NgbPagination } from '@ng-bootstrap/ng-bootstrap';
import { ProductService } from '../../../services/product-service';

@Component({
  selector: 'app-pagination',
  imports: [NgbPagination],
  templateUrl: './pagination.html'
})
export class Pagination {
  total = input<number>(0);
  productService = inject(ProductService);
}
