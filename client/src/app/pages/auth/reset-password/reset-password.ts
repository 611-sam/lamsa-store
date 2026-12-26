import { Component, computed, inject, input, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormField, form, minLength, pattern, required, submit } from '@angular/forms/signals';
import { toast } from 'ngx-sonner';
import { AuthService } from '../../../services/auth-service';
import { errorMessage } from '../../../utils/http-error';

@Component({
  selector: 'app-reset-password',
  imports: [FormField, RouterLink],
  templateUrl: './reset-password.html'
})
export class ResetPassword {
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // The emailed link can carry the token in the path (/reset-password/:token)
  // or as a query param (?token=...). We accept both.
  token = input<string>('');
  queryToken = this.route.snapshot.queryParamMap.get('token') ?? '';

  resetModel = signal({ password: '', confirmPassword: '' });

  resetForm = form(this.resetModel, schema => {
    required(schema.password, { message: 'password is required' });
    minLength(schema.password, 8, { message: 'the password needs at least 8 characters' });
    pattern(schema.password, /[A-Za-z]/, { message: 'the password needs at least one letter' });
    pattern(schema.password, /[0-9]/, { message: 'the password needs at least one number' });
    required(schema.confirmPassword, { message: 'please confirm the password' });
  });

  serverError = signal('');
  showPassword = signal(false);
  showConfirmPassword = signal(false);

  togglePassword() {
    this.showPassword.set(!this.showPassword());
  }

  toggleConfirmPassword() {
    this.showConfirmPassword.set(!this.showConfirmPassword());
  }

  passwordMismatch = computed(() => {
    const model = this.resetModel();
    return !!model.confirmPassword && model.password !== model.confirmPassword;
  });

  canSubmit = computed(() => !this.resetForm().invalid() && !this.passwordMismatch());

  showError(field: any) {
    return field.errors().length && (field.touched() || field.dirty());
  }

  private currentToken() {
    return this.token() || this.queryToken;
  }

  onSubmit(event: SubmitEvent) {
    event.preventDefault();
    this.serverError.set('');
    const token = this.currentToken();
    if (!token) {
      toast.error('this reset link is invalid');
      return;
    }
    submit(this.resetForm, async (res) => {
      try {
        await this.authService.resetPassword(token, { password: res().value().password });
        toast.success('password updated, sign in with the new one');
        this.router.navigateByUrl('/auth/login');
      } catch (error) {
        const message = errorMessage(error);
        this.serverError.set(message);
        toast.error(message);
      }
    });
  }
}
