import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth-service';

export const roleGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isLogged()) return router.createUrlTree(['/auth/login']);
  if (authService.getRole() === 'admin') return true;
  return router.createUrlTree(['/error'], { queryParams: { reason: 'forbidden' } });
};
