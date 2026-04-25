import React, { useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, ScrollView, Image, Alert, ActivityIndicator } from 'react-native';
import { Text, View } from '@/components/Themed';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { incidentApi, authApi } from '@/utils/api';

const ReportIncidentScreen = () => {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('Medium');
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.5,
    });

    if (!result.canceled) {
      setImages([...images, result.assets[0].uri]);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera access is required.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.5,
    });

    if (!result.canceled) {
      setImages([...images, result.assets[0].uri]);
    }
  };

  const handleSubmit = async () => {
    if (!title || !description) {
      Alert.alert('Missing Fields', 'Please provide a title and description.');
      return;
    }

    setLoading(true);
    try {
      const user = await authApi.getUser();
      const location = await Location.getCurrentPositionAsync({});
      
      const formData = new FormData();
      formData.append('guardId', user?.id || 'unknown');
      formData.append('guardName', user?.name || 'Unknown Guard');
      formData.append('title', title);
      formData.append('description', description);
      formData.append('severity', severity);
      formData.append('incidentType', 'Security Incident');

      // Reverse geocode location
      let locationAddress = 'Unknown';
      try {
        const loc = await Location.getCurrentPositionAsync({});
        const coords = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
        formData.append('location', JSON.stringify(coords));
        const geo = await Location.reverseGeocodeAsync(coords);
        if (geo && geo.length > 0) {
          const g = geo[0];
          locationAddress = `${g.name || g.street || ''}, ${g.city || g.subregion || ''}`;
        }
      } catch(_) {}
      formData.append('locationAddress', locationAddress);

      images.forEach((uri, index) => {
        const name = uri.split('/').pop();
        const match = /\.(\w+)$/.exec(name || '');
        const type = match ? `image/${match[1]}` : `image`;
        formData.append('photos', { uri, name, type } as any);
      });

      const res = await incidentApi.report(formData);
      if (res.success) {
        Alert.alert('Reported', 'Incident has been reported and supervisor notified.', [
          { text: 'OK', onPress: () => router.back() }
        ]);
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to submit report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.form}>
        <Text style={styles.label}>Incident Title</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surface, color: colors.text }]}
          placeholder="e.g., Broken Fence, Unauthorized Entry"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.textArea, { backgroundColor: colors.surface, color: colors.text }]}
          placeholder="Provide detailed information about the incident..."
          multiline
          numberOfLines={4}
          value={description}
          onChangeText={setDescription}
        />

        <Text style={styles.label}>Severity</Text>
        <View style={styles.severityRow}>
          {['Low', 'Medium', 'High', 'Critical'].map((s) => (
            <TouchableOpacity
              key={s}
              style={[
                styles.severityBtn,
                { 
                  backgroundColor: severity === s ? (s === 'Critical' ? colors.error : colors.tint) : colors.surface,
                  borderColor: colors.surfaceVariant
                }
              ]}
              onPress={() => setSeverity(s)}
            >
              <Text style={{ color: severity === s ? '#fff' : colors.text, fontWeight: '700' }}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Evidence (Photos)</Text>
        <View style={styles.photoRow}>
          {images.map((uri, i) => (
            <Image key={i} source={{ uri }} style={styles.thumbnail} />
          ))}
          <TouchableOpacity style={[styles.addPhotoBtn, { backgroundColor: colors.surface }]} onPress={takePhoto}>
            <FontAwesome name="camera" size={24} color={colors.tint} />
            <Text style={[styles.addPhotoText, { color: colors.tint }]}>Take Photo</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.addPhotoBtn, { backgroundColor: colors.surface }]} onPress={pickImage}>
            <FontAwesome name="image" size={24} color={colors.tint} />
            <Text style={[styles.addPhotoText, { color: colors.tint }]}>Library</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={[styles.submitBtn, { backgroundColor: colors.tint }]} 
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <FontAwesome name="send" size={18} color="#fff" />
              <Text style={styles.submitBtnText}>SUBMIT INCIDENT REPORT</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default ReportIncidentScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  form: {
    padding: 20,
    backgroundColor: 'transparent',
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 20,
    opacity: 0.7,
  },
  input: {
    height: 50,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  textArea: {
    height: 120,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  severityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
  },
  severityBtn: {
    flex: 1,
    height: 40,
    marginHorizontal: 4,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  photoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
    backgroundColor: 'transparent',
  },
  thumbnail: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginRight: 10,
    marginBottom: 10,
  },
  addPhotoBtn: {
    width: 80,
    height: 80,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#ccc',
  },
  addPhotoText: {
    fontSize: 10,
    marginTop: 4,
    fontWeight: '600',
  },
  submitBtn: {
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
    marginBottom: 40,
  },
  submitBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
    marginLeft: 12,
    letterSpacing: 1,
  },
});
