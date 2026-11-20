
import { Component } from '@angular/core';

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

  recipes: Recipe[] = [
    {
      name: 'Homemade Pizza',
      author: 'Ahmed',
      description: 'A delicious homemade pizza to enjoy with family and friends!',
      ingredients: 'Flour, cheese, tomato sauce',
      instructions: 'Prepare the dough and add your toppings.',
      image: '',
      emoji: '🍕',
      likes: 12,
      comments: 0,
      isLiked: false,
      showComments: false,
      commentList: [],
      newComment: ''
    },
    {
      name: 'Chicken Pasta',
      author: 'Ali',
      description: 'Creamy chicken pasta with a delicious homemade sauce!',
      ingredients: 'Chicken, pasta, cream',
      instructions: 'Cook the pasta and prepare the chicken sauce.',
      image: '',
      emoji: '🍝',
      likes: 8,
      comments: 0,
      isLiked: false,
      showComments: false,
      commentList: [],
      newComment: ''
    }
  ];

  newRecipe = {
    name: '',
    ingredients: '',
    instructions: '',
    image: ''
  };

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file.');
      input.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      this.newRecipe.image = String(reader.result);
    };

    reader.readAsDataURL(file);
  }

  shareRecipe(): void {
    if (
      !this.newRecipe.name.trim() ||
      !this.newRecipe.ingredients.trim() ||
      !this.newRecipe.instructions.trim()
    ) {
      alert('Please complete all required fields.');
      return;
    }

    this.recipes.unshift({
      name: this.newRecipe.name.trim(),
      author: 'You',
      description: this.newRecipe.instructions.trim(),
      ingredients: this.newRecipe.ingredients.trim(),
      instructions: this.newRecipe.instructions.trim(),
      image: this.newRecipe.image,
      emoji: '🍽️',
      likes: 0,
      comments: 0,
      isLiked: false,
      showComments: false,
      commentList: [],
      newComment: ''
    });

    this.newRecipe = {
      name: '',
      ingredients: '',
      instructions: '',
      image: ''
    };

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
