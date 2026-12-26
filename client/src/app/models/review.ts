export interface IReview {
  _id?: string;
  product: string;
  user: string;
  name: string;
  rating: number;
  comment?: string;
  createdAt?: string;
}
