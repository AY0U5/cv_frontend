import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AgentRoutingModule } from './agent-routing.module';
import { DashboardComponent } from './dashboard/dashboard.component';
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {TranslateModule} from "@ngx-translate/core";
import {ComponentsModule} from "../../components/components.module";
import { CvBuilderComponent } from './cv-builder/cv-builder.component';


@NgModule({
  declarations: [
    DashboardComponent,
    CvBuilderComponent
  ],
  imports: [
    CommonModule,
    AgentRoutingModule,
    FormsModule,
    TranslateModule,
    ComponentsModule,
    ReactiveFormsModule
  ]
})
export class AgentModule { }
