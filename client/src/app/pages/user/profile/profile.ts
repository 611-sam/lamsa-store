import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { toast } from 'ngx-sonner';
import { AuthService } from '../../../services/auth-service';
import { OrderService } from '../../../services/order-service';
import { WishlistService } from '../../../services/wishlist-service';
import { ThemeService } from '../../../services/theme-service';
import { IUser } from '../../../models/user';
import { IOrder } from '../../../models/order';
import { errorMessage } from '../../../utils/http-error';

interface IProfileForm {
  name: string;
  phone: string;
  city: string;
  street: string;
}

@Component({
  selector: 'app-profile',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './profile.html'
})
export class Profile {
  private auth = inject(AuthService);
  private orderService = inject(OrderService);
  wishlist = inject(WishlistService);
  theme = inject(ThemeService);

  profile = signal<IUser | null>(null);
  orders = signal<IOrder[]>([]);
  form = signal<IProfileForm>({ name: '', phone: '', city: '', street: '' });
  saving = signal(false);
  uploading = signal(false);

  initials = computed(() => {
    const name = this.profile()?.name ?? '';
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');
  });

  spent = computed(() => this.orders().reduce((sum, order) => sum + order.total, 0));

  async ngOnInit() {
    const profile = await this.auth.getProfile();
    this.profile.set(profile);
    if (profile) {
      this.form.set({
        name: profile.name ?? '',
        phone: profile.phone ?? '',
        city: profile.address?.city ?? '',
        street: profile.address?.street ?? ''
      });
      this.theme.syncFromUser(profile);
    }

    try {
      this.orders.set(await this.orderService.mine());
    } catch (error) {
      this.orders.set([]);
    }
    await this.wishlist.load();
  }

  update(field: keyof IProfileForm, value: string) {
    this.form.update((current) => ({ ...current, [field]: value }));
  }

  async save() {
    const value = this.form();
    if (!value.name.trim() || value.name.trim().length < 3) {
      toast.error('the name needs at least 3 characters');
      return;
    }
    this.saving.set(true);
    try {
      const updated = await this.auth.updateProfile({
        name: value.name.trim(),
        phone: value.phone.trim(),
        address: { fullName: value.name.trim(), phone: value.phone.trim(), city: value.city.trim(), street: value.street.trim() }
      });
      this.profile.set(updated);
      toast.success('profile saved');
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      this.saving.set(false);
    }
  }

  async onAvatar(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('the file must be an image');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('the image must be less than 5MB');
      return;
    }
    const data = new FormData();
    data.append('image', file);
    this.uploading.set(true);
    try {
      const updated = await this.auth.updateAvatar(data);
      this.profile.set(updated);
      toast.success('photo updated');
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      this.uploading.set(false);
    }
  }
}
