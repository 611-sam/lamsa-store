import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminService, IOverview } from '../../../services/admin-service';
import { AdminCard } from '../../../components/admin-card/admin-card';

@Component({
  selector: 'app-dashboard',
  imports: [AdminCard, RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './dashboard.html'
})
export class Dashboard {
  private admin = inject(AdminService);
  overview = signal<IOverview | null>(null);

  maxDaily = computed(() => Math.max(1, ...(this.overview()?.daily ?? []).map((day) => day.revenue)));

  async ngOnInit() {
    try {
      this.overview.set(await this.admin.overview());
    } catch (error) {
      this.overview.set(null);
    }
  }

  barHeight(value: number) {
    return Math.max(4, Math.round((value / this.maxDaily()) * 100));
  }
}
