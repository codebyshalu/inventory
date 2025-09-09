import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Item, ItemCreate, ItemUpdate, ItemSearch, ApiResponse, Pagination } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class ItemsService {
  private apiUrl = `${environment.apiUrl}/items`;

  constructor(private http: HttpClient) { }

  getItems(params: ItemSearch & { page?: number; limit?: number } = {}): Observable<ApiResponse<Item[]>> {
    let httpParams = new HttpParams();
    
    Object.keys(params).forEach(key => {
      if (params[key as keyof typeof params] !== undefined && params[key as keyof typeof params] !== null) {
        httpParams = httpParams.set(key, params[key as keyof typeof params]!.toString());
      }
    });

    return this.http.get<ApiResponse<Item[]>>(this.apiUrl, { params: httpParams });
  }

  getItem(id: string): Observable<ApiResponse<Item>> {
    return this.http.get<ApiResponse<Item>>(`${this.apiUrl}/${id}`);
  }

  createItem(item: ItemCreate): Observable<ApiResponse<Item>> {
    return this.http.post<ApiResponse<Item>>(this.apiUrl, item);
  }

  updateItem(id: string, item: ItemUpdate): Observable<ApiResponse<Item>> {
    return this.http.put<ApiResponse<Item>>(`${this.apiUrl}/${id}`, item);
  }

  deleteItem(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }

  getLowStockItems(): Observable<ApiResponse<Item[]>> {
    return this.http.get<ApiResponse<Item[]>>(`${this.apiUrl}/low-stock`);
  }

  getItemsByCategory(categoryId: string): Observable<ApiResponse<Item[]>> {
    return this.http.get<ApiResponse<Item[]>>(`${this.apiUrl}/category/${categoryId}`);
  }

  searchItems(query: string): Observable<ApiResponse<Item[]>> {
    return this.http.get<ApiResponse<Item[]>>(`${this.apiUrl}/search`, {
      params: { q: query }
    });
  }

  bulkUpdateItems(items: { id: string; updates: Partial<ItemUpdate> }[]): Observable<ApiResponse<Item[]>> {
    return this.http.put<ApiResponse<Item[]>>(`${this.apiUrl}/bulk-update`, { items });
  }
}
