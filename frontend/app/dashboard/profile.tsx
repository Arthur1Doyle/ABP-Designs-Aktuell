import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { router } from 'expo-router';

interface ProfileMenuItem {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  action: () => void;
  showArrow?: boolean;
}

export default function Profile() {
  const { user, logout } = useAuthStore();

  const profileMenuItems: ProfileMenuItem[] = [
    {
      id: '1',
      title: 'My Designs',
      icon: 'shirt-outline',
      color: '#32D74B',
      action: () => router.push('/designs/my-designs'),
      showArrow: true,
    },
    {
      id: '2',
      title: 'Payment Methods',
      icon: 'card-outline',
      color: '#FF9500',
      action: () => Alert.alert('Coming Soon!', 'Payment settings are under development!'),
      showArrow: true,
    },
    {
      id: '3',
      title: 'Shipping Addresses',
      icon: 'location-outline',
      color: '#5856D6',
      action: () => Alert.alert('Coming Soon!', 'Address management is under development!'),
      showArrow: true,
    },
    {
      id: '4',
      title: 'Privacy Settings',
      icon: 'shield-outline',
      color: '#FF3B30',
      action: () => Alert.alert('Coming Soon!', 'Privacy settings are under development!'),
      showArrow: true,
    },
    {
      id: '5',
      title: 'Help & Support',
      icon: 'help-circle-outline',
      color: '#8E8E93',
      action: () => Alert.alert('Coming Soon!', 'Help center is under development!'),
      showArrow: true,
    },
  ];

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              router.replace('/');
            } catch (error) {
              Alert.alert(
                'Logout Failed',
                error instanceof Error ? error.message : 'Please try again.'
              );
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            {(user as any)?.avatar ? (
              <Image source={{ uri: (user as any).avatar }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={40} color="#fff" />
              </View>
            )}
            <TouchableOpacity
              style={styles.editAvatarButton}
              onPress={() => Alert.alert('Coming Soon!', 'Avatar editing is under development!')}
            >
              <Ionicons name="camera" size={16} color="#007AFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.userName}>{user?.full_name || 'User Name'}</Text>
            <Text style={styles.userEmail}>@{user?.username || 'username'}</Text>
            <Text style={styles.userEmailAddress}>{user?.email || 'email@example.com'}</Text>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>Designs</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>Orders</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
          </View>
        </View>

        {/* Menu Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.menuCard}>
            {profileMenuItems.map((item, index) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.menuItem,
                  index !== profileMenuItems.length - 1 && styles.menuItemBorder,
                ]}
                onPress={item.action}
              >
                <View style={styles.menuItemContent}>
                  <Ionicons name={item.icon} size={24} color={item.color} />
                  <Text style={styles.menuItemTitle}>{item.title}</Text>
                </View>
                {item.showArrow && (
                  <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Logout Button */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#FF3B30" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { backgroundColor: '#fff', paddingHorizontal: 24, paddingTop: 16, paddingBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#333' },
  profileCard: { backgroundColor: '#fff', marginHorizontal: 24, marginTop: 16, borderRadius: 16, padding: 24, alignItems: 'center' },
  avatarContainer: { position: 'relative', marginBottom: 16 },
  avatar: { width: 80, height: 80, borderRadius: 40 },
  avatarPlaceholder: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#007AFF', justifyContent: 'center', alignItems: 'center' },
  editAvatarButton: { position: 'absolute', bottom: 0, right: 0, width: 28, height: 28, borderRadius: 14, backgroundColor: '#F8F9FA', borderWidth: 2, borderColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  profileInfo: { alignItems: 'center', marginBottom: 24 },
  userName: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  userEmail: { fontSize: 16, color: '#007AFF', marginBottom: 2 },
  userEmailAddress: { fontSize: 14, color: '#666' },
  statsRow: { flexDirection: 'row', alignItems: 'center', width: '100%' },
  statItem: { flex: 1, alignItems: 'center' },
  statNumber: { fontSize: 20, fontWeight: 'bold', color: '#007AFF', marginBottom: 4 },
  statLabel: { fontSize: 14, color: '#666' },
  statDivider: { width: 1, height: 32, backgroundColor: '#E5E5E7' },
  section: { marginTop: 24, paddingHorizontal: 24 },
  sectionTitle: { fontSize: 20, fontWeight: '600', color: '#333', marginBottom: 16 },
  menuCard: { backgroundColor: '#fff', borderRadius: 16 },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20 },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  menuItemContent: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  menuItemTitle: { fontSize: 16, color: '#333', marginLeft: 16 },
  logoutButton: { backgroundColor: '#fff', borderRadius: 16, padding: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  logoutText: { fontSize: 16, color: '#FF3B30', fontWeight: '600', marginLeft: 8 },
  bottomPadding: { height: 32 },
});
