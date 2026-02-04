import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  StatusBar,
  Dimensions,
  ScrollView,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient'; // ✅ richtig für Expo
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

interface FeatureButton {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  route: string;
}

const featureButtons: FeatureButton[] = [
  {
    id: '1',
    title: '3D Body Studio',
    description: 'Real 3D avatars & models',
    icon: 'body',
    color: '#FF6B6B',
    route: '/3d-studio',
  },
  {
    id: '2',
    title: 'AR Try-On',
    description: 'Camera preview',
    icon: 'camera',
    color: '#4ECDC4',
    route: '/ar-tryeon',
  },
  {
    id: '3',
    title: 'Marketplace',
    description: 'Browse designs',
    icon: 'storefront',
    color: '#45B7D1',
    route: '/dashboard/marketplace',
  },
  {
    id: '4',
    title: 'Custom Orders',
    description: 'Order your designs',
    icon: 'bag-handle',
    color: '#96CEB4',
    route: '/custom-orders',
  },
];

export default function WelcomeScreen() {
  const handleFeaturePress = (route: string) => {
    router.push("/auth/login" as const);
  };

  return (
    <ImageBackground
      source={{ uri: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2574&q=80' }}
      style={styles.background}
      resizeMode="cover"
    >
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.6)', 'rgba(0,0,0,0.8)']}
        style={styles.overlay}
      >
        <SafeAreaView style={styles.container}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {/* Hero Section */}
            <View style={styles.heroSection}>
              <View style={styles.logoContainer}>
                <LinearGradient
                  colors={['#667eea', '#764ba2']}
                  style={styles.logoGradient}
                >
                  {/* Fabric Background */}
                  <View style={styles.fabricBackground}>
                    <Ionicons name="grid" size={60} color="rgba(255,255,255,0.3)" />
                  </View>
                  
                  {/* Cut-out Letters A, B, P */}
                  <View style={styles.cutoutLetters}>
                    <Text style={styles.letterA}>A</Text>
                    <Text style={styles.letterB}>B</Text>
                    <Text style={styles.letterP}>P</Text>
                  </View>
                  
                  {/* Scissors */}
                  <View style={styles.scissorsContainer}>
                    <Ionicons name="cut" size={28} color="#FFD700" style={styles.scissors} />
                  </View>
                  
                  {/* Fabric texture overlay */}
                  <View style={styles.fabricTexture}>
                    <View style={styles.fabricThread} />
                    <View style={styles.fabricThread2} />
                    <View style={styles.fabricThread3} />
                  </View>
                </LinearGradient>
              </View>
              <Text style={styles.brandName}>ABP Designs</Text>
              <Text style={styles.tagline}>Design • Create • Wear</Text>
              <Text style={styles.description}>
                Custom clothing design with precision cutting & tailoring
              </Text>
            </View>

            {/* Feature Buttons Grid */}
            <View style={styles.featuresSection}>
              <Text style={styles.featuresTitle}>What You Can Do</Text>
              <View style={styles.featuresGrid}>
                {featureButtons.map((feature) => (
                  <TouchableOpacity
                    key={feature.id}
                    style={styles.featureButton}
                    onPress={() => handleFeaturePress(feature.route)}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={[feature.color, `${feature.color}CC`]}
                      style={styles.featureGradient}
                    >
                      <Ionicons name={feature.icon} size={32} color="#fff" />
                      <Text style={styles.featureTitle}>{feature.title}</Text>
                      <Text style={styles.featureDescription}>{feature.description}</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Mobile QR Code Section */}
            <View style={styles.qrSection}>
              <Text style={styles.qrTitle}>📱 Test on Mobile</Text>
              <Text style={styles.qrDescription}>
                Scan with Expo Go app to test ABP Designs on your phone
              </Text>
              <View style={styles.qrContainer}>
                <View style={styles.qrCodeBox}>
                  <Image
                    source={{ uri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAXIAAAFyAQAAAADAX2ykAAACkUlEQVR4nO2azW3cMBBG34QCfJQAF7A70I04BTgdJCWkJLiEuASlhJSQkuASlA7iFnYJcQlxB04HdgdJB0kJKSEuIS4h7iBuIe4gbiHuIG4hbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4gbiHuIG4h7iBuIe4g' }}
                    style={styles.qrCodeImage}
                    resizeMode="contain"
                  />
                </View>
                <Text style={styles.qrUrl}>
                  Scan with Expo Go app
                </Text>
                <Text style={styles.qrUrlSmall}>
                  URL: https://6ycqrhm-anonymous-3000.exp.direct
                </Text>
              </View>
              <TouchableOpacity
                style={styles.qrInstructionsButton}
                onPress={() => {
                  alert('Instructions:\n\n1. Install Expo Go app from App Store/Play Store\n2. Open Expo Go and tap "Scan QR Code"\n3. Point camera at QR code above\n4. ABP Designs will load on your phone!\n\nOR manually enter URL:\nhttps://6ycqrhm-anonymous-3000.exp.direct');
                }}
              >
                <LinearGradient
                  colors={['#FF6B6B', '#FF5252']}
                  style={styles.instructionsGradient}
                >
                  <Ionicons name="information-circle" size={20} color="#fff" />
                  <Text style={styles.instructionsText}>How to Use QR Code</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Community Section */}
            <View style={styles.communitySection}>
              <Text style={styles.communityTitle}>Join Our Community</Text>
              <Text style={styles.communityDescription}>
                Connect with fashion designers worldwide on Discord
              </Text>
              <TouchableOpacity
                style={styles.discordButton}
                onPress={() => {
                  // In a real app, this would open the Discord link
                  alert('Discord Link: https://discord.gg/pwKhmHMj');
                }}
              >
                <LinearGradient
                  colors={['#5865F2', '#4752C4']}
                  style={styles.discordGradient}
                >
                  <Ionicons name="chatbubbles" size={20} color="#fff" />
                  <Text style={styles.discordText}>Join Discord Community</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Action Buttons */}
            <View style={styles.ctaSection}>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => router.push('/auth/login')}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['#667eea', '#764ba2']}
                  style={styles.buttonGradient}
                >
                  <Ionicons name="rocket" size={20} color="#fff" />
                  <Text style={styles.primaryButtonText}>Get Started Free</Text>
                </LinearGradient>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => router.push('/auth/register')}
                activeOpacity={0.8}
              >
                <Text style={styles.secondaryButtonText}>Create New Account</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: width,
    height: '100%',
  },
  overlay: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  heroSection: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 20,
  },
  logoContainer: {
    marginBottom: 20,
  },
  logoGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
    position: 'relative',
    overflow: 'hidden',
  },
  fabricBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cutoutLetters: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  letterA: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginHorizontal: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  letterB: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginHorizontal: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  letterP: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginHorizontal: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  scissorsContainer: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 4,
    transform: [{ rotate: '45deg' }],
  },
  scissors: {
    shadowColor: '#000',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.8,
    shadowRadius: 2,
    elevation: 4,
  },
  fabricTexture: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  fabricThread: {
    position: 'absolute',
    top: 20,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  fabricThread2: {
    position: 'absolute',
    top: 40,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  fabricThread3: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  brandName: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  tagline: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    letterSpacing: 1,
    marginBottom: 12,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  description: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  featuresSection: {
    paddingHorizontal: 24,
    paddingVertical: 30,
  },
  featuresTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'space-between',
  },
  featureButton: {
    width: (width - 64) / 2,
    height: 120,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  featureGradient: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 8,
    textAlign: 'center',
  },
  featureDescription: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginTop: 4,
  },
  communitySection: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    alignItems: 'center',
  },
  communityTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  communityDescription: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginBottom: 16,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  discordButton: {
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  discordGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    gap: 8,
  },
  discordText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  ctaSection: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    alignItems: 'center',
  },
  primaryButton: {
    width: '100%',
    height: 56,
    borderRadius: 28,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  buttonGradient: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 28,
    gap: 8,
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  secondaryButton: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  qrSection: {
    paddingHorizontal: 24,
    paddingVertical: 30,
    alignItems: 'center',
  },
  qrTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  qrDescription: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginBottom: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  qrContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  qrCodeBox: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrCodeImage: {
    width: 200,
    height: 200,
  },
  qrUrl: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  qrUrlSmall: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
    fontFamily: 'monospace',
  },
  qrInstructionsButton: {
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  instructionsGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    gap: 8,
  },
  instructionsText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});