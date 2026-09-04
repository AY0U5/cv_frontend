import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {path:'', loadChildren: () => import('./public/public.module').then(m => m.PublicModule)},
  {path:'agent' , loadChildren:()=> import('./module/agent/agent.module').then(m=>m.AgentModule)},
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
