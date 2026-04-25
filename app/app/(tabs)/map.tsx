import {
  StyleSheet,
  Dimensions,
  TouchableOpacity as RNTouchableOpacity,
  ActivityIndicator,
  Linking,
  Platform,
  View as RNView,
  Alert,
} from 'react-native';
import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { FontAwesome } from '@expo/vector-icons';
import { useState, useEffect, useRef } from 'react';
import MapView, { Marker, Polyline, Callout, PROVIDER_DEFAULT } from 'react-native-maps';
import * as Location from 'expo-location';
import api from '@/utils/api';

const { width } = Dimensions.get('window');
const TouchableOpacity = RNTouchableOpacity;

// Haversine formula to calculate distance
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return d > 1 ? `${d.toFixed(1)} km` : `${(d * 1000).toFixed(0)} m`;
};

// Estimate walking time (avg 5 km/h walking speed)
const estimateWalkTime = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const km = R * c;
  const minutes = Math.ceil((km / 5) * 60);
  return minutes < 1 ? '< 1 min' : `${minutes} min`;
};

// Route name mapping
const ROUTE_NAMES: { [key: string]: string } = {
  'rte-001': 'Route A – VIT Campus',
  'rte-002': 'Route B – Bibwewadi',
  'rte-003': 'Route C – Swargate',
};

const ROUTE_COLORS = ['#2196F3', '#FF9800', '#4CAF50', '#9C27B0', '#F44336'];

export default function MapScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const mapRef = useRef<MapView>(null);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [checkpoints, setCheckpoints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        setLocation(loc);
      }

      try {
        const res = await api.get('/admin/checkpoints');
        if (res.data.success) {
          // De-duplicate by id
          const seen = new Set();
          const unique = res.data.data.filter((cp: any) => {
            if (seen.has(cp.id)) return false;
            seen.add(cp.id);
            return true;
          });
          setCheckpoints(unique);
        }
      } catch (err) {
        console.error('Failed to fetch checkpoints', err);
      }

      setLoading(false);
    })();
  }, []);

  const centerOnUser = () => {
    if (location && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    }
  };

  const openDirections = (cp: any) => {
    const lat = cp.latitude;
    const lng = cp.longitude;
    const label = encodeURIComponent(cp.name);

    // Google Maps walking directions from current location
    const url =
      Platform.OS === 'ios'
        ? `maps://?daddr=${lat},${lng}&dirflg=w`
        : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=walking`;

    Linking.canOpenURL(url).then((supported) => {
      if (supported) {
        Linking.openURL(url);
      } else {
        // Fallback to browser
        Linking.openURL(
          `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=walking`
        );
      }
    });
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.tint} />
        <Text style={{ marginTop: 10 }}>Loading Map...</Text>
      </View>
    );
  }

  // Group checkpoints by routeId for polylines (ordered by routeId)
  const routeGroups: { [key: string]: any[] } = {};
  checkpoints.forEach((cp) => {
    if (cp.latitude && cp.longitude) {
      if (!routeGroups[cp.routeId]) routeGroups[cp.routeId] = [];
      routeGroups[cp.routeId].push({ latitude: cp.latitude, longitude: cp.longitude });
    }
  });

  const routeIds = Object.keys(routeGroups);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_DEFAULT}
        showsUserLocation={true}
        showsMyLocationButton={false}
        showsCompass={true}
        initialRegion={
          location
            ? {
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
                latitudeDelta: 0.03,
                longitudeDelta: 0.03,
              }
            : {
                latitude: 18.4636,
                longitude: 73.8682,
                latitudeDelta: 0.06,
                longitudeDelta: 0.06,
              }
        }
        userInterfaceStyle={colorScheme === 'dark' ? 'dark' : 'light'}
      >
        {/* Patrol Route Polylines */}
        {routeIds.map((routeId, idx) => (
          <Polyline
            key={`line-${routeId}`}
            coordinates={routeGroups[routeId]}
            strokeColor={ROUTE_COLORS[idx % ROUTE_COLORS.length]}
            strokeWidth={4}
            lineDashPattern={[12, 8]}
            lineJoin="round"
          />
        ))}

        {/* Checkpoint Markers with Custom Callouts */}
        {checkpoints.map((cp, idx) => {
          const routeIdx = routeIds.indexOf(cp.routeId);
          const pinColor = ROUTE_COLORS[routeIdx >= 0 ? routeIdx % ROUTE_COLORS.length : 0];
          const routeName = ROUTE_NAMES[cp.routeId] || cp.routeId;
          const hasLocation = location && location.coords;
          const dist = hasLocation
            ? calculateDistance(location!.coords.latitude, location!.coords.longitude, cp.latitude, cp.longitude)
            : null;
          const walkTime = hasLocation
            ? estimateWalkTime(location!.coords.latitude, location!.coords.longitude, cp.latitude, cp.longitude)
            : null;

          return (
            <Marker
              key={cp.id}
              coordinate={{ latitude: cp.latitude, longitude: cp.longitude }}
              pinColor={pinColor}
              tracksViewChanges={false}
            >
              {/* Custom Callout popup */}
              <Callout tooltip onPress={() => openDirections(cp)}>
                <RNView style={styles.callout}>
                  <RNView style={[styles.calloutHeader, { backgroundColor: pinColor }]}>
                    <Text style={styles.calloutTitle} numberOfLines={1}>{cp.name}</Text>
                    <Text style={styles.calloutRoute}>{routeName}</Text>
                  </RNView>
                  <RNView style={styles.calloutBody}>
                    {dist ? (
                      <>
                        <RNView style={styles.calloutRow}>
                          <FontAwesome name="map-marker" size={13} color="#555" />
                          <Text style={styles.calloutInfo}> {dist} from you</Text>
                        </RNView>
                        <RNView style={styles.calloutRow}>
                          <FontAwesome name="clock-o" size={13} color="#555" />
                          <Text style={styles.calloutInfo}> ~{walkTime} walking</Text>
                        </RNView>
                      </>
                    ) : (
                      <Text style={styles.calloutInfo}>Enable location for distance</Text>
                    )}
                    <RNView style={[styles.navBtn, { backgroundColor: pinColor }]}>
                      <FontAwesome name="location-arrow" size={12} color="#fff" />
                      <Text style={styles.navBtnText}>  Get Directions</Text>
                    </RNView>
                  </RNView>
                </RNView>
              </Callout>
            </Marker>
          );
        })}
      </MapView>

      {/* Top Info Banner */}
      <RNView style={[styles.mapOverlay, { backgroundColor: colorScheme === 'dark' ? 'rgba(30,30,30,0.9)' : 'rgba(255,255,255,0.92)' }]}>
        <FontAwesome name="shield" size={14} color={colors.tint} />
        <RNView style={{ marginLeft: 8 }}>
          <Text style={styles.overlayTitle}>Guard Patrol Map</Text>
          <Text style={styles.overlaySubtitle}>{checkpoints.length} Checkpoints · {routeIds.length} Routes</Text>
        </RNView>
      </RNView>

      {/* Route Legend */}
      <RNView style={[styles.legend, { backgroundColor: colorScheme === 'dark' ? 'rgba(30,30,30,0.9)' : 'rgba(255,255,255,0.92)' }]}>
        {routeIds.map((rId, idx) => (
          <RNView key={rId} style={styles.legendRow}>
            <RNView style={[styles.legendDot, { backgroundColor: ROUTE_COLORS[idx % ROUTE_COLORS.length] }]} />
            <Text style={styles.legendText}>{ROUTE_NAMES[rId] || rId}</Text>
          </RNView>
        ))}
      </RNView>

      {/* Recenter Button */}
      <RNView style={styles.controls}>
        <TouchableOpacity style={[styles.controlBtn, { backgroundColor: colors.tint }]} onPress={centerOnUser}>
          <FontAwesome name="crosshairs" size={20} color="#fff" />
        </TouchableOpacity>
      </RNView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: '100%', height: '100%' },

  mapOverlay: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    padding: 14,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 5,
  },
  overlayTitle: { fontSize: 15, fontWeight: '700' },
  overlaySubtitle: { fontSize: 12, opacity: 0.6, marginTop: 2 },

  legend: {
    position: 'absolute',
    bottom: 100,
    left: 16,
    padding: 12,
    borderRadius: 12,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 12, height: 12, borderRadius: 6 },
  legendText: { fontSize: 12, fontWeight: '600' },

  controls: { position: 'absolute', bottom: 100, right: 16 },
  controlBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },

  // Callout styles
  callout: {
    width: 220,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  calloutHeader: {
    padding: 10,
    paddingBottom: 8,
  },
  calloutTitle: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  calloutRoute: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 11,
    marginTop: 2,
  },
  calloutBody: {
    padding: 10,
    gap: 6,
    backgroundColor: '#fff',
  },
  calloutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  calloutInfo: {
    fontSize: 13,
    color: '#444',
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    padding: 8,
    borderRadius: 8,
  },
  navBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
});
