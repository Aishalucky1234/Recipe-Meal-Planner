
import { Injectable } from '@angular/core';

export interface Review {
  author: string;
  rating: number;
  comment: string;
}

export interface Recipe {
  recipeId?: string;

  name: string;
  author: string;
  authorName: string;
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

  reviews: Review[];
  averageRating: number;
  selectedRating: number;
  newReview: string;
  showReviewForm: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class Community {

  private recipes: Recipe[] = [];

  getRecipes(): Recipe[] {
    return this.recipes;
  }

  addRecipe(
    recipe: Omit<
      Recipe,
      'reviews' |
      'averageRating' |
      'selectedRating' |
      'newReview' |
      'showReviewForm'
    >
  ): void {

    this.recipes.unshift({
      ...recipe,
      reviews: [],
      averageRating: 0,
      selectedRating: 0,
      newReview: '',
      showReviewForm: false
    });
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

  addReview(recipe: Recipe): boolean {
    if (
      recipe.selectedRating < 1 ||
      recipe.selectedRating > 5 ||
      !recipe.newReview.trim()
    ) {
      return false;
    }

    recipe.reviews.push({
      author: 'You',
      rating: recipe.selectedRating,
      comment: recipe.newReview.trim()
    });

    const totalRating = recipe.reviews.reduce(
      (total, review) => total + review.rating,
      0
    );

    recipe.averageRating =
      totalRating / recipe.reviews.length;

    recipe.selectedRating = 0;
    recipe.newReview = '';

    return true;
  }
}
