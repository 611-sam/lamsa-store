import { Component, computed, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ProductService } from '../../../services/product-service';
import { AddModal } from '../../../components/products/add-modal/add-modal';
import { EditModal } from '../../../components/products/edit-modal/edit-modal';
import { DeleteModal } from '../../../components/products/delete-modal/delete-modal';
import { IProduct } from '../../../models/iproduct';
import { productStock } from '../../../utils/product-media';

@Component({
  selector: 'app-manage-products',
  imports: [CurrencyPipe],
  templateUrl: './manage-products.html'
})
export class ManageProducts {
  productService = inject(ProductService);
  private modal = inject(NgbModal);
  res = computed(() => this.productService.adminProducts.value());
  list = computed(() => this.productService.adminProducts.value()?.products ?? []);

  stock(product: IProduct) {
    return productStock(product);
  }

  key(product: IProduct) {
    return this.productService.key(product);
  }

  openAdd() {
    this.modal.open(AddModal).result.then(() => this.productService.adminProducts.reload()).catch(() => {});
  }

  openEdit(id: string) {
    const ref = this.modal.open(EditModal);
    ref.componentInstance.id = id;
    ref.result.then(() => this.productService.adminProducts.reload()).catch(() => {});
  }

  openDelete(id: string) {
    const ref = this.modal.open(DeleteModal);
    ref.componentInstance.id = id;
    ref.result.then(() => this.productService.adminProducts.reload()).catch(() => {});
  }
}
