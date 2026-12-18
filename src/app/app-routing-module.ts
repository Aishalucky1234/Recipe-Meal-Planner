
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { Home } from './pages/home/home';
import { Register } from './pages/register/register';
import { Login } from './pages/login/login';
import { Profile } from './pages/profile/profile';
import { Users } from './pages/users/users';

import { RecipeList } from './pages/recipe-list/recipe-list';
import { RecipeForm } from './pages/recipe-form/recipe-form';
import { RecipeDetails } from './pages/recipe-details/recipe-details';
import { RecipeDiscovery } from './pages/recipe-discovery/recipe-discovery';

const routes: Routes = [
  { path: 'home', component: Home },
  { path: 'register', component: Register },
  { path: 'login', component: Login },
  { path: 'profile', component: Profile },
  { path: 'users', component: Users },

  // Recipe management
  { path: 'my-recipes', component: RecipeList },
  { path: 'recipes/new', component: RecipeForm },
  { path: 'recipes/edit/:id', component: RecipeForm },
  { path: 'recipes/:id', component: RecipeDetails },

  // Recipe discovery
  { path: 'discover-recipes', component: RecipeDiscovery },

  { path: '', redirectTo: 'home', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
