import { IProduct } from '../models/iproduct';

/** The backend stores `image: { url, publicId }`; seed rows may hold a plain URL. */
export function productImage(product: IProduct | null | undefined): string {
  const image = product?.image;
  if (!image) return '';
  return typeof image === 'string' ? image : image.url ?? '';
}

/** Missing or invalid stock always reads as 0. */
export function productStock(product: IProduct | null | undefined): number {
  const stock = Number(product?.stock ?? 0);
  return Number.isFinite(stock) && stock > 0 ? Math.floor(stock) : 0;
}
