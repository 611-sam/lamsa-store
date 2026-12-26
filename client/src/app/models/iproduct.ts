export interface IProductImage {
  url?: string;
  public_id?: string;
}

export interface IProduct {
  _id?: string;
  id?: string;
  key?: string;
  name: string;
  slug?: string;
  description?: string;
  price: number;
  compareAtPrice?: number;
  category?: string;
  image?: string | IProductImage;
  tags?: string[];
  /** Size, shade or volume choices offered for this product. */
  options?: { label: string; values: string[] }[];
  stock?: number;
  sold?: number;
  ratingAverage?: number;
  ratingCount?: number;
  isDeleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}
