import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Dimensions,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ApiError, apiRequest } from '../../lib/apiClient';

const { width } = Dimensions.get('window');

interface MarketplaceDesign {
  id: string;
  name: string;
  designer_name: string;
  description: string;
  category: string;
  fabric: string;
  primary_color: string;
  secondary_color: string;
  created_at: string;
}

const categories = ['All', 'Dresses', 'Shirts', 'Jackets', 'Pants', 'Accessories'];

export default function Marketplace() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [designs, setDesigns] = useState<MarketplaceDesign[]>([]);
  const [filteredDesigns, setFilteredDesigns] = useState<MarketplaceDesign[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let filtered = designs;

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(
        design =>
          design.category.toLowerCase() === selectedCategory.toLowerCase() ||
          `${design.category.toLowerCase()}s` === selectedCategory.toLowerCase()
      );
    }

    if (searchQuery) {
      filtered = filtered.filter(
        design =>
          design.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          design.designer_name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredDesigns(filtered);
  }, [searchQuery, selectedCategory, designs]);

  const loadDesigns = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      setDesigns(await apiRequest<MarketplaceDesign[]>('/api/marketplace/designs', {
        authenticate: false,
      }));
    } catch (error) {
      setLoadError(
        error instanceof ApiError ? error.message : 'Unable to load marketplace designs.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDesigns();
  }, []);

  const renderDesignCard = ({ item }: { item: MarketplaceDesign }) => (
    <TouchableOpacity style={styles.designCard} onPress={() => handleDesignPress(item)}>
      <View style={[styles.designImage, { backgroundColor: item.primary_color }]}>
        <View style={[styles.secondaryColor, { backgroundColor: item.secondary_color }]} />
      </View>
      <View style={styles.designInfo}>
        <Text style={styles.designName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.designerName}>by {item.designer_name}</Text>
        <View style={styles.designMeta}>
          <Text style={styles.priceText}>Custom order</Text>
          <Ionicons name="arrow-forward-circle-outline" size={20} color="#007AFF" />
        </View>
      </View>
    </TouchableOpacity>
  );

  const handleDesignPress = (design: MarketplaceDesign) => {
    router.push({ pathname: '/custom-orders', params: { designId: design.id } });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Marketplace</Text>
        <Text style={styles.subtitle}>Discover amazing designs from our community</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchSection}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search designs, designers..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              style={styles.clearButton}
            >
              <Ionicons name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="options" size={20} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {/* Categories */}
      <View style={styles.categoriesSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContainer}
        >
          {categories.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryButton,
                selectedCategory === category && styles.categoryButtonActive,
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === category && styles.categoryTextActive,
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* All Designs Grid */}
      <View style={styles.gridSection}>
        <Text style={styles.gridTitle}>
          {selectedCategory === 'All' ? 'All Designs' : selectedCategory}
          <Text style={styles.resultsCount}> ({filteredDesigns.length})</Text>
        </Text>
        
        {loading ? (
          <View style={styles.stateContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.stateText}>Loading public designs...</Text>
          </View>
        ) : loadError ? (
          <View style={styles.stateContainer}>
            <Text style={styles.errorText}>{loadError}</Text>
            <TouchableOpacity onPress={() => void loadDesigns()}>
              <Text style={styles.retryText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : filteredDesigns.length === 0 ? (
          <View style={styles.stateContainer}>
            <Text style={styles.stateText}>
              {designs.length ? 'No designs match your search.' : 'No public designs yet.'}
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredDesigns}
            renderItem={renderDesignCard}
            numColumns={2}
            columnWrapperStyle={styles.row}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.gridContainer}
            ItemSeparatorComponent={() => <View style={styles.gridSeparator} />}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  searchSection: {
    backgroundColor: '#fff',
    paddingHorizontal: 24,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 48,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  clearButton: {
    padding: 4,
  },
  filterButton: {
    width: 48,
    height: 48,
    backgroundColor: '#F0F8FF',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoriesSection: {
    backgroundColor: '#fff',
    paddingBottom: 16,
  },
  categoriesContainer: {
    paddingHorizontal: 24,
    gap: 12,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F8F9FA',
  },
  categoryButtonActive: {
    backgroundColor: '#007AFF',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  categoryTextActive: {
    color: '#fff',
  },
  gridSection: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  gridTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  resultsCount: {
    fontSize: 16,
    fontWeight: '400',
    color: '#666',
  },
  gridContainer: {
    paddingBottom: 100,
  },
  row: {
    justifyContent: 'space-between',
  },
  gridSeparator: {
    height: 16,
  },
  designCard: {
    width: (width - 64) / 2,
    backgroundColor: '#fff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  designImage: {
    width: '100%',
    height: 120,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: 12,
  },
  secondaryColor: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#fff',
  },
  designInfo: {
    padding: 12,
  },
  designName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  designerName: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  designMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#007AFF',
  },
  stateContainer: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  stateText: {
    color: '#666',
    fontSize: 16,
    textAlign: 'center',
  },
  errorText: {
    color: '#B42318',
    textAlign: 'center',
  },
  retryText: {
    color: '#007AFF',
    fontWeight: '600',
  },
});