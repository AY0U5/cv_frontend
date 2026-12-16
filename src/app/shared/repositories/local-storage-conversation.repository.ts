import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, of } from 'rxjs';
import { Conversation } from '../models/conversation';
import { ConversationRepository } from './conversation.repository';

const STORAGE_KEY = 'cvcraft_ai_conversations';
const ACTIVE_CONV_KEY = 'cvcraft_ai_active_conversation_id';

@Injectable({
  providedIn: 'root'
})
export class LocalStorageConversationRepository implements ConversationRepository {
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  getConversations(): Observable<Conversation[]> {
    if (!this.isBrowser) return of([]);
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return of([]);
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        const validList: Conversation[] = parsed
          .filter((c: any) => c && typeof c === 'object' && typeof c.id === 'string')
          .map((c: any) => ({
            id: c.id,
            title: typeof c.title === 'string' && c.title.trim() ? c.title : 'New Conversation',
            createdAt: typeof c.createdAt === 'string' ? c.createdAt : new Date().toISOString(),
            updatedAt: typeof c.updatedAt === 'string' ? c.updatedAt : new Date().toISOString(),
            messages: Array.isArray(c.messages) ? c.messages : [],
            context: c.context || {}
          }));
        validList.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
        return of(validList);
      }
      return of([]);
    } catch (e) {
      console.error('Failed to load conversations from localStorage:', e);
      return of([]);
    }
  }

  getConversation(id: string): Observable<Conversation | null> {
    if (!this.isBrowser || !id) return of(null);
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return of(null);
      const parsed = JSON.parse(data);
      if (!Array.isArray(parsed)) return of(null);
      const found = parsed.find((c: any) => c && c.id === id) || null;
      if (found) {
        return of({
          id: found.id,
          title: typeof found.title === 'string' ? found.title : 'New Conversation',
          createdAt: found.createdAt || new Date().toISOString(),
          updatedAt: found.updatedAt || new Date().toISOString(),
          messages: Array.isArray(found.messages) ? found.messages : [],
          context: found.context || {}
        });
      }
      return of(null);
    } catch (e) {
      console.error('Failed to get conversation by id from localStorage:', e);
      return of(null);
    }
  }

  saveConversation(conversation: Conversation): Observable<Conversation> {
    if (!this.isBrowser) return of(conversation);
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      let list: Conversation[] = [];
      if (data) {
        try {
          const parsed = JSON.parse(data);
          if (Array.isArray(parsed)) {
            list = parsed.filter((c: any) => c && typeof c === 'object' && typeof c.id === 'string');
          }
        } catch {
          list = [];
        }
      }

      const existingIndex = list.findIndex(c => c.id === conversation.id);
      if (existingIndex >= 0) {
        list[existingIndex] = conversation;
      } else {
        list.unshift(conversation);
      }

      // Sort by updatedAt descending
      list.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      return of(conversation);
    } catch (e) {
      console.error('Failed to save conversation to localStorage:', e);
      return of(conversation);
    }
  }

  deleteConversation(id: string): Observable<boolean> {
    if (!this.isBrowser || !id) return of(false);
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return of(true);
      let list: Conversation[] = [];
      try {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) {
          list = parsed.filter((c: any) => c && typeof c === 'object' && typeof c.id === 'string');
        }
      } catch {
        list = [];
      }

      const remaining = list.filter(c => c.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(remaining));

      const activeId = this.getActiveConversationId();
      if (activeId === id) {
        if (remaining.length > 0) {
          this.setActiveConversationId(remaining[0].id);
        } else {
          this.setActiveConversationId(null);
        }
      }

      return of(true);
    } catch (e) {
      console.error('Failed to delete conversation from localStorage:', e);
      return of(false);
    }
  }

  clearAll(): Observable<boolean> {
    if (!this.isBrowser) return of(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(ACTIVE_CONV_KEY);
      return of(true);
    } catch (e) {
      console.error('Failed to clear conversations from localStorage:', e);
      return of(false);
    }
  }

  getActiveConversationId(): string | null {
    if (!this.isBrowser) return null;
    try {
      return localStorage.getItem(ACTIVE_CONV_KEY);
    } catch {
      return null;
    }
  }

  setActiveConversationId(id: string | null): void {
    if (!this.isBrowser) return;
    try {
      if (id) {
        localStorage.setItem(ACTIVE_CONV_KEY, id);
      } else {
        localStorage.removeItem(ACTIVE_CONV_KEY);
      }
    } catch (e) {
      console.error('Failed to persist active conversation id:', e);
    }
  }
}
