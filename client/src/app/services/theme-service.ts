import { Injectable, inject, signal } from '@angular/core';
import { AuthService } from './auth-service';
import { IUser } from '../models/user';

export type Theme = 'dark' | 'light';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly key = 'lamsa-theme';
  private authService = inject(AuthService);

  theme = signal<Theme>(this.readSaved());

  constructor() {
    this.apply(this.theme());
    // A theme saved on the account wins over whatever this device last used.
    this.syncFromUser(this.authService.getUser());
  }

  private readSaved(): Theme {
    const saved = localStorage.getItem(this.key);
    return saved === 'light' || saved === 'dark' ? saved : 'light';
  }

  private isTheme(value: unknown): value is Theme {
    return value === 'dark' || value === 'light';
  }

  private apply(theme: Theme) {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme;
    // Bootstrap's own widgets (selects, dropdowns, modals) follow this attribute.
    root.setAttribute('data-bs-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#150e12' : '#ffffff');
  }

  private store(theme: Theme) {
    this.theme.set(theme);
    localStorage.setItem(this.key, theme);
    this.apply(theme);
  }

  /** Apply the theme carried by a user object, without writing it back to the server. */
  syncFromUser(user: IUser | null | undefined) {
    // The account's saved theme fills in for a device that has never chosen one.
    // Once someone picks dark or light on this device, signing in must not undo it.
    if (this.hasSavedChoice()) return;
    const theme = user?.theme;
    if (!this.isTheme(theme) || theme === this.theme()) return;
    this.store(theme);
  }

  set(theme: Theme) {
    this.store(theme);
    if (!this.authService.isLogged()) return;

    // The local choice is the source of truth for the UI; a failed save must not undo it.
    this.authService.updateTheme(theme).then(
      user => {
        if (user) this.authService.setUser(user);
      },
      error => {
        console.debug('theme was not saved to the account', error);
      }
    );
  }

  /** True when this device has never picked a theme, so a look may choose one. */
  hasSavedChoice(): boolean {
    return this.isTheme(localStorage.getItem(this.key));
  }

  toggle() {
    this.set(this.theme() === 'dark' ? 'light' : 'dark');
  }
}
