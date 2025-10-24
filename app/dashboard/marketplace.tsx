import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Dimensions,
  Image,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';

const { width } = Dimensions.get('window');

interface MarketplaceDesign {
  id: string;
  name: string;
  designer: string;
  price: number;
  likes: number;
  views: number;
  image: string;
  category: string;
  featured?: boolean;
}

// Mock data for marketplace designs
const marketplaceDesigns: MarketplaceDesign[] = [
  {
    id: '1',
    name: 'Summer Bloom Dress',
    designer: 'Sarah K.',
    price: 89.99,
    likes: 234,
    views: 1205,
    image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
    category: 'Dresses',
    featured: true,
  },
  {
    id: '2',
    name: 'Urban Denim Jacket',
    designer: 'Mike R.',
    price: 124.50,
    likes: 156,
    views: 890,
    image: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
    category: 'Jackets',
  },
  {
    id: '3',
    name: 'Elegant Evening Gown',
    designer: 'Emma L.',
    price: 299.00,
    likes: 432,
    views: 2100,
    image: 'https://images.unsplash.com/photo-1566479179817-c9c24e5032a0?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
    category: 'Dresses',
    featured: true,
  },
  {
    id: '4',
    name: 'Casual Cotton Shirt',
    designer: 'Alex P.',
    price: 45.75,
    likes: 89,
    views: 456,
    image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
    category: 'Shirts',
  },
];

const categories = ['All', 'Dresses', 'Shirts', 'Jackets', 'Pants', 'Accessories'];

export default function Marketplace() {
  const { user } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [designs, setDesigns] = useState<MarketplaceDesign[]>(marketplaceDesigns);
  const [filteredDesigns, setFilteredDesigns] = useState<MarketplaceDesign[]>(marketplaceDesigns);

  useEffect(() => {
    // Filter designs based on search query and category
    let filtered = designs;

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(design => design.category === selectedCategory);
    }

    if (searchQuery) {
      filtered = filtered.filter(
        design =>
          design.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          design.designer.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredDesigns(filtered);
  }, [searchQuery, selectedCategory, designs]);

  const renderDesignCard = ({ item }: { item: MarketplaceDesign }) => (
    <TouchableOpacity style={styles.designCard} onPress={() => handleDesignPress(item)}>
      <Image source={{ uri: item.image }} style={styles.designImage} />
      {item.featured && (
        <View style={styles.featuredBadge}>
          <Ionicons name="star" size={12} color="#fff" />
          <Text style={styles.featuredText}>Featured</Text>
        </View>
      )}
      <View style={styles.designInfo}>
        <Text style={styles.designName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.designerName}>by {item.designer}</Text>
        <View style={styles.designMeta}>
          <Text style={styles.priceText}>${item.price.toFixed(2)}</Text>
          <View style={styles.interactionRow}>
            <View style={styles.interactionItem}>
              <Ionicons name="heart" size={14} color="#FF3B30" />
              <Text style={styles.interactionText}>{item.likes}</Text>
            </View>
            <View style={styles.interactionItem}>
              <Ionicons name="eye" size={14} color="#666" />
              <Text style={styles.interactionText}>{item.views}</Text>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const handleDesignPress = (design: MarketplaceDesign) => {
    // Navigate to design details or show preview
    console.log('Design pressed:', design.name);
  };

  const handleLikeDesign = (designId: string) => {
    setDesigns(prev =>
      prev.map(design =>
        design.id === designId
          ? { ...design, likes: design.likes + 1 }
          : design
      )
    );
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

      {/* Featured Section */}
      {selectedCategory === 'All' && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Designs</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.featuredContainer}
          >
            {marketplaceDesigns
              .filter(design => design.featured)
              .map((design) => (
                <TouchableOpacity
                  key={design.id}
                  style={styles.featuredCard}
                  onPress={() => handleDesignPress(design)}
                >
                  <Image source={{ uri: design.image }} style={styles.featuredImage} />
                  <View style={styles.featuredOverlay}>
                    <Text style={styles.featuredTitle}>{design.name}</Text>
                    <Text style={styles.featuredPrice}>${design.price}</Text>
                  </View>
                </TouchableOpacity>
              ))}
          </ScrollView>
        </View>
      )}

      {/* All Designs Grid */}
      <View style={styles.gridSection}>
        <Text style={styles.gridTitle}>
          {selectedCategory === 'All' ? 'All Designs' : selectedCategory}
          <Text style={styles.resultsCount}> ({filteredDesigns.length})</Text>
        </Text>
        
        <FlatList
          data={filteredDesigns}
          renderItem={renderDesignCard}
          numColumns={2}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.gridContainer}
          ItemSeparatorComponent={() => <View style={styles.gridSeparator} />}
        />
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
  section: {
    marginTop: 24,
    paddingHorizontal: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  seeAllText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
  },
  featuredContainer: {
    paddingRight: 24,
    gap: 16,
  },
  featuredCard: {
    width: 240,
    height: 160,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  featuredImage: {
    width: '100%',
    height: '100%',
  },
  featuredOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 16,
  },
  featuredTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  featuredPrice: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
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
  },
  featuredBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FF9500',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    gap: 2,
  },
  featuredText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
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
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  interactionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  interactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  interactionText: {
    fontSize: 12,
    color: '#666',
  },
});