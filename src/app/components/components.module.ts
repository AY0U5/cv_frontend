import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from './sidebar/sidebar.component';
import {TranslateModule} from "@ngx-translate/core";
import { ChatComponent } from './chat/chat.component';
import {FormsModule} from "@angular/forms";
import { JobCarouselComponent } from './job-carousel/job-carousel.component';
import {RouterLink, RouterLinkActive} from "@angular/router";



@NgModule({
  declarations: [
    SidebarComponent,
    ChatComponent,
    JobCarouselComponent
  ],
  exports: [
    SidebarComponent,
    JobCarouselComponent,
    ChatComponent
  ],
  imports: [
    CommonModule,
    TranslateModule,
    FormsModule,
    RouterLink,
    RouterLinkActive
  ]
})
export class ComponentsModule { }
