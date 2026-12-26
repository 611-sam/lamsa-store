import { Component, effect, inject, input, output, signal } from '@angular/core';
import { FormField, form, min, required, submit } from '@angular/forms/signals';
import { toast } from 'ngx-sonner';
import { IProduct } from '../../../models/iproduct';
import { errorMessage } from '../../../utils/http-error';
import { productImage } from '../../../utils/product-media';

interface IProductFormModel {
  name: string;
  price: number;
  stock: number;
  category: string;
  description: string;
}

@Component({
  selector: 'app-product-form',
  imports: [FormField],
  templateUrl: './product-form.html'
})
export class ProductForm {
  submittedProduct = output<FormData>();

  initial = input<IProduct | null>(null);
  imageFile = signal<File | null>(null);
  imagePreview = signal<string>('');

  productModel = signal<IProductFormModel>({
    name: '',
    price: 0,
    stock: 0,
    category: '',
    description: ''
  });

  productForm = form(this.productModel, schema => {
    required(schema.name, { message: 'name is required' });
    required(schema.price, { message: 'price is required' });
    required(schema.stock, { message: 'stock is required' });
    min(schema.stock, 0, { message: 'stock cannot be negative' });
    required(schema.category, { message: 'category is required' });
  });

  constructor() {
    effect(() => {
      const product = this.initial();
      if (!product) return;
      this.productModel.set({
        name: product.name,
        price: product.price,
        stock: product.stock ?? 0,
        category: product.category ?? '',
        description: product.description ?? ''
      });
      this.imagePreview.set(productImage(product));
    });
  }

  showError(field: any) {
    return field.errors().length && (field.touched() || field.dirty());
  }

  onImageChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('the file must be an image');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('the image must be less than 5MB');
      return;
    }
    this.imageFile.set(file);
    this.imagePreview.set(URL.createObjectURL(file));
  }

  onSubmit(event: SubmitEvent) {
    event.preventDefault();
    try {
      submit(this.productForm, async (res) => {
        const value = res().value();
        const stock = Number(value.stock);
        if (!Number.isInteger(stock) || stock < 0) {
          toast.error('stock must be a whole number, 0 or more');
          return;
        }
        const formData = new FormData();
        formData.append('name', value.name);
        formData.append('price', String(value.price));
        formData.append('stock', String(stock));
        formData.append('category', value.category);
        formData.append('description', value.description ?? '');
        const file = this.imageFile();
        if (file) formData.append('image', file);
        this.submittedProduct.emit(formData);
      });
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }
}
