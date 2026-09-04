import { Component, ElementRef, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import {GenerateCvResponse} from "../../shared/models/generate-cv-response";
import {JobSearchService} from "../../shared/services/job-search.service";
import {Context} from "node:vm";

interface Message { role: 'user' | 'assistant'; content: string; cvData?: GenerateCvResponse; }

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html'
})
export class ChatComponent implements OnInit {
  @ViewChild('chatContainer') private chatContainer!: ElementRef;
  @Output() readyForJobs = new EventEmitter<any>();

  messages: Message[] = [];
  userInput: string = '';
  currentContext: any = {};
  isLoadingChat: boolean = false;
  showScrollBottomButton: boolean = false;

  constructor(
    private jobSearchService: JobSearchService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    //this.messages.push({ role: 'assistant', content: 'Bonjour ! Quel type de poste ou stage recherchez-vous aujourd\'hui ?' });
  }

  autoResizeInput(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
  }

  onChatScroll(): void {
    if (!this.chatContainer) return;
    const element = this.chatContainer.nativeElement;
    const distanceFromBottom = element.scrollHeight - element.scrollTop - element.clientHeight;
    this.showScrollBottomButton = distanceFromBottom > 100;
  }

  scrollToBottomSmooth(): void {
    setTimeout(() => {
      this.chatContainer?.nativeElement.scrollTo({ top: this.chatContainer.nativeElement.scrollHeight, behavior: 'smooth' });
    }, 100);
  }

  formatMessageContent(content: string): SafeHtml {
    if (!content) return '';
    const urlPattern = /(\b(https?|ftp|file):\/\/[-A-Z0-9+&@#\/%?=~_|!:,.;]*[-A-Z0-9+&@#\/%=~_|])/ig;
    const formatted = content.replace(urlPattern, '<a href="$1" target="_blank" class="underline font-semibold text-sky-500 hover:text-sky-400">$1</a>').replace(/\n/g, '<br>');
    return this.sanitizer.bypassSecurityTrustHtml(formatted);
  }

  sendMessage(): void {
    if (!this.userInput.trim() || this.isLoadingChat) return;

    this.messages.push({ role: 'user', content: this.userInput.trim() });
    this.userInput = '';

    setTimeout(() => {
      const textarea = document.querySelector('textarea');
      if (textarea) textarea.style.height = 'auto';
    }, 0);

    this.isLoadingChat = true;
    this.scrollToBottomSmooth();

    const payload = { messages: this.messages, context: this.currentContext };

    this.jobSearchService.getContext(payload).subscribe({
      next: (res) => {
        this.isLoadingChat = false;
        this.currentContext = res.context || {};

        if (res.clarifying_question) {
          this.messages.push({ role: 'assistant', content: res.clarifying_question });
        }
        this.scrollToBottomSmooth();

        if (res.ready) {
          this.readyForJobs.emit(this.currentContext);
        }
      },
      error: () => {
        this.isLoadingChat = false;
        this.messages.push({ role: 'assistant', content: 'Désolé, une erreur s\'est produite.' });
        this.scrollToBottomSmooth();
      }
    });
  }
}
