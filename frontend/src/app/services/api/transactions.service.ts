import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { StockTransaction, TransactionCreate, TransactionUpdate, TransactionSearch, ApiResponse } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class TransactionsService {
  private apiUrl = `${environment.apiUrl}/transactions`;

  constructor(private http: HttpClient) { }

  getTransactions(params: TransactionSearch & { page?: number; limit?: number } = {}): Observable<ApiResponse<StockTransaction[]>> {
    let httpParams = new HttpParams();
    
    Object.keys(params).forEach(key => {
      if (params[key as keyof typeof params] !== undefined && params[key as keyof typeof params] !== null) {
        httpParams = httpParams.set(key, params[key as keyof typeof params]!.toString());
      }
    });

    return this.http.get<ApiResponse<StockTransaction[]>>(this.apiUrl, { params: httpParams });
  }

  getTransaction(id: string): Observable<ApiResponse<StockTransaction>> {
    return this.http.get<ApiResponse<StockTransaction>>(`${this.apiUrl}/${id}`);
  }

  createTransaction(transaction: TransactionCreate): Observable<ApiResponse<StockTransaction>> {
    return this.http.post<ApiResponse<StockTransaction>>(this.apiUrl, transaction);
  }

  updateTransaction(id: string, transaction: TransactionUpdate): Observable<ApiResponse<StockTransaction>> {
    return this.http.put<ApiResponse<StockTransaction>>(`${this.apiUrl}/${id}`, transaction);
  }

  deleteTransaction(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }

  getTransactionsByItem(itemId: string): Observable<ApiResponse<StockTransaction[]>> {
    return this.http.get<ApiResponse<StockTransaction[]>>(`${this.apiUrl}/item/${itemId}`);
  }

  getTransactionsByUser(userId: string): Observable<ApiResponse<StockTransaction[]>> {
    return this.http.get<ApiResponse<StockTransaction[]>>(`${this.apiUrl}/user/${userId}`);
  }

  getTransactionSummary(params: { start_date?: string; end_date?: string; item_id?: string } = {}): Observable<ApiResponse<any>> {
    let httpParams = new HttpParams();
    
    Object.keys(params).forEach(key => {
      if (params[key as keyof typeof params] !== undefined && params[key as keyof typeof params] !== null) {
        httpParams = httpParams.set(key, params[key as keyof typeof params]!.toString());
      }
    });

    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/summary`, { params: httpParams });
  }

  bulkCreateTransactions(transactions: TransactionCreate[]): Observable<ApiResponse<StockTransaction[]>> {
    return this.http.post<ApiResponse<StockTransaction[]>>(`${this.apiUrl}/bulk`, { transactions });
  }
}
