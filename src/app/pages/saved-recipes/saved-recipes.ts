
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { Recipe } from '../../shared/models/recipe.model';
import { RecipeService } from '../../shared/services/recipe.service';
import { AuthService } from '../../shared/services/auth.service';

@Component({
  selector: 'app-saved-recipes',
  standalone: false,
  templateUrl: './saved-recipes.html',
  styleUrls: ['./saved-recipes.less']
})
export class SavedRecipes implements OnInit {

  recipes: Recipe[] = [];

  constructor(
    private recipeService: RecipeService,
    public authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadSavedRecipes();
  }

  loadSavedRecipes(): void {
  if (!this.authService.isLoggedIn()) {
    this.recipes = [];
    return;
  }

  this.recipeService.getSavedRecipeIds().subscribe({
    next: (savedIds) => {
      if (savedIds.length === 0) {
        this.recipes = [];
        return;
      }

      this.recipeService.getWebsiteRecipes().subscribe({
        next: (allRecipes) => {
          this.recipes = allRecipes.filter(recipe =>
            savedIds.includes(recipe.id)
          );

          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error loading recipes:', error);
        }
      });
    },
    error: (error) => {
      console.error('Error loading saved recipe IDs:', error);
    }
  });
}

  viewRecipe(id: string): void {
  this.router.navigate(['/recipes', id], {
    queryParams: { from: 'saved-recipes' }
  });
}
  removeSavedRecipe(recipeId: string): void {
  this.recipeService.unsaveRecipe(recipeId).subscribe({
    next: () => {
      this.recipes = this.recipes.filter(
        recipe => recipe.id !== recipeId
      );

      this.cdr.detectChanges();
    },
    error: (error) => {
      console.error('Error removing saved recipe:', error);
      alert('Could not remove saved recipe.');
    }
  });
}
}
