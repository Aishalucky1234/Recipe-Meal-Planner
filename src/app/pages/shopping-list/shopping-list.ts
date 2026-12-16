
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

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
  category: string;
}

interface ShoppingGroup {
  category: string;
  icon: string;
  items: ShoppingItem[];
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
  shoppingGroups: ShoppingGroup[] = [];

  private recipesLoaded = false;
  private mealsLoaded = false;

  constructor(
    private recipeService: RecipeService,
    private authService: AuthService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadRecipes();
    this.loadMeals();
  }

  // Firebase URL for the current user's saved shopping list
  private getShoppingListUrl(): string {
    const uid = this.authService.getCurrentUserId();
    const token = localStorage.getItem('idToken');

    if (!uid || !token) {
      throw new Error('Please log in to access your shopping list.');
    }

    return `${firebaseConfig.databaseURL}/shoppingLists/${uid}.json?auth=${encodeURIComponent(token)}`;
  }

  // Load website recipes and user-posted recipes
  loadRecipes(): void {
    this.recipeService.getAllRecipes().subscribe({
      next: recipes => {
        this.recipes = recipes;
        this.recipesLoaded = true;

        console.log('Shopping list recipes loaded:', this.recipes);

        this.generateShoppingList();
      },
      error: error => {
        console.error('Error loading recipes:', error);
      }
    });
  }

  // Load saved meals from Firebase
  loadMeals(): void {
    const uid = this.authService.getCurrentUserId();
    const token = localStorage.getItem('idToken');

    if (!uid || !token) {
      console.error('Please log in to view your shopping list.');
      return;
    }

    const url =
      `${firebaseConfig.databaseURL}/mealPlans/${uid}.json?auth=${encodeURIComponent(token)}`;

    this.http.get<{ [key: string]: Meal } | Meal[] | null>(url).subscribe({
      next: data => {
        if (data) {
          this.meals = Array.isArray(data)
            ? data
            : Object.values(data);
        } else {
          this.meals = [];
        }

        this.mealsLoaded = true;

        console.log('Shopping list meals loaded:', this.meals);

        this.generateShoppingList();
      },
      error: error => {
        console.error('Error loading meal plan:', error);
      }
    });
  }

  // Automatically identify an ingredient's category

private getIngredientCategory(name: string): string {
  const ingredient = name.toLowerCase().trim();

  const categories: { [key: string]: string[] } = {

    'Fruits & Vegetables': [
      'tomato', 'onion', 'garlic', 'potato', 'carrot',
      'broccoli', 'spinach', 'lettuce', 'cucumber',
      'bell pepper', 'mushroom', 'lemon',
      'lime', 'apple', 'banana', 'orange', 'avocado',
      'parsley', 'cilantro', 'basil', 'ginger',
      'zucchini', 'corn', 'celery', 'cabbage',
      'strawberry', 'strawberries', 'blueberry',
      'blueberries', 'grape', 'grapes', 'watermelon',
      'pineapple', 'mango', 'peach', 'pear',
      'cherry', 'cherries', 'raspberry', 'raspberries',
      'blackberry', 'blackberries', 'kiwi', 'melon',
      'eggplant', 'asparagus', 'green beans',
      'sweet potato', 'fruit', 'vegetable'
    ],

    'Meat & Seafood': [
      'chicken', 'beef', 'pork', 'lamb', 'turkey',
      'fish', 'salmon', 'tuna', 'shrimp', 'prawn',
      'bacon', 'sausage', 'steak', 'meat', 'ham',
      'crab', 'lobster', 'mussels', 'squid'
    ],

    'Dairy & Eggs': [
      'milk', 'butter', 'cheese', 'cream',
      'yogurt', 'yoghurt', 'egg', 'parmesan',
      'mozzarella', 'cheddar', 'feta', 'ricotta',
      'cream cheese', 'sour cream'
    ],

    'Bakery & Grains': [
      'bread', 'flour', 'pasta', 'rice', 'noodle',
      'spaghetti', 'fettuccine', 'oat', 'cereal',
      'tortilla', 'bun', 'breadcrumbs', 'quinoa',
      'couscous', 'barley', 'wrap'
    ],

    'Spices & Seasonings': [
      'salt', 'black pepper', 'white pepper',
      'paprika', 'cumin', 'cinnamon', 'oregano',
      'thyme', 'chili', 'chilli', 'turmeric',
      'seasoning', 'spice', 'curry powder',
      'rosemary', 'nutmeg', 'cloves',
      'coriander', 'cardamom', 'garam masala',
      'cayenne', 'dried herbs', 'chili flakes'
    ],

    'Pantry & Dry Goods': [
      'oil', 'sugar', 'honey', 'vinegar',
      'soy sauce', 'tomato paste', 'sauce',
      'beans', 'lentils', 'stock', 'broth',
      'nuts', 'almond', 'peanut', 'coconut',
      'baking powder', 'vanilla', 'coffee',
      'tea', 'cocoa', 'chocolate', 'jam',
      'mayonnaise', 'mustard', 'ketchup'
    ]
  };

  // Check longer ingredient names first to avoid
  // matching a generic word before a specific one.
  for (const category in categories) {
    const found = categories[category].some(item =>
      ingredient.includes(item)
    );

    if (found) {
      return category;
    }
  }

  return 'Other Items';
}


  // Category icons
  private getCategoryIcon(category: string): string {
    const icons: { [key: string]: string } = {
      'Fruits & Vegetables': '🥬',
      'Meat & Seafood': '🥩',
      'Dairy & Eggs': '🥛',
      'Bakery & Grains': '🍞',
      'Spices & Seasonings': '🧂',
      'Pantry & Dry Goods': '🥫',
      'Other Items': '🛒'
    };

    return icons[category] || '🛒';
  }

  // Generate ingredients from planned recipes
  generateShoppingList(): void {
    if (!this.recipesLoaded || !this.mealsLoaded) {
      return;
    }

    const ingredientsMap = new Map<string, ShoppingItem>();

    this.meals.forEach(meal => {
      const recipe = this.recipes.find(
        item => item.id === meal.recipeId
      );

      if (!recipe || !recipe.ingredients) {
        console.warn('Recipe or ingredients not found:', meal.name);
        return;
      }

      recipe.ingredients.forEach(ingredient => {
        const key = ingredient.name.trim().toLowerCase();

        if (!ingredientsMap.has(key)) {
          ingredientsMap.set(key, {
            name: ingredient.name,
            quantities: [],
            checked: false,
            category: this.getIngredientCategory(ingredient.name)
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

    const generatedItems = Array.from(ingredientsMap.values());

    // Load previously saved checkbox statuses
    this.loadSavedShoppingStatuses(generatedItems);
  }

  // Restore purchased statuses from Firebase
  private loadSavedShoppingStatuses(
    generatedItems: ShoppingItem[]
  ): void {
    try {
      this.http.get<{ [key: string]: ShoppingItem } | ShoppingItem[] | null>(
        this.getShoppingListUrl()
      ).subscribe({
        next: savedData => {
          let savedItems: ShoppingItem[] = [];

          if (savedData) {
            savedItems = Array.isArray(savedData)
              ? savedData
              : Object.values(savedData);
          }

          // Match saved checkbox states by ingredient name
          this.shoppingItems = generatedItems.map(item => {
            const savedItem = savedItems.find(
              saved =>
                saved.name.trim().toLowerCase() ===
                item.name.trim().toLowerCase()
            );

            return {
              ...item,
              checked: savedItem ? savedItem.checked : false
            };
          });

          this.buildShoppingGroups();

          this.cdr.detectChanges();
        },
        error: error => {
          console.error('Error loading saved shopping statuses:', error);

          this.shoppingItems = generatedItems;
          this.buildShoppingGroups();

          this.cdr.detectChanges();
        }
      });
    } catch (error) {
      console.error('Error accessing shopping list:', error);
    }
  }

  // Save checkbox changes to Firebase
  toggleItem(item: ShoppingItem): void {
    item.checked = !item.checked;

    this.buildShoppingGroups();

    try {
      this.http.put(
        this.getShoppingListUrl(),
        this.shoppingItems
      ).subscribe({
        next: () => {
          console.log('Shopping list updated in Firebase.');
        },
        error: error => {
          console.error('Error saving shopping list:', error);
        }
      });
    } catch (error) {
      console.error('Error accessing shopping list:', error);
    }
  }

  // Group ingredients by category
  private buildShoppingGroups(): void {
    const categoryOrder = [
      'Fruits & Vegetables',
      'Meat & Seafood',
      'Dairy & Eggs',
      'Bakery & Grains',
      'Spices & Seasonings',
      'Pantry & Dry Goods',
      'Other Items'
    ];

    this.shoppingGroups = categoryOrder
      .map(category => ({
        category,
        icon: this.getCategoryIcon(category),
        items: this.shoppingItems.filter(
          item => item.category === category
        )
      }))
      .filter(group => group.items.length > 0);
  }

  // Number of purchased ingredients
  getPurchasedCount(): number {
    return this.shoppingItems.filter(item => item.checked).length;
  }

  // Total number of ingredients
  getTotalCount(): number {
    return this.shoppingItems.length;
  }
}
