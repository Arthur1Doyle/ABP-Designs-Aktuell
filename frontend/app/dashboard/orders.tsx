import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';

interface Order {
  id: string;
  design_name: string;
  quantity: number;
  total_price: number;
  status: 'pending' | 'processing' | 'manufacturing' | 'shipping' | 'delivered' | 'cancelled';
  created_at: string;
  estimated_delivery?: string;
  tracking_number?: string;
}

const statusColors = {
  pending: '#FF9500',
  processing: '#007AFF',
  manufacturing: '#5856D6',
  shipping: '#32D74B',
  delivered: '#34C759',
  cancelled: '#FF3B30',
};

const statusLabels = {
  pending: 'Order Received',
  processing: 'Processing',
  manufacturing: 'Manufacturing',
  shipping: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

// Mock orders data
const mockOrders: Order[] = [
  {
    id: '1',
    design_name: 'Summer Floral Dress',
    quantity: 1,
    total_price: 89.99,
    status: 'shipping',
    created_at: '2025-01-15T10:30:00Z',
    estimated_delivery: '2025-01-20T00:00:00Z',
    tracking_number: 'TRK123456789',
  },
  {
    id: '2',
    design_name: 'Casual Denim Jacket',
    quantity: 1,
    total_price: 124.50,
    status: 'manufacturing',
    created_at: '2025-01-12T14:20:00Z',
    estimated_delivery: '2025-01-25T00:00:00Z',
  },
  {
    id: '3',
    design_name: 'Cotton T-Shirt',
    quantity: 2,
    total_price: 45.98,
    status: 'delivered',
    created_at: '2025-01-08T09:15:00Z',
  },
];

export default function Orders() {
  const { user, token } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'all' | 'active' | 'completed'>('all');

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      // For now, use mock data
      // TODO: Replace with actual API call when backend is ready
      setOrders(mockOrders);
    } catch (error) {
      console.error('Failed to load orders:', error);
      Alert.alert('Error', 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  };

  const filterOrders = () => {
    switch (selectedTab) {
      case 'active':
        return orders.filter(order => 
          ['pending', 'processing', 'manufacturing', 'shipping'].includes(order.status)
        );
      case 'completed':
        return orders.filter(order => 
          ['delivered', 'cancelled'].includes(order.status)
        );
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
    const steps = ['pending', 'processing', 'manufacturing', 'shipping', 'delivered'];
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
          <Text style={styles.quantityText}>Qty: {order.quantity}</Text>
        </View>
      </View>

      <View style={styles.statusContainer}>
        <View style={[styles.statusBadge, { backgroundColor: statusColors[order.status] }]}>
          <Text style={styles.statusText}>{statusLabels[order.status]}</Text>
        </View>
        {order.tracking_number && (
          <TouchableOpacity style={styles.trackingButton}>
            <Ionicons name="location" size={14} color="#007AFF" />
            <Text style={styles.trackingText}>Track Order</Text>
          </TouchableOpacity>
        )}
      </View>

      {order.status !== 'delivered' && order.status !== 'cancelled' && (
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

      {order.estimated_delivery && order.status !== 'delivered' && (
        <View style={styles.deliveryInfo}>
          <Ionicons name="time" size={16} color="#666" />
          <Text style={styles.deliveryText}>
            Estimated delivery: {formatDate(order.estimated_delivery)}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  const handleOrderPress = (order: Order) => {
    Alert.alert(
      'Order Details',
      `Order ID: ${order.id}\nStatus: ${statusLabels[order.status]}\nTotal: $${order.total_price.toFixed(2)}`,
      [
        { text: 'Close', style: 'cancel' },
        ...(order.tracking_number ? [{ text: 'Track Order', onPress: () => {} }] : []),
      ]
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
        {filteredOrders.length === 0 ? (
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
                onPress={() => {/* Navigate to marketplace */}}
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