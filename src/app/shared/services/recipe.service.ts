
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, forkJoin } from 'rxjs';

import { Recipe, Nutrition } from '../../shared/models/recipe.model';
import { firebaseConfig } from './firebase-config';
import { AuthService } from './auth.service';

// Comment model
export interface RecipeComment {
  id?: string;
  authorId: string;
  author: string;
  text: string;
  createdAt: string;
}

// Review model
export interface RecipeReview {
  id?: string;
  authorId: string;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class RecipeService {

  private databaseUrl = firebaseConfig.databaseURL + '/recipes';

  private communityUrl = firebaseConfig.databaseURL + '/community';

  constructor(private http: HttpClient, 
    private authService: AuthService) {}

  // Get authentication token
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
      map(data => data ? Object.values(data) : [])
    );
  }

  // Get only publicly shared recipes
  getPublicRecipes(): Observable<Recipe[]> {
    return this.getRecipes().pipe(
      map(recipes =>
        recipes.filter(recipe => recipe.isPublic === true)
      )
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

  // Get IDs of users that the current user follows
  getFollowingUserIds(currentUserId: string): Observable<string[]> {
    const url =
      firebaseConfig.databaseURL +
      '/following/' + currentUserId + '.json' +
      this.getAuthUrl();

    return this.http.get<{ [key: string]: boolean } | null>(url).pipe(
      map(data => data ? Object.keys(data) : [])
    );
  }

  // Get recipes from followed users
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
  // Get website-provided recipes (public access)
getWebsiteRecipes(): Observable<Recipe[]> {
  const url =
    firebaseConfig.databaseURL +
    '/websiteRecipes.json';

  return this.http.get<{ [key: string]: Recipe } | null>(url).pipe(
    map(data => data ? Object.values(data) : [])
  );
}
  // Get all recipes: website and user-posted recipes
  getAllRecipes(): Observable<Recipe[]> {
    return forkJoin({
      userRecipes: this.getRecipes(),
      websiteRecipes: this.getWebsiteRecipes()
    }).pipe(
      map(result => [
        ...result.websiteRecipes,
        ...result.userRecipes
      ])
    );
  }

  // Add a website-provided recipe
  addWebsiteRecipe(recipe: Recipe): Observable<any> {
    const url =
      firebaseConfig.databaseURL +
      '/websiteRecipes/' +
      recipe.id +
      '.json' +
      this.getAuthUrl();

    return this.http.put(url, recipe);
  }
// Get one website recipe (public access)
getWebsiteRecipeById(id: string): Observable<Recipe | null> {
  const url =
    firebaseConfig.databaseURL +
    '/websiteRecipes/' +
    id +
    '.json';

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
      id +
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
      id +
      '.json' +
      this.getAuthUrl();

    return this.http.patch(url, { nutrition });
  }

  // Get all likes for a recipe
  getRecipeLikes(
    recipeId: string
  ): Observable<{ [userId: string]: boolean } | null> {

    const url =
      this.communityUrl +
      '/' + recipeId +
      '/likes.json' +
      this.getAuthUrl();

    return this.http.get<{ [userId: string]: boolean } | null>(url);
  }

  // Like or unlike a recipe
  setRecipeLike(
    recipeId: string,
    userId: string,
    liked: boolean
  ): Observable<any> {

    const url =
      this.communityUrl +
      '/' + recipeId +
      '/likes/' + userId +
      '.json' +
      this.getAuthUrl();

    if (liked) {
      return this.http.put(url, true);
    }

    return this.http.delete(url);
  }

  // Get all comments for a recipe
  getRecipeComments(
    recipeId: string
  ): Observable<RecipeComment[]> {

    const url =
      this.communityUrl +
      '/' + recipeId +
      '/comments.json' +
      this.getAuthUrl();

    return this.http.get<{ [key: string]: RecipeComment } | null>(url).pipe(
      map(data => {
        if (!data) {
          return [];
        }

        return Object.keys(data).map(id => ({
          ...data[id],
          id
        }));
      })
    );
  }

  // Add a comment to a recipe
  addRecipeComment(
    recipeId: string,
    comment: RecipeComment
  ): Observable<{ name: string }> {

    const url =
      this.communityUrl +
      '/' + recipeId +
      '/comments.json' +
      this.getAuthUrl();

    return this.http.post<{ name: string }>(url, comment);
  }

  // Delete a comment
  deleteRecipeComment(
    recipeId: string,
    commentId: string
  ): Observable<any> {

    const url =
      this.communityUrl +
      '/' + recipeId +
      '/comments/' +
      commentId +
      '.json' +
      this.getAuthUrl();

    return this.http.delete(url);
  }

  // Get all reviews for a recipe
  getRecipeReviews(
    recipeId: string
  ): Observable<RecipeReview[]> {

    const url =
      this.communityUrl +
      '/' + recipeId +
      '/reviews.json' +
      this.getAuthUrl();

    return this.http.get<{ [key: string]: RecipeReview } | null>(url).pipe(
      map(data => {
        if (!data) {
          return [];
        }

        return Object.keys(data).map(id => ({
          ...data[id],
          id
        }));
      })
    );
  }

  // Add a review to a recipe
  addRecipeReview(
    recipeId: string,
    review: RecipeReview
  ): Observable<{ name: string }> {

    const url =
      this.communityUrl +
      '/' + recipeId +
      '/reviews.json' +
      this.getAuthUrl();

    return this.http.post<{ name: string }>(url, review);
  }

  // Delete a review
  deleteRecipeReview(
    recipeId: string,
    reviewId: string
  ): Observable<any> {

    const url =
      this.communityUrl +
      '/' + recipeId +
      '/reviews/' +
      reviewId +
      '.json' +
      this.getAuthUrl();

    return this.http.delete(url);
  }



  // Get saved recipe IDs for the current user
  getSavedRecipeIds(): Observable<string[]> {
    const userId = localStorage.getItem('userUID');

    if (!userId) {
      throw new Error('Please log in first.');
    }

    const url =
      firebaseConfig.databaseURL +
      '/savedRecipes/' + userId + '.json' +
      this.getAuthUrl();

    return this.http.get<{ [key: string]: boolean } | null>(url).pipe(
      map(data => data ? Object.keys(data) : [])
    );
  }

  // Save a recipe
  saveRecipe(recipeId: string): Observable<any> {
    const userId = localStorage.getItem('userUID');

    if (!userId) {
      throw new Error('Please log in first.');
    }

    const url =
      firebaseConfig.databaseURL +
      '/savedRecipes/' + userId + '/' +
      recipeId + '.json' +
      this.getAuthUrl();

    return this.http.put(url, true);
  }

  // Remove a saved recipe
  unsaveRecipe(recipeId: string): Observable<any> {
    const userId = localStorage.getItem('userUID');

    if (!userId) {
      throw new Error('Please log in first.');
    }

    const url =
      firebaseConfig.databaseURL +
      '/savedRecipes/' + userId + '/' +
      recipeId + '.json' +
      this.getAuthUrl();

    return this.http.delete(url);
  }

}
