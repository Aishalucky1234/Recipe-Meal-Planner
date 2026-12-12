
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Recipe } from '../models/recipe.model';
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

  // Get all recipes
  getRecipes(): Observable<Recipe[]> {
    const url = this.databaseUrl + '.json' + this.getAuthUrl();

    return this.http.get<{ [key: string]: Recipe } | null>(url).pipe(
      map(data => {
        console.log('Angular Firebase data:', data);

        if (!data) {
          return [];
        }

        const recipes = Object.values(data);

        console.log('Processed recipes:', recipes);

        return recipes;
      })
    );
  }

  // Get recipes belonging to a specific user
  getUserRecipes(userId: string): Observable<Recipe[]> {
    return this.getRecipes().pipe(
      map(recipes => {
        const userRecipes = recipes.filter(
          recipe => recipe.userId === userId
        );

        console.log('Current user ID:', userId);
        console.log('Recipes belonging to current user:', userRecipes);

        return userRecipes;
      })
    );
  }

  // Get one recipe by ID
  getRecipeById(id: string): Observable<Recipe | null> {
    const url =
      this.databaseUrl + '/' + id + '.json' + this.getAuthUrl();

    return this.http.get<Recipe | null>(url);
  }

  // Add a new recipe
  addRecipe(recipe: Recipe): Observable<any> {
    const url =
      this.databaseUrl + '/' + recipe.id + '.json' + this.getAuthUrl();

    return this.http.put(url, recipe);
  }

  // Update an existing recipe
  updateRecipe(recipe: Recipe): Observable<any> {
    const url =
      this.databaseUrl + '/' + recipe.id + '.json' + this.getAuthUrl();

    return this.http.put(url, recipe);
  }

  // Delete a recipe
  deleteRecipe(id: string): Observable<any> {
    const url =
      this.databaseUrl + '/' + id + '.json' + this.getAuthUrl();

    return this.http.delete(url);
  }
  


 
 
  // Get the IDs of users that the current user follows
  getFollowingUserIds(currentUserId: string): Observable<string[]> {
    const followingUrl =
      firebaseConfig.databaseURL +
      '/following/' + currentUserId + '.json' +
      this.getAuthUrl();

    return this.http.get<{ [key: string]: boolean } | null>(
      followingUrl
    ).pipe(
      map(following => {
        if (!following) {
          return [];
        }

        return Object.keys(following);
      })
    );
  }

  
  // Get recipes posted by users that I follow
  getFollowingRecipes(followedUserIds: string[]): Observable<Recipe[]> {
    return this.getRecipes().pipe(
      map(recipes => {
        return recipes.filter(recipe =>
          followedUserIds.includes(recipe.userId)
        );
      })
    );
  }


 
}
