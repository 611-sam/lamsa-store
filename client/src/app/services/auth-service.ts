import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiItem } from '../models/api-response';
import { IUser } from '../models/user';

export interface ITokenPayload {
  role?: string;
  [key: string]: unknown;
}

export interface ILoginResult {
  token: string;
  user: IUser;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  http = inject(HttpClient);

  apiLink = `${environment.apiLink}/auth`;
  usersLink = `${environment.apiLink}/users`;

  async signup(data: Pick<IUser, 'name' | 'email' | 'password'>): Promise<{ user: IUser; mailSent: boolean }> {
    const res = await firstValueFrom(
      this.http.post<ApiItem<IUser> & { mailSent?: boolean }>(`${this.apiLink}/signup`, data)
    );
    return { user: res?.data as IUser, mailSent: res?.mailSent !== false };
  }

  async login(data: Pick<IUser, 'email' | 'password'>): Promise<ILoginResult> {
    const res = await firstValueFrom(
      this.http.post<ApiItem<ILoginResult>>(`${this.apiLink}/login`, data)
    );
    if (!res?.data?.token) throw new Error('login failed');
    this.setToken(res.data.token);
    this.setUser(res.data.user);
    return res.data;
  }

  async confirmEmail(data: { email: string; confirmOTP: string }) {
    return await firstValueFrom(this.http.post<ApiItem<null>>(`${this.apiLink}/confirm-email`, data));
  }

  async resendOtp(data: { email: string }) {
    return await firstValueFrom(this.http.post<ApiItem<null>>(`${this.apiLink}/resend-otp`, data));
  }

  async forgotPassword(data: Pick<IUser, 'email'>) {
    return await firstValueFrom(this.http.post<ApiItem<null>>(`${this.apiLink}/forgot-password`, data));
  }

  async resetPassword(token: string, data: Pick<IUser, 'password'>) {
    return await firstValueFrom(this.http.post<ApiItem<null>>(`${this.apiLink}/reset-password/${token}`, data));
  }

  async getProfile() {
    const res = await firstValueFrom(this.http.get<ApiItem<IUser>>(`${this.apiLink}/me`));
    if (res?.data) this.setUser(res.data);
    return res?.data ?? null;
  }

  /** Save the signed-in person's own details (name, phone, address, theme). */
  async updateProfile(data: Record<string, unknown>) {
    const res = await firstValueFrom(this.http.patch<ApiItem<IUser>>(`${this.usersLink}/me`, data));
    if (res?.data) this.setUser(res.data);
    return res?.data ?? null;
  }

  /** Same, with a new avatar image. */
  async updateAvatar(data: FormData) {
    const res = await firstValueFrom(this.http.patch<ApiItem<IUser>>(`${this.usersLink}/me`, data));
    if (res?.data) this.setUser(res.data);
    return res?.data ?? null;
  }

  async updateTheme(theme: 'dark' | 'light') {
    return await this.updateProfile({ theme });
  }

  getToken() {
    return localStorage.getItem('token');
  }

  setToken(token: string) {
    localStorage.setItem('token', token);
  }

  getUser(): IUser | null {
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    try {
      return JSON.parse(raw) as IUser;
    } catch (error) {
      return null;
    }
  }

  setUser(user: IUser) {
    localStorage.setItem('user', JSON.stringify(user));
  }

  getRole(): string | null {
    return this.getUser()?.role ?? this.getPayloadFromToken()?.role ?? null;
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  isLogged() {
    return !!localStorage.getItem('token');
  }

  getPayloadFromToken(): ITokenPayload | null {
    const token = this.getToken();
    if (!token) return null;
    try {
      const payload = token.split('.')[1];
      if (!payload) return null;
      const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      return JSON.parse(decoded);
    } catch (error) {
      return null;
    }
  }
}
