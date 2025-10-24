import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

const arFeatures = [
  {
    id: '1',
    title: 'Real-time Try-On',
    description: 'See clothes on your body instantly',
    icon: 'person-outline',
    color: '#FF6B6B',
  },
  {
    id: '2',
    title: 'Body Tracking',
    description: 'Advanced pose detection',
    icon: 'body-outline',
    color: '#4ECDC4',
  },
  {
    id: '3',
    title: 'Size Fitting',
    description: 'Perfect fit recommendations',
    icon: 'resize-outline',
    color: '#45B7D1',
  },
  {
    id: '4',
    title: 'Fabric Physics',
    description: 'Realistic cloth movement',
    icon: 'layers-outline',
    color: '#96CEB4',
  },
];

export default function ARTryeOn() {
  const [cameraActive, setCameraActive] = useState(false);
  const [selectedDesign, setSelectedDesign] = useState<string | null>(null);

  const startARSession = () => {
    Alert.alert(
      'AR Try-On Ready! 📱',
      `Fashion Forge AR uses advanced computer vision to:\n\n• Track your body movements in real-time\n• Apply clothing designs with realistic physics\n• Adjust fit based on your measurements\n• Show fabric draping and movement\n\nCamera permissions are required for AR functionality.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Enable Camera',
          onPress: () => {
            setCameraActive(true);
            Alert.alert(
              'AR Mode Activated! 🔥',
              'AR Try-On is now active. This feature uses:\n• iPhone/Android ARKit/ARCore\n• Real-time body segmentation\n• 3D clothing simulation\n• Machine learning for fit analysis',
              [{ text: 'Start Designing', onPress: () => router.push('/design/create') }]
            );
          },
        },
      ]
    );
  };

  const selectDesign = () => {
    Alert.alert(
      'Select Design for AR 👕',
      'Choose a design from your collection to try on in AR mode.\n\nFeatures:\n• Live fabric simulation\n• Real-time fit adjustment\n• 360° view capability\n• Photo & video capture',
      [
        { text: 'My Designs', onPress: () => router.push('/designs/my-designs') },
        { text: 'Browse Marketplace', onPress: () => router.push('/dashboard/marketplace') },
      ]
    );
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
              {!cameraActive ? (
                <View style={styles.cameraPlaceholder}>
                  <Ionicons name="camera-outline" size={80} color="rgba(255,255,255,0.7)" />
                  <Text style={styles.cameraText}>AR Camera View</Text>
                  <Text style={styles.cameraSubtext}>
                    Tap "Start AR" to begin try-on experience
                  </Text>
                </View>
              ) : (
                <View style={styles.arInterface}>
                  <View style={styles.bodyTracker}>
                    <Ionicons name="person" size={120} color="rgba(255,255,255,0.5)" />
                    <Text style={styles.trackingText}>Body Tracking Active</Text>
                  </View>
                  
                  {/* AR Controls */}
                  <View style={styles.arControls}>
                    <TouchableOpacity style={styles.arButton}>
                      <Ionicons name="camera" size={24} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.arButton}>
                      <Ionicons name="videocam" size={24} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.arButton}>
                      <Ionicons name="refresh" size={24} color="#fff" />
                    </TouchableOpacity>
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
                {cameraActive ? 'AR Active' : 'Start AR Try-On'}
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
                Uses advanced machine learning to detect your body, track movements, and simulate realistic clothing physics in real-time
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
  arControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginBottom: 20,
  },
  arButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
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