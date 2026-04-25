import React, { useState, useEffect } from 'react';
import { Text, View, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { patrolApi, authApi } from '@/utils/api';

const ScanScreen = () => {
  const router = useRouter();
  const { patrolId } = useLocalSearchParams();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
  }, [permission]);

  const handleBarCodeScanned = async ({ data }: { data: string }) => {
    if (scanned) return;
    setScanned(true);
    
    try {
      const user = await authApi.getUser();
      const res = await patrolApi.scanCheckpoint({
        patrolId,
        checkpointId: data,
        guardId: user?.id,
        location: null,
      });

      if (res.success) {
        Alert.alert('Success', `Checkpoint ${res.data.checkpointName} verified.`, [
          { text: 'OK', onPress: () => router.back() }
        ]);
      } else {
        Alert.alert('Error', 'Invalid checkpoint.');
        setScanned(false);
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to verify checkpoint.');
      setScanned(false);
    }
  };

  if (!permission) {
    return (
      <View style={styles.container}>
        <Text style={{ color: '#fff' }}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={{ color: '#fff', textAlign: 'center', padding: 20 }}>
          We need your permission to show the camera
        </Text>
        <TouchableOpacity 
          style={[styles.cancelBtn, { backgroundColor: colors.tint }]} 
          onPress={requestPermission}
        >
          <Text style={{ color: '#fff', fontWeight: 'bold' }}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ['qr'],
        }}
      />
      
      <View style={styles.overlay}>
        <View style={styles.unfocusedContainer}></View>
        <View style={styles.focusedContainer}>
          <View style={styles.unfocusedContainer}></View>
          <View style={[styles.focused, { borderColor: colors.tint }]}></View>
          <View style={styles.unfocusedContainer}></View>
        </View>
        <View style={styles.unfocusedContainer}></View>
      </View>

      <View style={styles.bottomContent}>
        <Text style={styles.instruction}>Align QR code within the frame</Text>
        <TouchableOpacity 
          style={[styles.cancelBtn, { backgroundColor: colors.surface }]} 
          onPress={() => router.back()}
        >
          <Text style={{ color: colors.text }}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ScanScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'center',
    backgroundColor: '#000',
    alignItems: 'center',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  unfocusedContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  focusedContainer: {
    flexDirection: 'row',
    height: 250,
  },
  focused: {
    width: 250,
    height: 250,
    borderWidth: 2,
    borderRadius: 20,
    backgroundColor: 'transparent',
  },
  bottomContent: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  instruction: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 20,
  },
  cancelBtn: {
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
});
