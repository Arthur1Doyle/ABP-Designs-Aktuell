import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

interface DesignTool {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  route?: string;
  comingSoon?: boolean;
}

const designTools: DesignTool[] = [
  {
    id: '1',
    title: 'Create New Design',
    description: 'Start a new clothing design',
    icon: 'add-circle',
    color: '#007AFF',
    route: '/design/create',
  },
  {
    id: '2',
    title: 'My Designs',
    description: 'View & edit saved designs',
    icon: 'shirt',
    color: '#32D74B',
    route: '/designs/my-designs',
  },
  {
    id: '3',
    title: '3D Design Studio',
    description: 'Create 3D clothing models',
    icon: 'cube',
    color: '#FF3B30',
    comingSoon: true,
  },
  {
    id: '4',
    title: 'Pattern Designer',
    description: 'Design custom patterns',
    icon: 'grid',
    color: '#FF9500',
    comingSoon: true,
  },
  {
    id: '5',
    title: 'Color Palette',
    description: 'Advanced color tools',
    icon: 'color-palette',
    color: '#5856D6',
    route: '/design/create',
  },
  {
    id: '6',
    title: 'Size Calculator',
    description: 'Precise measurements',
    icon: 'resize',
    color: '#FF2D92',
    route: '/design/create',
  },
  {
    id: '7',
    title: 'Fabric Library',
    description: 'Browse fabric types',
    icon: 'library',
    color: '#34C759',
    route: '/design/create',
  },
  {
    id: '8',
    title: 'AR Preview',
    description: 'Try on with camera',
    icon: 'camera',
    color: '#FF6B00',
    comingSoon: true,
  },
];

const recentProjects = [
  { id: '1', name: 'Summer Dress', progress: 65, lastModified: '2 hours ago' },
  { id: '2', name: 'Casual Shirt', progress: 40, lastModified: '1 day ago' },
  { id: '3', name: 'Denim Jacket', progress: 80, lastModified: '3 days ago' },
];

export default function DesignStudio() {
  const [selectedTool, setSelectedTool] = useState<string | null>(null);

  const handleToolPress = (tool: DesignTool) => {
    if (tool.comingSoon) {
      Alert.alert(
        'Coming Soon! 🚀',
        `${tool.title} is currently under development. We're working hard to bring you this amazing feature!\n\nFor now, try creating a new design with the basic tools available.`,
        [{ text: 'Got it!', style: 'default' }]
      );
    } else if (tool.route) {
      setSelectedTool(tool.id);
      router.push(tool.route as any);
    } else {
      setSelectedTool(tool.id);
      router.push('/design/create');
    }
  };

  const showDataInfo = () => {
    Alert.alert(
      'Where Your Data is Stored 📊',
      `Fashion Forge uses MongoDB to store all your data:

🎨 DESIGNS COLLECTION:
• Your clothing designs
• Measurements & colors
• Fabric selections
• Public/private settings

👤 USERS COLLECTION:
• Your profile information
• Body measurements
• Authentication tokens
• User preferences

🛒 ORDERS COLLECTION:
• Order history
• Shipping details
• Order status tracking
• Payment information

🗄️ DATABASE: MongoDB Atlas
🔒 SECURITY: JWT Authentication
📡 API: FastAPI Backend

All data is securely stored and backed up!`,
      [{ text: 'Understood!' }]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Design Studio</Text>
          <Text style={styles.subtitle}>Bring your fashion ideas to life</Text>
          <TouchableOpacity
            style={styles.infoButton}
            onPress={showDataInfo}
          >
            <Ionicons name="information-circle" size={24} color="#007AFF" />
            <Text style={styles.infoText}>Where is my data stored?</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Start Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Start</Text>
          <TouchableOpacity
            style={styles.quickStartCard}
            onPress={() => router.push('/design/create')}
          >
            <View style={styles.quickStartContent}>
              <View style={styles.quickStartIcon}>
                <Ionicons name="add-circle" size={32} color="#007AFF" />
              </View>
              <View style={styles.quickStartText}>
                <Text style={styles.quickStartTitle}>Start New Project</Text>
                <Text style={styles.quickStartDescription}>
                  Create a new clothing design and save it to MongoDB
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
          </TouchableOpacity>
        </View>

        {/* Design Tools */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Design Tools</Text>
          <View style={styles.toolsGrid}>
            {designTools.map((tool) => (
              <TouchableOpacity
                key={tool.id}
                style={[
                  styles.toolCard,
                  selectedTool === tool.id && styles.toolCardSelected,
                ]}
                onPress={() => handleToolPress(tool)}
              >
                <View style={[styles.toolIcon, { backgroundColor: `${tool.color}15` }]}>
                  <Ionicons name={tool.icon} size={24} color={tool.color} />
                  {tool.comingSoon && (
                    <View style={styles.comingSoonBadge}>
                      <Text style={styles.comingSoonText}>Soon</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.toolTitle}>{tool.title}</Text>
                <Text style={styles.toolDescription}>{tool.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Projects */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <TouchableOpacity onPress={() => router.push('/designs/my-designs')}>
              <Text style={styles.seeAllText}>View All Designs</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.actionsList}>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push('/design/create')}
            >
              <Ionicons name="add-circle" size={24} color="#007AFF" />
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>Create New Design</Text>
                <Text style={styles.actionDescription}>
                  Start designing your custom clothing
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push('/designs/my-designs')}
            >
              <Ionicons name="folder" size={24} color="#32D74B" />
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>My Saved Designs</Text>
                <Text style={styles.actionDescription}>
                  View designs stored in MongoDB
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push('/dashboard/marketplace')}
            >
              <Ionicons name="storefront" size={24} color="#FF9500" />
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>Browse Marketplace</Text>
                <Text style={styles.actionDescription}>
                  Discover designs from other creators
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Tips & Tutorials */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Getting Started</Text>
          <View style={styles.tipsContainer}>
            <TouchableOpacity 
              style={styles.tipCard}
              onPress={() => Alert.alert('Quick Tip! 💡', 'Start with basic measurements and fabric selection. You can always edit your designs later!')}
            >
              <Ionicons name="bulb" size={24} color="#FF9500" />
              <View style={styles.tipContent}>
                <Text style={styles.tipTitle}>Design Basics</Text>
                <Text style={styles.tipDescription}>
                  Learn fundamental design principles
                </Text>
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.tipCard}
              onPress={() => Alert.alert('Coming Soon! 🎥', 'Video tutorials are being created to help you master the design tools!')}
            >
              <Ionicons name="play-circle" size={24} color="#32D74B" />
              <View style={styles.tipContent}>
                <Text style={styles.tipTitle}>Video Tutorials</Text>
                <Text style={styles.tipDescription}>
                  Step-by-step design guides
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  infoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F8FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
    gap: 6,
  },
  infoText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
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
    marginBottom: 16,
  },
  seeAllText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
  },
  quickStartCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quickStartContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  quickStartIcon: {
    marginRight: 16,
  },
  quickStartText: {
    flex: 1,
  },
  quickStartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  quickStartDescription: {
    fontSize: 14,
    color: '#666',
  },
  toolsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  toolCard: {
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
    position: 'relative',
  },
  toolCardSelected: {
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  toolIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    position: 'relative',
  },
  comingSoonBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#FF3B30',
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  comingSoonText: {
    color: '#fff',
    fontSize: 8,
    fontWeight: '600',
  },
  toolTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
    textAlign: 'center',
  },
  toolDescription: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  actionsList: {
    gap: 12,
  },
  actionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  actionContent: {
    flex: 1,
    marginLeft: 12,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  actionDescription: {
    fontSize: 14,
    color: '#666',
  },
  tipsContainer: {
    gap: 12,
  },
  tipCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tipContent: {
    marginLeft: 16,
    flex: 1,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  tipDescription: {
    fontSize: 14,
    color: '#666',
  },
  bottomPadding: {
    height: 32,
  },
});