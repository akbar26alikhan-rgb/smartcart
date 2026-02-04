
export type Category = 
  | 'Produce' 
  | 'Dairy' 
  | 'Bakery' 
  | 'Meat' 
  | 'Pantry' 
  | 'Frozen' 
  | 'Cleaning' 
  | 'Hygiene' 
  | 'Snacks' 
  | 'Drinks' 
  | 'Other';

export interface GroceryItem {
  id: string;
  name: string;
  quantity?: string;
  category: Category;
  checked: boolean;
  createdAt: number;
}

export interface SmartParseResult {
  items: Array<{
    name: string;
    quantity?: string;
    category: Category;
  }>;
}

export const CATEGORY_COLORS: Record<Category, string> = {
  Produce: 'bg-green-100 text-green-800 border-green-200',
  Dairy: 'bg-blue-100 text-blue-800 border-blue-200',
  Bakery: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  Meat: 'bg-red-100 text-red-800 border-red-200',
  Pantry: 'bg-amber-100 text-amber-800 border-amber-200',
  Frozen: 'bg-cyan-100 text-cyan-800 border-cyan-200',
  Cleaning: 'bg-purple-100 text-purple-800 border-purple-200',
  Hygiene: 'bg-pink-100 text-pink-800 border-pink-200',
  Snacks: 'bg-orange-100 text-orange-800 border-orange-200',
  Drinks: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  Other: 'bg-gray-100 text-gray-800 border-gray-200',
};
