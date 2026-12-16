import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { SharedIconsModule } from '../shared/shared-icons.module';

import { SidebarComponent } from './sidebar/sidebar.component';
import { ChatComponent } from './chat/chat.component';
import { JobCarouselComponent } from './job-carousel/job-carousel.component';
import { ToastComponent } from './toast/toast.component';
import { ConversationHistoryComponent } from './conversation-history/conversation-history.component';
import { PageHeaderComponent } from './page-header/page-header.component';
import { ConfirmDialogComponent } from './confirm-dialog/confirm-dialog.component';

@NgModule({
  declarations: [
    SidebarComponent,
    ChatComponent,
    JobCarouselComponent,
    ToastComponent,
    ConversationHistoryComponent,
    PageHeaderComponent,
    ConfirmDialogComponent,
  ],
  exports: [
    SidebarComponent,
    ChatComponent,
    JobCarouselComponent,
    ToastComponent,
    ConversationHistoryComponent,
    PageHeaderComponent,
    ConfirmDialogComponent,
    SharedIconsModule,
  ],
  imports: [
    CommonModule,
    TranslateModule,
    FormsModule,
    RouterLink,
    RouterLinkActive,
    SharedIconsModule,
  ]
})
export class ComponentsModule { }
