import { StyleSheet, ScrollView, TouchableOpacity, FlatList, Alert } from 'react-native';
import { Text, View } from '@/components/Themed';
import { FontAwesome } from '@expo/vector-icons';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

import { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { incidentApi } from '@/utils/api';

export default function AlertsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAlerts = async () => {
    try {
      const res = await incidentApi.getAlerts();
      if (res.success) {
        setAlerts(res.data);
      }
    } catch (e) {
      console.error('Failed to fetch alerts', e);
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (alertId: string) => {
    try {
      const res = await incidentApi.respondToAlert({ alertId });
      if (res.success) {
        Alert.alert('Responded', 'Supervisors have been notified of your response.');
        // Remove from list or re-fetch
        fetchAlerts();
      } else {
        Alert.alert('Error', 'Could not respond to alert.');
      }
    } catch (e) {
      console.error('Failed to respond', e);
      Alert.alert('Error', 'Network error.');
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchAlerts();
      // Optional: Poll every 10 seconds while on this screen
      const interval = setInterval(fetchAlerts, 10000);
      return () => clearInterval(interval);
    }, [])
  );

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'critical': return '#F44336';
      case 'high': return '#FF9800';
      case 'medium': return '#2196F3';
      case 'low': return '#757575';
      default: return '#4CAF50';
    }
  };

  const getIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'panic': return 'bolt';
      case 'missed': return 'clock-o';
      case 'incident': return 'eye';
      case 'system': return 'battery-1';
      default: return 'bell';
    }
  };

  const formatTime = (dateStr: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={alerts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const itemColor = getPriorityColor(item.priority);
          const itemIcon = getIcon(item.alertType);

          return (
            <TouchableOpacity style={[styles.alertCard, { backgroundColor: colors.surface }]}>
              <View style={[styles.priorityLine, { backgroundColor: itemColor }]} />
              <View style={styles.cardContent}>
                <View style={styles.headerRow}>
                  <View style={styles.titleGroup}>
                    <FontAwesome name={itemIcon as any} size={16} color={itemColor} />
                    <Text style={styles.alertTitle}>{item.message}</Text>
                  </View>
                  <Text style={styles.timeText}>{formatTime(item.createdAt)}</Text>
                </View>
                
                <Text style={styles.locationText}>{item.locationAddress || 'No location provided'}</Text>
                
                <View style={styles.footerRow}>
                  <View style={[styles.priorityBadge, { backgroundColor: itemColor + '15' }]}>
                    <Text style={[styles.priorityText, { color: itemColor }]}>{item.priority || 'Info'}</Text>
                  </View>
                  <TouchableOpacity style={styles.actionBtn} onPress={() => handleRespond(item.id)}>
                    <Text style={{ color: colors.tint, fontWeight: '600' }}>Respond</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: 16,
  },
  alertCard: {
    flexDirection: 'row',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  priorityLine: {
    width: 4,
    height: '100%',
  },
  cardContent: {
    flex: 1,
    padding: 16,
    backgroundColor: 'transparent',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    backgroundColor: 'transparent',
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
  },
  timeText: {
    fontSize: 12,
    opacity: 0.5,
  },
  locationText: {
    fontSize: 14,
    opacity: 0.6,
    marginBottom: 16,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  actionBtn: {
    backgroundColor: 'transparent',
  },
});
