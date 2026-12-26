import { Component, inject, signal } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { toast } from 'ngx-sonner';
import { ProductForm } from '../product-form/product-form';
import { ProductService } from '../../../services/product-service';
import { IProduct } from '../../../models/iproduct';
import { errorMessage } from '../../../utils/http-error';

@Component({
  selector: 'app-edit-modal',
  imports: [ProductForm],
  templateUrl: './edit-modal.html'
})
export class EditModal {
  activeModal = inject(NgbActiveModal);
  private productService = inject(ProductService);

  id = '';
  product = signal<IProduct | null>(null);

  async ngOnInit() {
    try {
      const product = await this.productService.getProduct(this.id);
      this.product.set(product ?? null);
    } catch (error) {
      toast.error(errorMessage(error));
      this.activeModal.dismiss();
    }
  }

  async updateProduct(data: FormData) {
    try {
      const res = await this.productService.updateProduct(this.id, data);
      toast.success('product is updated successfully');
      this.activeModal.close(res);
    } catch (error) {
      console.error(error);
      toast.error(errorMessage(error));
    }
  }
}
