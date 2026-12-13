
export interface Ingredient {
  name: string;
  quantity: string;
}

export interface Recipe {
  id: string;
  userId: string;
  title: string;
  description: string;
  imageUrl: string;
  cuisine: string;
  category?: string;
  ingredients: Ingredient[];
  instructions: string[];
  cookingTime: number;
  servings: number;
  createdAt: string;
  updatedAt: string;
  
}
