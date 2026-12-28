import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Dimensions,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ApiError, apiRequest } from '../../lib/apiClient';
import { useAuthStore } from '../../store/authStore';

const { width } = Dimensions.get('window');

const orderTypes = [
  {
    id: 'custom_design',
    title: 'Custom Design Order',
    description: 'Order your personal designs',
    icon: 'shirt-outline',
    color: '#667eea',
    basePrice: 89,
  },
  {
    id: 'marketplace_design',
    title: 'Marketplace Design',
    description: 'Order from community designs',
    icon: 'storefront-outline',
    color: '#4ECDC4',
    basePrice: 65,
  },
  {
    id: 'premium_custom',
    title: 'Premium Custom',
    description: 'Professional tailoring service',
    icon: 'diamond-outline',
    color: '#FF6B6B',
    basePrice: 149,
  },
];

interface OrderableDesign {
  id: string;
  name: string;
  category: string;
  primary_color: string;
  secondary_color: string;
}

const fabricUpgrades = [
  { id: 'organic_cotton', name: 'Organic Cotton', price: 15, description: 'Sustainable and soft' },
  { id: 'premium_silk', name: 'Premium Silk', price: 45, description: 'Luxurious feel' },
  { id: 'merino_wool', name: 'Merino Wool', price: 35, description: 'Temperature regulating' },
  { id: 'performance_fabric', name: 'Performance Fabric', price: 25, description: 'Moisture-wicking' },
];

const orderSteps = [
  {
    step: 1,
    title: 'Design Selection',
    description: 'Choose your design or create new',
    icon: 'brush-outline',
  },
  {
    step: 2,
    title: 'Size & Fit',
    description: 'Precise measurements input',
    icon: 'resize-outline',
  },
  {
    step: 3,
    title: 'Material Choice',
    description: 'Select fabrics and finishes',
    icon: 'layers-outline',
  },
  {
    step: 4,
    title: 'Manufacturing',
    description: '2-3 weeks production time',
    icon: 'construct-outline',
  },
  {
    step: 5,
    title: 'Quality Check',
    description: 'Professional inspection',
    icon: 'checkmark-circle-outline',
  },
  {
    step: 6,
    title: 'Delivery',
    description: 'Shipped to your address',
    icon: 'car-outline',
  },
];

export default function CustomOrders() {
  const { designId } = useLocalSearchParams<{ designId: string }>();
  const requestedDesignId = Array.isArray(designId) ? designId[0] : designId;
  const token = useAuthStore(state => state.token);
  const [designs, setDesigns] = useState<OrderableDesign[]>([]);
  const [selectedDesignId, setSelectedDesignId] = useState<string | null>(requestedDesignId ?? null);
  const [selectedOrderType, setSelectedOrderType] = useState<string>('custom_design');
  const [selectedFabric, setSelectedFabric] = useState<string | null>(null);
  const [size, setSize] = useState('M');
  const [measurements, setMeasurements] = useState<Record<string, string>>({
    chest: '',
    waist: '',
    hips: '',
  });
  const [notes, setNotes] = useState('');
  const [loadingDesigns, setLoadingDesigns] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!token) {
      setOrderError('Sign in to place an order.');
      setLoadingDesigns(false);
      return () => {
        active = false;
      };
    }

    setLoadingDesigns(true);
    Promise.all([
      apiRequest<OrderableDesign[]>('/api/designs'),
      apiRequest<OrderableDesign[]>('/api/marketplace/designs', { authenticate: false }),
    ])
      .then(([ownedDesigns, marketplaceDesigns]) => {
        if (!active) return;
        const allDesigns = [...ownedDesigns, ...marketplaceDesigns].filter(
          (design, index, collection) =>
            collection.findIndex(candidate => candidate.id === design.id) === index
        );
        setDesigns(allDesigns);
        if (requestedDesignId && allDesigns.some(design => design.id === requestedDesignId)) {
          setSelectedDesignId(requestedDesignId);
        }
        setOrderError(null);
      })
      .catch((error: unknown) => {
        if (active) {
          setOrderError(
            error instanceof ApiError ? error.message : 'Unable to load designs for ordering.'
          );
        }
      })
      .finally(() => {
        if (active) setLoadingDesigns(false);
      });

    return () => {
      active = false;
    };
  }, [requestedDesignId, token]);

  const handleOrderTypeSelect = (typeId: string) => {
    setSelectedOrderType(typeId);
  };

  const handleStartOrder = async () => {
    if (!selectedDesignId) {
      setOrderError('Select a design before placing your order.');
      return;
    }
    const numericMeasurements = Object.fromEntries(
      Object.entries(measurements)
        .filter(([, value]) => value.trim() !== '')
        .map(([key, value]) => [key, Number(value)])
    );
    if (Object.values(numericMeasurements).some(value => !Number.isFinite(value) || value <= 0)) {
      setOrderError('Enter valid positive measurements in centimeters.');
      return;
    }

    setSubmitting(true);
    setOrderError(null);
    try {
      await apiRequest('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          design_id: selectedDesignId,
          size,
          measurements: numericMeasurements,
          notes,
          order_type: selectedOrderType,
          fabric_upgrade: selectedFabric,
        }),
      });
      Alert.alert('Order placed', 'Your custom order has been created.');
      router.replace('/dashboard/orders');
    } catch (error) {
      setOrderError(
        error instanceof ApiError ? error.message : 'Unable to place your order. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const basePrice = orderTypes.find(type => type.id === selectedOrderType)?.basePrice ?? 89;
  const fabricPrice = selectedFabric
    ? fabricUpgrades.find(fabric => fabric.id === selectedFabric)?.price ?? 0
    : 0;

  return (
    <LinearGradient colors={['#96CEB4', '#FFECD2']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.title}>Custom Orders</Text>
            <TouchableOpacity style={styles.cartButton}>
              <Ionicons name="bag-outline" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Choose a Design</Text>
            {loadingDesigns ? (
              <ActivityIndicator color="#fff" />
            ) : designs.length === 0 ? (
              <Text style={styles.formHint}>No designs available. Create one or make an existing design public.</Text>
            ) : (
              <View style={styles.designChoices}>
                {designs.map(design => (
                  <TouchableOpacity
                    key={design.id}
                    style={[
                      styles.designChoice,
                      selectedDesignId === design.id && styles.designChoiceSelected,
                    ]}
                    onPress={() => setSelectedDesignId(design.id)}
                  >
                    <View style={[styles.designSwatch, { backgroundColor: design.primary_color }]} />
                    <View style={styles.designChoiceText}>
                      <Text style={styles.designChoiceName}>{design.name}</Text>
                      <Text style={styles.designChoiceCategory}>{design.category}</Text>
                    </View>
                    {selectedDesignId === design.id && (
                      <Ionicons name="checkmark-circle" size={22} color="#667eea" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Size & Measurements</Text>
            <Text style={styles.formLabel}>Size</Text>
            <View style={styles.sizeOptions}>
              {['XS', 'S', 'M', 'L', 'XL'].map(option => (
                <TouchableOpacity
                  key={option}
                  style={[styles.sizeOption, size === option && styles.sizeOptionSelected]}
                  onPress={() => setSize(option)}
                >
                  <Text style={[styles.sizeOptionText, size === option && styles.sizeOptionTextSelected]}>
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {Object.entries(measurements).map(([key, value]) => (
              <View key={key} style={styles.measurementInputRow}>
                <Text style={styles.formLabel}>{key[0].toUpperCase() + key.slice(1)} (cm)</Text>
                <TextInput
                  style={styles.formInput}
                  value={value}
                  onChangeText={nextValue => setMeasurements(current => ({ ...current, [key]: nextValue }))}
                  keyboardType="decimal-pad"
                  placeholder="Optional"
                />
              </View>
            ))}
            <Text style={styles.formLabel}>Notes</Text>
            <TextInput
              style={[styles.formInput, styles.notesInput]}
              value={notes}
              onChangeText={setNotes}
              multiline
              maxLength={2000}
              placeholder="Special instructions"
            />
          </View>

          {/* Order Types */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Choose Order Type</Text>
            <View style={styles.orderTypesGrid}>
              {orderTypes.map((type) => (
                <TouchableOpacity
                  key={type.id}
                  style={[
                    styles.orderTypeCard,
                    selectedOrderType === type.id && styles.orderTypeCardSelected,
                  ]}
                  onPress={() => handleOrderTypeSelect(type.id)}
                >
                  <LinearGradient
                    colors={[type.color, `${type.color}CC`]}
                    style={styles.orderTypeGradient}
                  >
                    <Ionicons name={type.icon as any} size={32} color="#fff" />
                    <Text style={styles.orderTypeTitle}>{type.title}</Text>
                    <Text style={styles.orderTypeDescription}>{type.description}</Text>
                    <Text style={styles.orderTypePrice}>From ${type.basePrice}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Process Steps */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Order Process</Text>
            <View style={styles.processCard}>
              {orderSteps.map((step, index) => (
                <View key={step.step} style={styles.processStep}>
                  <View style={styles.processStepHeader}>
                    <View style={styles.stepNumber}>
                      <Text style={styles.stepNumberText}>{step.step}</Text>
                    </View>
                    <View style={styles.stepContent}>
                      <Text style={styles.stepTitle}>{step.title}</Text>
                      <Text style={styles.stepDescription}>{step.description}</Text>
                    </View>
                    <Ionicons name={step.icon as any} size={24} color="#667eea" />
                  </View>
                  {index < orderSteps.length - 1 && (
                    <View style={styles.stepConnector} />
                  )}
                </View>
              ))}
            </View>
          </View>

          {/* Fabric Upgrades */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Fabric Upgrades</Text>
            <View style={styles.fabricGrid}>
              {fabricUpgrades.map((fabric, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.fabricCard,
                    selectedFabric === fabric.id && styles.fabricCardSelected,
                  ]}
                  onPress={() => setSelectedFabric(
                    selectedFabric === fabric.id ? null : fabric.id
                  )}
                >
                  <Text style={styles.fabricName}>{fabric.name}</Text>
                  <Text style={styles.fabricDescription}>{fabric.description}</Text>
                  <Text style={styles.fabricPrice}>+${fabric.price}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Pricing Summary */}
          <View style={styles.section}>
            <View style={styles.pricingCard}>
              <Text style={styles.pricingTitle}>Estimated Pricing</Text>
              <View style={styles.pricingRow}>
                <Text style={styles.pricingLabel}>Base garment</Text>
                <Text style={styles.pricingValue}>${basePrice.toFixed(2)}</Text>
              </View>
              <View style={styles.pricingRow}>
                <Text style={styles.pricingLabel}>Fabric upgrade</Text>
                <Text style={styles.pricingValue}>
                  {selectedFabric 
                    ? `+$${fabricPrice.toFixed(2)}`
                    : '$0'
                  }
                </Text>
              </View>
              <View style={styles.pricingRow}>
                <Text style={styles.pricingLabel}>Shipping</Text>
                <Text style={styles.pricingValue}>Free</Text>
              </View>
              <View style={styles.pricingDivider} />
              <View style={styles.pricingRow}>
                <Text style={styles.pricingTotal}>Total</Text>
                <Text style={styles.pricingTotalValue}>
                  ${(basePrice + fabricPrice).toFixed(2)}
                </Text>
              </View>
            </View>
          </View>

          {/* Order Button */}
          <View style={styles.orderSection}>
            {orderError && <Text style={styles.orderError}>{orderError}</Text>}
            <TouchableOpacity
              style={[styles.orderButton, submitting && styles.orderButtonDisabled]}
              onPress={handleStartOrder}
              disabled={submitting}
            >
              <LinearGradient
                colors={['#667eea', '#764ba2']}
                style={styles.orderButtonGradient}
              >
                {submitting
                  ? <ActivityIndicator color="#fff" />
                  : <><Ionicons name="flash" size={24} color="#fff" /><Text style={styles.orderButtonText}>Place Order</Text></>}
              </LinearGradient>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.consultationButton}
              onPress={() => Alert.alert('Consultation', 'Book a free design consultation with our experts!')}
            >
              <Text style={styles.consultationText}>Book Free Consultation</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.bottomPadding} />
        </ScrollView>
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
  cartButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  formHint: {
    color: '#fff',
    fontSize: 14,
  },
  designChoices: {
    gap: 10,
  },
  designChoice: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  designChoiceSelected: {
    borderColor: '#667eea',
  },
  designSwatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 12,
  },
  designChoiceText: {
    flex: 1,
  },
  designChoiceName: {
    color: '#333',
    fontWeight: '600',
  },
  designChoiceCategory: {
    color: '#666',
    fontSize: 12,
    marginTop: 2,
  },
  formLabel: {
    color: '#fff',
    fontWeight: '600',
    marginBottom: 8,
  },
  sizeOptions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  sizeOption: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.75)',
    alignItems: 'center',
  },
  sizeOptionSelected: {
    backgroundColor: '#667eea',
  },
  sizeOptionText: {
    color: '#333',
    fontWeight: '600',
  },
  sizeOptionTextSelected: {
    color: '#fff',
  },
  measurementInputRow: {
    marginBottom: 8,
  },
  formInput: {
    minHeight: 46,
    borderRadius: 10,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    color: '#333',
    marginBottom: 12,
  },
  notesInput: {
    minHeight: 88,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  orderTypesGrid: {
    gap: 16,
  },
  orderTypeCard: {
    borderRadius: 16,
    overflow: 'hidden',
    height: 120,
  },
  orderTypeCardSelected: {
    borderWidth: 3,
    borderColor: '#fff',
  },
  orderTypeGradient: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderTypeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    marginLeft: 16,
  },
  orderTypeDescription: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
    flex: 1,
    marginLeft: 16,
  },
  orderTypePrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  processCard: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 16,
    padding: 20,
  },
  processStep: {
    position: 'relative',
  },
  processStepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#667eea',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  stepDescription: {
    fontSize: 14,
    color: '#666',
  },
  stepConnector: {
    position: 'absolute',
    left: 15,
    top: 44,
    width: 2,
    height: 20,
    backgroundColor: '#E5E5E7',
  },
  fabricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  fabricCard: {
    width: (width - 72) / 2,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  fabricCardSelected: {
    borderColor: '#667eea',
    backgroundColor: '#fff',
  },
  fabricName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  fabricDescription: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  fabricPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#667eea',
  },
  pricingCard: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 16,
    padding: 20,
  },
  pricingTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  pricingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  pricingLabel: {
    fontSize: 16,
    color: '#666',
  },
  pricingValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  pricingDivider: {
    height: 1,
    backgroundColor: '#E5E5E7',
    marginVertical: 8,
  },
  pricingTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  pricingTotalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#667eea',
  },
  orderSection: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  orderButton: {
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    marginBottom: 12,
  },
  orderButtonDisabled: {
    opacity: 0.7,
  },
  orderError: {
    color: '#7F1D1D',
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  orderButtonGradient: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  orderButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  consultationButton: {
    paddingVertical: 16,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.8)',
    borderRadius: 28,
    alignItems: 'center',
  },
  consultationText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  bottomPadding: {
    height: 32,
  },
});