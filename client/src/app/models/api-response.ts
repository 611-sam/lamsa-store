import { IProduct } from './iproduct';

/** The API answers every request with `{ success, message?, data }`. */
export interface ApiItem<T> {
  success: boolean;
  message?: string;
  data: T;
  results?: number;
  ratingAverage?: number;
  ratingCount?: number;
}

export interface ApiList<T> {
  success: boolean;
  message?: string;
  results: number;
  productsCount?: number;
  usersCount?: number;
  ordersCount?: number;
  page?: number;
  limit?: number;
  data: T[];
}

/** What the product service hands to the pages, already unwrapped. */
export interface ProductsPage {
  products: IProduct[];
  count: number;
  page: number;
  limit: number;
}
