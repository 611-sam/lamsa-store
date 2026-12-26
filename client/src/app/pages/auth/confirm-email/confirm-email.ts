import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormField, form, maxLength, minLength, required, submit } from '@angular/forms/signals';
import { toast } from 'ngx-sonner';
import { AuthService } from '../../../services/auth-service';
import { errorMessage } from '../../../utils/http-error';

@Component({
  selector: 'app-confirm-email',
  imports: [FormField, RouterLink],
  templateUrl: './confirm-email.html'
})
export class ConfirmEmail {
  private authService = inject(AuthService);
  private router = inject(Router);

  /** False when the sign up request could not hand the code to the mail server. */
  mailFailed = signal(sessionStorage.getItem('mailSent') === '0');

  confirmModel = signal<{ email: string; confirmOTP: string }>({
    email: sessionStorage.getItem('email') ?? '',
    confirmOTP: ''
  });

  confirmForm = form(this.confirmModel, schema => {
    required(schema.email, { message: 'email is required' });
    required(schema.confirmOTP, { message: 'otp is required' });
    minLength(schema.confirmOTP, 6, { message: 'otp must be 6 digits' });
    maxLength(schema.confirmOTP, 6, { message: 'otp must be 6 digits' });
  });

  showError(field: any) {
    return field.errors().length && (field.touched() || field.dirty());
  }

  onSubmit(event: SubmitEvent) {
    event.preventDefault();
    submit(this.confirmForm, async (res) => {
      try {
        const value = res().value();
        await this.authService.confirmEmail({ email: value.email, confirmOTP: value.confirmOTP });
        toast.success('email confirmed, you can sign in now');
        this.router.navigateByUrl('/auth/login');
      } catch (error) {
        toast.error(errorMessage(error));
      }
    });
  }

  async resendOtp() {
    const email = this.confirmModel().email;
    if (!email) {
      toast.error('email is required');
      return;
    }
    try {
      await this.authService.resendOtp({ email });
      this.mailFailed.set(false);
      sessionStorage.setItem('mailSent', '1');
      toast.success('a new code was sent to your email');
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }
}
