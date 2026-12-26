import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormField, form, required, submit } from '@angular/forms/signals';
import { toast } from 'ngx-sonner';
import { AuthService } from '../../../services/auth-service';
import { errorMessage } from '../../../utils/http-error';
import { IUser } from '../../../models/user';

@Component({
  selector: 'app-forget-password',
  imports: [FormField, RouterLink],
  templateUrl: './forget-password.html'
})
export class ForgetPassword {
  private authService = inject(AuthService);

  forgetModel = signal<Pick<IUser, 'email'>>({ email: '' });

  forgetForm = form(this.forgetModel, schema => {
    required(schema.email, { message: 'email is required' });
  });

  showError(field: any) {
    return field.errors().length && (field.touched() || field.dirty());
  }

  onSubmit(event: SubmitEvent) {
    event.preventDefault();
    submit(this.forgetForm, async (res) => {
      try {
        await this.authService.forgotPassword(res().value());
        toast.success('if that email exists, a reset link is on its way');
      } catch (error) {
        toast.error(errorMessage(error));
      }
    });
  }
}
