import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { LinearGradient } from 'expo-linear-gradient';
import { ApiError, apiRequest } from '../../lib/apiClient';
import { showAppAlert } from '../../lib/appAlert';

const fabricTypes = [
  { value: 'cotton', label: 'Cotton', icon: 'leaf-outline' },
  { value: 'polyester', label: 'Polyester', icon: 'flash-outline' },
  { value: 'silk', label: 'Silk', icon: 'rose-outline' },
  { value: 'wool', label: 'Wool', icon: 'snow-outline' },
  { value: 'linen', label: 'Linen', icon: 'sunny-outline' },
  { value: 'denim', label: 'Denim', icon: 'shield-outline' },
];

const clothingTypes = [
  { value: 'shirt', label: 'Shirt', icon: 'shirt-outline' },
  { value: 'pants', label: 'Pants', icon: 'body-outline' },
  { value: 'dress', label: 'Dress', icon: 'woman-outline' },
  { value: 'jacket', label: 'Jacket', icon: 'checkmark-circle-outline' },
  { value: 'skirt', label: 'Skirt', icon: 'triangle-outline' },
  { value: 'hoodie', label: 'Hoodie', icon: 'body-outline' },
];

const colorOptions = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57',
  '#FF9FF3', '#54A0FF', '#5F27CD', '#00D2D3', '#FF9F43',
  '#EE5A24', '#0ABDE3', '#10AC84', '#F79F1F', '#A3CB38',
];

export default function CreateDesign() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [designData, setDesignData] = useState({
    name: '',
    description: '',
    category: 'shirt',
    fabric: 'cotton',
    primary_color: '#FF6B6B',
    secondary_color: '#4ECDC4',
    measurements: {
      chest: 90,
      waist: 75,
      hips: 95,
      shoulder_width: 45,
      arm_length: 60,
      inseam: 75,
      length: 65,
    },
    visibility: 'private' as const,
  });

  const handleCreateDesign = async () => {
    if (!designData.name.trim()) {
      setErrorMessage('Please enter a design name.');
      showAppAlert('Error', 'Please enter a design name');
      return;
    }

    setErrorMessage(null);
    setLoading(true);

    try {
      const result = await apiRequest<{ id: string }>('/api/designs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(designData),
      });

      showAppAlert(
        'Success! 🎉',
        `Your design "${designData.name}" has been saved to MongoDB!\n\nDesign ID: ${result.id}\nStored in: designs collection\nUser: ${user?.username}`,
        [
          { text: 'View My Designs', onPress: () => router.push('/designs/my-designs') },
          { text: 'Create Another', onPress: () => resetForm() },
        ]
      );
    } catch (error) {
      const message = error instanceof ApiError
        ? error.message
        : 'Network error. Please try again.';
      setErrorMessage(message);
      showAppAlert(
        'Error',
        message
      );
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setErrorMessage(null);
    setDesignData({
      ...designData,
      name: '',
      description: '',
    });
  };

  const updateDesignData = (field: string, value: any) => {
    setDesignData(prev => ({ ...prev, [field]: value }));
  };

  const updateMeasurement = (field: string, value: string) => {
    const numValue = parseFloat(value) || 0;
    setDesignData(prev => ({
      ...prev,
      measurements: { ...prev.measurements, [field]: numValue }
    }));
  };

  const updateColor = (type: 'primary_color' | 'secondary_color', color: string) => {
    setDesignData(prev => ({ ...prev, [type]: color }));
  };

  const handleBackPress = () => {
    router.back();
  };

  return (
    <LinearGradient colors={['#a8edea', '#fed6e3']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardContainer}
        >
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={handleBackPress}
              >
                <Ionicons name="arrow-back" size={24} color="#333" />
              </TouchableOpacity>
              <Text style={styles.title}>Create New Design</Text>
              <TouchableOpacity
                style={[styles.saveButton, loading && styles.saveButtonDisabled]}
                onPress={handleCreateDesign}
                disabled={loading}
              >
                <LinearGradient
                  colors={loading ? ['#ccc', '#999'] : ['#667eea', '#764ba2']}
                  style={styles.saveButtonGradient}
                >
                  <Text style={styles.saveButtonText}>
                    {loading ? 'Saving...' : 'Save'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {errorMessage && (
              <Text accessibilityRole="alert" style={styles.errorMessage}>
                {errorMessage}
              </Text>
            )}

            <View style={styles.content}>
              {/* Basic Info Section */}
              <View style={styles.section}>
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>Basic Information</Text>
                  
                  <View style={styles.inputContainer}>
                    <Text style={styles.label}>Design Name *</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="e.g., Summer Floral Dress"
                      value={designData.name}
                      onChangeText={(value) => updateDesignData('name', value)}
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.label}>Description</Text>
                    <TextInput
                      style={[styles.input, styles.textArea]}
                      placeholder="Describe your design..."
                      value={designData.description}
                      onChangeText={(value) => updateDesignData('description', value)}
                      multiline
                      numberOfLines={3}
                    />
                  </View>
                </View>
              </View>

              {/* Clothing Type Section */}
              <View style={styles.section}>
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>Clothing Type</Text>
                  <View style={styles.optionsGrid}>
                    {clothingTypes.map((type) => (
                      <TouchableOpacity
                        key={type.value}
                        style={[
                          styles.optionCard,
                          designData.category === type.value && styles.optionCardSelected,
                        ]}
                          onPress={() => updateDesignData('category', type.value)}
                        activeOpacity={0.8}
                      >
                        <Ionicons
                          name={type.icon as any}
                          size={32}
                          color={designData.category === type.value ? '#667eea' : '#666'}
                        />
                        <Text
                          style={[
                            styles.optionText,
                            designData.category === type.value && styles.optionTextSelected,
                          ]}
                        >
                          {type.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>

              {/* Fabric Type Section */}
              <View style={styles.section}>
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>Fabric Type</Text>
                  <View style={styles.optionsGrid}>
                    {fabricTypes.map((fabric) => (
                      <TouchableOpacity
                        key={fabric.value}
                        style={[
                          styles.optionCard,
                          designData.fabric === fabric.value && styles.optionCardSelected,
                        ]}
                          onPress={() => updateDesignData('fabric', fabric.value)}
                        activeOpacity={0.8}
                      >
                        <Ionicons
                          name={fabric.icon as any}
                          size={32}
                          color={designData.fabric === fabric.value ? '#667eea' : '#666'}
                        />
                        <Text
                          style={[
                            styles.optionText,
                            designData.fabric === fabric.value && styles.optionTextSelected,
                          ]}
                        >
                          {fabric.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>

              {/* Colors Section */}
              <View style={styles.section}>
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>Colors</Text>
                  
                  <View style={styles.colorSection}>
                    <Text style={styles.colorLabel}>Primary Color</Text>
                    <View style={styles.colorPalette}>
                      {colorOptions.map((color) => (
                        <TouchableOpacity
                          key={`primary-${color}`}
                          style={[
                            styles.colorOption,
                            { backgroundColor: color },
                            designData.primary_color === color && styles.colorOptionSelected,
                          ]}
                          onPress={() => updateColor('primary_color', color)}
                          activeOpacity={0.8}
                        />
                      ))}
                    </View>
                  </View>

                  <View style={styles.colorSection}>
                    <Text style={styles.colorLabel}>Secondary Color</Text>
                    <View style={styles.colorPalette}>
                      {colorOptions.map((color) => (
                        <TouchableOpacity
                          key={`secondary-${color}`}
                          style={[
                            styles.colorOption,
                            { backgroundColor: color },
                            designData.secondary_color === color && styles.colorOptionSelected,
                          ]}
                          onPress={() => updateColor('secondary_color', color)}
                          activeOpacity={0.8}
                        />
                      ))}
                    </View>
                  </View>
                </View>
              </View>

              {/* Measurements Section */}
              <View style={styles.section}>
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>Measurements (cm)</Text>
                  <View style={styles.measurementsGrid}>
                    {Object.entries(designData.measurements).map(([key, value]) => (
                      <View key={key} style={styles.measurementItem}>
                        <Text style={styles.measurementLabel}>
                          {key.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </Text>
                        <TextInput
                          style={styles.measurementInput}
                          value={value.toString()}
                          onChangeText={(text) => updateMeasurement(key, text)}
                          keyboardType="numeric"
                          placeholder="0"
                        />
                      </View>
                    ))}
                  </View>
                </View>
              </View>

              <View style={styles.bottomPadding} />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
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
  keyboardContainer: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
  },
  errorMessage: {
    marginHorizontal: 24,
    color: '#B42318',
    fontSize: 14,
    fontWeight: '500',
  },
  saveButton: {
    borderRadius: 22,
  },
  saveButtonDisabled: {},
  saveButtonGradient: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 22,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    padding: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    padding: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  optionCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E5E5',
  },
  optionCardSelected: {
    borderColor: '#667eea',
    backgroundColor: '#f0f2ff',
  },
  optionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    marginTop: 8,
  },
  optionTextSelected: {
    color: '#667eea',
  },
  colorSection: {
    marginBottom: 24,
  },
  colorLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 12,
  },
  colorPalette: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  colorOption: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  colorOptionSelected: {
    borderColor: '#333',
  },
  measurementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  measurementItem: {
    width: '48%',
  },
  measurementLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  measurementInput: {
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    backgroundColor: '#fff',
    textAlign: 'center',
  },
  bottomPadding: {
    height: 32,
  },
});