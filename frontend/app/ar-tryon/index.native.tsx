import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ApiError, apiRequest } from '../../lib/apiClient';
import { useAuthStore } from '../../store/authStore';

const { width } = Dimensions.get('window');

interface TryOnDesign {
  id: string;
  name: string;
  category: string;
  fabric: string;
  primary_color: string;
  secondary_color: string;
  measurements: Record<string, number>;
}

const arFeatures = [
  {
    id: '1',
    title: 'Design Overlay',
    description: 'Preview saved design colors',
    icon: 'person-outline',
    color: '#FF6B6B',
  },
  {
    id: '2',
    title: 'Fit Details',
    description: 'See saved design measurements',
    icon: 'body-outline',
    color: '#4ECDC4',
  },
  {
    id: '3',
    title: 'Color Preview',
    description: 'View both saved design colors',
    icon: 'resize-outline',
    color: '#45B7D1',
  },
  {
    id: '4',
    title: 'Fabric Details',
    description: 'View the selected fabric',
    icon: 'layers-outline',
    color: '#96CEB4',
  },
];

export default function ARTryeOn() {
  const { designId: designIdParam } = useLocalSearchParams<{ designId?: string | string[] }>();
  const designId = Array.isArray(designIdParam) ? designIdParam[0] : designIdParam;
  const token = useAuthStore(state => state.token);
  const [cameraActive, setCameraActive] = useState(false);
  const [design, setDesign] = useState<TryOnDesign | null>(null);
  const [loadingDesign, setLoadingDesign] = useState(Boolean(designId));
  const [designError, setDesignError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    if (!designId) {
      setDesign(null);
      setLoadingDesign(false);
      setDesignError(null);
      return () => {
        active = false;
      };
    }
    if (!token) {
      setDesign(null);
      setDesignError('Sign in to load this design.');
      setLoadingDesign(false);
      return () => {
        active = false;
      };
    }

    setLoadingDesign(true);
    setDesignError(null);
    setDesign(null);
    apiRequest<TryOnDesign>(`/api/designs/${encodeURIComponent(designId)}`, { token })
      .then(loadedDesign => {
        if (active) setDesign(loadedDesign);
      })
      .catch((error: unknown) => {
        if (active) {
          setDesign(null);
          setDesignError(
            error instanceof ApiError ? error.message : 'Unable to load this design. Please try again.'
          );
        }
      })
      .finally(() => {
        if (active) setLoadingDesign(false);
      });

    return () => {
      active = false;
    };
  }, [designId, token, loadAttempt]);

  const startARSession = () => {
    setCameraActive(active => !active);
  };

  const selectDesign = () => {
    router.push('/designs/my-designs');
  };

  return (
    <LinearGradient colors={['#FF6B6B', '#FF8E8E']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.title}>AR Try-On</Text>
          <TouchableOpacity style={styles.settingsButton}>
            <Ionicons name="settings-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Camera Preview Area */}
        <View style={styles.cameraSection}>
          <View style={styles.cameraContainer}>
            <LinearGradient
              colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.1)']}
              style={styles.cameraOverlay}
            >
              {loadingDesign ? (
                <View style={styles.cameraPlaceholder}>
                  <ActivityIndicator size="large" color="#fff" />
                  <Text style={styles.cameraText}>Loading design...</Text>
                </View>
              ) : designError && designId ? (
                <View style={styles.cameraPlaceholder}>
                  <Text style={styles.designErrorText}>{designError}</Text>
                  <TouchableOpacity onPress={() => setLoadAttempt(attempt => attempt + 1)}>
                    <Text style={styles.retryText}>Try Again</Text>
                  </TouchableOpacity>
                </View>
              ) : !cameraActive ? (
                <View style={styles.cameraPlaceholder}>
                  {design ? (
                    <View style={styles.tryOnPreview}>
                      <View style={[styles.garmentShape, { backgroundColor: design.primary_color }]}>
                        <View style={[styles.garmentAccent, { backgroundColor: design.secondary_color }]} />
                      </View>
                      <Text style={styles.cameraText}>{design.name}</Text>
                      <Text style={styles.cameraSubtext}>
                        {design.category} · {design.fabric}
                      </Text>
                      <Text style={styles.cameraSubtext}>
                        {Object.entries(design.measurements)
                          .map(([key, value]) => `${key.replace(/_/g, ' ')} ${value}cm`)
                          .join(' · ') || 'No measurements saved'}
                      </Text>
                    </View>
                  ) : (
                    <>
                      <Ionicons name="camera-outline" size={80} color="rgba(255,255,255,0.7)" />
                      <Text style={styles.cameraText}>AR Try-On Preview</Text>
                      <Text style={styles.cameraSubtext}>
                        Open a saved design to preview its colors and fit details
                      </Text>
                    </>
                  )}
                </View>
              ) : (
                <View style={styles.arInterface}>
                  <View style={styles.bodyTracker}>
                    {design && (
                      <View style={[styles.garmentShape, styles.activeGarment, { backgroundColor: design.primary_color }]}>
                        <View style={[styles.garmentAccent, { backgroundColor: design.secondary_color }]} />
                      </View>
                    )}
                    <Ionicons name="person" size={120} color="rgba(255,255,255,0.5)" />
                    <Text style={styles.trackingText}>
                      {design ? `${design.name} · ${design.category}` : 'Design Overlay Active'}
                    </Text>
                    {design && (
                      <Text style={styles.cameraSubtext}>
                        {design.fabric} · {Object.entries(design.measurements)
                          .map(([key, value]) => `${key.replace(/_/g, ' ')} ${value}cm`)
                          .join(' · ')}
                      </Text>
                    )}
                  </View>
                  
                </View>
              )}
            </LinearGradient>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsSection}>
          <TouchableOpacity
            style={styles.primaryAction}
            onPress={startARSession}
          >
            <LinearGradient
              colors={['#fff', '#f0f0f0']}
              style={styles.actionGradient}
            >
              <Ionicons name="play-circle" size={24} color="#FF6B6B" />
              <Text style={styles.primaryActionText}>
                {cameraActive ? 'Hide Design Overlay' : 'Show Design Overlay'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryAction}
            onPress={selectDesign}
          >
            <Text style={styles.secondaryActionText}>Select Design to Try</Text>
          </TouchableOpacity>
        </View>

        {/* AR Features */}
        <View style={styles.featuresSection}>
          <Text style={styles.featuresTitle}>AR Features</Text>
          <View style={styles.featuresGrid}>
            {arFeatures.map((feature) => (
              <View key={feature.id} style={styles.featureItem}>
                <View style={[styles.featureIcon, { backgroundColor: feature.color }]}>
                  <Ionicons name={feature.icon as any} size={24} color="#fff" />
                </View>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDescription}>{feature.description}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Tech Info */}
        <View style={styles.infoSection}>
          <View style={styles.infoCard}>
            <Ionicons name="information-circle" size={24} color="#FF6B6B" />
            <View style={styles.infoText}>
              <Text style={styles.infoTitle}>How AR Try-On Works</Text>
              <Text style={styles.infoDescription}>
                This preview overlays the selected design colors and saved measurements on an illustrative silhouette. Live camera tracking and cloth simulation are not connected yet.
              </Text>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraSection: {
    paddingHorizontal: 24,
    flex: 1,
  },
  cameraContainer: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  cameraOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraPlaceholder: {
    alignItems: 'center',
  },
  cameraText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginTop: 16,
  },
  cameraSubtext: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: 8,
  },
  tryOnPreview: {
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  garmentShape: {
    width: 120,
    height: 140,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  garmentAccent: {
    width: '100%',
    height: 18,
    position: 'absolute',
    top: 28,
  },
  activeGarment: {
    position: 'absolute',
    top: 4,
    zIndex: 1,
    opacity: 0.9,
  },
  designErrorText: {
    color: '#fff',
    textAlign: 'center',
    marginBottom: 12,
  },
  retryText: {
    color: '#fff',
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  arInterface: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 20,
  },
  bodyTracker: {
    alignItems: 'center',
    marginTop: 40,
  },
  trackingText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginTop: 12,
  },
  actionsSection: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  primaryAction: {
    height: 56,
    borderRadius: 28,
    marginBottom: 12,
    overflow: 'hidden',
  },
  actionGradient: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  primaryActionText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF6B6B',
  },
  secondaryAction: {
    paddingVertical: 16,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.8)',
    borderRadius: 28,
    alignItems: 'center',
  },
  secondaryActionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  featuresSection: {
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  featuresTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
    textAlign: 'center',
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  featureItem: {
    width: (width - 72) / 2,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },
  infoSection: {
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'flex-start',
  },
  infoText: {
    flex: 1,
    marginLeft: 12,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  infoDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
  },
});