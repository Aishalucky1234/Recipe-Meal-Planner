
export interface Ingredient {
  name: string;
  quantity: string;
}

export interface Nutrition {
  calories: number;
  protein: number;
  carbohydrates: number;
  fat: number;
}

export interface Recipe {
  id: string;
  userId: string;
  title: string;
  description: string;
  imageUrl: string;
  cuisine: string;
  category?: string;
  nutrition?: Nutrition;
  ingredients: Ingredient[];
  instructions: string[];
  cookingTime: number;
  servings: number;
  createdAt: string;
  updatedAt: string;

  // Recipe sharing preference
  // true = Public, false or undefined = Private
  isPublic?: boolean;
}
