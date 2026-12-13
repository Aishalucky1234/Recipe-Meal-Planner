
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { Recipe } from '../../shared/models/recipe.model';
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
  updateAllWebsiteRecipeCategories(): void {
  const categories = [
    { id: 'website-001', category: 'Main Dish' },
    { id: 'website-002', category: 'Main Dish' },
    { id: 'website-003', category: 'Main Dish' },
    { id: 'website-004', category: 'Main Dish' },
    { id: 'website-005', category: 'Salad' },
    { id: 'website-006', category: 'Main Dish' },
    { id: 'website-007', category: 'Main Dish' },
    { id: 'website-008', category: 'Main Dish' },
    { id: 'website-009', category: 'Sandwich' },
    { id: 'website-010', category: 'Dessert' }
  ];

  categories.forEach(recipe => {
    this.recipeService.updateWebsiteRecipeCategory(
      recipe.id,
      recipe.category
    ).subscribe({
      next: () => console.log(recipe.id + ' category updated'),
      error: error => console.error('Update failed:', error)
    });
  });
}
  
}





