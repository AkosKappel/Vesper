import { Routes } from '@angular/router';
import { Tonight } from './tonight/tonight';

export const routes: Routes = [
  { path: '', component: Tonight },
  { path: '**', redirectTo: '' },
];
