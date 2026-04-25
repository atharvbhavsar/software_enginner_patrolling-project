import { useState, useEffect } from 'react';
import { StyleSheet, TouchableOpacity, Image, ScrollView, ActivityIndicator, Alert, Modal, TextInput, Switch, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, View } from '@/components/Themed';
import { FontAwesome } from '@expo/vector-icons';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useRouter } from 'expo-router';
import { authApi } from '@/utils/api';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ProfileScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);

  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [activeModal, setActiveModal] = useState<string | null>(null);

  // Form States
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('+91 98765 43210');
  const [gpsEnabled, setGpsEnabled] = useState(true);
  const [notifEnabled, setNotifEnabled] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [u, savedDataStr] = await Promise.all([
          authApi.getUser(),
          AsyncStorage.getItem('@pirs_profile_data')
        ]);
        
        setUser(u);
        
        if (savedDataStr) {
          const savedData = JSON.parse(savedDataStr);
          if (savedData.editName) setEditName(savedData.editName);
          if (savedData.editPhone) setEditPhone(savedData.editPhone);
          if (savedData.profilePhoto) setProfilePhoto(savedData.profilePhoto);
          if (savedData.gpsEnabled !== undefined) setGpsEnabled(savedData.gpsEnabled);
          if (savedData.notifEnabled !== undefined) setNotifEnabled(savedData.notifEnabled);
        } else {
          setEditName(u?.name || '');
        }
      } catch (e) {
        console.error('Failed to load profile data', e);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);

  const saveSettings = async (updates: any = {}) => {
    try {
      const currentData = {
        editName,
        editPhone,
        profilePhoto,
        gpsEnabled,
        notifEnabled,
        ...updates
      };
      await AsyncStorage.setItem('@pirs_profile_data', JSON.stringify(currentData));
    } catch (e) {
      console.error('Failed to save profile data', e);
    }
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Sign Out', 
        style: 'destructive', 
        onPress: async () => {
          await authApi.logout();
          router.replace('/(auth)/login');
        }
      }
    ]);
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setProfilePhoto(uri);
      await saveSettings({ profilePhoto: uri });
      Alert.alert('Success', 'Profile photo updated successfully!');
    }
  };

  const openModal = (type: string) => {
    setActiveModal(type);
    setModalVisible(true);
  };

  const renderModalContent = () => {
    switch (activeModal) {
      case 'Edit Profile':
        return (
          <>
            <Text style={styles.modalHeading}>Edit Profile</Text>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <TextInput style={[styles.textInput, { color: colors.text, borderColor: colors.surfaceVariant }]} value={editName} onChangeText={setEditName} />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Phone Number</Text>
              <TextInput style={[styles.textInput, { color: colors.text, borderColor: colors.surfaceVariant }]} value={editPhone} onChangeText={setEditPhone} keyboardType="phone-pad" />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Role (Read-Only)</Text>
              <TextInput style={[styles.textInput, { color: '#888', borderColor: colors.surfaceVariant, backgroundColor: colors.surfaceVariant + '33' }]} value={user?.role || 'Guard'} editable={false} />
            </View>
            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.tint }]} onPress={async () => { 
              await saveSettings();
              Alert.alert('Saved', 'Profile updated successfully'); 
              setModalVisible(false); 
            }}>
              <Text style={styles.saveBtnText}>Save Changes</Text>
            </TouchableOpacity>
          </>
        );
      case 'System Settings':
        return (
          <>
            <Text style={styles.modalHeading}>System Settings</Text>
            <View style={styles.settingRow}>
              <Text style={styles.settingText}>Enable GPS Tracking</Text>
              <Switch value={gpsEnabled} onValueChange={setGpsEnabled} trackColor={{ true: colors.tint, false: '#767577' }} />
            </View>
            <View style={styles.settingRow}>
              <Text style={styles.settingText}>Push Notifications</Text>
              <Switch value={notifEnabled} onValueChange={setNotifEnabled} trackColor={{ true: colors.tint, false: '#767577' }} />
            </View>
            <Text style={styles.noteText}>* Tracking Interval is locked to 5 seconds by Admin.</Text>
            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.tint }]} onPress={async () => { 
              await saveSettings();
              Alert.alert('Saved', 'Settings updated'); 
              setModalVisible(false); 
            }}>
              <Text style={styles.saveBtnText}>Apply Settings</Text>
            </TouchableOpacity>
          </>
        );
      case 'Security & Access':
        return (
          <>
            <Text style={styles.modalHeading}>Security & Access</Text>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Current Password</Text>
              <TextInput style={[styles.textInput, { color: colors.text, borderColor: colors.surfaceVariant }]} secureTextEntry placeholder="••••••••" placeholderTextColor="#888" />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>New Password</Text>
              <TextInput style={[styles.textInput, { color: colors.text, borderColor: colors.surfaceVariant }]} secureTextEntry placeholder="••••••••" placeholderTextColor="#888" />
            </View>
            <Text style={styles.noteText}>* Session timeout is managed by the supervisor.</Text>
            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: '#FF9800' }]} onPress={() => { Alert.alert('Security', 'Password updated'); setModalVisible(false); }}>
              <Text style={styles.saveBtnText}>Change Password</Text>
            </TouchableOpacity>
          </>
        );
      case 'Help & Support':
        return (
          <>
            <Text style={styles.modalHeading}>Help & Support</Text>
            <Text style={styles.guideText}>🔹 Scan checkpoints during patrol</Text>
            <Text style={styles.guideText}>🔹 Report incidents using the plus button</Text>
            <Text style={styles.guideText}>🔹 Press Panic SOS only in extreme emergency</Text>
            <View style={styles.contactCard}>
              <Text style={styles.contactTitle}>Supervisor Contact:</Text>
              <Text style={styles.contactInfo}>📧 support@pirs.com</Text>
              <Text style={styles.contactInfo}>📞 +91 1800-456-7890</Text>
            </View>
          </>
        );
      case 'Privacy Policy':
        return (
          <>
            <Text style={styles.modalHeading}>Privacy Policy</Text>
            <Text style={styles.policyText}>"The PIRS App collects location data only during active patrol for monitoring and safety purposes."</Text>
            <Text style={styles.policyText}>All captured photos are encrypted and securely stored on the primary server.</Text>
            <Text style={styles.policyText}>Your data will never be shared with third parties.</Text>
          </>
        );
      case 'Terms & Policy':
        return (
          <>
            <Text style={styles.modalHeading}>Terms & Policy</Text>
            <Text style={styles.policyText}>1. User must use the app strictly for authorized patrol activities.</Text>
            <Text style={styles.policyText}>2. False incident reporting will result in disciplinary action.</Text>
            <Text style={styles.policyText}>3. Do not disable GPS or data while on active duty.</Text>
          </>
        );
      default:
        return null;
    }
  };

  const menuItems = [
    { label: 'Edit Profile', icon: 'edit', color: colors.tint },
    { label: 'System Settings', icon: 'cog', color: '#607D8B' },
    { label: 'Security & Access', icon: 'lock', color: '#FF9800' },
    { label: 'Help & Support', icon: 'question-circle', color: '#4CAF50' },
    { label: 'Privacy Policy', icon: 'shield', color: '#9E9E9E' },
    { label: 'Terms & Policy', icon: 'file-text-o', color: '#795548' },
  ];

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.tint} />
      </View>
    );
  }

  const initials = editName ? editName.split(' ').map((n: string) => n[0]).join('') : 'U';

  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            {profilePhoto ? (
              <Image source={{ uri: profilePhoto }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, { backgroundColor: colors.surfaceVariant }]}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
            )}
            <TouchableOpacity style={[styles.editAvatar, { backgroundColor: colors.tint }]} onPress={pickImage}>
              <FontAwesome name="camera" size={12} color="#fff" />
            </TouchableOpacity>
          </View>
          <Text style={styles.userName}>{editName || 'Unknown User'}</Text>
          <Text style={styles.userRole}>{user?.role || 'Guard'} • ID: {user?.employeeId || user?.id || 'N/A'}</Text>
        </View>

        <View style={styles.menu}>
          {menuItems.map((item, index) => (
            <TouchableOpacity 
              key={index} 
              style={[styles.menuItem, { borderBottomColor: colors.surfaceVariant }]}
              onPress={() => openModal(item.label)}
            >
              <View style={styles.menuLeft}>
                <View style={[styles.menuIcon, { backgroundColor: item.color + '15' }]}>
                  <FontAwesome name={item.icon as any} size={18} color={item.color} />
                </View>
                <Text style={styles.menuLabel}>{item.label}</Text>
              </View>
              <FontAwesome name="angle-right" size={20} color={colors.onSurfaceVariant} />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity 
          style={styles.logoutBtn}
          onPress={handleLogout}
        >
          <Text style={styles.logoutText}>Sign Out from PIRS</Text>
        </TouchableOpacity>
        
        <Text style={styles.footerText}>Secure Instance: pirs-prod-asia-01</Text>
      </ScrollView>

      {/* Dynamic Modal Overlay */}
      <Modal visible={modalVisible} animationType="slide" transparent={true} onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setModalVisible(false)}>
              <FontAwesome name="times" size={20} color={colors.text} />
            </TouchableOpacity>
            <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
              {renderModalContent()}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { alignItems: 'center', paddingVertical: 40, backgroundColor: 'transparent' },
  avatarContainer: { position: 'relative', marginBottom: 16, backgroundColor: 'transparent' },
  avatar: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 32, fontWeight: '700', opacity: 0.5 },
  editAvatar: { position: 'absolute', bottom: 0, right: 0, width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#fff' },
  userName: { fontSize: 22, fontWeight: '700' },
  userRole: { fontSize: 14, opacity: 0.5, marginTop: 4 },
  menu: { paddingHorizontal: 16, backgroundColor: 'transparent' },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16, borderBottomWidth: 1 },
  menuLeft: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'transparent' },
  menuIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  menuLabel: { fontSize: 16, fontWeight: '500' },
  logoutBtn: { marginTop: 40, marginHorizontal: 16, padding: 18, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#ff4444' },
  logoutText: { color: '#ff4444', fontWeight: '700' },
  footerText: { textAlign: 'center', fontSize: 10, opacity: 0.3, marginTop: 20, marginBottom: 40 },
  
  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '80%', minHeight: '50%' },
  closeBtn: { position: 'absolute', top: 20, right: 20, zIndex: 10, padding: 10, backgroundColor: 'transparent' },
  modalHeading: { fontSize: 22, fontWeight: '700', marginBottom: 24, marginTop: 10 },
  
  // Form Styles
  inputGroup: { marginBottom: 16, backgroundColor: 'transparent' },
  inputLabel: { fontSize: 13, opacity: 0.7, marginBottom: 8, fontWeight: '600' },
  textInput: { borderWidth: 1, borderRadius: 10, padding: 14, fontSize: 16 },
  saveBtn: { padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 20 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  
  // Settings Styles
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#eee', backgroundColor: 'transparent' },
  settingText: { fontSize: 16, fontWeight: '500' },
  noteText: { fontSize: 12, opacity: 0.5, marginTop: 16, fontStyle: 'italic' },
  
  // Policy & Help Styles
  guideText: { fontSize: 15, marginBottom: 12, lineHeight: 22 },
  contactCard: { marginTop: 20, padding: 16, borderRadius: 12, backgroundColor: 'rgba(33, 150, 243, 0.1)' },
  contactTitle: { fontSize: 14, fontWeight: '700', marginBottom: 8, color: '#2196F3' },
  contactInfo: { fontSize: 15, marginBottom: 4 },
  policyText: { fontSize: 15, lineHeight: 24, marginBottom: 16, opacity: 0.8 },
});
