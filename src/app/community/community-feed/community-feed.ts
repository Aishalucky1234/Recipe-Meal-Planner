import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CommunityService, Recipe } from '../community';

@Component({
  selector: 'app-community-feed',
  standalone: false,
  templateUrl: './community-feed.html',
  styleUrl: './community-feed.less'
})
export class CommunityFeed implements OnInit {

  showForm = false;

  recipes: Recipe[] = [];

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

  followingAuthors: string[] = [];

  toggleFollow(author: string): void {
    if (this.followingAuthors.includes(author)) {
      this.followingAuthors = this.followingAuthors.filter(
        name => name !== author
      );
    } else {
      this.followingAuthors.push(author);
    }
  }

  isFollowing(author: string): boolean {
    return this.followingAuthors.includes(author);
  }

  constructor(private communityService: CommunityService) {}

  ngOnInit(): void {
    this.recipes = this.communityService.getRecipes();
  }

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

    this.communityService.addRecipe({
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
    this.communityService.toggleLike(recipe);
  }

  addComment(recipe: Recipe): void {

    const commentAdded = this.communityService.addComment(recipe);

    if (!commentAdded) {
      alert('Please write a comment first.');
    }
  }

  submitReview(recipe: Recipe): void {

    const reviewAdded = this.communityService.addReview(recipe);

    if (!reviewAdded) {
      alert('Please select a rating and write a review.');
    } else {
      recipe.showReviewForm = false;
    }
  }

}