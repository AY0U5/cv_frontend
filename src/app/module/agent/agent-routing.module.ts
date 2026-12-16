import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { StatsComponent } from './stats/stats.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { CvBuilderComponent } from './cv-builder/cv-builder.component';
import { DocumentHistoryComponent } from './document-history/document-history.component';
import { LetterBuilderComponent } from './letter-builder/letter-builder.component';
import { JobsComponent } from './jobs/jobs.component';
import { ApplicationsComponent } from './applications/applications.component';
import { SavedJobsComponent } from './saved-jobs/saved-jobs.component';
import { ProfileComponent } from './profile/profile.component';
import { authGuard } from '../../security/guards/auth.guard';

const routes: Routes = [
  { path: '', component: StatsComponent, canActivate: [authGuard] },
  { path: 'chat', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'cv-builder', component: CvBuilderComponent, canActivate: [authGuard] },
  { path: 'letter-builder', component: LetterBuilderComponent, canActivate: [authGuard] },
  { path: 'documents', component: DocumentHistoryComponent, canActivate: [authGuard] },
  { path: 'jobs', component: JobsComponent, canActivate: [authGuard] },
  { path: 'applications', component: ApplicationsComponent, canActivate: [authGuard] },
  { path: 'saved-jobs', component: SavedJobsComponent, canActivate: [authGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AgentRoutingModule { }
