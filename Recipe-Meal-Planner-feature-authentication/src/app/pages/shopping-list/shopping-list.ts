
import { Component, OnInit } from '@angular/core';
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

interface ShoppingItem {
  name: string;
  quantities: string[];
  checked: boolean;
}

@Component({
  selector: 'app-shopping-list',
  standalone: false,
  templateUrl: './shopping-list.html',
  styleUrl: './shopping-list.less'
})
export class ShoppingList implements OnInit {

  recipes: Recipe[] = [];
  meals: Meal[] = [];
  shoppingItems: ShoppingItem[] = [];

  private recipesLoaded = false;
  private mealsLoaded = false;

  constructor(
    private recipeService: RecipeService,
    private authService: AuthService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.loadRecipes();
    this.loadMeals();
  }

  loadRecipes(): void {
    this.recipeService.getRecipes().subscribe({
      next: recipes => {
        this.recipes = recipes;

        console.log('Loaded recipes:', recipes);

        this.recipesLoaded = true;
        this.generateShoppingList();
      },
      error: error => console.error('Error loading recipes:', error)
    });
  }

  loadMeals(): void {
    const uid = this.authService.getCurrentUserId();
    const token = localStorage.getItem('idToken');

    console.log('Current user ID:', uid);
    console.log('Token available:', !!token);

    if (!uid || !token) {
      console.error('Please log in to view your shopping list.');
      return;
    }

    const url =
      `${firebaseConfig.databaseURL}/mealPlans/${uid}.json?auth=${encodeURIComponent(token)}`;

    this.http.get<{ [key: string]: Meal } | Meal[] | null>(url).subscribe({
      next: data => {
        console.log('Firebase meal plan:', data);

        this.meals = data
          ? Array.isArray(data) ? data : Object.values(data)
          : [];

        console.log('Loaded meals:', this.meals);

        this.mealsLoaded = true;
        this.generateShoppingList();
      },
      error: error => console.error('Error loading meal plan:', error)
    });
  }

  generateShoppingList(): void {
    if (!this.recipesLoaded || !this.mealsLoaded) {
      return;
    }

    console.log('Generating shopping list...');
    console.log('Meals:', this.meals);
    console.log('Recipes:', this.recipes);

    const ingredientsMap = new Map<string, ShoppingItem>();

    this.meals.forEach(meal => {
      const recipe = this.recipes.find(
        item => item.id === meal.recipeId
      );

      console.log('Matching recipe for meal:', meal, recipe);

      if (!recipe || !recipe.ingredients) {
        return;
      }

      recipe.ingredients.forEach(ingredient => {
        const key = ingredient.name.trim().toLowerCase();

        if (!ingredientsMap.has(key)) {
          ingredientsMap.set(key, {
            name: ingredient.name,
            quantities: [],
            checked: false
          });
        }

        const item = ingredientsMap.get(key)!;

        if (
          ingredient.quantity &&
          !item.quantities.includes(ingredient.quantity)
        ) {
          item.quantities.push(ingredient.quantity);
        }
      });
    });

    this.shoppingItems = Array.from(ingredientsMap.values());

    console.log('Final shopping items:', this.shoppingItems);
  }
}
