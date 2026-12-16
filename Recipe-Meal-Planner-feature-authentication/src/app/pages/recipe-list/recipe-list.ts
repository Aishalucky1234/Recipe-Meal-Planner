
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { Recipe } from '../../shared/models/recipe.model';
import { RecipeService } from '../../shared/services/recipe.service';

@Component({
  selector: 'app-recipe-list',
  standalone: false,
  templateUrl: './recipe-list.html',
  styleUrls: ['./recipe-list.css']
})
export class RecipeList implements OnInit {
  recipes: Recipe[] = [];

  constructor(
    private recipeService: RecipeService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('RecipeList component initialized');
    this.loadRecipes();
  }

  loadRecipes(): void {
    const userId = localStorage.getItem('userUID');

    if (!userId) {
      alert('Please log in first.');
      this.router.navigate(['/login']);
      return;
    }

    this.recipeService.getUserRecipes(userId).subscribe({
      next: (data) => {
        console.log('RecipeList received data:', data);

        this.recipes = data;

        // Force Angular to update the displayed view
        this.cdr.detectChanges();

        console.log('Recipes assigned:', this.recipes);
        console.log('Number of recipes:', this.recipes.length);
      },
      error: (error) => {
        console.error('Error loading recipes:', error);
        alert('Could not load your recipes.');
      }
    });
  }

  viewRecipe(id: string): void {
    this.router.navigate(['/recipes', id]);
  }

  editRecipe(id: string): void {
    this.router.navigate(['/recipes/edit', id]);
  }

  deleteRecipe(id: string): void {
    const confirmed = confirm('Are you sure you want to delete this recipe?');

    if (confirmed) {
      this.recipeService.deleteRecipe(id).subscribe({
        next: () => {
          this.loadRecipes();
        },
        error: (error) => {
          console.error('Error deleting recipe:', error);
          alert('Could not delete this recipe.');
        }
      });
    }
  }

  addRecipe(): void {
    this.router.navigate(['/recipes/new']);
  }
}
