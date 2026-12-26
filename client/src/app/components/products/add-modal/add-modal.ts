import { Component, inject } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { toast } from 'ngx-sonner';
import { ProductForm } from '../product-form/product-form';
import { ProductService } from '../../../services/product-service';
import { errorMessage } from '../../../utils/http-error';

@Component({
  selector: 'app-add-modal',
  imports: [ProductForm],
  templateUrl: './add-modal.html'
})
export class AddModal {
  activeModal = inject(NgbActiveModal);
  private productService = inject(ProductService);

  async addProduct(data: FormData) {
    try {
      const res = await this.productService.createProduct(data);
      toast.success('product is added successfully');
      this.activeModal.close(res);
    } catch (error) {
      console.error(error);
      toast.error(errorMessage(error));
    }
  }
}
