import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ApiError, apiRequest } from '../../lib/apiClient';
import { showAppAlert } from '../../lib/appAlert';

interface Order {
  id: string;
  design_name: string;
  size: string;
  total_price: number;
  status: 'pending' | 'in_production' | 'shipped' | 'completed';
  created_at: string;
}

const statusColors = {
  pending: '#FF9500',
  in_production: '#5856D6',
  shipped: '#32D74B',
  completed: '#34C759',
};

const statusLabels = {
  pending: 'Order Received',
  in_production: 'In Production',
  shipped: 'Shipped',
  completed: 'Completed',
};

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<'all' | 'active' | 'completed'>('all');

  useEffect(() => {
    void loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      setOrders(await apiRequest<Order[]>('/api/orders'));
    } catch (error) {
      setLoadError(
        error instanceof ApiError ? error.message : 'Unable to load your orders. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await loadOrders();
    } finally {
      setRefreshing(false);
    }
  };

  const filterOrders = () => {
    switch (selectedTab) {
      case 'active':
        return orders.filter(order => 
          ['pending', 'in_production', 'shipped'].includes(order.status)
        );
      case 'completed':
        return orders.filter(order => order.status === 'completed');
      default:
        return orders;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getStatusSteps = (status: string) => {
    const steps = ['pending', 'in_production', 'shipped', 'completed'];
    const currentIndex = steps.indexOf(status);
    
    return steps.map((step, index) => ({
      step,
      completed: index <= currentIndex,
      active: index === currentIndex,
    }));
  };

  const renderOrderCard = (order: Order) => (
    <TouchableOpacity
      key={order.id}
      style={styles.orderCard}
      onPress={() => handleOrderPress(order)}
    >
      <View style={styles.orderHeader}>
        <View style={styles.orderInfo}>
          <Text style={styles.orderTitle}>{order.design_name}</Text>
          <Text style={styles.orderDate}>Ordered on {formatDate(order.created_at)}</Text>
        </View>
        <View style={styles.orderPrice}>
          <Text style={styles.priceText}>${order.total_price.toFixed(2)}</Text>
          <Text style={styles.quantityText}>Size: {order.size}</Text>
        </View>
      </View>

      <View style={styles.statusContainer}>
        <View style={[styles.statusBadge, { backgroundColor: statusColors[order.status] }]}>
          <Text style={styles.statusText}>{statusLabels[order.status]}</Text>
        </View>
      </View>

      {order.status !== 'completed' && (
        <View style={styles.progressContainer}>
          <View style={styles.progressSteps}>
            {getStatusSteps(order.status).map((step, index) => (
              <View key={step.step} style={styles.progressStep}>
                <View
                  style={[
                    styles.progressDot,
                    step.completed && styles.progressDotCompleted,
                    step.active && styles.progressDotActive,
                  ]}
                >
                  {step.completed && (
                    <Ionicons name="checkmark" size={12} color="#fff" />
                  )}
                </View>
                {index < getStatusSteps(order.status).length - 1 && (
                  <View
                    style={[
                      styles.progressLine,
                      step.completed && styles.progressLineCompleted,
                    ]}
                  />
                )}
              </View>
            ))}
          </View>
        </View>
      )}

    </TouchableOpacity>
  );

  const handleOrderPress = (order: Order) => {
    showAppAlert(
      'Order Details',
      `Order ID: ${order.id}\nStatus: ${statusLabels[order.status]}\nTotal: $${order.total_price.toFixed(2)}`,
      [{ text: 'Close', style: 'cancel' }]
    );
  };

  const filteredOrders = filterOrders();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Orders</Text>
        <Text style={styles.subtitle}>Track your custom clothing orders</Text>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        {(['all', 'active', 'completed'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.tabButton,
              selectedTab === tab && styles.tabButtonActive,
            ]}
            onPress={() => setSelectedTab(tab)}
          >
            <Text
              style={[
                styles.tabText,
                selectedTab === tab && styles.tabTextActive,
              ]}
            >
              {tab === 'all' ? 'All Orders' : tab === 'active' ? 'Active' : 'Completed'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {loading ? (
          <View style={styles.emptyState}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.emptyStateDescription}>Loading your orders...</Text>
          </View>
        ) : loadError ? (
          <View style={styles.emptyState}>
            <Text style={styles.loadErrorText}>{loadError}</Text>
            <TouchableOpacity style={styles.browseButton} onPress={() => void loadOrders()}>
              <Text style={styles.browseButtonText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : filteredOrders.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons
              name={selectedTab === 'all' ? 'bag-outline' : selectedTab === 'active' ? 'time-outline' : 'checkmark-circle-outline'}
              size={64}
              color="#E5E5E7"
            />
            <Text style={styles.emptyStateTitle}>
              {selectedTab === 'all' ? 'No orders yet' : selectedTab === 'active' ? 'No active orders' : 'No completed orders'}
            </Text>
            <Text style={styles.emptyStateDescription}>
              {selectedTab === 'all' 
                ? 'Start designing and ordering your custom clothing'
                : selectedTab === 'active'
                ? 'You have no active orders at the moment'
                : 'You have no completed orders yet'
              }
            </Text>
            {selectedTab === 'all' && (
              <TouchableOpacity
                style={styles.browseButton}
                onPress={() => router.push('/dashboard/marketplace')}
              >
                <Text style={styles.browseButtonText}>Browse Marketplace</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={styles.ordersList}>
            {filteredOrders.map(renderOrderCard)}
          </View>
        )}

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
  tabContainer: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingBottom: 16,
    gap: 12,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#F8F9FA',
    alignItems: 'center',
  },
  tabButtonActive: {
    backgroundColor: '#007AFF',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  tabTextActive: {
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  ordersList: {
    paddingHorizontal: 24,
    paddingTop: 16,
    gap: 16,
  },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  orderInfo: {
    flex: 1,
  },
  orderTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 14,
    color: '#666',
  },
  orderPrice: {
    alignItems: 'flex-end',
  },
  priceText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 2,
  },
  quantityText: {
    fontSize: 14,
    color: '#666',
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  trackingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trackingText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '500',
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressSteps: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressStep: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  progressDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#E5E5E7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressDotCompleted: {
    backgroundColor: '#34C759',
  },
  progressDotActive: {
    backgroundColor: '#007AFF',
  },
  progressLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#E5E5E7',
    marginHorizontal: 8,
  },
  progressLineCompleted: {
    backgroundColor: '#34C759',
  },
  deliveryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  deliveryText: {
    fontSize: 14,
    color: '#666',
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 64,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateDescription: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  loadErrorText: {
    color: '#B42318',
    textAlign: 'center',
    marginBottom: 16,
  },
  browseButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  browseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 32,
  },
});