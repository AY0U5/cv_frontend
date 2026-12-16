import { Component, ElementRef, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import {
  ChatMessage,
  Conversation,
  RecommendedAction,
  SelectedJob
} from '../../shared/models/conversation';
import { ConversationStateService } from '../../shared/services/conversation-state.service';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html'
})
export class ChatComponent implements OnInit, OnDestroy {
  @ViewChild('chatContainer') private chatContainer!: ElementRef;
  @ViewChild('chatInput') private chatInput?: ElementRef<HTMLTextAreaElement>;
  @Output() jobsFound = new EventEmitter<SelectedJob[]>();
  @Output() applicationsUpdated = new EventEmitter<void>();
  @Output() toggleHistory = new EventEmitter<void>();

  messages: ChatMessage[] = [];
  userInput: string = '';
  pendingUserText: string | null = null;
  lastFailedPrompt: string | null = null;
  sendError: string | null = null;
  isLoadingChat: boolean = false;
  showScrollBottomButton: boolean = false;
  activeConversation: Conversation | null = null;

  private activeConvSub?: Subscription;

  constructor(
    private sanitizer: DomSanitizer,
    public convState: ConversationStateService
  ) {}

  ngOnInit(): void {
    this.activeConvSub = this.convState.activeConversation$.subscribe(conv => {
      this.activeConversation = conv;
      this.sendError = null;
      this.lastFailedPrompt = null;
      if (conv) {
        this.messages = conv.messages || [];
        this.scrollToBottomSmooth();
      } else {
        this.messages = [];
      }
    });
  }

  ngOnDestroy(): void {
    if (this.activeConvSub) {
      this.activeConvSub.unsubscribe();
    }
  }

  startNewChat(): void {
    this.pendingUserText = null;
    this.sendError = null;
    this.lastFailedPrompt = null;
    this.convState.startNewConversation();
  }

  refreshConversation(): void {
    if (this.activeConversation?.id) {
      this.convState.fetchMessagesForConversation(this.activeConversation.id).subscribe();
    }
  }

  autoResizeInput(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
  }

  onEnterKey(event: Event): void {
    const kbEvent = event as KeyboardEvent;
    if (!kbEvent.shiftKey) {
      kbEvent.preventDefault();
      this.sendMessage();
    }
  }

  onChatScroll(): void {
    if (!this.chatContainer) return;
    const element = this.chatContainer.nativeElement;
    const distanceFromBottom = element.scrollHeight - element.scrollTop - element.clientHeight;
    this.showScrollBottomButton = distanceFromBottom > 100;
  }

  scrollToBottomSmooth(): void {
    setTimeout(() => {
      const el = this.chatContainer?.nativeElement;
      if (el) {
        el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
      }
    }, 80);
  }

  formatMessageContent(content: string): SafeHtml {
    if (!content) return '';
    const escaped = content
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    const urlPattern = /(\b(https?|ftp):\/\/[-A-Z0-9+&@#/%?=~_|!:,.;]*[-A-Z0-9+&@#/%=~_|])/ig;
    const formatted = escaped
      .replace(urlPattern, '<a href="$1" target="_blank" rel="noopener" class="underline font-semibold text-indigo-500 hover:text-indigo-400">$1</a>')
      .replace(/\n/g, '<br>');
    return this.sanitizer.bypassSecurityTrustHtml(formatted);
  }

  sendMessage(overrideText?: string): void {
    const text = (overrideText !== undefined ? overrideText : this.userInput).trim();
    if (!text || this.isLoadingChat) return;

    if (text.length > 8000) {
      this.sendError = 'Message exceeds the 8,000 character limit.';
      return;
    }

    if (overrideText === undefined) {
      this.userInput = '';
      setTimeout(() => {
        if (this.chatInput?.nativeElement) {
          this.chatInput.nativeElement.style.height = 'auto';
        }
      }, 0);
    }

    this.pendingUserText = text;
    this.sendError = null;
    this.lastFailedPrompt = null;
    this.isLoadingChat = true;
    this.scrollToBottomSmooth();

    this.convState.sendMessage(text).subscribe({
      next: (res) => {
        this.isLoadingChat = false;
        this.pendingUserText = null;
        this.scrollToBottomSmooth();

        if (res.jobs_found && res.jobs_found.length > 0) {
          this.jobsFound.emit(res.jobs_found);
        }
        if (res.applications && res.applications.length > 0) {
          this.applicationsUpdated.emit();
        }
      },
      error: (err) => {
        this.isLoadingChat = false;
        this.pendingUserText = null;
        this.lastFailedPrompt = text;
        this.sendError = this.resolveSendError(err);
        this.scrollToBottomSmooth();
      }
    });
  }

  retryLastMessage(): void {
    if (!this.lastFailedPrompt || this.isLoadingChat) return;
    this.sendMessage(this.lastFailedPrompt);
  }

  confirmPendingApply(msg: ChatMessage): void {
    this.convState.dismissPendingConfirmation(msg.id);
    this.sendMessage('oui');
  }

  cancelPendingApply(msg: ChatMessage): void {
    this.convState.dismissPendingConfirmation(msg.id);
  }

  confirmSkillAction(action: RecommendedAction, accepted: boolean): void {
    if (!action.skill) return;
    const reply = accepted
      ? `Oui, j'utilise ${action.skill}.`
      : `Non, je n'utilise pas ${action.skill}.`;
    this.sendMessage(reply);
  }

  focusReplyInput(prefill?: string): void {
    if (prefill && !this.userInput) {
      this.userInput = prefill;
    }
    setTimeout(() => this.chatInput?.nativeElement?.focus(), 0);
  }

  private resolveSendError(err: any): string {
    const serverMessage = err?.error?.message || err?.error?.detail;
    switch (err?.status) {
      case 429:
        return 'Too many AI requests right now. Your message was saved — please retry in a moment.';
      case 503:
        return 'AI service is temporarily unavailable. Your message was saved in your conversation.';
      case 401:
        return 'Session expired. Please sign in again.';
      default:
        return serverMessage || 'Unable to get a response from the AI assistant. Please try again.';
    }
  }
}
