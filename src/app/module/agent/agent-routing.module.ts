import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {DashboardComponent} from "./dashboard/dashboard.component";
import {CvBuilderComponent} from "./cv-builder/cv-builder.component";

const routes: Routes = [
  {path:'' , component: DashboardComponent},
  {path:'cv-builder' , component: CvBuilderComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AgentRoutingModule { }
