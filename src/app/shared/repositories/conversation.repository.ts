import { Observable } from 'rxjs';
import { Conversation } from '../models/conversation';

/**
 * Storage abstraction for conversation history.
 * Allows seamless replacement of LocalStorage with a REST API backend later
 * without altering any UI components.
 */
export interface ConversationRepository {
  getConversations(): Observable<Conversation[]>;
  getConversation(id: string): Observable<Conversation | null>;
  saveConversation(conversation: Conversation): Observable<Conversation>;
  deleteConversation(id: string): Observable<boolean>;
  clearAll(): Observable<boolean>;
}
