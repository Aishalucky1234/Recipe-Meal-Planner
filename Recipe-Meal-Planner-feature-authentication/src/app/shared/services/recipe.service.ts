
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Recipe, Nutrition } from '../../shared/models/recipe.model';
import { firebaseConfig } from './firebase-config';

@Injectable({
  providedIn: 'root'
})
export class RecipeService {

  private databaseUrl = firebaseConfig.databaseURL + '/recipes';

  constructor(private http: HttpClient) {}

  // Get the authentication token
  private getAuthUrl(): string {
    const token = localStorage.getItem('idToken');

    if (!token) {
      throw new Error('You must log in before accessing recipes.');
    }

    return '?auth=' + encodeURIComponent(token);
  }

  // Get all user-posted recipes
  getRecipes(): Observable<Recipe[]> {
    const url = this.databaseUrl + '.json' + this.getAuthUrl();

    return this.http.get<{ [key: string]: Recipe } | null>(url).pipe(
      map(data => {
        if (!data) {
          return [];
        }

        return Object.values(data);
      })
    );
  }

  // Get recipes belonging to a specific user
  getUserRecipes(userId: string): Observable<Recipe[]> {
    return this.getRecipes().pipe(
      map(recipes =>
        recipes.filter(recipe => recipe.userId === userId)
      )
    );
  }

  // Get one user-posted recipe by ID
  getRecipeById(id: string): Observable<Recipe | null> {
    const url =
      this.databaseUrl + '/' + encodeURIComponent(id) + '.json' + this.getAuthUrl();

    return this.http.get<Recipe | null>(url);
  }

  // Add a new user recipe
  addRecipe(recipe: Recipe): Observable<any> {
    const url =
      this.databaseUrl + '/' + encodeURIComponent(recipe.id) + '.json' + this.getAuthUrl();

    return this.http.put(url, recipe);
  }

  // Update an existing user recipe
  updateRecipe(recipe: Recipe): Observable<any> {
    const url =
      this.databaseUrl + '/' + encodeURIComponent(recipe.id) + '.json' + this.getAuthUrl();

    return this.http.put(url, recipe);
  }

  // Delete a user recipe
  deleteRecipe(id: string): Observable<any> {
    const url =
      this.databaseUrl + '/' + encodeURIComponent(id) + '.json' + this.getAuthUrl();

    return this.http.delete(url);
  }

  // Get IDs of users that the current user follows
  getFollowingUserIds(currentUserId: string): Observable<string[]> {
    const followingUrl =
      firebaseConfig.databaseURL +
      '/following/' + encodeURIComponent(currentUserId) + '.json' +
      this.getAuthUrl();

    return this.http.get<{ [key: string]: boolean } | null>(
      followingUrl
    ).pipe(
      map(following => {
        if (!following) {
          return [];
        }

        return Object.entries(following)
          .filter(([, isFollowing]) => isFollowing === true)
          .map(([userId]) => userId);
      })
    );
  }

  // Get recipes posted by users that I follow
  getFollowingRecipes(followedUserIds: string[]): Observable<Recipe[]> {
    return this.getRecipes().pipe(
      map(recipes =>
        recipes.filter(recipe =>
          followedUserIds.includes(recipe.userId)
        )
      )
    );
  }

  // Get website-provided recipes
  getWebsiteRecipes(): Observable<Recipe[]> {
    const url =
      firebaseConfig.databaseURL + '/websiteRecipes.json' + this.getAuthUrl();

    return this.http.get<{ [key: string]: Recipe } | null>(url).pipe(
      map(data => {
        if (!data) {
          return [];
        }

        return Object.values(data);
      })
    );
  }

  // Add a website-provided recipe
  addWebsiteRecipe(recipe: Recipe): Observable<any> {
    const url =
      firebaseConfig.databaseURL +
      '/websiteRecipes/' +
      encodeURIComponent(recipe.id) +
      '.json' +
      this.getAuthUrl();

    return this.http.put(url, recipe);
  }

  // Get one website recipe by ID
  getWebsiteRecipeById(id: string): Observable<Recipe | null> {
    const url =
      firebaseConfig.databaseURL +
      '/websiteRecipes/' +
      encodeURIComponent(id) +
      '.json' +
      this.getAuthUrl();

    return this.http.get<Recipe | null>(url);
  }

  // Update website recipe category
  updateWebsiteRecipeCategory(
    id: string,
    category: string
  ): Observable<any> {
    const url =
      firebaseConfig.databaseURL +
      '/websiteRecipes/' +
      encodeURIComponent(id) +
      '.json' +
      this.getAuthUrl();

    return this.http.patch(url, { category });
  }

  // Update website recipe nutrition
  updateWebsiteRecipeNutrition(
    id: string,
    nutrition: Nutrition
  ): Observable<any> {
    const url =
      firebaseConfig.databaseURL +
      '/websiteRecipes/' +
      encodeURIComponent(id) +
      '.json' +
      this.getAuthUrl();

    return this.http.patch(url, { nutrition });
  }
}
