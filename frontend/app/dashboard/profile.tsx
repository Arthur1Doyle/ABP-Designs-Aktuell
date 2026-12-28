import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { router, type Href } from 'expo-router';
import { showAppAlert } from '../../lib/appAlert';

interface ProfileMenuItem {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  action: () => void;
  showArrow?: boolean;
}

export default function Profile() {
  const { user, logout, isLoading } = useAuthStore();

  const profileMenuItems: ProfileMenuItem[] = [
    {
      id: '1',
      title: 'My Designs',
      icon: 'shirt-outline',
      color: '#32D74B',
      action: () => router.push('/designs/my-designs' as Href),
      showArrow: true,
    },
    {
      id: '2',
      title: 'Orders',
      icon: 'bag-outline',
      color: '#FF9500',
      action: () => router.push('/dashboard/orders' as Href),
      showArrow: true,
    },
  ];

  const confirmLogout = async () => {
    try {
      await logout();
      router.replace('/');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Please try again.';
      showAppAlert('Logout Failed', message);
    }
  };

  const handleLogout = () => {
    showAppAlert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: () => void confirmLogout() },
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
            {user?.avatar ? (
              <Image source={{ uri: user.avatar }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={40} color="#fff" />
              </View>
            )}
          </View>

          <View style={styles.profileInfo}>
            {user ? (
              <>
                <Text style={styles.userName}>{user.full_name}</Text>
                <Text style={styles.userEmail}>@{user.username}</Text>
                <Text style={styles.userEmailAddress}>{user.email}</Text>
              </>
            ) : (
              <Text style={styles.userEmailAddress}>
                {isLoading ? 'Loading profile...' : 'Sign in to view your profile.'}
              </Text>
            )}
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
  avatarContainer: { marginBottom: 16 },
  avatar: { width: 80, height: 80, borderRadius: 40 },
  avatarPlaceholder: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#007AFF', justifyContent: 'center', alignItems: 'center' },
  profileInfo: { alignItems: 'center' },
  userName: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  userEmail: { fontSize: 16, color: '#007AFF', marginBottom: 2 },
  userEmailAddress: { fontSize: 14, color: '#666' },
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
