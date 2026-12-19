
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { CommunityFeed } from './community/community-feed/community-feed';

import { Home } from './pages/home/home';
import { Register } from './pages/register/register';
import { Login } from './pages/login/login';
import { Profile } from './pages/profile/profile';
import { Users } from './pages/users/users';

import { RecipeList } from './pages/recipe-list/recipe-list';
import { RecipeForm } from './pages/recipe-form/recipe-form';
import { RecipeDetails } from './pages/recipe-details/recipe-details';
import { RecipeDiscovery } from './pages/recipe-discovery/recipe-discovery';
import { FollowingFeed } from './pages/following-feed/following-feed';
import { MealPlanner } from './pages/meal-planner/meal-planner';
import { ShoppingList } from './pages/shopping-list/shopping-list';
import { SavedRecipes } from './pages/saved-recipes/saved-recipes';
import { NotFound } from './pages/not-found/not-found';
const routes: Routes = [
  { path: 'home', component: Home },
  { path: 'register', component: Register },
  { path: 'login', component: Login },
  { path: 'profile', component: Profile },
  { path: 'users', component: Users },

  { path: 'community', component: CommunityFeed },

  { path: 'following-feed', component: FollowingFeed },
  { path: 'meal-planner', component: MealPlanner },
  { path: 'shopping-list', component: ShoppingList },
  { path: 'saved-recipes', component: SavedRecipes },
  // Recipe management
  { path: 'my-recipes', component: RecipeList },
  { path: 'recipes/new', component: RecipeForm },
  { path: 'recipes/edit/:id', component: RecipeForm },

  // Recipe discovery
  { path: 'recipes', component: RecipeDiscovery },

  // Recipe details
  { path: 'recipes/:id', component: RecipeDetails },

  { path: '', redirectTo: 'home', pathMatch: 'full' },


  // Other routes...

  { path: '**', component: NotFound }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
