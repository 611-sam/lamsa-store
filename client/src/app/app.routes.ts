import { Routes } from '@angular/router';
import { MainLayout } from './layouts/main-layout/main-layout';
import { AdminLayout } from './layouts/admin-layout/admin-layout';
import { AuthLayout } from './layouts/auth-layout/auth-layout';
import { Home } from './pages/home/home';
import { About } from './pages/about/about';
import { Contact } from './pages/contact/contact';
import { Error } from './pages/error/error';
import { Products } from './pages/user/products/products';
import { ProductDetails } from './pages/user/product-details/product-details';
import { Profile } from './pages/user/profile/profile';
import { Cart } from './pages/cart/cart';
import { Checkout } from './pages/checkout/checkout';
import { Dashboard } from './pages/admin/dashboard/dashboard';
import { ManageProducts } from './pages/admin/manage-products/manage-products';
import { AdminOrders } from './pages/admin/orders/admin-orders';
import { AdminCoupons } from './pages/admin/coupons/admin-coupons';
import { Orders } from './pages/orders/orders';
import { Wishlist } from './pages/wishlist/wishlist';
import { Login } from './pages/auth/login/login';
import { Signup } from './pages/auth/signup/signup';
import { ConfirmEmail } from './pages/auth/confirm-email/confirm-email';
import { ForgetPassword } from './pages/auth/forget-password/forget-password';
import { ResetPassword } from './pages/auth/reset-password/reset-password';
import { authGuard } from './guards/auth-guard';
import { loginGuard } from './guards/login-guard';
import { roleGuard } from './guards/role-guard';

export const routes: Routes = [
  {
    path: '', component: MainLayout, children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', component: Home },
      { path: 'about', component: About },
      { path: 'contact', component: Contact },
      { path: 'products', component: Products },
      { path: 'products/:id', component: ProductDetails },
      { path: 'cart', component: Cart, canActivate: [authGuard] },
      { path: 'checkout', component: Checkout, canActivate: [authGuard] },
      { path: 'orders', component: Orders, canActivate: [authGuard] },
      { path: 'wishlist', component: Wishlist, canActivate: [authGuard] },
      { path: 'me', component: Profile, canActivate: [authGuard] }
    ]
  },
  {
    path: 'auth', component: AuthLayout, children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      { path: 'login', component: Login, canActivate: [loginGuard] },
      { path: 'signup', component: Signup },
      { path: 'confirm-email', component: ConfirmEmail },
      { path: 'forget-password', component: ForgetPassword },
      { path: 'reset-password', component: ResetPassword },
      { path: 'reset-password/:token', component: ResetPassword }
    ]
  },
  {
    path: 'admin', component: AdminLayout, canActivate: [authGuard, roleGuard], children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: Dashboard },
      { path: 'manage-products', component: ManageProducts },
      { path: 'orders', component: AdminOrders },
      { path: 'coupons', component: AdminCoupons }
    ]
  },
  { path: 'reset-password', component: ResetPassword },
  { path: 'reset-password/:token', component: ResetPassword },
  { path: '**', component: Error }
];
