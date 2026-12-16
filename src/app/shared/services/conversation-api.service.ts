import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environments';
import { ApiMessageItem, MessageSendResponse } from '../models/conversation';

export interface ApiConversation {
  id: string;
  title?: string | null;
  message_count?: number;
  created_at?: string;
  updated_at?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ConversationApiService {
  private readonly baseUrl = `${environment.apiUrl}api/conversations`;

  constructor(private http: HttpClient) {}

  createConversation(title?: string): Observable<ApiConversation> {
    const body = title && title.trim() ? { title: title.trim() } : {};
    return this.http.post<ApiConversation>(this.baseUrl, body);
  }

  listConversations(limit = 50, offset = 0): Observable<ApiConversation[]> {
    const params = new HttpParams()
      .set('limit', String(limit))
      .set('offset', String(offset));
    return this.http.get<any>(this.baseUrl, { params }).pipe(
      map(res => {
        if (Array.isArray(res)) return res;
        if (Array.isArray(res?.conversations)) return res.conversations;
        if (Array.isArray(res?.items)) return res.items;
        return [];
      })
    );
  }

  getConversation(id: string): Observable<ApiConversation> {
    return this.http.get<ApiConversation>(`${this.baseUrl}/${encodeURIComponent(id)}`);
  }

  deleteConversation(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${encodeURIComponent(id)}`);
  }

  listMessages(id: string, limit = 100, offset = 0): Observable<ApiMessageItem[]> {
    const params = new HttpParams()
      .set('limit', String(limit))
      .set('offset', String(offset));
    return this.http.get<any>(`${this.baseUrl}/${encodeURIComponent(id)}/messages`, { params }).pipe(
      map(res => {
        if (Array.isArray(res)) return res;
        if (Array.isArray(res?.messages)) return res.messages;
        if (Array.isArray(res?.items)) return res.items;
        return [];
      })
    );
  }

  sendMessage(id: string, content: string): Observable<MessageSendResponse> {
    return this.http.post<MessageSendResponse>(
      `${this.baseUrl}/${encodeURIComponent(id)}/messages`,
      { content }
    );
  }
}
