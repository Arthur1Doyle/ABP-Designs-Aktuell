import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams, router } from 'expo-router';
import { ApiError, apiRequest } from '../../../lib/apiClient';
import { useAuthStore } from '../../../store/authStore';
import { showAppAlert } from '../../../lib/appAlert';

interface Design {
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

type EditableDesign = Omit<Design, 'id'>;

export default function EditDesign() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const designId = Array.isArray(id) ? id[0] : id;
  const token = useAuthStore(state => state.token);
  const [design, setDesign] = useState<EditableDesign | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!designId || !token) {
      setError('A design and signed-in account are required.');
      setLoading(false);
      return () => {
        active = false;
      };
    }

    setLoading(true);
    setError(null);
    apiRequest<Design>(`/api/designs/${encodeURIComponent(designId)}`, { token })
      .then(({ id: _id, ...loadedDesign }) => {
        if (active) setDesign(loadedDesign);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof ApiError
              ? requestError.message
              : 'Unable to load this design. Please try again.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [designId, token]);

  const updateField = <K extends keyof EditableDesign>(
    field: K,
    value: EditableDesign[K]
  ) => {
    setDesign(current => current ? { ...current, [field]: value } : current);
  };

  const saveDesign = async () => {
    if (!designId || !design) return;
    if (!design.name.trim() || !design.category.trim() || !design.fabric.trim()) {
      setError('Name, category, and fabric are required.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await apiRequest<Design>(`/api/designs/${encodeURIComponent(designId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(design),
      });
      showAppAlert('Saved', 'Your design has been updated.');
      router.back();
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : 'Unable to save this design. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ title: 'Edit Design' }} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.statusText}>Loading design...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!design) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ title: 'Edit Design' }} />
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error ?? 'Design not found.'}</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.linkText}>Back to My Designs</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ title: 'Edit Design' }} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Edit Design</Text>
        <View style={styles.previewActions}>
          <TouchableOpacity
            style={styles.previewButton}
            onPress={() => router.push({ pathname: '/3d-studio', params: { designId } })}
            accessibilityRole="button"
          >
            <Text style={styles.previewButtonText}>Open in 3D Studio</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.previewButton, styles.arButton]}
            onPress={() => router.push({ pathname: '/ar-tryon', params: { designId } })}
            accessibilityRole="button"
          >
            <Text style={styles.previewButtonText}>Open AR Try-On</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.input}
          value={design.name}
          onChangeText={value => updateField('name', value)}
          accessibilityLabel="Design name"
        />
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={design.description}
          onChangeText={value => updateField('description', value)}
          multiline
          accessibilityLabel="Design description"
        />
        <Text style={styles.label}>Category</Text>
        <TextInput
          style={styles.input}
          value={design.category}
          onChangeText={value => updateField('category', value)}
          accessibilityLabel="Design category"
        />
        <Text style={styles.label}>Fabric</Text>
        <TextInput
          style={styles.input}
          value={design.fabric}
          onChangeText={value => updateField('fabric', value)}
          accessibilityLabel="Design fabric"
        />
        <Text style={styles.label}>Primary color</Text>
        <TextInput
          style={styles.input}
          value={design.primary_color}
          onChangeText={value => updateField('primary_color', value)}
          accessibilityLabel="Primary color"
        />
        <Text style={styles.label}>Secondary color</Text>
        <TextInput
          style={styles.input}
          value={design.secondary_color}
          onChangeText={value => updateField('secondary_color', value)}
          accessibilityLabel="Secondary color"
        />
        <Text style={styles.label}>Measurements (cm)</Text>
        {Object.entries(design.measurements).map(([key, value]) => (
          <View key={key} style={styles.measurementRow}>
            <Text style={styles.measurementLabel}>{key.replace(/_/g, ' ')}</Text>
            <TextInput
              style={[styles.input, styles.measurementInput]}
              value={String(value)}
              keyboardType="decimal-pad"
              onChangeText={text => {
                const measurement = Number(text);
                if (Number.isFinite(measurement)) {
                  updateField('measurements', { ...design.measurements, [key]: measurement });
                } else if (text === '') {
                  updateField('measurements', { ...design.measurements, [key]: 0 });
                }
              }}
              accessibilityLabel={`${key} measurement`}
            />
          </View>
        ))}
        <View style={styles.visibilityRow}>
          <Text style={styles.label}>Public design</Text>
          <Switch
            value={design.visibility === 'public'}
            onValueChange={value => updateField('visibility', value ? 'public' : 'private')}
            accessibilityLabel="Public visibility"
          />
        </View>
        {error && <Text style={styles.errorText}>{error}</Text>}
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.disabledButton]}
          onPress={saveDesign}
          disabled={saving}
        >
          {saving
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.saveButtonText}>Save Changes</Text>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  content: {
    padding: 24,
    paddingBottom: 48,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    marginBottom: 24,
  },
  previewActions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  previewButton: {
    flex: 1,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#EAF3FF',
    borderRadius: 10,
    paddingHorizontal: 8,
  },
  arButton: {
    backgroundColor: '#FFF0EF',
  },
  previewButtonText: {
    color: '#007AFF',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#D8DDE3',
    borderRadius: 10,
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    marginBottom: 18,
    color: '#222',
  },
  multiline: {
    minHeight: 92,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  measurementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  measurementLabel: {
    flex: 1,
    color: '#555',
    textTransform: 'capitalize',
  },
  measurementInput: {
    flex: 1,
  },
  visibilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 8,
  },
  statusText: {
    color: '#666',
  },
  errorText: {
    color: '#B42318',
    marginBottom: 16,
  },
  linkText: {
    color: '#007AFF',
    fontWeight: '600',
  },
  saveButton: {
    minHeight: 50,
    borderRadius: 12,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
