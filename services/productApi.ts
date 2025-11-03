import axios from 'axios';

export interface ProductData {
  code: string;
  product?: {
    product_name?: string;
    brands?: string;
    quantity?: string;
    ingredients_text?: string;
    image_url?: string;
    image_front_url?: string;
    image_front_small_url?: string;
    nutriments?: {
      energy_kcal_100g?: number;
      proteins_100g?: number;
      carbohydrates_100g?: number;
      fat_100g?: number;
      fiber_100g?: number;
      sugars_100g?: number;
      salt_100g?: number;
    };
    nutriscore_grade?: string;
    nova_group?: number;
    ecoscore_grade?: string;
  };
  status: number;
  status_verbose: string;
}

const OPEN_FOOD_FACTS_API = 'https://world.openfoodfacts.org/api/v2/product';

export async function fetchProductByBarcode(barcode: string): Promise<ProductData | null> {
  try {
    const response = await axios.get<ProductData>(`${OPEN_FOOD_FACTS_API}/${barcode}.json`);
    
    if (response.data.status === 1 && response.data.product) {
      return response.data;
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching product:', error);
    throw error;
  }
}

export function formatProductData(data: ProductData) {
  const product = data.product;
  if (!product) return null;

  return {
    barcode: data.code,
    name: product.product_name || 'Unknown Product',
    brand: product.brands || 'Unknown Brand',
    quantity: product.quantity || 'N/A',
    ingredients: product.ingredients_text || 'No ingredients listed',
    imageUrl: product.image_front_url || product.image_url || product.image_front_small_url || null,
    nutriments: product.nutriments || {},
    nutriscore: product.nutriscore_grade || null,
    novaGroup: product.nova_group || null,
    ecoscore: product.ecoscore_grade || null,
  };
}

