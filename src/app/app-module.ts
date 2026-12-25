import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient } from '@angular/common/http';
import { RouterModule } from '@angular/router';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';

// Community
import { CommunityFeed } from './community/community-feed/community-feed';

// Shared
import { Navbar } from './shared/navbar/navbar';

// Pages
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
@NgModule({
  declarations: [
    App,
    CommunityFeed,
    Navbar,
    Home,
    Register,
    Login,
    Profile,
    Users,
    RecipeList,
    RecipeForm,
    RecipeDetails,
    RecipeDiscovery,
    FollowingFeed,
    MealPlanner,
    ShoppingList,
    SavedRecipes,
    NotFound,
  ],

  imports: [BrowserModule, AppRoutingModule, RouterModule, FormsModule, ReactiveFormsModule],

  providers: [provideBrowserGlobalErrorListeners(), provideHttpClient()],

  bootstrap: [App],
})
export class AppModule {}
