import { isFavorite, toggleFavorite } from '@/services/storage';
import * as Haptics from 'expo-haptics';
import { Image as ExpoImage } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

export default function ProductScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const [favorite, setFavorite] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkFavorite();
  }, []);

  const checkFavorite = async () => {
    if (params.barcode) {
      const fav = await isFavorite(params.barcode as string);
      setFavorite(fav);
    }
    setLoading(false);
  };

  const handleToggleFavorite = async () => {
    if (!params.barcode) return;
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await toggleFavorite(params.barcode as string);
    setFavorite(!favorite);
  };

  const nutriments = params.nutriments ? JSON.parse(params.nutriments as string) : {};

  const renderNutrient = (label: string, value: number | undefined, unit: string = 'g') => {
    if (value === undefined || value === null) return null;
    return (
      <View style={styles.nutrientRow}>
        <Text style={styles.nutrientLabel}>{label}</Text>
        <Text style={styles.nutrientValue}>
          {value.toFixed(1)} {unit}
        </Text>
      </View>
    );
  };

  const getScoreColor = (score: string | null | undefined) => {
    if (!score) return '#666';
    const upperScore = score.toUpperCase();
    if (upperScore === 'A' || upperScore === '1') return '#4CAF50';
    if (upperScore === 'B' || upperScore === '2') return '#8BC34A';
    if (upperScore === 'C' || upperScore === '3') return '#FFC107';
    if (upperScore === 'D' || upperScore === '4') return '#FF9800';
    if (upperScore === 'E' || upperScore === '5') return '#F44336';
    return '#666';
  };

  const getNovaGroupText = (group: string | null | undefined) => {
    if (!group) return null;
    const num = parseInt(group);
    if (num === 1) return 'Unprocessed or minimally processed';
    if (num === 2) return 'Processed culinary ingredients';
    if (num === 3) return 'Processed foods';
    if (num === 4) return 'Ultra-processed foods';
    return null;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {params.imageUrl && (
        <ExpoImage
          source={{ uri: params.imageUrl as string }}
          style={styles.productImage}
          contentFit="contain"
          transition={200}
        />
      )}

      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.productName}>{params.name || 'Unknown Product'}</Text>
          <TouchableOpacity onPress={handleToggleFavorite} style={styles.favoriteButton}>
            <Text style={styles.favoriteIcon}>{favorite ? '❤️' : '🤍'}</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.brand}>{params.brand || 'Unknown Brand'}</Text>
        <Text style={styles.quantity}>Quantity: {params.quantity || 'N/A'}</Text>
        {params.barcode && (
          <Text style={styles.barcode}>Barcode: {params.barcode}</Text>
        )}
      </View>

      {(params.nutriscore || params.novaGroup || params.ecoscore) && (
        <View style={styles.scoresContainer}>
          {params.nutriscore && (
            <View style={styles.scoreBadge}>
              <Text style={styles.scoreLabel}>Nutri-Score</Text>
              <Text
                style={[
                  styles.scoreValue,
                  { color: getScoreColor(params.nutriscore as string) },
                ]}>
                {params.nutriscore.toUpperCase()}
              </Text>
            </View>
          )}
          {params.novaGroup && (
            <View style={styles.scoreBadge}>
              <Text style={styles.scoreLabel}>NOVA Group</Text>
              <Text
                style={[
                  styles.scoreValue,
                  { color: getScoreColor(params.novaGroup as string) },
                ]}>
                {params.novaGroup}
              </Text>
            </View>
          )}
          {params.ecoscore && (
            <View style={styles.scoreBadge}>
              <Text style={styles.scoreLabel}>Eco-Score</Text>
              <Text
                style={[
                  styles.scoreValue,
                  { color: getScoreColor(params.ecoscore as string) },
                ]}>
                {params.ecoscore.toUpperCase()}
              </Text>
            </View>
          )}
        </View>
      )}

      {params.novaGroup && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Processing Level</Text>
          <Text style={styles.novaText}>{getNovaGroupText(params.novaGroup as string)}</Text>
        </View>
      )}

      {Object.keys(nutriments).length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nutritional Information (per 100g)</Text>
          {renderNutrient('Energy', nutriments.energy_kcal_100g, 'kcal')}
          {renderNutrient('Proteins', nutriments.proteins_100g)}
          {renderNutrient('Carbohydrates', nutriments.carbohydrates_100g)}
          {renderNutrient('Sugars', nutriments.sugars_100g)}
          {renderNutrient('Fat', nutriments.fat_100g)}
          {renderNutrient('Fiber', nutriments.fiber_100g)}
          {renderNutrient('Salt', nutriments.salt_100g, 'g')}
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ingredients</Text>
        <Text style={styles.ingredients}>
          {params.ingredients || 'No ingredients information available'}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}>
        <Text style={styles.backButtonText}>Back to Scanner</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  productImage: {
    width: '100%',
    height: 300,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  productName: {
    fontSize: 24,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 10,
  },
  favoriteButton: {
    padding: 5,
  },
  favoriteIcon: {
    fontSize: 28,
  },
  brand: {
    fontSize: 18,
    color: '#666',
    marginBottom: 4,
  },
  quantity: {
    fontSize: 16,
    color: '#888',
    marginBottom: 4,
  },
  barcode: {
    fontSize: 14,
    color: '#999',
    fontFamily: 'monospace',
  },
  scoresContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    backgroundColor: '#f9f9f9',
  },
  scoreBadge: {
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  scoreValue: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  novaText: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  nutrientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  nutrientLabel: {
    fontSize: 16,
    color: '#333',
  },
  nutrientValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  ingredients: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  backButton: {
    margin: 20,
    padding: 15,
    backgroundColor: '#4CAF50',
    borderRadius: 25,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

