import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { AgentRoutingModule } from './agent-routing.module';
import { ComponentsModule } from '../../components/components.module';

import { DashboardComponent } from './dashboard/dashboard.component';
import { CvBuilderComponent } from './cv-builder/cv-builder.component';
import { DocumentHistoryComponent } from './document-history/document-history.component';
import { StatsComponent } from './stats/stats.component';
import { LetterBuilderComponent } from './letter-builder/letter-builder.component';
import { JobsComponent } from './jobs/jobs.component';
import { ApplicationsComponent } from './applications/applications.component';
import { SavedJobsComponent } from './saved-jobs/saved-jobs.component';
import { ProfileComponent } from './profile/profile.component';

@NgModule({
  declarations: [
    DashboardComponent,
    CvBuilderComponent,
    DocumentHistoryComponent,
    StatsComponent,
    LetterBuilderComponent,
    JobsComponent,
    ApplicationsComponent,
    SavedJobsComponent,
    ProfileComponent,
  ],
  imports: [
    CommonModule,
    AgentRoutingModule,
    FormsModule,
    TranslateModule,
    ComponentsModule,
    ReactiveFormsModule,
  ]
})
export class AgentModule { }
