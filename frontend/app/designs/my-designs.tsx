import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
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
import { useAuthStore } from '../../store/authStore';
import { ApiError, apiRequest } from '../../lib/apiClient';
import { showAppAlert } from '../../lib/appAlert';

interface Design {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  category: string;
  fabric: string;
  primary_color: string;
  secondary_color: string;
  measurements: Record<string, number>;
  visibility: 'private' | 'public';
  version: number;
  created_at: string;
  updated_at: string;
}

const clothingTypeIcons: Record<string, string> = {
  shirt: 'shirt-outline',
  pants: 'body-outline',
  dress: 'woman-outline',
  jacket: 'checkmark-circle-outline',
  skirt: 'triangle-outline',
  hoodie: 'body-outline',
};

export default function MyDesigns() {
  const { user, token } = useAuthStore();
  const [designs, setDesigns] = useState<Design[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const requestId = useRef(0);

  const loadDesigns = useCallback(async (isRefresh = false) => {
    const currentRequest = ++requestId.current;
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    if (!token) {
      setDesigns([]);
      setLoadError(null);
      setLoading(false);
      setRefreshing(false);
      return;
    }
    setLoadError(null);
    try {
      const data = await apiRequest<Design[]>('/api/designs', { token });
      if (currentRequest === requestId.current) {
        setDesigns(data);
        setLoadError(null);
      }
    } catch (error) {
      if (currentRequest === requestId.current) {
        setLoadError(
          error instanceof ApiError ? error.message : 'Network error. Please try again.'
        );
        showAppAlert(
          'Error',
          error instanceof ApiError ? error.message : 'Network error. Please try again.'
        );
      }
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [token]);

  useEffect(() => {
    setDesigns([]);
    void loadDesigns();
    return () => {
      requestId.current += 1;
    };
  }, [loadDesigns]);

  const handleDeleteDesign = (designId: string, designName: string) => {
    showAppAlert(
      'Delete Design',
      `Are you sure you want to delete "${designName}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteDesign(designId),
        },
      ]
    );
  };

  const deleteDesign = async (designId: string) => {
    try {
      await apiRequest(`/api/designs/${designId}`, {
        method: 'DELETE',
      });

      setDesigns(prev => prev.filter(design => design.id !== designId));
      showAppAlert('Success', 'Design deleted successfully');
    } catch (error) {
      showAppAlert(
        'Error',
        error instanceof ApiError ? error.message : 'Network error. Please try again.'
      );
    }
  };

  const showDataStorageInfo = () => {
    showAppAlert(
      'Data Storage Location 📊',
      `Your designs are stored in MongoDB database:

🏗️ Database: MongoDB Atlas
📁 Collection: "designs"
🔒 Owner: ${user?.email}
📍 Server: FastAPI Backend
🌐 URL: EXPO_PUBLIC_BACKEND_URL

Each design includes:
• Basic info (name, description)
• Clothing & fabric types
• Color schemes
• Precise measurements
• Private/public visibility
• Creation/update timestamps

Total designs: ${designs.length}`,
      [{ text: 'Got it!' }]
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const renderDesignCard = (design: Design) => (
    <View key={design.id} style={styles.designCard}>
      {/* Design Header */}
      <View style={styles.designHeader}>
        <View style={styles.designInfo}>
          <View style={styles.designTitleRow}>
            <Ionicons
              name={clothingTypeIcons[design.category] as any}
              size={24}
              color="#007AFF"
            />
            <Text style={styles.designName}>{design.name}</Text>
          </View>
          <Text style={styles.designDescription} numberOfLines={2}>
            {design.description || 'No description'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.moreButton}
          onPress={() => handleDeleteDesign(design.id, design.name)}
        >
          <Ionicons name="ellipsis-vertical" size={20} color="#666" />
        </TouchableOpacity>
      </View>

      {/* Design Details */}
      <View style={styles.designDetails}>
        <View style={styles.detailRow}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Type</Text>
            <Text style={styles.detailValue}>
              {design.category.charAt(0).toUpperCase() + design.category.slice(1)}
            </Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Fabric</Text>
            <Text style={styles.detailValue}>
              {design.fabric.charAt(0).toUpperCase() + design.fabric.slice(1)}
            </Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Status</Text>
            <Text style={[styles.detailValue, { color: design.visibility === 'public' ? '#32D74B' : '#666' }]}>
              {design.visibility === 'public' ? 'Public' : 'Private'}
            </Text>
          </View>
        </View>

        {/* Colors */}
        <View style={styles.colorsRow}>
          <Text style={styles.detailLabel}>Colors:</Text>
          <View style={styles.colorPreviews}>
            <View
              style={[styles.colorPreview, { backgroundColor: design.primary_color }]}
            />
            <View
              style={[styles.colorPreview, { backgroundColor: design.secondary_color }]}
            />
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Ionicons name="git-branch-outline" size={16} color="#666" />
            <Text style={styles.statText}>Version {design.version}</Text>
          </View>
        </View>
      </View>

      <View style={styles.previewActions}>
        <TouchableOpacity
          style={styles.previewButton}
          onPress={() => router.push({ pathname: '/3d-studio', params: { designId: design.id } })}
          accessibilityRole="button"
          accessibilityLabel={`Open ${design.name} in 3D Studio`}
        >
          <Ionicons name="cube-outline" size={16} color="#007AFF" />
          <Text style={styles.previewButtonText}>3D Studio</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.previewButton}
          onPress={() => router.push({ pathname: '/ar-tryon', params: { designId: design.id } })}
          accessibilityRole="button"
          accessibilityLabel={`Try on ${design.name} in AR`}
        >
          <Ionicons name="scan-outline" size={16} color="#007AFF" />
          <Text style={styles.previewButtonText}>AR Try-On</Text>
        </TouchableOpacity>
      </View>

      {/* Design Footer */}
      <View style={styles.designFooter}>
        <Text style={styles.dateText}>
          Created: {formatDate(design.created_at)}
        </Text>
        <TouchableOpacity
          onPress={() => router.push(`/design/edit/${design.id}` as any)}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${design.name}`}
        >
          <Text style={styles.editText}>Edit</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>My Designs</Text>
        <TouchableOpacity
          style={styles.infoButton}
          onPress={showDataStorageInfo}
        >
          <Ionicons name="information-circle-outline" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {/* Stats Header */}
      <View style={styles.statsHeader}>
        <Text style={styles.statsText}>
          {designs.length} design{designs.length !== 1 ? 's' : ''} stored in MongoDB
        </Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/design/create')}
        >
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.addButtonText}>New Design</Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => loadDesigns(true)} />
        }
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading your designs...</Text>
          </View>
        ) : loadError ? (
          <View style={styles.emptyState}>
            <Text style={styles.loadErrorText}>{loadError}</Text>
            <TouchableOpacity
              style={styles.createButton}
              onPress={() => loadDesigns()}
            >
              <Text style={styles.createButtonText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : designs.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="shirt-outline" size={64} color="#E5E5E7" />
            <Text style={styles.emptyStateTitle}>No designs yet</Text>
            <Text style={styles.emptyStateDescription}>
              Create your first design to see it stored in MongoDB database
            </Text>
            <TouchableOpacity
              style={styles.createButton}
              onPress={() => router.push('/design/create')}
            >
              <Text style={styles.createButtonText}>Create Your First Design</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.designsList}>
            {designs.map(renderDesignCard)}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E7',
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    textAlign: 'center',
  },
  infoButton: {
    padding: 8,
  },
  statsHeader: {
    backgroundColor: '#fff',
    paddingHorizontal: 24,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statsText: {
    fontSize: 14,
    color: '#666',
  },
  addButton: {
    backgroundColor: '#007AFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    padding: 48,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  loadErrorText: {
    color: '#B42318',
    textAlign: 'center',
    marginBottom: 16,
  },
  designsList: {
    padding: 24,
    gap: 16,
  },
  designCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
  },
  designHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  designInfo: {
    flex: 1,
  },
  designTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  designName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  designDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
  },
  moreButton: {
    padding: 8,
  },
  designDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 16,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  colorsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  colorPreviews: {
    flexDirection: 'row',
    gap: 4,
  },
  colorPreview: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#fff',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  designFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  previewActions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  previewButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    borderRadius: 10,
    paddingVertical: 10,
  },
  previewButtonText: {
    color: '#007AFF',
    fontSize: 13,
    fontWeight: '600',
  },
  dateText: {
    fontSize: 12,
    color: '#666',
  },
  editText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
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
  bottomPadding: {
    height: 32,
  },
});