
import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { Navbar } from './shared/navbar/navbar';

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

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient } from '@angular/common/http';
import { RouterModule } from '@angular/router';

@NgModule({
  declarations: [
    App,
    Navbar,
    Home,
    Register,
    Login,
    Profile,
    Users,
    RecipeList,
    RecipeForm,
    RecipeDetails,
    FollowingFeed,
    RecipeDiscovery,
    MealPlanner,
    ShoppingList
  ],

  imports: [
    BrowserModule,
    AppRoutingModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule
  ],

  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient()
  ],

  bootstrap: [App],
})
export class AppModule {}
