
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { Router } from '@angular/router';

import {
  Community,
  Recipe as CommunityRecipe
} from '../community';

import {
  Recipe as FirebaseRecipe
} from '../../shared/models/recipe.model';

import {
  RecipeService,
  RecipeComment,
  RecipeReview
} from '../../shared/services/recipe.service';

import { AuthService } from '../../shared/services/auth.service';

@Component({
  selector: 'app-community-feed',
  standalone: false,
  templateUrl: './community-feed.html',
  styleUrl: './community-feed.less'
})
export class CommunityFeed implements OnInit {

  recipes: CommunityRecipe[] = [];

  followingAuthors: string[] = [];

  authorNames: { [userId: string]: string } = {};

  constructor(
    private community: Community,
    private recipeService: RecipeService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadPublicRecipes();
    this.loadFollowingUsers();
  }

  // Load public recipes from Firebase
  loadPublicRecipes(): void {

    this.recipeService.getPublicRecipes().subscribe({

      next: (data: FirebaseRecipe[]) => {

        this.recipes = data.map(recipe =>
          this.convertRecipe(recipe)
        );

        this.recipes.forEach(recipe => {
          this.loadAuthorName(recipe);
          this.loadRecipeLikes(recipe);
          this.loadRecipeComments(recipe);
          this.loadRecipeReviews(recipe);
        });

        this.cdr.detectChanges();
      },

      error: error => {
        console.error('Firebase loading error:', error);
      }

    });
  }

  // Convert Firebase recipe into Community recipe
  convertRecipe(recipe: FirebaseRecipe): CommunityRecipe {

    return {
      recipeId: recipe.id,
      name: recipe.title,
      author: recipe.userId,
      authorName: 'Loading...',
      description: recipe.description,

      ingredients: recipe.ingredients
        .map(ingredient =>
          `${ingredient.quantity} ${ingredient.name}`
        )
        .join(', '),

      instructions: recipe.instructions.join('\n'),

      image: recipe.imageUrl,
      emoji: '🍽️',

      likes: 0,
      comments: 0,
      isLiked: false,

      showComments: false,
      commentList: [],
      newComment: '',

      reviews: [],
      averageRating: 0,
      selectedRating: 0,
      newReview: '',
      showReviewForm: false
    };
  }

  // Load recipe author's username
  loadAuthorName(recipe: CommunityRecipe): void {

    if (!recipe.author) {
      recipe.authorName = 'Unknown user';
      return;
    }

    if (this.authorNames[recipe.author]) {
      recipe.authorName = this.authorNames[recipe.author];
      return;
    }

    this.authService.getUserProfile(recipe.author).subscribe({

      next: (profile: any) => {

        const username = profile?.username;

        recipe.authorName = username || 'Unknown user';

        this.authorNames[recipe.author] = recipe.authorName;

        this.cdr.detectChanges();
      },

      error: error => {

        console.error('Error loading recipe author:', error);

        recipe.authorName = 'Unknown user';

        this.cdr.detectChanges();
      }

    });
  }

  // Open My Recipes to select an existing recipe to share
  shareRecipe(): void {

    this.router.navigate(['/my-recipes'], {
      queryParams: {
        share: 'true'
      }
    });
  }

  // Load users that the current user follows
  loadFollowingUsers(): void {

    const currentUserId =
      this.authService.getCurrentUserId();

    if (!currentUserId) {
      return;
    }

    this.authService.getFollowing(currentUserId).subscribe({

      next: (data: { [key: string]: boolean } | null) => {

        this.followingAuthors = data
          ? Object.keys(data)
          : [];

        this.cdr.detectChanges();
      },

      error: error => {
        console.error('Error loading following list:', error);
      }

    });
  }

  // Check whether a recipe belongs to the current user
  isOwnRecipe(recipe: CommunityRecipe): boolean {

    const currentUserId =
      this.authService.getCurrentUserId();

    return !!currentUserId &&
      currentUserId === recipe.author;
  }

  // Follow or unfollow a recipe author
  toggleFollow(author: string): void {

    const currentUserId =
      this.authService.getCurrentUserId();

    if (!currentUserId) {
      alert('Please log in to follow users.');
      return;
    }

    if (currentUserId === author) {
      alert('You cannot follow yourself.');
      return;
    }

    if (this.followingAuthors.includes(author)) {

      this.authService.unfollowUser(
        currentUserId,
        author
      ).subscribe({

        next: () => {

          this.followingAuthors =
            this.followingAuthors.filter(
              id => id !== author
            );

          this.cdr.detectChanges();
        },

        error: error => {
          console.error('Unfollow error:', error);
          alert('Could not unfollow this user. Please try again.');
        }

      });

    } else {

      this.authService.followUser(
        currentUserId,
        author
      ).subscribe({

        next: () => {

          if (!this.followingAuthors.includes(author)) {
            this.followingAuthors.push(author);
          }

          this.cdr.detectChanges();
        },

        error: error => {
          console.error('Follow error:', error);
          alert('Could not follow this user. Please try again.');
        }

      });

    }
  }

  // Check whether the current user follows an author
  isFollowing(author: string): boolean {
    return this.followingAuthors.includes(author);
  }

  // Load likes for a recipe from Firebase
  loadRecipeLikes(recipe: CommunityRecipe): void {

    if (!recipe.recipeId) {
      return;
    }

    this.recipeService.getRecipeLikes(
      recipe.recipeId
    ).subscribe({

      next: likes => {

        const currentUserId =
          this.authService.getCurrentUserId();

        if (!likes) {
          recipe.likes = 0;
          recipe.isLiked = false;
        } else {

          recipe.likes = Object.values(likes)
            .filter(liked => liked === true)
            .length;

          recipe.isLiked = currentUserId
            ? likes[currentUserId] === true
            : false;
        }

        this.cdr.detectChanges();
      },

      error: error => {
        console.error('Error loading recipe likes:', error);
      }

    });
  }

  // Like or unlike another user's recipe
  toggleLike(recipe: CommunityRecipe): void {

    const currentUserId =
      this.authService.getCurrentUserId();

    if (!currentUserId) {
      alert('Please log in to like recipes.');
      return;
    }

    if (this.isOwnRecipe(recipe)) {
      alert('You cannot like your own recipe.');
      return;
    }

    if (!recipe.recipeId) {
      alert('Recipe ID is missing.');
      return;
    }

    const newLikedStatus = !recipe.isLiked;

    this.recipeService.setRecipeLike(
      recipe.recipeId,
      currentUserId,
      newLikedStatus
    ).subscribe({

      next: () => {

        recipe.isLiked = newLikedStatus;

        recipe.likes += newLikedStatus ? 1 : -1;

        this.cdr.detectChanges();
      },

      error: error => {
        console.error('Error updating recipe like:', error);
        alert('Could not update your like. Please try again.');
      }

    });
  }

  // Load comments for a recipe from Firebase
  loadRecipeComments(recipe: CommunityRecipe): void {

    if (!recipe.recipeId) {
      return;
    }

    this.recipeService.getRecipeComments(
      recipe.recipeId
    ).subscribe({

      next: (comments: RecipeComment[]) => {

        recipe.commentList = comments.map(comment =>
          `${comment.author}: ${comment.text}`
        );

        recipe.comments = comments.length;

        this.cdr.detectChanges();
      },

      error: error => {
        console.error('Error loading recipe comments:', error);
      }

    });
  }

  // Add a comment to another user's recipe
  addComment(recipe: CommunityRecipe): void {

    const currentUserId =
      this.authService.getCurrentUserId();

    if (!currentUserId) {
      alert('Please log in to comment.');
      return;
    }

    if (this.isOwnRecipe(recipe)) {
      alert('You cannot comment on your own recipe.');
      return;
    }

    if (!recipe.recipeId) {
      alert('Recipe ID is missing.');
      return;
    }

    const commentText = recipe.newComment.trim();

    if (!commentText) {
      alert('Please write a comment first.');
      return;
    }

    this.authService.getUserProfile(
      currentUserId
    ).subscribe({

      next: (profile: any) => {

        const username =
          profile?.username || 'User';

        const newComment: RecipeComment = {
          authorId: currentUserId,
          author: username,
          text: commentText,
          createdAt: new Date().toISOString()
        };

        this.recipeService.addRecipeComment(
          recipe.recipeId!,
          newComment
        ).subscribe({

          next: () => {

            recipe.newComment = '';

            this.loadRecipeComments(recipe);

            this.cdr.detectChanges();
          },

          error: error => {
            console.error('Error saving comment:', error);
            alert('Could not post your comment. Please try again.');
          }

        });

      },

      error: error => {
        console.error('Error loading user profile:', error);
        alert('Could not retrieve your username. Please try again.');
      }

    });
  }

  // Load reviews for a recipe from Firebase
  loadRecipeReviews(recipe: CommunityRecipe): void {

    if (!recipe.recipeId) {
      return;
    }

    this.recipeService.getRecipeReviews(
      recipe.recipeId
    ).subscribe({

      next: (reviews: RecipeReview[]) => {

        recipe.reviews = reviews.map(review => ({
          author: review.author,
          rating: review.rating,
          comment: review.comment
        }));

        if (reviews.length > 0) {

          const totalRating = reviews.reduce(
            (total, review) => total + review.rating,
            0
          );

          recipe.averageRating =
            totalRating / reviews.length;

        } else {

          recipe.averageRating = 0;
        }

        this.cdr.detectChanges();
      },

      error: error => {
        console.error('Error loading recipe reviews:', error);
      }

    });
  }

  // Submit a review for another user's recipe
  submitReview(recipe: CommunityRecipe): void {

    const currentUserId =
      this.authService.getCurrentUserId();

    if (!currentUserId) {
      alert('Please log in to submit a review.');
      return;
    }

    if (this.isOwnRecipe(recipe)) {
      alert('You cannot review your own recipe.');
      return;
    }

    if (!recipe.recipeId) {
      alert('Recipe ID is missing.');
      return;
    }

    const rating = recipe.selectedRating;
    const reviewText = recipe.newReview.trim();

    if (rating < 1 || rating > 5 || !reviewText) {
      alert('Please select a rating and write a review.');
      return;
    }

    this.authService.getUserProfile(
      currentUserId
    ).subscribe({

      next: (profile: any) => {

        const username =
          profile?.username || 'User';

        const newReview: RecipeReview = {
          authorId: currentUserId,
          author: username,
          rating: rating,
          comment: reviewText,
          createdAt: new Date().toISOString()
        };

        this.recipeService.addRecipeReview(
          recipe.recipeId!,
          newReview
        ).subscribe({

          next: () => {

            recipe.selectedRating = 0;
            recipe.newReview = '';
            recipe.showReviewForm = false;

            this.loadRecipeReviews(recipe);

            this.cdr.detectChanges();
          },

          error: error => {
            console.error('Error saving review:', error);
            alert('Could not submit your review. Please try again.');
          }

        });

      },

      error: error => {
        console.error('Error loading user profile:', error);
        alert('Could not retrieve your username. Please try again.');
      }

    });
  }

}
