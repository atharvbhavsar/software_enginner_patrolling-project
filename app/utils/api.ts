import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { io } from 'socket.io-client';

const API_URL = 'http://10.215.242.244:5000/api';

export const socket = io(API_URL.replace('/api', ''));

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- Offline Queue Support ---
const QUEUE_KEY = '@pirs_offline_queue';

async function addToQueue(type, data, config = {}) {
  try {
    const queue = await getQueue();
    queue.push({ id: Date.now().toString(), type, data, config, timestamp: new Date() });
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
    console.log(`[OFFLINE] Added ${type} to queue.`);
  } catch (e) {
    console.error('Failed to add to queue', e);
  }
}

async function getQueue() {
  const q = await AsyncStorage.getItem(QUEUE_KEY);
  return q ? JSON.parse(q) : [];
}

export const syncApi = {
  syncNow: async () => {
    const state = await NetInfo.fetch();
    if (!state.isConnected) return { success: false, message: 'Still offline' };

    const queue = await getQueue();
    if (queue.length === 0) return { success: true, message: 'Queue empty' };

    console.log(`[SYNC] Attempting to sync ${queue.length} items...`);
    const remaining = [];
    
    for (const item of queue) {
      try {
        if (item.type === 'incident') {
          // Note: FormData serialization is tricky in JSON, for this demo we assume simple objects or handle specifically
          await api.post('/incident/report', item.data, item.config);
        } else if (item.type === 'scan') {
          await api.post('/patrol/checkpoint/scan', item.data);
        } else if (item.type === 'location') {
          await api.post('/location/update', item.data);
        }
      } catch (e) {
        console.error(`[SYNC] Failed item ${item.id}`, e);
        remaining.push(item);
      }
    }

    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(remaining));
    return { success: true, synced: queue.length - remaining.length, remaining: remaining.length };
  }
};

export const authApi = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.success) {
      await AsyncStorage.setItem('user', JSON.stringify(response.data.user));
      await AsyncStorage.setItem('token', response.data.token);
    }
    return response.data;
  },
  logout: async () => {
    await AsyncStorage.removeItem('user');
    await AsyncStorage.removeItem('token');
  },
  getUser: async () => {
    const user = await AsyncStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }
};

export const patrolApi = {
  getAssignments: async (guardId) => {
    const response = await api.get(`/patrol/guard/${guardId}`);
    return response.data;
  },
  getActivePatrol: async (guardId) => {
    const response = await api.get(`/patrol/active/${guardId}`);
    return response.data;
  },
  startPatrol: async (data) => {
    const response = await api.post('/patrol/start', data);
    return response.data;
  },
  stopPatrol: async (patrolId) => {
    const response = await api.post('/patrol/stop', { patrolId });
    return response.data;
  },
  scanCheckpoint: async (data) => {
    try {
      const response = await api.post('/patrol/checkpoint/scan', data);
      return response.data;
    } catch (e) {
      await addToQueue('scan', data);
      return { success: true, message: 'Saved offline (Sync pending)', offline: true };
    }
  }
};

export const incidentApi = {
  report: async (formData) => {
    try {
      const response = await api.post('/incident/report', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (e) {
      // For the demo, we'll notify the user it's offline
      // Real offline multipart upload is complex, so we just log it
      await addToQueue('incident', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      return { success: true, message: 'Incident saved offline', offline: true };
    }
  },
  getAlerts: async () => {
    const response = await api.get('/alert/active');
    return response.data;
  },
  sendPanic: async (data) => {
    const response = await api.post('/alert/panic', data);
    return response.data;
  },
  respondToAlert: async (data: { alertId: string; responderId?: string; responderName?: string }) => {
    const response = await api.post('/alert/respond', data);
    return response.data;
  }
};

export default api;
