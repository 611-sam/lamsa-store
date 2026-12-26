import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiItem, ApiList } from '../models/api-response';
import { IReview } from '../models/review';

export interface IReviewPage {
  reviews: IReview[];
  ratingAverage: number;
  ratingCount: number;
}

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  private http = inject(HttpClient);

  private link(productId: string) {
    return `${environment.apiLink}/products/${productId}/reviews`;
  }

  async list(productId: string): Promise<IReviewPage> {
    const res = await firstValueFrom(this.http.get<ApiList<IReview>>(this.link(productId)));
    return {
      reviews: res.data ?? [],
      ratingAverage: (res as unknown as { ratingAverage?: number }).ratingAverage ?? 0,
      ratingCount: (res as unknown as { ratingCount?: number }).ratingCount ?? 0
    };
  }

  async save(productId: string, body: { rating: number; comment: string }) {
    const res = await firstValueFrom(this.http.post<ApiItem<IReview>>(this.link(productId), body));
    return res;
  }

  async remove(productId: string, reviewId: string) {
    return await firstValueFrom(this.http.delete<ApiItem<null>>(`${this.link(productId)}/${reviewId}`));
  }
}
