import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Conversation } from '../../shared/models/conversation';
import { ConversationStateService } from '../../shared/services/conversation-state.service';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-conversation-history',
  templateUrl: './conversation-history.component.html'
})
export class ConversationHistoryComponent implements OnInit {
  @Input() isOpen: boolean = false;
  @Output() close = new EventEmitter<void>();

  searchQuery: string = '';

  // Single conversation delete dialog state
  conversationToDelete: Conversation | null = null;
  isDeletingSingle: boolean = false;

  // Delete all conversations dialog state
  showDeleteAllDialog: boolean = false;
  isDeletingAll: boolean = false;

  constructor(
    public convState: ConversationStateService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.convState.loadConversations().subscribe();
  }

  refreshHistory(): void {
    this.convState.loadConversations().subscribe();
  }

  onSearchChange(): void {
    this.convState.setSearchQuery(this.searchQuery);
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.convState.setSearchQuery('');
  }

  onSelectConversation(conv: Conversation): void {
    this.convState.selectConversation(conv.id);
    this.close.emit();
  }

  onNewConversation(): void {
    this.convState.startNewConversation();
    this.close.emit();
  }

  // --- Individual conversation deletion ---
  promptDelete(conv: Conversation, event: Event): void {
    event.stopPropagation();
    this.conversationToDelete = conv;
  }

  confirmDelete(event?: Event): void {
    if (event) event.stopPropagation();
    if (this.isDeletingSingle || !this.conversationToDelete) return;
    this.isDeletingSingle = true;

    const id = this.conversationToDelete.id;
    this.convState.deleteConversation(id).subscribe({
      next: () => {
        this.isDeletingSingle = false;
        this.conversationToDelete = null;
      },
      error: () => {
        this.isDeletingSingle = false;
        this.conversationToDelete = null;
        this.toast.error('Failed to delete conversation.');
      }
    });
  }

  cancelDelete(event?: Event): void {
    if (event) event.stopPropagation();
    if (this.isDeletingSingle) return;
    this.conversationToDelete = null;
  }

  // --- Delete all conversations ---
  openDeleteAllDialog(event?: Event): void {
    if (event) event.stopPropagation();
    this.showDeleteAllDialog = true;
  }

  cancelDeleteAll(event?: Event): void {
    if (event) event.stopPropagation();
    if (this.isDeletingAll) return;
    this.showDeleteAllDialog = false;
  }

  confirmDeleteAll(event?: Event): void {
    if (event) event.stopPropagation();
    if (this.isDeletingAll) return;
    this.isDeletingAll = true;

    this.convState.clearAllConversations().subscribe({
      next: () => {
        this.isDeletingAll = false;
        this.showDeleteAllDialog = false;
      },
      error: () => {
        this.isDeletingAll = false;
        this.showDeleteAllDialog = false;
        this.toast.error('Failed to delete all conversations.');
      }
    });
  }

  getMessageCount(conv: Conversation): number {
    return conv.messages?.length ? conv.messages.length : (conv.messageCount || 0);
  }

  formatDate(isoString: string): string {
    if (!isoString) return '';
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }
}
