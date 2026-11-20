
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CommunityFeed } from './community/community-feed/community-feed';

const routes: Routes = [
  { path: 'community', component: CommunityFeed }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
