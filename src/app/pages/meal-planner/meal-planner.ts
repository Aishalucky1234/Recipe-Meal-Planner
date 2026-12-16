
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

import { RecipeService } from '../../shared/services/recipe.service';
import { AuthService } from '../../shared/services/auth.service';
import { Recipe } from '../../shared/models/recipe.model';
import { firebaseConfig } from '../../shared/services/firebase-config';

interface Meal {
  recipeId: string;
  name: string;
  day: string;
  type: string;
}

@Component({
  selector: 'app-meal-planner',
  standalone: false,
  styleUrl: './meal-planner.less',
  templateUrl: './meal-planner.html',
})
export class MealPlanner implements OnInit {

  days: string[] = [
    'Monday', 'Tuesday', 'Wednesday', 'Thursday',
    'Friday', 'Saturday', 'Sunday'
  ];

  mealTypes: string[] = [
    'Breakfast', 'Lunch', 'Dinner', 'Snacks'
  ];

  recipes: Recipe[] = [];
  meals: Meal[] = [];

  mealForm: FormGroup;

  showForm = false;
  editing = false;
  editingDay = '';
  editingType = '';

  constructor(
    private fb: FormBuilder,
    private recipeService: RecipeService,
    private authService: AuthService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {
    this.mealForm = this.fb.group({
      recipeId: ['', Validators.required],
      day: ['', Validators.required],
      type: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadRecipes();
    this.loadMeals();
  }

  // Firebase URL for the current user's meal plan
  private getMealPlanUrl(): string {
    const uid = this.authService.getCurrentUserId();
    const token = localStorage.getItem('idToken');

    if (!uid || !token) {
      throw new Error('Please log in before accessing your meal plan.');
    }

    return `${firebaseConfig.databaseURL}/mealPlans/${uid}.json?auth=${encodeURIComponent(token)}`;
  }

  // Load website recipes and user-posted recipes
  loadRecipes(): void {
    this.recipeService.getAllRecipes().subscribe({
      next: recipes => {
        this.recipes = recipes;

        console.log('All recipes loaded:', this.recipes);

        this.cdr.detectChanges();
      },
      error: error => {
        console.error('Error loading recipes:', error);
      }
    });
  }

  // Load saved meals from Firebase
  loadMeals(): void {
    try {
      this.http.get<{ [key: string]: Meal } | Meal[] | null>(
        this.getMealPlanUrl()
      ).subscribe({
        next: data => {
          if (data) {
            this.meals = Array.isArray(data)
              ? data
              : Object.values(data);
          } else {
            this.meals = [];
          }

          console.log('Meals loaded from Firebase:', this.meals);

          this.cdr.detectChanges();
        },
        error: error => {
          console.error('Error loading meal plan:', error);
        }
      });
    } catch (error) {
      console.error('Error accessing meal plan:', error);
    }
  }

  // Save meals to Firebase
  saveMealsToFirebase(): void {
    try {
      this.http.put(this.getMealPlanUrl(), this.meals).subscribe({
        next: () => {
          console.log('Meal plan saved to Firebase.');
          this.cdr.detectChanges();
        },
        error: error => {
          console.error('Error saving meal plan:', error);
        }
      });
    } catch (error) {
      console.error('Error accessing Firebase:', error);
    }
  }

  // Find a meal for a specific day and type
  getMeal(day: string, type: string): Meal | undefined {
    return this.meals.find(
      meal => meal.day === day && meal.type === type
    );
  }

  // Add or update a meal
  saveMeal(): void {
    if (this.mealForm.invalid) {
      this.mealForm.markAllAsTouched();
      return;
    }

    const recipeId = this.mealForm.value.recipeId;

    const selectedRecipe = this.recipes.find(
      recipe => recipe.id === recipeId
    );

    if (!selectedRecipe) {
      console.error('Selected recipe was not found.');
      return;
    }

    const meal: Meal = {
      recipeId: selectedRecipe.id,
      name: selectedRecipe.title,
      day: this.mealForm.value.day,
      type: this.mealForm.value.type
    };

    if (this.editing) {
      this.meals = this.meals.filter(
        item => !(item.day === this.editingDay &&
                  item.type === this.editingType)
      );
    }

    this.meals = this.meals.filter(
      item => !(item.day === meal.day && item.type === meal.type)
    );

    this.meals.push(meal);

    this.cdr.detectChanges();

    this.saveMealsToFirebase();
    this.cancelForm();
  }

  // Edit an existing meal
  editMeal(day: string, type: string): void {
    const meal = this.getMeal(day, type);

    if (meal) {
      this.editing = true;
      this.editingDay = day;
      this.editingType = type;

      this.mealForm.setValue({
        recipeId: meal.recipeId,
        day: meal.day,
        type: meal.type
      });

      this.showForm = true;

      this.cdr.detectChanges();
    }
  }

  // Delete a meal
  deleteMeal(day: string, type: string): void {
    this.meals = this.meals.filter(
      meal => !(meal.day === day && meal.type === type)
    );

    this.cdr.detectChanges();

    this.saveMealsToFirebase();
  }

  // Close and reset the form
  cancelForm(): void {
    this.showForm = false;
    this.editing = false;
    this.editingDay = '';
    this.editingType = '';

    this.mealForm.reset();

    this.cdr.detectChanges();
  }
}
