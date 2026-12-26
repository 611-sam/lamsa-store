import { Injectable, computed, inject, signal } from '@angular/core';
import { ThemeService } from './theme-service';

export type Look =
  | 'blush'
  | 'classic'
  | 'luxury'
  | 'luxury-charcoal'
  | 'luxury-plum'
  | 'luxury-rose'
  | 'coffee-espresso'
  | 'coffee-mocha'
  | 'coffee-latte'
  | 'market'
  | 'bold'
  | 'boutique';

export interface ILookOption {
  id: Look;
  label: string;
}

export const LOOKS: ILookOption[] = [
  { id: 'blush', label: 'Blush rose (white, blush pink, berry) — the shop default' },
  { id: 'classic', label: 'Classic (navy and gold)' },
  { id: 'luxury', label: 'Luxury, light (white, condensed, gold)' },
  { id: 'luxury-charcoal', label: 'Luxury, charcoal and gold' },
  { id: 'luxury-plum', label: 'Luxury, plum and cream' },
  { id: 'luxury-rose', label: 'Luxury, near-black and dusty rose' },
  { id: 'coffee-espresso', label: 'Coffee, espresso (dark)' },
  { id: 'coffee-mocha', label: 'Coffee, mocha (mid)' },
  { id: 'coffee-latte', label: 'Coffee, latte (light)' },
  { id: 'market', label: 'Market (light and clean)' },
  { id: 'bold', label: 'Bold (saturated and playful)' },
  { id: 'boutique', label: 'Boutique (warm and premium)' }
];

/** The three dark luxury palettes share the luxury layout and differ only in colour. */
const LUXURY_PALETTES: Record<string, string> = {
  'luxury-charcoal': 'charcoal',
  'luxury-plum': 'plum',
  'luxury-rose': 'rose',
  'coffee-espresso': 'espresso',
  'coffee-mocha': 'mocha',
  'coffee-latte': 'latte'
};

/** Coffee palettes drawn on a light ground need the light theme. */
const LIGHT_PALETTES = ['latte'];

@Injectable({
  providedIn: 'root'
})
export class LookService {
  private key = 'lamsa-look';
  private theme = inject(ThemeService);
  look = signal<Look>(this.read());

  /** Looks drawn on a white page need the light theme. */
  isLightLook = computed(
    () =>
      this.look() === 'blush' ||
      this.look() === 'market' ||
      this.look() === 'boutique' ||
      this.look() === 'luxury' ||
      LIGHT_PALETTES.includes(LUXURY_PALETTES[this.look()] ?? '')
  );

  isDarkPalette = computed(() => !!LUXURY_PALETTES[this.look()]);

  constructor() {
    // ?look=luxury-plum lets anyone preview a direction without a build; it also sticks.
    const fromUrl = new URLSearchParams(window.location.search).get('look');
    if (fromUrl && LOOKS.some((option) => option.id === fromUrl)) {
      this.set(fromUrl as Look, true);
      return;
    }
    // A look picks the theme only when this device has not chosen one: once
    // someone picks dark or light, that choice has to survive every reload.
    this.set(this.look(), !this.theme.hasSavedChoice());
  }

  private read(): Look {
    const saved = localStorage.getItem(this.key);
    // Blush rose is the shop's chosen direction; the other looks stay available.
    return LOOKS.some((option) => option.id === saved) ? (saved as Look) : 'blush';
  }

  private apply(look: Look) {
    const palette = LUXURY_PALETTES[look];
    document.documentElement.setAttribute('data-look', palette ? 'luxury' : look);
    if (palette) document.documentElement.setAttribute('data-palette', palette);
    else document.documentElement.removeAttribute('data-palette');
  }

  set(look: Look, takeTheme = true) {
    this.look.set(look);
    localStorage.setItem(this.key, look);
    this.apply(look);

    if (!takeTheme) return;
    // The dark palettes need the dark theme, the white ones need the light theme.
    const palette = LUXURY_PALETTES[look];
    if (palette && !LIGHT_PALETTES.includes(palette) && this.theme.theme() !== 'dark') this.theme.set('dark');
    if (this.isLightLook() && this.theme.theme() !== 'light') this.theme.set('light');
  }
}
