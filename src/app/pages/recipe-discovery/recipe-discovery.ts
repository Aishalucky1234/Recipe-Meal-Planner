
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { Recipe, Nutrition } from '../../shared/models/recipe.model';
import { RecipeService } from '../../shared/services/recipe.service';
import { AuthService } from '../../shared/services/auth.service';
@Component({
  selector: 'app-recipe-discovery',
  standalone: false,
  templateUrl: './recipe-discovery.html',
  styleUrls: ['./recipe-discovery.css']
})
export class RecipeDiscovery implements OnInit {

  recipes: Recipe[] = [];
  filteredRecipes: Recipe[] = [];
  savedRecipeIds: string[] = [];
  searchText = '';
  selectedCuisine = '';
  selectedTime = '';
  selectedCategory = '';
  cuisines: string[] = [];

  constructor(
    private recipeService: RecipeService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadRecipes();
     this.loadSavedRecipes();
  }

  // Load all recipes from Firebase
  loadRecipes(): void {
    this.recipeService.getWebsiteRecipes().subscribe({
      next: (data) => {
        this.recipes = data;
        console.log('Recipes array in discovery:', this.recipes);
console.log('Number of recipes:', this.recipes.length);
        this.cuisines = [
          ...new Set(data.map(recipe => recipe.cuisine))
        ];
        this.filterRecipes();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading recipes:', error);
        alert('Could not load recipes. Please log in first.');
      }
    });
  }

  // Search and filter recipes
  filterRecipes(): void {
  this.filteredRecipes = this.recipes.filter(recipe => {
    const search = this.searchText.toLowerCase();

    const matchesSearch =
      recipe.title.toLowerCase().includes(search) ||
      recipe.ingredients.some(ingredient =>
        ingredient.name.toLowerCase().includes(search)
      );

    const matchesCuisine =
      !this.selectedCuisine ||
      recipe.cuisine === this.selectedCuisine;

    const matchesTime =
      !this.selectedTime ||
      recipe.cookingTime <= Number(this.selectedTime);

    const matchesCategory =
      !this.selectedCategory ||
      recipe.category === this.selectedCategory;

    return matchesSearch && matchesCuisine &&
      matchesTime && matchesCategory;
  });

  console.log('Filtered recipes:', this.filteredRecipes);
  console.log('Filtered count:', this.filteredRecipes.length);
}
  // Open recipe details
  viewRecipe(id: string): void {
    this.router.navigate(['/recipes', id]);
  }
  loadSavedRecipes(): void {
  if (!this.authService.isLoggedIn()) {
    return;
  }

  this.recipeService.getSavedRecipeIds().subscribe({
    next: (ids) => {
      this.savedRecipeIds = ids;
      this.cdr.detectChanges();
    },
    error: (error) => {
      console.error('Error loading saved recipes:', error);
    }
  });
}
toggleSaveRecipe(recipeId: string): void {
  if (!this.authService.isLoggedIn()) {
    alert('Please log in to save recipes.');
    this.router.navigate(['/login']);
    return;
  }

  const isSaved = this.savedRecipeIds.includes(recipeId);

  const request = isSaved
    ? this.recipeService.unsaveRecipe(recipeId)
    : this.recipeService.saveRecipe(recipeId);

  request.subscribe({
    next: () => {
      if (isSaved) {
        this.savedRecipeIds = this.savedRecipeIds.filter(
          id => id !== recipeId
        );
      } else {
        this.savedRecipeIds = [...this.savedRecipeIds, recipeId];
      }

      this.cdr.detectChanges();
    },
    error: (error) => {
      console.error('Error saving recipe:', error);
      alert('Could not update saved recipe. Please try again.');
    }
  });
}
}





