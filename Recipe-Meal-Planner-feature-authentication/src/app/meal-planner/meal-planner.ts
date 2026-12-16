
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

import { RecipeService } from '../shared/services/recipe.service';
import { AuthService } from '../shared/services/auth.service';
import { Recipe } from '../shared/models/recipe.model';
import { firebaseConfig } from '../shared/services/firebase-config';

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
    private http: HttpClient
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

  private getMealPlanUrl(): string {
    const uid = this.authService.getCurrentUserId();
    const token = localStorage.getItem('idToken');

    if (!uid || !token) {
      throw new Error('Please log in before accessing your meal plan.');
    }

    return `${firebaseConfig.databaseURL}/mealPlans/${uid}.json?auth=${encodeURIComponent(token)}`;
  }

  loadRecipes(): void {
    this.recipeService.getRecipes().subscribe({
      next: recipes => {
        this.recipes = recipes;
      },
      error: error => console.error('Error loading recipes:', error)
    });
  }

  loadMeals(): void {
    try {
      this.http.get<{ [key: string]: Meal } | null>(
        this.getMealPlanUrl()
      ).subscribe({
        next: data => {
          this.meals = data ? Object.values(data) : [];
        },
        error: error => console.error('Error loading meal plan:', error)
      });
    } catch (error) {
      console.error(error);
    }
  }

  saveMealsToFirebase(): void {
    try {
      this.http.put(this.getMealPlanUrl(), this.meals).subscribe({
        next: () => console.log('Meal plan saved to Firebase.'),
        error: error => console.error('Error saving meal plan:', error)
      });
    } catch (error) {
      console.error(error);
    }
  }

  getMeal(day: string, type: string): Meal | undefined {
    return this.meals.find(
      meal => meal.day === day && meal.type === type
    );
  }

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

    this.saveMealsToFirebase();
    this.cancelForm();
  }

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
    }
  }

  deleteMeal(day: string, type: string): void {
    this.meals = this.meals.filter(
      meal => !(meal.day === day && meal.type === type)
    );

    this.saveMealsToFirebase();
  }

  cancelForm(): void {
    this.showForm = false;
    this.editing = false;
    this.editingDay = '';
    this.editingType = '';
    this.mealForm.reset();
  }
}
