import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from '../../services/theme-service';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html'
})
export class Footer {
  private theme = inject(ThemeService);

  logoSrc = computed(() =>
    `brand/lamsa-stacked-${this.theme.theme() === 'light' ? 'navy' : 'cream'}.svg`
  );
}
