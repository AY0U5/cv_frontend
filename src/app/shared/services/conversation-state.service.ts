import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable, forkJoin, of, throwError } from 'rxjs';
import { catchError, finalize, map, switchMap, tap } from 'rxjs/operators';
import {
  ApiMessageItem,
  ChatMessage,
  Conversation,
  MessageSendResponse
} from '../models/conversation';
import { ApiConversation, ConversationApiService } from './conversation-api.service';

const ACTIVE_CONV_KEY = 'cvcraft_ai_active_conversation_id';

@Injectable({
  providedIn: 'root'
})
export class ConversationStateService {
  private readonly isBrowser: boolean;

  private conversationsSubject = new BehaviorSubject<Conversation[]>([]);
  public conversations$ = this.conversationsSubject.asObservable();

  private activeConversationIdSubject = new BehaviorSubject<string | null>(null);
  public activeConversationId$ = this.activeConversationIdSubject.asObservable();

  private activeConversationSubject = new BehaviorSubject<Conversation | null>(null);
  public activeConversation$ = this.activeConversationSubject.asObservable();

  private searchQuerySubject = new BehaviorSubject<string>('');
  public searchQuery$ = this.searchQuerySubject.asObservable();

  private isLoadingListSubject = new BehaviorSubject<boolean>(false);
  public isLoadingList$ = this.isLoadingListSubject.asObservable();

  private isLoadingMessagesSubject = new BehaviorSubject<boolean>(false);
  public isLoadingMessages$ = this.isLoadingMessagesSubject.asObservable();

  public filteredConversations$ = this.conversations$.pipe(
    map(list => {
      const q = this.searchQuerySubject.value.trim().toLowerCase();
      if (!q) return list;
      return list.filter(conv => {
        const titleMatch = (conv.title || '').toLowerCase().includes(q);
        const messageMatch = conv.messages.some(m => (m.content || '').toLowerCase().includes(q));
        return titleMatch || messageMatch;
      });
    })
  );

  constructor(
    private api: ConversationApiService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    if (this.isBrowser && this.hasAuthToken()) {
      this.loadConversations().subscribe();
    }
  }

  private hasAuthToken(): boolean {
    if (!this.isBrowser) return false;
    try {
      return !!localStorage.getItem('access_token');
    } catch {
      return false;
    }
  }

  private getSavedActiveId(): string | null {
    if (!this.isBrowser) return null;
    try {
      return localStorage.getItem(ACTIVE_CONV_KEY);
    } catch {
      return null;
    }
  }

  private setSavedActiveId(id: string | null): void {
    if (!this.isBrowser) return;
    try {
      if (id) {
        localStorage.setItem(ACTIVE_CONV_KEY, id);
      } else {
        localStorage.removeItem(ACTIVE_CONV_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }

  public init(): void {
    this.loadConversations().subscribe();
  }

  public loadConversations(): Observable<Conversation[]> {
    this.isLoadingListSubject.next(true);
    const existingById = new Map(this.conversationsSubject.value.map(c => [c.id, c]));

    return this.api.listConversations(50, 0).pipe(
      map(apiList => apiList.map(item => this.mapApiConversation(item, existingById.get(item.id)))),
      map(list => this.sortConversations(list)),
      tap(list => {
        this.conversationsSubject.next(list);

        const currentActiveId = this.activeConversationIdSubject.value || this.getSavedActiveId();
        if (currentActiveId && list.some(c => c.id === currentActiveId)) {
          this.selectConversation(currentActiveId);
        } else if (list.length > 0) {
          this.selectConversation(list[0].id);
        } else {
          this.activeConversationIdSubject.next(null);
          this.activeConversationSubject.next(null);
          this.setSavedActiveId(null);
        }
      }),
      catchError(err => {
        console.error('Failed to load conversations from database:', err);
        return of(this.conversationsSubject.value);
      }),
      finalize(() => this.isLoadingListSubject.next(false))
    );
  }

  setSearchQuery(query: string): void {
    this.searchQuerySubject.next(query);
    this.conversationsSubject.next(this.conversationsSubject.value);
  }

  createConversation(title?: string): Observable<Conversation> {
    return this.api.createConversation(title).pipe(
      map(apiConv => ({
        id: apiConv.id,
        title: apiConv.title?.trim() || title?.trim() || 'New Conversation',
        createdAt: apiConv.created_at || new Date().toISOString(),
        updatedAt: apiConv.updated_at || apiConv.created_at || new Date().toISOString(),
        messageCount: apiConv.message_count ?? 0,
        messagesLoaded: true,
        messages: [],
        context: {}
      })),
      tap(newConv => {
        const updatedList = this.sortConversations([newConv, ...this.conversationsSubject.value]);
        this.conversationsSubject.next(updatedList);
        this.activeConversationIdSubject.next(newConv.id);
        this.activeConversationSubject.next(newConv);
        this.setSavedActiveId(newConv.id);
      })
    );
  }

  startNewConversation(): void {
    this.activeConversationIdSubject.next(null);
    this.activeConversationSubject.next(null);
    this.setSavedActiveId(null);
  }

  selectConversation(id: string | null): void {
    if (!id) {
      this.activeConversationIdSubject.next(null);
      this.activeConversationSubject.next(null);
      this.setSavedActiveId(null);
      return;
    }

    const found = this.conversationsSubject.value.find(c => c.id === id) || null;
    this.activeConversationIdSubject.next(id);
    this.activeConversationSubject.next(found);
    this.setSavedActiveId(id);

    if (found && !found.messagesLoaded) {
      this.fetchMessagesForConversation(id).subscribe();
    }
  }

  fetchMessagesForConversation(id: string): Observable<ChatMessage[]> {
    this.isLoadingMessagesSubject.next(true);
    return this.api.listMessages(id, 100, 0).pipe(
      map(items => items.map(m => this.mapApiMessage(m))),
      tap(messages => {
        this.updateConversationInStore(id, conv => {
          // Preserve any transient rich payload metadata attached to matching message IDs
          const existingById = new Map(conv.messages.map(m => [m.id, m]));
          const merged = messages.map(m => {
            const prev = existingById.get(m.id);
            return prev ? { ...prev, ...m } : m;
          });
          return {
            ...conv,
            messages: merged,
            messageCount: merged.length,
            messagesLoaded: true
          };
        });
      }),
      catchError(err => {
        console.error(`Failed to load messages for conversation ${id}:`, err);
        return of([]);
      }),
      finalize(() => this.isLoadingMessagesSubject.next(false))
    );
  }

  sendMessage(content: string): Observable<MessageSendResponse> {
    const cleanContent = content.trim();
    if (!cleanContent) {
      return throwError(() => new Error('Message content cannot be empty.'));
    }

    const active = this.activeConversationSubject.value;
    const ensureConversation$: Observable<Conversation> = active
      ? of(active)
      : this.createConversation(this.generateTitleFromPrompt(cleanContent));

    let targetConversationId = active?.id || '';

    return ensureConversation$.pipe(
      tap(conv => {
        targetConversationId = conv.id;
      }),
      switchMap(conv =>
        this.api.sendMessage(conv.id, cleanContent).pipe(
          tap(res => this.applySendResponse(conv.id, res)),
          catchError(err => {
            // Backend persists user_message even if LLM fails (429 / 503) — reload from DB so nothing is lost
            if (targetConversationId) {
              this.fetchMessagesForConversation(targetConversationId).subscribe();
            }
            return throwError(() => err);
          })
        )
      )
    );
  }

  dismissPendingConfirmation(messageId: string): void {
    const active = this.activeConversationSubject.value;
    if (!active) return;
    this.updateConversationInStore(active.id, conv => ({
      ...conv,
      messages: conv.messages.map(m =>
        m.id === messageId ? { ...m, pending_dismissed: true } : m
      )
    }));
  }

  deleteConversation(id: string): Observable<boolean> {
    return this.api.deleteConversation(id).pipe(
      map(() => true),
      tap(() => {
        const remaining = this.conversationsSubject.value.filter(c => c.id !== id);
        this.conversationsSubject.next(remaining);

        if (this.activeConversationIdSubject.value === id) {
          if (remaining.length > 0) {
            this.selectConversation(remaining[0].id);
          } else {
            this.selectConversation(null);
          }
        }
      })
    );
  }

  clearAllConversations(): Observable<boolean> {
    const list = this.conversationsSubject.value;
    if (list.length === 0) {
      this.selectConversation(null);
      return of(true);
    }

    return forkJoin(list.map(c => this.api.deleteConversation(c.id))).pipe(
      map(() => true),
      tap(() => {
        this.conversationsSubject.next([]);
        this.activeConversationIdSubject.next(null);
        this.activeConversationSubject.next(null);
        this.searchQuerySubject.next('');
        this.setSavedActiveId(null);
      })
    );
  }

  private applySendResponse(conversationId: string, res: MessageSendResponse): void {
    const now = new Date().toISOString();
    const userMsg: ChatMessage = this.mapApiMessage(res.user_message);
    const assistantMsg: ChatMessage = {
      ...this.mapApiMessage(res.assistant_message),
      document: res.document ?? null,
      recommended_actions: res.recommended_actions || [],
      jobs_found: res.jobs_found || [],
      applications: res.applications || [],
      pending_confirmation: res.pending_confirmation ?? null
    };

    this.updateConversationInStore(conversationId, conv => {
      const existingIds = new Set(conv.messages.map(m => m.id));
      const nextMessages = [...conv.messages];
      if (!existingIds.has(userMsg.id)) nextMessages.push(userMsg);
      if (!existingIds.has(assistantMsg.id)) nextMessages.push(assistantMsg);

      const updatedTitle =
        !conv.title || conv.title === 'New Conversation'
          ? this.generateTitleFromPrompt(userMsg.content)
          : conv.title;

      return {
        ...conv,
        title: updatedTitle,
        updatedAt: assistantMsg.timestamp || now,
        messageCount: nextMessages.length,
        messagesLoaded: true,
        messages: nextMessages
      };
    });
  }

  private updateConversationInStore(
    id: string,
    updater: (conv: Conversation) => Conversation
  ): void {
    const updatedList = this.sortConversations(
      this.conversationsSubject.value.map(c => (c.id === id ? updater(c) : c))
    );
    this.conversationsSubject.next(updatedList);

    if (this.activeConversationIdSubject.value === id) {
      const updatedActive = updatedList.find(c => c.id === id) || null;
      this.activeConversationSubject.next(updatedActive);
    }
  }

  private mapApiConversation(item: ApiConversation, existing?: Conversation): Conversation {
    return {
      id: item.id,
      title: item.title?.trim() || existing?.title || 'New Conversation',
      createdAt: item.created_at || existing?.createdAt || new Date().toISOString(),
      updatedAt: item.updated_at || item.created_at || existing?.updatedAt || new Date().toISOString(),
      messageCount: item.message_count ?? existing?.messageCount ?? existing?.messages.length ?? 0,
      messagesLoaded: existing?.messagesLoaded ?? false,
      messages: existing?.messages ?? [],
      context: existing?.context ?? {}
    };
  }

  private mapApiMessage(item: ApiMessageItem): ChatMessage {
    return {
      id: item.id,
      role: item.role,
      content: item.content,
      timestamp: item.created_at || new Date().toISOString()
    };
  }

  private sortConversations(list: Conversation[]): Conversation[] {
    return [...list].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  private generateTitleFromPrompt(text: string): string {
    const trimmed = text.trim();
    if (!trimmed) return 'New Conversation';
    const singleLine = trimmed.replace(/[\r\n]+/g, ' ');
    if (singleLine.length <= 45) return singleLine;
    return singleLine.substring(0, 42).trim() + '...';
  }
}
