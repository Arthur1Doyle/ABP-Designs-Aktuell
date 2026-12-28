import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { router } from 'expo-router';
import { ApiError, apiRequest } from '../../lib/apiClient';

const { width } = Dimensions.get('window');

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  route: string;
}

const quickActions: QuickAction[] = [
  {
    id: '1',
    title: 'New Design',
    description: 'Start creating',
    icon: 'add-circle',
    color: '#007AFF',
    route: '/design/create',
  },
  {
    id: '2',
    title: '3D Preview',
    description: 'View in 3D',
    icon: 'cube',
    color: '#FF3B30',
    route: '/3d-studio',
  },
  {
    id: '3',
    title: 'AR Try-On',
    description: 'Camera preview',
    icon: 'camera',
    color: '#FF9500',
    route: '/ar-tryon',
  },
  {
    id: '4',
    title: 'My Designs',
    description: 'Manage designs',
    icon: 'shirt',
    color: '#32D74B',
    route: '/designs/my-designs',
  },
];

interface DashboardDesign {
  id: string;
  name: string;
  category: string;
  primary_color: string;
}

export default function DashboardHome() {
  const { user, token, isLoading: authLoading } = useAuthStore();
  const [recentDesigns, setRecentDesigns] = useState<DashboardDesign[]>([]);
  const [designCount, setDesignCount] = useState<number | null>(null);
  const [orderCount, setOrderCount] = useState<number | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const isDashboardLoading = authLoading || dashboardLoading;

  useEffect(() => {
    if (authLoading) return;
    if (!token) {
      setRecentDesigns([]);
      setDesignCount(0);
      setOrderCount(null);
      setDashboardError(null);
      setDashboardLoading(false);
      return;
    }

    let active = true;
    setDashboardLoading(true);
    setDashboardError(null);
    Promise.all([
      apiRequest<DashboardDesign[]>('/api/designs', { token }),
      apiRequest<{ id: string }[]>('/api/orders', { token }),
    ])
      .then(([designs, orders]) => {
        if (!active) return;
        setRecentDesigns(designs.slice(0, 5));
        setDesignCount(designs.length);
        setOrderCount(orders.length);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setDashboardError(
          error instanceof ApiError ? error.message : 'Unable to load your dashboard.'
        );
      })
      .finally(() => {
        if (active) setDashboardLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, token, loadAttempt]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.greeting}>Hello, {user?.username || 'Designer'}! 👋</Text>
              <Text style={styles.subGreeting}>Ready to create something amazing?</Text>
            </View>
          </View>
        </View>

        {/* Stats Card */}
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>Your Stats</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {isDashboardLoading ? '...' : dashboardError ? '—' : designCount ?? 0}
              </Text>
              <Text style={styles.statLabel}>Designs</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {isDashboardLoading ? '...' : dashboardError ? '—' : orderCount ?? 0}
              </Text>
              <Text style={styles.statLabel}>Orders</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            {quickActions.map((action) => (
              <TouchableOpacity
                key={action.id}
                style={styles.quickActionCard}
                onPress={() => router.push(action.route as any)}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: `${action.color}15` }]}>
                  <Ionicons name={action.icon} size={28} color={action.color} />
                </View>
                <Text style={styles.quickActionTitle}>{action.title}</Text>
                <Text style={styles.quickActionDescription}>{action.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Designs */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Designs</Text>
            <TouchableOpacity onPress={() => router.push('/designs/my-designs')}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          
          {isDashboardLoading ? (
            <View style={styles.emptyState}>
              <ActivityIndicator size="large" color="#007AFF" />
              <Text style={styles.emptyStateDescription}>Loading your designs...</Text>
            </View>
          ) : dashboardError ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateDescription}>{dashboardError}</Text>
              <TouchableOpacity
                style={styles.createButton}
                onPress={() => setLoadAttempt(attempt => attempt + 1)}
              >
                <Text style={styles.createButtonText}>Try Again</Text>
              </TouchableOpacity>
            </View>
          ) : recentDesigns.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="shirt-outline" size={64} color="#E5E5E7" />
              <Text style={styles.emptyStateTitle}>No designs yet</Text>
              <Text style={styles.emptyStateDescription}>
                Start creating your first design to see it here
              </Text>
              <TouchableOpacity
                style={styles.createButton}
                onPress={() => router.push('/design/create')}
              >
                <Text style={styles.createButtonText}>Create Your First Design</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.recentDesignsContainer}
            >
              {recentDesigns.map(design => (
                <TouchableOpacity
                  key={design.id}
                  style={styles.recentDesignCard}
                  onPress={() => router.push({
                    pathname: '/design/edit/[id]',
                    params: { id: design.id },
                  })}
                >
                  <View style={[styles.recentDesignSwatch, { backgroundColor: design.primary_color }]} />
                  <Text style={styles.recentDesignName} numberOfLines={1}>{design.name}</Text>
                  <Text style={styles.recentDesignCategory} numberOfLines={1}>{design.category}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Trending in Marketplace */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Trending in Marketplace</Text>
            <TouchableOpacity onPress={() => router.push('/dashboard/marketplace')}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.trendingCard}>
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80' }}
              style={styles.trendingImage}
            />
            <View style={styles.trendingContent}>
              <Text style={styles.trendingTitle}>Explore Amazing Designs</Text>
              <Text style={styles.trendingDescription}>
                Discover creative designs from our community of talented designers
              </Text>
              <TouchableOpacity
                style={styles.exploreButton}
                onPress={() => router.push('/dashboard/marketplace')}
              >
                <Text style={styles.exploreButtonText}>Explore Marketplace</Text>
                <Ionicons name="arrow-forward" size={16} color="#007AFF" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Bottom Padding */}
        <View style={styles.bottomPadding} />
      </ScrollView>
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
    paddingBottom: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subGreeting: {
    fontSize: 16,
    color: '#666',
  },
  statsCard: {
    backgroundColor: '#fff',
    marginHorizontal: 24,
    marginTop: 16,
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#E5E5E7',
  },
  section: {
    marginTop: 32,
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
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginTop: 16,
  },
  quickActionCard: {
    width: (width - 64) / 2,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  quickActionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
    textAlign: 'center',
  },
  quickActionDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  emptyState: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    marginTop: 16,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateDescription: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  createButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  recentDesignsContainer: {
    paddingRight: 24,
    gap: 12,
  },
  recentDesignCard: {
    width: 150,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  recentDesignSwatch: {
    height: 80,
    borderRadius: 8,
    marginBottom: 8,
  },
  recentDesignName: {
    color: '#333',
    fontSize: 14,
    fontWeight: '600',
  },
  recentDesignCategory: {
    marginTop: 4,
    color: '#666',
    fontSize: 12,
    textTransform: 'capitalize',
  },
  trendingCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  trendingImage: {
    width: '100%',
    height: 160,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  trendingContent: {
    padding: 20,
  },
  trendingTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  trendingDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 16,
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  exploreButtonText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
  },
  bottomPadding: {
    height: 32,
  },
});