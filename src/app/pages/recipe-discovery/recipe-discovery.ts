
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { Recipe, Nutrition } from '../../shared/models/recipe.model';
import { RecipeService } from '../../shared/services/recipe.service';

@Component({
  selector: 'app-recipe-discovery',
  standalone: false,
  templateUrl: './recipe-discovery.html',
  styleUrls: ['./recipe-discovery.css']
})
export class RecipeDiscovery implements OnInit {

  recipes: Recipe[] = [];
  filteredRecipes: Recipe[] = [];

  searchText = '';
  selectedCuisine = '';
  selectedTime = '';
  selectedCategory = '';
  cuisines: string[] = [];

  constructor(
    private recipeService: RecipeService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadRecipes();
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
  

 

 
}





