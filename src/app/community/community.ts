
import { Injectable } from '@angular/core';

export interface Recipe {
  name: string;
  author: string;
  description: string;
  ingredients: string;
  instructions: string;
  image: string;
  emoji: string;
  likes: number;
  comments: number;
  isLiked: boolean;
  showComments: boolean;
  commentList: string[];
  newComment: string;
}

@Injectable({
  providedIn: 'root'
})
export class CommunityService {

  private recipes: Recipe[] = [];

  getRecipes(): Recipe[] {
    return this.recipes;
  }

  addRecipe(recipe: Recipe): void {
    this.recipes.unshift(recipe);
  }

  toggleLike(recipe: Recipe): void {
    if (recipe.isLiked) {
      recipe.likes--;
      recipe.isLiked = false;
    } else {
      recipe.likes++;
      recipe.isLiked = true;
    }
  }

  addComment(recipe: Recipe): boolean {
    if (!recipe.newComment.trim()) {
      return false;
    }

    recipe.commentList.push(recipe.newComment.trim());
    recipe.comments = recipe.commentList.length;
    recipe.newComment = '';

    return true;
  }
}
