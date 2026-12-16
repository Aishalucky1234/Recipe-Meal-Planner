
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { Recipe } from '../../shared/models/recipe.model';
import { RecipeService } from '../../shared/services/recipe.service';

@Component({
  selector: 'app-following-feed',
  standalone: false,
  templateUrl: './following-feed.html',
  styleUrl: './following-feed.less'
})
export class FollowingFeed implements OnInit {

  recipes: Recipe[] = [];
  isLoading = false;
  errorMessage = '';

  constructor(
    private recipeService: RecipeService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadFollowingRecipes();
  }

  loadFollowingRecipes(): void {
    const currentUserId = localStorage.getItem('userUID');

    if (!currentUserId) {
      this.router.navigate(['/login']);
      return;
    }

    this.isLoading = true;

    this.recipeService.getFollowingUserIds(currentUserId).subscribe({
      next: (followedUserIds) => {

        if (followedUserIds.length === 0) {
          this.recipes = [];
          this.isLoading = false;
          this.cdr.detectChanges();
          return;
        }

        this.recipeService.getFollowingRecipes(followedUserIds).subscribe({
          next: (data) => {
            this.recipes = data;
            this.isLoading = false;
            this.cdr.detectChanges();
          },
          error: (error) => {
            console.error('Error loading following recipes:', error);
            this.errorMessage = 'Could not load recipes.';
            this.isLoading = false;
            this.cdr.detectChanges();
          }
        });
      },
      error: (error) => {
        console.error('Error loading following list:', error);
        this.errorMessage = 'Could not load your following list.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  viewRecipe(id: string): void {
    this.router.navigate(['/recipes', id]);
  }
}
