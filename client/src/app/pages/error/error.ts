import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ThemeToggle } from '../../components/theme-toggle/theme-toggle';

@Component({
  selector: 'app-error',
  imports: [RouterLink, ThemeToggle],
  templateUrl: './error.html'
})
export class Error {
  private route = inject(ActivatedRoute);
  reason = computed(() => this.route.snapshot.queryParamMap.get('reason'));

  title = computed(() => this.reason() === 'forbidden' ? 'Access denied' : 'Page not found');
  message = computed(() => this.reason() === 'forbidden'
    ? 'This page is for store admins only. Sign in with an admin account to open it.'
    : "The link you opened doesn't exist.");
}
