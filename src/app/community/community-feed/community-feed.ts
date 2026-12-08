
import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

interface Recipe {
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

@Component({
  selector: 'app-community-feed',
  standalone: false,
  templateUrl: './community-feed.html',
  styleUrl: './community-feed.less'
})
export class CommunityFeed {

  showForm = false;

  recipes: Recipe[] = [];

  // Reactive Form
  recipeForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/)]
    }),
    ingredients: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/)]
    }),
    instructions: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/)]
    })
  });

  newRecipeImage = '';

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file.');
      input.value = '';
      this.newRecipeImage = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      this.newRecipeImage = String(reader.result);
    };

    reader.readAsDataURL(file);
  }

  shareRecipe(imageInput: HTMLInputElement): void {

    if (this.recipeForm.invalid) {
      this.recipeForm.markAllAsTouched();
      alert('Please complete all required fields.');
      return;
    }

    const recipeData = this.recipeForm.getRawValue();

    this.recipes.unshift({
      name: recipeData.name.trim(),
      author: 'You',
      description: recipeData.instructions.trim(),
      ingredients: recipeData.ingredients.trim(),
      instructions: recipeData.instructions.trim(),
      image: this.newRecipeImage,
      emoji: '🍽️',
      likes: 0,
      comments: 0,
      isLiked: false,
      showComments: false,
      commentList: [],
      newComment: ''
    });

    this.recipeForm.reset();

    this.newRecipeImage = '';
    imageInput.value = '';

    this.showForm = false;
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

  addComment(recipe: Recipe): void {
    if (!recipe.newComment.trim()) {
      alert('Please write a comment first.');
      return;
    }

    recipe.commentList.push(recipe.newComment.trim());

    recipe.comments = recipe.commentList.length;

    recipe.newComment = '';
  }

}
