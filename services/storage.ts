import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ScannedProduct {
  barcode: string;
  name: string;
  brand: string;
  quantity: string;
  ingredients: string;
  imageUrl: string | null;
  scannedAt: number;
  isFavorite?: boolean;
}

const HISTORY_KEY = '@product_scanner:history';
const FAVORITES_KEY = '@product_scanner:favorites';

export async function saveToHistory(product: Omit<ScannedProduct, 'scannedAt'>): Promise<void> {
  try {
    const history = await getHistory();
    const newProduct: ScannedProduct = {
      ...product,
      scannedAt: Date.now(),
    };
    
    // Remove duplicate if exists and add to front
    const filtered = history.filter(p => p.barcode !== product.barcode);
    const updated = [newProduct, ...filtered].slice(0, 100); // Keep last 100
    
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('Error saving to history:', error);
  }
}

export async function getHistory(): Promise<ScannedProduct[]> {
  try {
    const data = await AsyncStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting history:', error);
    return [];
  }
}

export async function clearHistory(): Promise<void> {
  try {
    await AsyncStorage.removeItem(HISTORY_KEY);
  } catch (error) {
    console.error('Error clearing history:', error);
  }
}

export async function toggleFavorite(barcode: string): Promise<void> {
  try {
    const favorites = await getFavorites();
    const isFavorite = favorites.includes(barcode);
    
    if (isFavorite) {
      const updated = favorites.filter(f => f !== barcode);
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    } else {
      const updated = [...favorites, barcode];
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    }
    
    // Update history item
    const history = await getHistory();
    const updatedHistory = history.map(product => 
      product.barcode === barcode 
        ? { ...product, isFavorite: !isFavorite }
        : product
    );
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
  } catch (error) {
    console.error('Error toggling favorite:', error);
  }
}

export async function getFavorites(): Promise<string[]> {
  try {
    const data = await AsyncStorage.getItem(FAVORITES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting favorites:', error);
    return [];
  }
}

export async function isFavorite(barcode: string): Promise<boolean> {
  try {
    const favorites = await getFavorites();
    return favorites.includes(barcode);
  } catch (error) {
    console.error('Error checking favorite:', error);
    return false;
  }
}

