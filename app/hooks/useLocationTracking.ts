import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { authApi, socket } from '@/utils/api';
import axios from 'axios';

// Replace with your local IP
const API_URL = 'http://10.215.242.244:5000/api';

export function useLocationTracking(isTracking: boolean) {
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isTracking) {
      const track = async () => {
        try {
          const { status } = await Location.requestForegroundPermissionsAsync();
          if (status !== 'granted') return;

          const user = await authApi.getUser();
          if (!user) return;

          const location = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.High,
          });

          // Reverse geocode for human-readable address
          let locationAddress = '';
          try {
            const geo = await Location.reverseGeocodeAsync({
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            });
            if (geo && geo.length > 0) {
              const g = geo[0];
              locationAddress = `${g.name || g.street || ''}, ${g.city || g.subregion || ''}`;
            }
          } catch (_) { }

          const payload = {
            guardId: user.id,
            guardName: user.name,
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            locationAddress,
            accuracy: location.coords.accuracy,
            timestamp: new Date(),
          };

          // Send via REST
          await axios.post(`${API_URL}/location/update`, payload);

          // Also emit via Socket for real-time updates
          socket.emit('location_update', {
            ...payload,
            location: { latitude: payload.latitude, longitude: payload.longitude },
          });
        } catch (err) {
          console.error('Location tracking error:', err);
        }
      };

      // Initial track
      track();
      // Interval track (every 15 seconds for more responsive updates)
      interval = setInterval(track, 15000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTracking]);
}
