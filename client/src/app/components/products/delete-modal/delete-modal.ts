import { Component, inject } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { toast } from 'ngx-sonner';
import { ProductService } from '../../../services/product-service';
import { errorMessage } from '../../../utils/http-error';

@Component({
  selector: 'app-delete-modal',
  imports: [],
  templateUrl: './delete-modal.html'
})
export class DeleteModal {
  activeModal = inject(NgbActiveModal);
  private productService = inject(ProductService);

  id = '';

  async deleteProduct() {
    try {
      const res = await this.productService.deleteProduct(this.id);
      toast.success('product is deleted successfully');
      this.activeModal.close(res);
    } catch (error) {
      console.error(error);
      toast.error(errorMessage(error));
    }
  }
}
