
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Recipe } from '../../shared/models/recipe.model';
import { RecipeService } from '../../shared/services/recipe.service';

@Component({
  selector: 'app-recipe-details',
  standalone: false,
  templateUrl: './recipe-details.html',
  styleUrls: ['./recipe-details.css']
})
export class RecipeDetails implements OnInit {

  recipe: Recipe | undefined;
  loading = true;
  isOwner = false;

  constructor(
    private recipeService: RecipeService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    console.log('Recipe ID from URL:', id);

    if (!id) {
      this.router.navigate(['/my-recipes']);
      return;
    }

    this.recipeService.getRecipeById(id).subscribe({
      next: (data) => {
        console.log('Recipe details received:', data);

        this.recipe = data || undefined;

        const currentUserId = localStorage.getItem('userUID');

        if (this.recipe && currentUserId) {
          this.isOwner = this.recipe.userId === currentUserId;
        }

        this.loading = false;

        this.cdr.detectChanges();

        if (!this.recipe) {
          alert('Recipe not found.');
          this.router.navigate(['/my-recipes']);
        }
      },
      error: (error) => {
        console.error('Error loading recipe:', error);

        this.loading = false;
        this.cdr.detectChanges();

        alert('Could not load this recipe.');
        this.router.navigate(['/my-recipes']);
      }
    });
  }

  editRecipe(): void {
    if (this.recipe && this.isOwner) {
      this.router.navigate(['/recipes/edit', this.recipe.id]);
    }
  }

  deleteRecipe(): void {
    if (!this.recipe || !this.isOwner) return;

    const confirmed = confirm(
      'Are you sure you want to delete this recipe?'
    );

    if (confirmed) {
      this.recipeService.deleteRecipe(this.recipe.id).subscribe({
        next: () => {
          alert('Recipe deleted successfully.');
          this.router.navigate(['/my-recipes']);
        },
        error: (error) => {
          console.error('Error deleting recipe:', error);
          alert('Could not delete this recipe.');
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/my-recipes']);
  }
}
