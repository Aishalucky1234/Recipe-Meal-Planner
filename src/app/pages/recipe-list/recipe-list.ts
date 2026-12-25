
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { Router, ActivatedRoute } from '@angular/router';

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
  shareMode = false;

  constructor(
    private recipeService: RecipeService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.shareMode =
      this.route.snapshot.queryParamMap.get('share') === 'true';

    this.loadRecipes();
  }

  // Load recipes belonging to the logged-in user
  loadRecipes(): void {

    const userId = localStorage.getItem('userUID');

    if (!userId) {
      alert('Please log in first.');
      this.router.navigate(['/login']);
      return;
    }

    this.recipeService.getUserRecipes(userId).subscribe({

      next: (data: Recipe[]) => {

        this.recipes = data;
        this.cdr.detectChanges();

        console.log('User recipes loaded:', this.recipes);
      },

      error: error => {

        console.error('Error loading recipes:', error);
        alert('Could not load your recipes.');
      }

    });
  }

  // View recipe details
  viewRecipe(id: string): void {

    this.router.navigate(['/recipes', id]);
  }

  // Edit recipe
  editRecipe(id: string): void {

    this.router.navigate(['/recipes/edit', id]);
  }

  // Delete recipe
  deleteRecipe(id: string): void {

    const confirmed = confirm(
      'Are you sure you want to delete this recipe?'
    );

    if (!confirmed) {
      return;
    }

    this.recipeService.deleteRecipe(id).subscribe({

      next: () => {

        alert('Recipe deleted successfully.');
        this.loadRecipes();
      },

      error: error => {

        console.error('Error deleting recipe:', error);
        alert('Could not delete this recipe.');
      }

    });
  }

  // Publish an existing recipe to the Community
  shareRecipe(recipe: Recipe): void {

    if (recipe.isPublic === true) {
      alert('This recipe is already shared with the Community.');
      return;
    }

    const confirmed = confirm(
      `Are you sure you want to share "${recipe.title}" with the Community?`
    );

    if (!confirmed) {
      return;
    }

    const updatedRecipe: Recipe = {
      ...recipe,
      isPublic: true
    };

    this.recipeService.updateRecipe(updatedRecipe).subscribe({

      next: () => {

        recipe.isPublic = true;

        this.cdr.detectChanges();

        alert('Your recipe has been shared with the Community!');
      },

      error: error => {

        console.error('Error sharing recipe:', error);
        alert('Could not share this recipe. Please try again.');
      }

    });
  }

  // Navigate to create a new recipe
  addRecipe(): void {

    this.router.navigate(['/recipes/new']);
  }

}
