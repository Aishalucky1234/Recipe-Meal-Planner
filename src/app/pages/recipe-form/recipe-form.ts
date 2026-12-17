
import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Recipe, Ingredient } from '../../shared/models/recipe.model';
import { RecipeService } from '../../shared/services/recipe.service';

@Component({
  selector: 'app-recipe-form',
  standalone: false,
  templateUrl: './recipe-form.html',
  styleUrls: ['./recipe-form.css']
})
export class RecipeForm implements OnInit {

  recipeForm!: FormGroup;
  recipeId: string | null = null;
  isEditMode = false;
  selectedImage = '';
  loadedRecipe: Recipe | null = null;

  constructor(
    private fb: FormBuilder,
    private recipeService: RecipeService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {

    // Check whether the form was opened from Community
    const shareFromCommunity =
      this.route.snapshot.queryParamMap.get('share') === 'public';

    this.recipeForm = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      cuisine: ['', Validators.required],

      ingredients: this.fb.array([
        this.createIngredient()
      ]),

      instructions: this.fb.array([
        this.fb.control('', Validators.required)
      ]),

      cookingTime: [null, [Validators.required, Validators.min(1)]],
      servings: [null, [Validators.required, Validators.min(1)]],

      // Public or Private sharing preference
      isPublic: [shareFromCommunity]
    });

    this.recipeId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.recipeId;

    if (this.recipeId) {
      this.loadRecipe(this.recipeId);
    }
  }

  createIngredient(): FormGroup {
    return this.fb.group({
      name: ['', Validators.required],
      quantity: ['', Validators.required]
    });
  }

  get ingredients(): FormArray {
    return this.recipeForm.get('ingredients') as FormArray;
  }

  get instructions(): FormArray {
    return this.recipeForm.get('instructions') as FormArray;
  }

  addIngredient(): void {
    this.ingredients.push(this.createIngredient());
  }

  removeIngredient(index: number): void {
    if (this.ingredients.length > 1) {
      this.ingredients.removeAt(index);
    }
  }

  addInstruction(): void {
    this.instructions.push(
      this.fb.control('', Validators.required)
    );
  }

  removeInstruction(index: number): void {
    if (this.instructions.length > 1) {
      this.instructions.removeAt(index);
    }
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be smaller than 5 MB.');
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      this.selectedImage = reader.result as string;
    };

    reader.readAsDataURL(file);
  }

  loadRecipe(id: string): void {
    this.recipeService.getRecipeById(id).subscribe({
      next: (recipe) => {
        if (!recipe) {
          alert('Recipe not found.');
          this.router.navigate(['/my-recipes']);
          return;
        }

        this.loadedRecipe = recipe;

        this.recipeForm.patchValue({
          title: recipe.title,
          description: recipe.description,
          cuisine: recipe.cuisine,
          cookingTime: recipe.cookingTime,
          servings: recipe.servings,

          // Existing recipes without this property stay private
          isPublic: recipe.isPublic === true
        });

        this.ingredients.clear();

        recipe.ingredients.forEach((ingredient: Ingredient) => {
          this.ingredients.push(
            this.fb.group({
              name: [ingredient.name, Validators.required],
              quantity: [ingredient.quantity, Validators.required]
            })
          );
        });

        this.instructions.clear();

        recipe.instructions.forEach((step: string) => {
          this.instructions.push(
            this.fb.control(step, Validators.required)
          );
        });

        this.selectedImage = recipe.imageUrl;
      },
      error: (error) => {
        console.error('Error loading recipe:', error);
        alert('Could not load this recipe.');
        this.router.navigate(['/my-recipes']);
      }
    });
  }

  saveRecipe(): void {
    if (this.recipeForm.invalid) {
      this.recipeForm.markAllAsTouched();
      return;
    }

    const userId = localStorage.getItem('userUID');

    if (!userId) {
      alert('Please log in first.');
      this.router.navigate(['/login']);
      return;
    }

    if (this.isEditMode && !this.loadedRecipe) {
      alert('Please wait for the recipe to finish loading.');
      return;
    }

    const now = new Date().toISOString();

    const recipe: Recipe = {
      ...this.recipeForm.value,
      id: this.recipeId || crypto.randomUUID(),
      userId: this.loadedRecipe?.userId || userId,
      imageUrl: this.selectedImage,
      createdAt: this.loadedRecipe?.createdAt || now,
      updatedAt: now,

      // Save the user's sharing decision
      isPublic: this.recipeForm.get('isPublic')?.value === true
    };

    const request = this.isEditMode
      ? this.recipeService.updateRecipe(recipe)
      : this.recipeService.addRecipe(recipe);

    request.subscribe({
      next: () => {
        alert(this.isEditMode
          ? 'Recipe updated successfully!'
          : 'Recipe added successfully!'
        );

        this.router.navigate(['/my-recipes']);
      },
      error: (error) => {
        console.error('Error saving recipe:', error);
        alert('Could not save the recipe. Please try again.');
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/my-recipes']);
  }
}
