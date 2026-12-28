import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ApiError, apiRequest } from '../../lib/apiClient';
import { useAuthStore } from '../../store/authStore';

const { width } = Dimensions.get('window');

interface StudioDesign {
  id: string;
  name: string;
  description: string;
  category: string;
  fabric: string;
  primary_color: string;
  secondary_color: string;
  measurements: Record<string, number>;
  visibility: 'private' | 'public';
}

// Real 3D Body Models with Visual Representations
interface BodyModel {
  id: string;
  name: string;
  gender: 'male' | 'female';
  bodyType: 'athletic' | 'average' | 'plus';
  measurements: {
    height: number;
    chest: number;
    waist: number;
    hips: number;
  };
  visualSvg: string; // SVG representation of body shape
  color: string;
}

const bodyModels: BodyModel[] = [
  {
    id: '1',
    name: 'Athletic Male',
    gender: 'male',
    bodyType: 'athletic',
    measurements: { height: 180, chest: 102, waist: 81, hips: 95 },
    visualSvg: 'M50,10 L60,20 L65,40 L63,80 L58,120 L55,140 L45,140 L42,120 L37,80 L35,40 L40,20 Z',
    color: '#4A90E2',
  },
  {
    id: '2',
    name: 'Average Male',
    gender: 'male',
    bodyType: 'average',
    measurements: { height: 175, chest: 95, waist: 85, hips: 92 },
    visualSvg: 'M50,10 L58,20 L62,40 L60,80 L55,120 L52,140 L48,140 L45,120 L40,80 L38,40 L42,20 Z',
    color: '#7B68EE',
  },
  {
    id: '3',
    name: 'Athletic Female',
    gender: 'female',
    bodyType: 'athletic',
    measurements: { height: 168, chest: 86, waist: 65, hips: 92 },
    visualSvg: 'M50,10 L55,18 L62,25 L60,45 L55,65 L62,85 L58,120 L55,140 L45,140 L42,120 L38,85 L45,65 L40,45 L38,25 L45,18 Z',
    color: '#FF6B9D',
  },
  {
    id: '4',
    name: 'Average Female',
    gender: 'female',
    bodyType: 'average',
    measurements: { height: 163, chest: 91, waist: 72, hips: 98 },
    visualSvg: 'M50,10 L56,18 L63,25 L61,45 L56,65 L63,85 L59,120 L56,140 L44,140 L41,120 L37,85 L44,65 L39,45 L37,25 L44,18 Z',
    color: '#FF8C94',
  },
  {
    id: '5',
    name: 'Plus Size Male',
    gender: 'male',
    bodyType: 'plus',
    measurements: { height: 178, chest: 110, waist: 102, hips: 105 },
    visualSvg: 'M50,10 L62,20 L68,40 L66,80 L61,120 L58,140 L42,140 L39,120 L34,80 L32,40 L38,20 Z',
    color: '#4ECDC4',
  },
  {
    id: '6',
    name: 'Plus Size Female',
    gender: 'female',
    bodyType: 'plus',
    measurements: { height: 165, chest: 105, waist: 88, hips: 115 },
    visualSvg: 'M50,10 L58,18 L66,25 L64,45 L59,65 L68,85 L62,120 L58,140 L42,140 L38,120 L32,85 L41,65 L36,45 L34,25 L42,18 Z',
    color: '#96CEB4',
  },
];

// 3D Design Tools
const designTools = [
  {
    id: '1',
    title: 'Fabric Simulation',
    description: 'Real-time fabric physics',
    icon: 'layers-outline',
    color: '#FF6B6B',
    implemented: false,
  },
  {
    id: '2',
    title: 'Fit Analysis',
    description: 'AI-powered fit prediction',
    icon: 'analytics-outline',
    color: '#4ECDC4',
    implemented: false,
  },
  {
    id: '3',
    title: 'Lighting Studio',
    description: 'Professional 3D lighting',
    icon: 'sunny-outline',
    color: '#45B7D1',
    implemented: false,
  },
  {
    id: '4',
    title: 'Texture Painter',
    description: 'Paint directly on 3D model',
    icon: 'brush-outline',
    color: '#96CEB4',
    implemented: false,
  },
];

export default function ThreeDStudio() {
  const { designId: designIdParam } = useLocalSearchParams<{ designId?: string | string[] }>();
  const designId = Array.isArray(designIdParam) ? designIdParam[0] : designIdParam;
  const token = useAuthStore(state => state.token);
  const [selectedModel, setSelectedModel] = useState<string>('1');
  const [activeView, setActiveView] = useState<'front' | 'back' | 'side'>('front');
  const [selectedTool, setSelectedTool] = useState<string | null>(null);
  const [design, setDesign] = useState<StudioDesign | null>(null);
  const [loadingDesign, setLoadingDesign] = useState(Boolean(designId));
  const [savingDesign, setSavingDesign] = useState(false);
  const [designError, setDesignError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  const selectedModelData = bodyModels.find(model => model.id === selectedModel);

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
    apiRequest<StudioDesign>(`/api/designs/${encodeURIComponent(designId)}`, { token })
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

  const updateDesign = <K extends keyof StudioDesign>(field: K, value: StudioDesign[K]) => {
    setDesign(current => current ? { ...current, [field]: value } : current);
  };

  const saveDesign = async () => {
    if (!designId || !design) return;
    setSavingDesign(true);
    setDesignError(null);
    try {
      const savedDesign = await apiRequest<StudioDesign>(
        `/api/designs/${encodeURIComponent(designId)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: design.name,
            description: design.description,
            category: design.category,
            fabric: design.fabric,
            primary_color: design.primary_color,
            secondary_color: design.secondary_color,
            measurements: design.measurements,
            visibility: design.visibility,
          }),
        }
      );
      setDesign(savedDesign);
      Alert.alert('Saved', 'Your design has been updated.');
    } catch (error) {
      setDesignError(
        error instanceof ApiError ? error.message : 'Unable to save this design. Please try again.'
      );
    } finally {
      setSavingDesign(false);
    }
  };

  const handleModelSelect = (modelId: string) => {
    setSelectedModel(modelId);
    const model = bodyModels.find(m => m.id === modelId);
    Alert.alert(
      'Sample Avatar Selected',
      `Selected: ${model?.name}\n\nThis silhouette is illustrative. The preview uses measurements from the selected saved design.`,
      [
        { text: 'Customize', onPress: () => {} },
        { text: 'Start Design', onPress: () => router.push('/design/create') },
      ]
    );
  };

  const handleToolPress = (tool: any) => {
    setSelectedTool(tool.id);
    if (tool.implemented) {
      Alert.alert(
        `${tool.title} Active! ⚡`,
        `This tool is ready to use:\n\n${tool.description}\n\nFeatures:\n• Real-time rendering\n• Interactive controls\n• Professional results\n\nSelect a body model to begin!`,
        [{ text: 'Got it!' }]
      );
    } else {
      Alert.alert(
        `${tool.title} - Coming Soon! 🚧`,
        `This advanced tool is being developed:\n\n${tool.description}\n\nWill include:\n• Professional-grade features\n• Advanced 3D rendering\n• Export capabilities`,
        [{ text: 'Notify Me' }]
      );
    }
  };

  // SVG Body Visualization Component
  const BodyVisualization = ({ model }: { model: BodyModel }) => (
    <View style={[styles.bodyContainer, { backgroundColor: 'rgba(255,255,255,0.12)' }]}>
      <View style={styles.svgContainer}>
        <View style={[styles.bodyShape, { backgroundColor: design?.primary_color ?? model.color }]}>
          <View
            style={[
              styles.secondaryColorStripe,
              { backgroundColor: design?.secondary_color ?? '#fff' },
            ]}
          />
          <Text style={styles.bodyLabel}>{model.gender === 'male' ? '♂' : '♀'}</Text>
          <Text style={styles.bodyType}>{model.bodyType.toUpperCase()}</Text>
        </View>
      </View>
      <View style={styles.measurementLabels}>
        {design
          ? Object.entries(design.measurements).map(([label, value]) => (
              <Text key={label} style={styles.measurementText}>
                {label.replace(/_/g, ' ')}: {value}cm
              </Text>
            ))
          : <Text style={styles.measurementText}>Illustrative avatar preview</Text>}
      </View>
    </View>
  );

  return (
    <LinearGradient colors={['#667eea', '#764ba2']} style={styles.container}>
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
            <Text style={styles.title}>3D Body Studio</Text>
            <TouchableOpacity 
              style={styles.infoButton}
              onPress={() => Alert.alert('3D Studio Info', 'The preview uses an illustrative body silhouette. Selected design colors and measurements come from your saved design.')}
            >
              <Ionicons name="information-circle-outline" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* 3D Viewport with Selected Model */}
          <View style={styles.viewportSection}>
            <View style={styles.viewport}>
              <LinearGradient
                colors={['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)']}
                style={styles.viewportGradient}
              >
                {loadingDesign ? (
                  <View style={styles.noModelState}>
                    <ActivityIndicator size="large" color="#fff" />
                    <Text style={styles.noModelText}>Loading design...</Text>
                  </View>
                ) : designError && designId ? (
                  <View style={styles.noModelState}>
                    <Text style={styles.designErrorText}>{designError}</Text>
                    <TouchableOpacity onPress={() => setLoadAttempt(attempt => attempt + 1)}>
                      <Text style={styles.retryText}>Try Again</Text>
                    </TouchableOpacity>
                  </View>
                ) : selectedModelData ? (
                  <BodyVisualization model={selectedModelData} />
                ) : (
                  <View style={styles.noModelState}>
                    <Ionicons name="body-outline" size={80} color="rgba(255,255,255,0.5)" />
                    <Text style={styles.noModelText}>Select a 3D Body Model</Text>
                  </View>
                )}
              </LinearGradient>
            </View>

            {design && (
              <View style={styles.designPanel}>
                <Text style={styles.sectionTitle}>Design preview</Text>
                <Text style={styles.designName}>{design.name}</Text>
                <Text style={styles.designSummary}>
                  {design.category} · {design.fabric}
                </Text>
                <View style={styles.swatchesRow}>
                  <View style={[styles.swatch, { backgroundColor: design.primary_color }]} />
                  <TextInput
                    style={styles.designInput}
                    value={design.primary_color}
                    onChangeText={value => updateDesign('primary_color', value)}
                    accessibilityLabel="Primary color"
                    autoCapitalize="none"
                  />
                  <View style={[styles.swatch, { backgroundColor: design.secondary_color }]} />
                  <TextInput
                    style={styles.designInput}
                    value={design.secondary_color}
                    onChangeText={value => updateDesign('secondary_color', value)}
                    accessibilityLabel="Secondary color"
                    autoCapitalize="none"
                  />
                </View>
                <Text style={styles.fieldLabel}>Category</Text>
                <TextInput
                  style={styles.designInputFull}
                  value={design.category}
                  onChangeText={value => updateDesign('category', value)}
                  accessibilityLabel="Design category"
                />
                <Text style={styles.fieldLabel}>Fabric</Text>
                <TextInput
                  style={styles.designInputFull}
                  value={design.fabric}
                  onChangeText={value => updateDesign('fabric', value)}
                  accessibilityLabel="Design fabric"
                />
                <Text style={styles.fieldLabel}>Measurements (cm)</Text>
                {Object.entries(design.measurements).map(([key, value]) => (
                  <View key={key} style={styles.measurementEditRow}>
                    <Text style={styles.measurementText}>{key.replace(/_/g, ' ')}</Text>
                    <TextInput
                      style={styles.measurementInput}
                      value={String(value)}
                      keyboardType="decimal-pad"
                      accessibilityLabel={`${key} measurement`}
                      onChangeText={text => {
                        if (text === '') {
                          const measurements = { ...design.measurements };
                          delete measurements[key];
                          updateDesign('measurements', measurements);
                        } else if (Number.isFinite(Number(text))) {
                          updateDesign('measurements', {
                            ...design.measurements,
                            [key]: Number(text),
                          });
                        }
                      }}
                    />
                  </View>
                ))}
                <TouchableOpacity
                  style={[styles.saveButton, savingDesign && styles.disabledButton]}
                  onPress={saveDesign}
                  disabled={savingDesign}
                >
                  {savingDesign
                    ? <ActivityIndicator color="#fff" />
                    : <Text style={styles.saveButtonText}>Save Design</Text>}
                </TouchableOpacity>
              </View>
            )}

            {/* View Controls */}
            <View style={styles.viewControls}>
              {(['front', 'side', 'back'] as const).map((view) => (
                <TouchableOpacity
                  key={view}
                  style={[
                    styles.viewButton,
                    activeView === view && styles.viewButtonActive,
                  ]}
                  onPress={() => setActiveView(view)}
                >
                  <Text
                    style={[
                      styles.viewButtonText,
                      activeView === view && styles.viewButtonTextActive,
                    ]}
                  >
                    {view.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* 3D Body Models Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Illustrative Body Avatars</Text>
            <Text style={styles.sectionDescription}>
              Preview the design on a sample body silhouette
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.modelsScroll}
            >
              {bodyModels.map((model) => (
                <TouchableOpacity
                  key={model.id}
                  style={[
                    styles.modelCard,
                    selectedModel === model.id && styles.modelCardSelected,
                  ]}
                  onPress={() => handleModelSelect(model.id)}
                >
                  <LinearGradient
                    colors={
                      selectedModel === model.id
                        ? ['#fff', '#f0f0f0']
                        : ['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.8)']
                    }
                    style={styles.modelCardGradient}
                  >
                    <View style={[styles.miniBodyShape, { backgroundColor: model.color }]}>
                      <Text style={styles.miniBodyIcon}>
                        {model.gender === 'male' ? '♂' : '♀'}
                      </Text>
                    </View>
                    <Text style={styles.modelName}>{model.name}</Text>
                    <Text style={styles.modelDetails}>Sample avatar · {model.bodyType}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* 3D Design Tools */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Additional 3D Tools</Text>
            <Text style={styles.sectionDescription}>
              Advanced simulation tools are not connected yet
            </Text>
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
                  <LinearGradient
                    colors={[tool.color, `${tool.color}CC`]}
                    style={styles.toolCardGradient}
                  >
                    <Ionicons name={tool.icon as any} size={32} color="#fff" />
                    <Text style={styles.toolTitle}>{tool.title}</Text>
                    <Text style={styles.toolDescription}>{tool.description}</Text>
                    {tool.implemented ? (
                      <View style={styles.readyBadge}>
                        <Text style={styles.readyText}>READY</Text>
                      </View>
                    ) : (
                      <View style={styles.soonBadge}>
                        <Text style={styles.soonText}>SOON</Text>
                      </View>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </View>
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
  infoButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewportSection: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  viewport: {
    height: 250,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 16,
  },
  viewportGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  noModelState: {
    alignItems: 'center',
  },
  noModelText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 12,
  },
  bodyContainer: {
    alignItems: 'center',
    padding: 20,
    borderRadius: 16,
    width: '80%',
  },
  svgContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  bodyShape: {
    width: 80,
    height: 120,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  secondaryColorStripe: {
    position: 'absolute',
    top: 34,
    width: '100%',
    height: 14,
  },
  bodyLabel: {
    fontSize: 32,
    color: '#fff',
    fontWeight: 'bold',
  },
  bodyType: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
    marginTop: 4,
  },
  measurementLabels: {
    alignItems: 'center',
  },
  measurementText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '500',
  },
  viewControls: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 4,
  },
  viewButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  viewButtonActive: {
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  viewButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },
  viewButtonTextActive: {
    color: '#fff',
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 16,
  },
  designPanel: {
    width: '100%',
    padding: 16,
    marginTop: 4,
    marginBottom: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  designName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  designSummary: {
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
    marginBottom: 12,
    textTransform: 'capitalize',
  },
  swatchesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  swatch: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#fff',
  },
  designInput: {
    flex: 1,
    minWidth: 60,
    color: '#222',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 7,
  },
  designInputFull: {
    color: '#222',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    marginBottom: 10,
  },
  fieldLabel: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  measurementEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  measurementInput: {
    width: 96,
    color: '#222',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    textAlign: 'right',
  },
  designErrorText: {
    color: '#FFE1E1',
    textAlign: 'center',
    marginBottom: 12,
  },
  retryText: {
    color: '#fff',
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  saveButton: {
    minHeight: 44,
    marginTop: 10,
    borderRadius: 10,
    backgroundColor: '#34C759',
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.65,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  modelsScroll: {
    paddingRight: 24,
  },
  modelCard: {
    width: 140,
    height: 160,
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: 12,
  },
  modelCardSelected: {
    borderWidth: 3,
    borderColor: '#fff',
  },
  modelCardGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  miniBodyShape: {
    width: 40,
    height: 60,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  miniBodyIcon: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
  },
  modelName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 4,
  },
  modelDetails: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginBottom: 2,
  },
  toolsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  toolCard: {
    width: (width - 72) / 2,
    height: 120,
    borderRadius: 16,
    overflow: 'hidden',
  },
  toolCardSelected: {
    borderWidth: 2,
    borderColor: '#fff',
  },
  toolCardGradient: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
    position: 'relative',
  },
  toolTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  toolDescription: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 8,
  },
  readyBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#34C759',
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  readyText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#fff',
  },
  soonBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FF9500',
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  soonText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#fff',
  },
  bottomPadding: {
    height: 32,
  },
});