import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { ApiError, apiRequest } from '../../lib/apiClient';
import { useAuthStore } from '../../store/authStore';

interface TryOnDesign {
  id: string;
  name: string;
  category: string;
  fabric: string;
  primary_color: string;
  secondary_color: string;
  measurements: Record<string, number>;
}

export default function ArTryOnWeb() {
  const { designId: designIdParam } = useLocalSearchParams<{ designId?: string | string[] }>();
  const designId = Array.isArray(designIdParam) ? designIdParam[0] : designIdParam;
  const token = useAuthStore(state => state.token);
  const [design, setDesign] = useState<TryOnDesign | null>(null);
  const [loading, setLoading] = useState(Boolean(designId));
  const [error, setError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    if (!designId) {
      setDesign(null);
      setLoading(false);
      setError(null);
      return () => {
        active = false;
      };
    }
    if (!token) {
      setDesign(null);
      setError('Sign in to load this design.');
      setLoading(false);
      return () => {
        active = false;
      };
    }

    setLoading(true);
    setError(null);
    apiRequest<TryOnDesign>(`/api/designs/${encodeURIComponent(designId)}`, { token })
      .then(loadedDesign => {
        if (active) setDesign(loadedDesign);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setDesign(null);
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
  }, [designId, token, loadAttempt]);

  return (
    <View style={styles.page}>
      <Text style={styles.heading}>AR Try-On</Text>
      {loading ? (
        <View style={styles.status}>
          <ActivityIndicator size="large" color="#FF6B6B" />
          <Text style={styles.statusText}>Loading design...</Text>
        </View>
      ) : error ? (
        <View style={styles.status}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={() => setLoadAttempt(attempt => attempt + 1)}>
            <Text style={styles.link}>Try again</Text>
          </TouchableOpacity>
        </View>
      ) : design ? (
        <View style={styles.preview}>
          <View style={[styles.garment, { backgroundColor: design.primary_color }]}>
            <View style={[styles.accent, { backgroundColor: design.secondary_color }]} />
          </View>
          <Text style={styles.designName}>{design.name}</Text>
          <Text style={styles.detail}>{design.category} · {design.fabric}</Text>
          <View style={styles.swatches}>
            <View style={[styles.swatch, { backgroundColor: design.primary_color }]} />
            <Text style={styles.detail}>Primary</Text>
            <View style={[styles.swatch, { backgroundColor: design.secondary_color }]} />
            <Text style={styles.detail}>Secondary</Text>
          </View>
          <Text style={styles.measurements}>
            {Object.entries(design.measurements)
              .map(([key, value]) => `${key.replace(/_/g, ' ')}: ${value} cm`)
              .join('  ·  ') || 'No measurements saved'}
          </Text>
        </View>
      ) : (
        <View style={styles.status}>
          <Text style={styles.statusText}>Open a saved design to preview its colors and fit details.</Text>
        </View>
      )}
      <TouchableOpacity style={styles.button} onPress={() => router.push('/designs/my-designs')}>
        <Text style={styles.buttonText}>My Designs</Text>
      </TouchableOpacity>
      <Text style={styles.note}>Web preview only; live camera-based AR is not available in this fallback.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    minHeight: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#FFF6F5',
  },
  heading: {
    fontSize: 28,
    fontWeight: '700',
    color: '#333',
    marginBottom: 24,
  },
  status: {
    minHeight: 180,
    justifyContent: 'center',
    alignItems: 'center',
    maxWidth: 560,
  },
  statusText: {
    marginTop: 12,
    color: '#555',
    textAlign: 'center',
  },
  errorText: {
    color: '#B42318',
    textAlign: 'center',
    marginBottom: 12,
  },
  link: {
    color: '#C83C3C',
    fontWeight: '700',
  },
  preview: {
    width: '100%',
    maxWidth: 560,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 28,
  },
  garment: {
    width: 160,
    height: 190,
    borderTopLeftRadius: 44,
    borderTopRightRadius: 44,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#eee',
    alignItems: 'center',
  },
  accent: {
    width: '100%',
    height: 24,
    marginTop: 40,
  },
  designName: {
    marginTop: 20,
    fontSize: 22,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
  },
  detail: {
    color: '#555',
    textTransform: 'capitalize',
  },
  swatches: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 18,
  },
  swatch: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  measurements: {
    marginTop: 16,
    color: '#555',
    textAlign: 'center',
  },
  button: {
    marginTop: 20,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#FF6B6B',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
  },
  note: {
    maxWidth: 560,
    marginTop: 20,
    color: '#777',
    textAlign: 'center',
    fontSize: 12,
  },
});
