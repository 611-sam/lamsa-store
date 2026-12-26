import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormField, form, required, submit } from '@angular/forms/signals';
import { toast } from 'ngx-sonner';
import { AuthService } from '../../../services/auth-service';
import { errorMessage } from '../../../utils/http-error';

@Component({
  selector: 'app-signup',
  imports: [FormField, RouterLink],
  templateUrl: './signup.html'
})
export class Signup {
  private authService = inject(AuthService);
  private router = inject(Router);

  showPassword = signal(false);

  togglePassword() {
    this.showPassword.set(!this.showPassword());
  }

  signupModel = signal<{ name: string; email: string; password: string }>({
    name: '',
    email: '',
    password: ''
  });

  signupForm = form(this.signupModel, schema => {
    required(schema.name, { message: 'name is required' });
    required(schema.email, { message: 'email is required' });
    required(schema.password, { message: 'password is required' });
  });

  showError(field: any) {
    return field.errors().length && (field.touched() || field.dirty());
  }

  onSubmit(event: SubmitEvent) {
    event.preventDefault();
    submit(this.signupForm, async (res) => {
      try {
        const value = res().value();
        const { mailSent } = await this.authService.signup(value);
        sessionStorage.setItem('email', value.email);
        sessionStorage.setItem('mailSent', mailSent ? '1' : '0');
        if (mailSent) {
          toast.success('account created, check your email for the 6 digit code');
        } else {
          toast.error('account created, but we could not send the code');
        }
        this.router.navigateByUrl('/auth/confirm-email');
      } catch (error) {
        toast.error(errorMessage(error));
      }
    });
  }
}
