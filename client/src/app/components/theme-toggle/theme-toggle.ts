import { Component, inject, input } from '@angular/core';
import { ThemeService } from '../../services/theme-service';

@Component({
  selector: 'app-theme-toggle',
  templateUrl: './theme-toggle.html'
})
export class ThemeToggle {
  theme = inject(ThemeService);
  floating = input(false);
}
