import { StyleSheet, ScrollView, TouchableOpacity, Alert, Vibration } from 'react-native';
import { Text, View } from '@/components/Themed';
import { FontAwesome } from '@expo/vector-icons';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useRouter, useFocusEffect } from 'expo-router';
import { useState, useEffect, useRef, useCallback } from 'react';
import * as Location from 'expo-location';
import { authApi, incidentApi, socket, patrolApi } from '@/utils/api';
import { useLocationTracking } from '@/hooks/useLocationTracking';
import { Audio } from 'expo-av';

export default function DashboardScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [isPatrolActive, setIsPatrolActive] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [patrolInfo, setPatrolInfo] = useState<any>(null);

  // Enable tracking if patrol is active
  useLocationTracking(isPatrolActive);

  useEffect(() => {
    // Set up ping socket listener
    socket.on('guard_pinged', async (data) => {
      const currentUser = await authApi.getUser();
      if (currentUser?.id === data.guardId) {
        Vibration.vibrate([1000, 1000, 1000, 1000], true);
        Alert.alert(
          '🚨 SUPERVISOR ALERT',
          data.message || 'Immediate response required!',
          [{ text: 'ACKNOWLEDGE', onPress: () => Vibration.cancel() }]
        );
        try {
          const { sound } = await Audio.Sound.createAsync(
            { uri: 'https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3' }
          );
          await sound.playAsync();
        } catch (e) { }
      }
    });

    return () => {
      socket.off('guard_pinged');
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      const loadScreenData = async () => {
        // Always re-fetch user so START PATROL always has the latest user object
        const u = await authApi.getUser();
        if (u) {
          setUser(u);
          socket.emit('join_guards');

          // Check for an existing active patrol
          try {
            const res = await patrolApi.getActivePatrol(u.id);
            if (res.success) {
              setPatrolInfo(res.data);
              setIsPatrolActive(true);
            } else {
              setPatrolInfo(null);
              setIsPatrolActive(false);
            }
          } catch (e) {
            // Server unreachable — keep last known state
          }
        }
      };
      loadScreenData();
    }, [])
  );

  const stats = [
    { label: 'Routes Today', value: '1', icon: 'map-o', color: '#4CAF50' },
    { 
      label: 'Checkpoints', 
      value: patrolInfo ? `${patrolInfo.completedCount}/${patrolInfo.totalCheckpoints}` : '0/0', 
      icon: 'check-circle', 
      color: '#2196F3' 
    },
    { label: 'Incidents', value: '0', icon: 'warning', color: '#FF9800' },
  ];

  const handlePanic = () => {
    Alert.alert(
      '🚨 EMERGENCY PANIC',
      'This will broadcast a critical alert to all supervisors. Proceed?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'SEND ALERT',
          style: 'destructive',
          onPress: async () => {
            try {
              const { status } = await Location.requestForegroundPermissionsAsync();
              let locationData = null;
              let addressText = '';
              if (status === 'granted') {
                const pos = await Location.getCurrentPositionAsync({});
                locationData = {
                  latitude: pos.coords.latitude,
                  longitude: pos.coords.longitude
                };

                // Reverse geocode to get street name
                try {
                  const geocode = await Location.reverseGeocodeAsync(locationData);
                  if (geocode && geocode.length > 0) {
                    const g = geocode[0];
                    addressText = `${g.name || g.street}, ${g.city || g.subregion}`;
                  }
                } catch (e) {
                  // Ignore geocode error
                }
              }

              await incidentApi.sendPanic({
                guardId: user?.id,
                guardName: user?.name,
                location: locationData,
                locationAddress: addressText,
                timestamp: new Date()
              });
              Alert.alert('Sent', 'Panic alert broadcasted with location.');
            } catch (e) {
              // Fallback if location fails
              await incidentApi.sendPanic({
                guardId: user?.id,
                guardName: user?.name,
                location: null
              });
              Alert.alert('Sent', 'Panic alert sent (GPS unavailable).');
            }
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Welcome, {user?.name || 'Guard'}</Text>
        <Text style={styles.subtitle}>{isPatrolActive ? '🟢 Patrol in Progress' : '⚪ Standby Mode'}</Text>
      </View>

      <View style={styles.actionGrid}>
        {!isPatrolActive ? (
          <TouchableOpacity
            style={[styles.mainAction, { backgroundColor: colors.tint }]}
            onPress={async () => {
              if (!user) {
                Alert.alert('Error', 'User not found. Please relogin.');
                return;
              }
              try {
                const res = await patrolApi.startPatrol({ guardId: user.id, guardName: user.name, routeId: 'rte-001' });
                if (res.success) {
                  setPatrolInfo(res.data);
                  setIsPatrolActive(true);
                  Alert.alert('Patrol Started', 'Your location is now being tracked.');
                } else {
                  Alert.alert('Error', 'Failed to start patrol.');
                }
              } catch (e: any) {
                Alert.alert('Error', `Server Error: ${e.message}`);
              }
            }}
          >
            <FontAwesome name="play" size={24} color="#fff" />
            <Text style={styles.mainActionText}>START PATROL</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.mainAction, { backgroundColor: '#FF9800' }]}
            onPress={async () => {
              try {
                if (patrolInfo?.id) {
                  await patrolApi.stopPatrol(patrolInfo.id);
                }
                setIsPatrolActive(false);
                setPatrolInfo(null);
                Alert.alert('Patrol Ended', 'Your patrol has been successfully completed.');
              } catch (e: any) {
                Alert.alert('Error', `Server Error: ${e.message}`);
              }
            }}
          >
            <FontAwesome name="stop" size={24} color="#fff" />
            <Text style={styles.mainActionText}>END PATROL</Text>
          </TouchableOpacity>
        )}

        <View style={styles.secondaryActions}>
          <TouchableOpacity
            style={[styles.subAction, { backgroundColor: colors.surface }]}
            onPress={() => router.push({ pathname: '/scan', params: { patrolId: patrolInfo?.id } })}
            disabled={!isPatrolActive}
          >
            <FontAwesome name="qrcode" size={20} color={isPatrolActive ? colors.tint : '#ccc'} />
            <Text style={[styles.subActionText, { color: isPatrolActive ? colors.text : '#ccc' }]}>Scan Point</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.subAction, { backgroundColor: colors.surface }]}
            onPress={() => router.push('/report')}
          >
            <FontAwesome name="edit" size={20} color={colors.tint} />
            <Text style={styles.subActionText}>Report</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.statsRow}>
        {stats.map((stat, i) => (
          <View key={i} style={[styles.statBox, { backgroundColor: colors.surface }]}>
            <FontAwesome name={stat.icon as any} size={16} color={stat.color} />
            <Text style={styles.statVal}>{stat.value}</Text>
            <Text style={styles.statLab}>{stat.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Assigned Route</Text>
        <View style={[styles.routeCard, { backgroundColor: colors.surface }]}>
          <Text style={styles.routeName}>Route A - Building Perimeter</Text>
          <Text style={styles.routeDetail}>8 Checkpoints • Estimated 45 mins</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: '80%', backgroundColor: colors.tint }]} />
          </View>
        </View>
      </View>

      <TouchableOpacity style={[styles.panicBtn, { backgroundColor: colors.error }]} onPress={handlePanic}>
        <FontAwesome name="bolt" size={24} color="#fff" />
        <Text style={styles.panicText}>SEND PANIC ALERT</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    marginBottom: 30,
    backgroundColor: 'transparent',
  },
  greeting: {
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 14,
    opacity: 0.6,
    marginTop: 4,
  },
  actionGrid: {
    marginBottom: 30,
    backgroundColor: 'transparent',
  },
  mainAction: {
    height: 100,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    elevation: 4,
  },
  mainActionText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
    marginLeft: 15,
    letterSpacing: 1,
  },
  secondaryActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
  },
  subAction: {
    width: '48%',
    height: 80,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  subActionText: {
    marginTop: 8,
    fontWeight: '700',
    fontSize: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
    backgroundColor: 'transparent',
  },
  statBox: {
    width: '31%',
    padding: 15,
    borderRadius: 16,
    alignItems: 'center',
  },
  statVal: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 5,
  },
  statLab: {
    fontSize: 10,
    opacity: 0.5,
    marginTop: 2,
    textAlign: 'center',
  },
  section: {
    marginBottom: 30,
    backgroundColor: 'transparent',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 15,
  },
  routeCard: {
    padding: 20,
    borderRadius: 16,
  },
  routeName: {
    fontSize: 16,
    fontWeight: '700',
  },
  routeDetail: {
    fontSize: 13,
    opacity: 0.6,
    marginTop: 4,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#eee',
    borderRadius: 3,
    marginTop: 15,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  panicBtn: {
    height: 64,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 50,
  },
  panicText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
    marginLeft: 12,
    letterSpacing: 1,
  },
});

