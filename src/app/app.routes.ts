import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { ToolWorkspaceComponent } from './features/tool-workspace/tool-workspace.component';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    title: 'PDF Tools — Every tool you need',
  },
  {
    path: 'tool/:toolId',
    component: ToolWorkspaceComponent,
    title: 'PDF Tool Workspace',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
