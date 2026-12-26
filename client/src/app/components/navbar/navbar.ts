import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth-service';
import { CartService } from '../../services/cart-service';
import { WishlistService } from '../../services/wishlist-service';
import { ThemeService } from '../../services/theme-service';
import { LookService } from '../../services/look-service';
import { toast } from 'ngx-sonner';
import { ThemeToggle } from '../theme-toggle/theme-toggle';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, ThemeToggle],
  templateUrl: './navbar.html'
})
export class Navbar {
  authService = inject(AuthService);
  cart = inject(CartService);
  wishlist = inject(WishlistService);
  router = inject(Router);
  theme = inject(ThemeService);
  look = inject(LookService);

  // The lockup with the Arabic word only reads above ~110px wide, so small
  // screens get the plain DK AN mark instead.
  private media = window.matchMedia('(max-width: 720px)');
  isNarrow = signal(this.media.matches);

  constructor() {
    this.media.addEventListener('change', event => this.isNarrow.set(event.matches));
    if (this.authService.isLogged()) this.wishlist.load();
  }

  menuOpen = signal(false);
  mobileOpen = signal(false);
  name = computed(() => this.authService.getUser()?.name ?? 'Account');

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (!this.mobileOpen()) return;
    const target = event.target as HTMLElement | null;
    if (target && (target.closest('.mobile-menu') || target.closest('.nav-toggle'))) return;
    this.closeMobile();
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    this.closeMobile();
    this.closeMenu();
  }

  toggleMenu() {
    this.menuOpen.set(!this.menuOpen());
  }

  closeMenu() {
    this.menuOpen.set(false);
  }

  toggleMobile() {
    this.mobileOpen.set(!this.mobileOpen());
    this.menuOpen.set(false);
  }

  closeMobile() {
    this.mobileOpen.set(false);
  }

  logout() {
    this.closeMenu();
    this.closeMobile();
    this.cart.clear();
    this.wishlist.reset();
    this.authService.logout();
    toast.success('signed out');
    this.router.navigateByUrl('/home');
  }
}
