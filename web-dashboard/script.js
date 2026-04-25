// ===================================================
// PIRS SUPERVISOR DASHBOARD - Live Real-Time Integration
// ===================================================
const API = 'http://localhost:5000/api';
const socket = io();

let appData = {
    guards: [],
    alerts: [],
    incidents: [],
    stats: { guards: 0, checkpoints: 0, incidents: 0, alerts: 0 },
    chatHistory: {}
};

let map;
let fullMap;
let markers = {};
let fullMarkers = {};

document.addEventListener('DOMContentLoaded', () => {
    initMap();
    initSocket();
    fetchData();
    setupNav();
    setupClock();
    setupLogout();
    setupSearch();
    initChat();
    
    // Auto-refresh ALL data every 10 seconds (no manual refresh needed)
    setInterval(fetchData, 10000);
    // Auto-refresh stats every 30s as a fallback
    setInterval(fetchStats, 30000);
});

function initMap() {
    // Initialize Small Dashboard Map
    const mapContainer = document.getElementById('mock-map');
    if (mapContainer) {
        mapContainer.innerHTML = '<div id="real-map" style="height: 100%; width: 100%; border-radius: 8px;"></div>';
        map = L.map('real-map').setView([19.0760, 72.8777], 14); // Mumbai default
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(map);
    }

    // Initialize Full Screen Live Map
    const fullMapContainer = document.getElementById('full-live-map');
    if (fullMapContainer) {
        fullMap = L.map('full-live-map').setView([19.0760, 72.8777], 14);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(fullMap);
    }
}

function initSocket() {
    socket.emit('supervisor_connect', { supervisorName: 'Sarah Manager' });

    socket.on('location_updated', (data) => {
        showToast(`📍 ${data.guardName || data.guardId} is moving...`);
        updateGuardInList(data);
        updateMapMarker(data);
    });

    socket.on('panic_received', (data) => {
        showToast(`🚨 CRITICAL: Panic Alert from ${data.guardName || data.guardId}!`, 'error');
        appData.alerts.unshift(data);
        updateStats();
        renderAlerts();
        playAlertSound();
        
        // Intrusive popup for supervisor
        const address = data.locationAddress || (data.location ? `Lat: ${data.location.latitude}, Lng: ${data.location.longitude}` : 'Unknown Location');
        showModal('🚨 EMERGENCY PANIC ALERT', `
            <div style="text-align: center; color: #d32f2f;">
                <h3>Guard ${data.guardName || data.guardId} triggered SOS!</h3>
                <p><strong>Location:</strong> ${address}</p>
                <button class="alert-btn btn-red" style="margin-top:20px; font-size:18px; padding:12px 24px;" onclick="closeModal()">ACKNOWLEDGE & RESPOND</button>
            </div>
        `);
        
        if (data.location) {
            if (map) {
                map.flyTo([data.location.latitude, data.location.longitude], 16);
                L.circle([data.location.latitude, data.location.longitude], { color: 'red', radius: 50 }).addTo(map);
            }
            if (fullMap) {
                fullMap.flyTo([data.location.latitude, data.location.longitude], 16);
                L.circle([data.location.latitude, data.location.longitude], { color: 'red', radius: 50 }).addTo(fullMap);
            }
        }
    });

    socket.on('new_incident', (data) => {
        showToast(`📋 New Incident Reported: ${data.title}`);
        appData.incidents.unshift(data);
        updateStats();
        renderIncidents();
    });

    socket.on('checkpoint_completed', (data) => {
        showToast(`✅ Checkpoint Scanned: ${data.checkpointName}`);
        fetchStats(); 
        fetchData(); // Refresh the guard list to show updated progress bars
    });
}

function updateMapMarker(data) {
    if (!data) return;
    const lat = data.latitude || data.location?.latitude;
    const lng = data.longitude || data.location?.longitude;
    if (!lat || !lng) return;
    const guardId = data.guardId;
    const guardName = data.guardName || 'Guard';

    // Small Dashboard Map
    if (map) {
        if (markers[guardId]) {
            markers[guardId].setLatLng([lat, lng]);
            markers[guardId].getPopup()?.setContent(`<b>${guardName}</b><br>ID: ${guardId}<br>${data.locationAddress || ''}`);
        } else {
            const m = L.marker([lat, lng]).addTo(map);
            m.bindPopup(`<b>${guardName}</b><br>ID: ${guardId}`);
            markers[guardId] = m;
        }
    }
    
    // Full Live Map
    if (fullMap) {
        if (fullMarkers[guardId]) {
            fullMarkers[guardId].setLatLng([lat, lng]);
            fullMarkers[guardId].getPopup()?.setContent(`<b>${guardName}</b><br>ID: ${guardId}<br>${data.locationAddress || ''}`);
        } else {
            const m = L.marker([lat, lng]).addTo(fullMap);
            m.bindPopup(`<b>${guardName}</b><br>ID: ${guardId}`);
            fullMarkers[guardId] = m;
        }
    }
}

function updateGuardInList(data) {
    const idx = appData.guards.findIndex(g => g.id === data.guardId);
    if (idx !== -1) {
        appData.guards[idx].lastLocationAddress = data.locationAddress || (data.latitude ? `${data.latitude.toFixed(4)}, ${data.longitude.toFixed(4)}` : 'Updating...');
        appData.guards[idx].lastLocationUpdate = new Date().toISOString();
        appData.guards[idx].status = 'Active';
        appData.guards[idx].lastLocation = { latitude: data.latitude, longitude: data.longitude };
        renderGuardTable(); // live update the table
    }
}

async function fetchData() {
    try {
        const [guardsRes, alertsRes, incidentsRes, statsRes] = await Promise.all([
            fetch(`${API}/supervisor/guards/live`).then(r => r.json()),
            fetch(`${API}/supervisor/alerts`).then(r => r.json()),
            fetch(`${API}/supervisor/incidents`).then(r => r.json()),
            fetch(`${API}/supervisor/dashboard`).then(r => r.json())
        ]);

        if (guardsRes.success) {
            appData.guards = guardsRes.data;
            appData.guards.forEach(g => {
                if (g.lastLocation) updateMapMarker({ guardId: g.id, guardName: g.name, location: g.lastLocation });
            });
        }
        if (alertsRes.success) appData.alerts = alertsRes.data;
        if (incidentsRes.success) appData.incidents = incidentsRes.data;
        if (statsRes.success) appData.stats = statsRes.data;

        renderAll();
    } catch (e) {
        console.error('Failed to fetch data', e);
        showToast('⚠️ Connection error to backend', 'error');
    }
}

async function fetchStats() {
    const res = await fetch(`${API}/supervisor/dashboard`).then(r => r.json());
    if (res.success) {
        appData.stats = res.data;
        updateStatsUI();
    }
}

function renderAll() {
    updateStatsUI();
    renderGuardTable();
    renderAlerts();
    renderIncidents();
}

function updateStatsUI() {
    const g = document.getElementById('stat-guards'); if (g) g.textContent = appData.stats.activeGuards || 0;
    const a = document.getElementById('stat-alerts'); if (a) a.textContent = appData.stats.activeAlerts || 0;
    const i = document.getElementById('stat-incidents'); if (i) i.textContent = appData.stats.incidentsToday || 0;
    const ck = document.getElementById('stat-checkpoints'); if (ck) ck.textContent = appData.stats.completedCheckpoints || 0;
}

function renderGuardTable() {
    const tbody = document.querySelector('.guard-table tbody');
    if (!tbody) return;
    
    if (appData.guards.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:20px">No guards currently on patrol</td></tr>';
        return;
    }

    tbody.innerHTML = appData.guards.map(g => {
        const avatar = g.name ? g.name.split(' ').map(n => n[0]).join('') : 'G';
        const statusClass = g.status === 'Active' ? 'badge-green' : 'badge-orange';
        const lastSeen = g.lastLocationUpdate ? timeSince(new Date(g.lastLocationUpdate)) : 'Not reporting';
        const done = g.checkpointsDone || 0;
        const total = g.routeTotalCheckpoints || 0;
        const progress = g.progress || 0;
        
        return `
        <tr class="guard-row" onclick="showGuardOnMap('${g.id}', '${g.name}')">
            <td class="guard-name-cell" style="cursor:pointer">
                <div class="guard-avatar">${avatar}</div>
                <span style="font-weight:600">${g.name || 'Unknown Guard'}</span>
            </td>
            <td>${g.employeeId || g.id}</td>
            <td>
                <div style="font-weight:600">${g.lastLocationAddress || 'Awaiting location...'}</div>
                <div style="font-size:11px; color:#666">${g.lastLocation ? `Lat: ${g.lastLocation.latitude.toFixed(4)}, Lng: ${g.lastLocation.longitude.toFixed(4)}` : ''}</div>
            </td>
            <td>${g.assignedRoute || 'Unassigned'}</td>
            <td>
                <div class="progress-container">
                    <div class="progress-text">${done}/${total} (${progress}%)</div>
                    <div class="progress-bar-bg">
                        <div class="progress-bar-fill" style="width: ${progress}%;"></div>
                    </div>
                </div>
            </td>
            <td><span class="status-badge ${statusClass}">${g.status === 'Active' ? '✓ Active' : '⏸ Standby'}</span></td>
            <td class="time-cell">${lastSeen}</td>
            <td class="actions-cell">
                <button class="action-btn" title="Track on map" onclick="event.stopPropagation(); trackGuard('${g.id}')">📍</button>
                <button class="action-btn" title="Chat" onclick="event.stopPropagation(); openChat('${g.id}', '${g.name}')">💬</button>
                <button class="action-btn" title="Ping Alarm" onclick="event.stopPropagation(); pingGuard('${g.id}')">🔔</button>
            </td>
        </tr>`;
    }).join('');
}

function trackGuard(id) {
    if (markers[id]) {
        if (map) { map.flyTo(markers[id].getLatLng(), 17); markers[id].openPopup(); }
        if (fullMap) { fullMap.flyTo(markers[id].getLatLng(), 17); }
        showToast('📍 Flying to guard location...');
    } else {
        showToast('⚠️ No GPS data yet — guard may not be on patrol', 'error');
    }
}

function showGuardOnMap(id, name) {
    if (markers[id]) {
        if (map) { map.flyTo(markers[id].getLatLng(), 17); markers[id].openPopup(); }
        showToast(`📍 Showing ${name}'s location`);
    } else {
        showGuardDetails(name, id);
    }
}

function pingGuard(guardId) {
    if(confirm('Trigger high-priority alarm on this guard\'s device?')) {
        socket.emit('ping_guard', { guardId, message: 'Supervisor is requesting immediate contact!' });
        showToast('🔔 Alarm signal sent to guard!');
    }
}

function renderAlerts() {
    const list = document.getElementById('alert-list');
    if (!list) return;
    
    list.innerHTML = appData.alerts.map(a => {
        const bg = a.priority === 'Critical' ? 'alert-red' : a.priority === 'High' ? 'alert-orange' : 'alert-yellow';
        const icon = a.alertType === 'Panic' ? '🚨' : '⚠️';
        const badgeClass = a.status === 'Active' ? 'badge-red' : 'badge-green';
        
        return `
        <div class="alert-item ${bg}" onclick="showAlertDetails('${a.id}')">
            <div class="alert-header">
                <div class="alert-title-group">
                    <span class="alert-icon">${icon}</span>
                    <h3 class="alert-title">${a.message}</h3>
                </div>
                <span class="alert-badge ${badgeClass}">${a.status}</span>
            </div>
            <div class="alert-message">${a.locationAddress ? a.locationAddress : (a.location ? `Lat: ${a.location.latitude.toFixed(4)}, Lng: ${a.location.longitude.toFixed(4)}` : 'Location unknown')}</div>
            <div class="alert-footer">
                <span class="alert-time">${timeSince(new Date(a.createdAt))}</span>
                ${a.status === 'Active' ? `<button class="alert-btn" onclick="event.stopPropagation(); acknowledgeAlert('${a.id}')">ACKNOWLEDGE</button>` : ''}
            </div>
        </div>`;
    }).join('');
}

function renderIncidents() {
    const tbody = document.getElementById('incidents-tbody');
    if (!tbody) return;
    
    tbody.innerHTML = appData.incidents.map(i => {
        const sevClass = i.severity === 'Critical' ? 'badge-red' : i.severity === 'High' ? 'badge-orange' : 'badge-yellow';
        return `
        <tr class="guard-row" onclick="showIncidentDetails('${i.id}')">
            <td><strong>${i.incidentNumber}</strong></td>
            <td>${i.title}</td>
            <td>${i.incidentType}</td>
            <td><span class="status-badge ${sevClass}">${i.severity}</span></td>
            <td><span class="status-badge badge-blue">${i.status}</span></td>
            <td>${timeSince(new Date(i.reportedAt))}</td>
            <td><button class="action-btn">👁</button></td>
        </tr>`;
    }).join('');
}

async function acknowledgeAlert(id) {
    // Acknowledge locally (no server endpoint needed)
    const idx = appData.alerts.findIndex(a => a.id === id);
    if (idx !== -1) {
        appData.alerts[idx].status = 'Acknowledged';
        renderAlerts();
        showToast('✅ Alert acknowledged');
    }
}

// Helpers
function timeSince(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + "y ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + "mo ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + "d ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + "h ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + "m ago";
    return Math.floor(seconds || 0) + "s ago";
}

function showToast(msg, type = 'success') {
    let t = document.getElementById('pirs-toast');
    if (!t) {
        t = document.createElement('div'); t.id = 'pirs-toast';
        t.style.cssText = 'position:fixed;bottom:24px;right:24px;background:#323232;color:#fff;padding:12px 20px;border-radius:8px;font-size:14px;z-index:9999;box-shadow:0 4px 12px rgba(0,0,0,.3);max-width:320px;transition:opacity .4s';
        document.body.appendChild(t);
    }
    t.style.background = type === 'error' ? '#f44336' : '#323232';
    t.textContent = msg; t.style.opacity = '1'; t.style.display = 'block';
    setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.style.display = 'none', 400); }, 3000);
}

function playAlertSound() {
    try { new Audio('https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3').play(); } catch(e){}
}

function setupNav() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.onclick = (e) => {
            e.preventDefault();
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            item.classList.add('active');
            
            const sections = ['section-dashboard', 'section-livemap', 'section-alerts', 'section-incidents', 'section-reports', 'section-settings'];
            sections.forEach(s => {
                const el = document.getElementById(s);
                if (el) el.style.display = 'none';
            });
            
            const target = item.id.replace('nav-', 'section-');
            const targetEl = document.getElementById(target);
            if (targetEl) {
                targetEl.style.display = 'block';
                if (target === 'section-livemap') {
                    setTimeout(() => {
                        if (map) map.invalidateSize();
                        if (fullMap) fullMap.invalidateSize();
                        // Place markers for all guards on the full map
                        appData.guards.forEach(g => {
                            if (g.lastLocation) updateMapMarker({ guardId: g.id, guardName: g.name, latitude: g.lastLocation.latitude, longitude: g.lastLocation.longitude });
                        });
                    }, 150);
                }
            }
        };
    });
}

function setupClock() {
    const el = document.getElementById('current-time');
    setInterval(() => { if (el) el.textContent = new Date().toLocaleTimeString(); }, 1000);
}

function setupLogout() {
    const btn = document.querySelector('.logout-btn');
    if (btn) {
        btn.onclick = () => {
            localStorage.removeItem('pirs_user');
            localStorage.removeItem('pirs_token');
            window.location.href = 'login.html';
        };
    }
}

function setupSearch() {
    const input = document.querySelector('.guard-search');
    if (input) {
        input.oninput = (e) => {
            const q = e.target.value.toLowerCase();
            document.querySelectorAll('.guard-row').forEach(row => {
                row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
            });
        };
    }
}

function showGuardDetails(name, id) {
    const g = appData.guards.find(x => x.id === id || x.name === name);
    showModal('👮 Guard Details — ' + name, `
        <div style="font-size:14px">
            <p><strong>ID:</strong> ${g?.employeeId || id}</p>
            <p><strong>Status:</strong> ${g?.status || 'Active'}</p>
            <p><strong>Location:</strong> ${g?.lastLocationAddress || 'Building A'}</p>
            <p><strong>Route:</strong> ${g?.assignedRoute || 'Route A'}</p>
            <hr style="margin:12px 0; border:0; border-top:1px solid #eee">
            <button class="alert-btn" style="width:100%; background:#2196F3" onclick="closeModal()">Close</button>
        </div>
    `);
}

function showIncidentDetails(id) {
    const i = appData.incidents.find(x => x.id === id);
    if (!i) return;
    
    let photosHtml = '';
    if (i.photos && i.photos.length > 0) {
        photosHtml = `<div style="margin-top:10px; display:flex; gap:10px; overflow-x:auto;">
            ${i.photos.map(p => `<img src="http://localhost:5000${p}" style="max-height:150px; border-radius:4px; border:1px solid #ddd;" />`).join('')}
        </div>`;
    }
    
    showModal('📋 Incident: ' + i.incidentNumber, `
        <div style="font-size:14px">
            <p><strong>Title:</strong> ${i.title}</p>
            <p><strong>Type:</strong> ${i.incidentType}</p>
            <p><strong>Severity:</strong> ${i.severity}</p>
            <p><strong>Status:</strong> ${i.status}</p>
            <p><strong>Location:</strong> ${i.locationAddress || 'Unknown'}</p>
            <p><strong>Description:</strong> ${i.description}</p>
            ${photosHtml}
            <hr style="margin:12px 0; border:0; border-top:1px solid #eee">
            <button class="alert-btn" style="width:100%; background:#2196F3" onclick="closeModal()">Close</button>
        </div>
    `);
}

function showAlertDetails(id, msg) {
    const a = appData.alerts.find(x => x.id === id);
    showModal('🚨 Alert Notification', `
        <div style="font-size:14px">
            <p><strong>Message:</strong> ${a ? a.message : msg}</p>
            <p><strong>Time:</strong> ${a ? timeSince(new Date(a.createdAt)) : 'Just now'}</p>
            <hr style="margin:12px 0; border:0; border-top:1px solid #eee">
            <button class="alert-btn" style="width:100%; background:#2196F3" onclick="closeModal()">Close</button>
        </div>
    `);
}

function showModal(title, body) {
    const m = document.getElementById('detailsModal');
    if (!m) {
        // Create modal if doesn't exist
        const div = document.createElement('div');
        div.id = 'detailsModal';
        div.className = 'modal';
        div.innerHTML = `
            <div class="modal-content">
                <span class="close-modal">&times;</span>
                <h2 id="modalTitle" class="modal-title"></h2>
                <div id="modalBody"></div>
            </div>
        `;
        document.body.appendChild(div);
        div.querySelector('.close-modal').onclick = closeModal;
        div.onclick = (e) => { if (e.target === div) closeModal(); };
    }
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = body;
    document.getElementById('detailsModal').style.display = 'flex';
}

function closeModal() {
    const m = document.getElementById('detailsModal');
    if (m) m.style.display = 'none';
}

async function generateReport() {
    try {
        showToast('Generating shift report...');
        const res = await fetch(`${API}/supervisor/reports/generate`).then(r => r.json());
        if (res.success) {
            document.getElementById('report-loading').style.display = 'none';
            document.getElementById('report-table-container').style.display = 'block';
            
            const tbody = document.getElementById('report-tbody');
            tbody.innerHTML = `
                <tr>
                    <td>${new Date(res.data.generatedAt).toLocaleString()}</td>
                    <td>${res.data.activePatrols} / ${res.data.totalGuards} Active</td>
                    <td>${res.data.patrols.reduce((sum, p) => sum + (p.checkpointsCompleted?.length || 0), 0)} Scanned</td>
                    <td><span class="status-badge ${res.data.criticalAlerts > 0 ? 'badge-red' : 'badge-green'}">${res.data.totalIncidents} Incidents, ${res.data.criticalAlerts} Critical</span></td>
                    <td><button class="alert-btn" style="background:#1976D2;" onclick="downloadReportCSV(${JSON.stringify(res.data).replace(/"/g,'&quot;')})">⬇️ Download</button></td>
                </tr>
            `;
            // Also show each incident
            if (res.data.incidents.length > 0) {
                tbody.innerHTML += res.data.incidents.map(i => `
                    <tr style="background:#f9f9f9">
                        <td colspan="2">${i.incidentNumber || 'N/A'} — ${i.title}</td>
                        <td colspan="2">${i.severity} | ${i.locationAddress || 'No address'}</td>
                        <td><span class="status-badge badge-blue">${i.status}</span></td>
                    </tr>
                `).join('');
            }
            showToast('✅ Report generated successfully');
        }
    } catch(e) {
        showToast('Failed to generate report', 'error');
    }
}

function downloadReportCSV(data) {
    const rows = [['Type','Value']];
    rows.push(['Generated At', new Date(data.generatedAt).toLocaleString()]);
    rows.push(['Total Guards', data.totalGuards]);
    rows.push(['Active Patrols', data.activePatrols]);
    rows.push(['Total Incidents', data.totalIncidents]);
    rows.push(['Critical Alerts', data.criticalAlerts]);
    data.incidents.forEach(i => {
        rows.push([`Incident: ${i.incidentNumber}`, `${i.title} | ${i.severity} | ${i.locationAddress || 'Unknown'} | ${i.status}`]);
    });
    const csv = rows.map(r => r.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    a.download = `PIRS_Report_${Date.now()}.csv`;
    a.click();
    showToast('📄 Report CSV downloaded!');
}

// =============================
// CHAT SYSTEM
// =============================
let chatTargetId = null;
let chatTargetName = null;

function initChat() {
    // Build floating chat panel
    const panel = document.createElement('div');
    panel.id = 'chat-panel';
    panel.style.cssText = `
        position:fixed; bottom:80px; right:24px; width:320px; background:#fff;
        border-radius:16px; box-shadow:0 8px 32px rgba(0,0,0,0.2); z-index:9998;
        display:none; flex-direction:column; overflow:hidden; max-height:450px;
        border:1px solid #e0e0e0;
    `;
    panel.innerHTML = `
        <div style="background:#1976D2; color:#fff; padding:14px 16px; display:flex; justify-content:space-between; align-items:center;">
            <span id="chat-header-title" style="font-weight:700; font-size:15px;">💬 Chat</span>
            <span onclick="document.getElementById('chat-panel').style.display='none'" style="cursor:pointer; font-size:20px; line-height:1">&times;</span>
        </div>
        <div id="chat-messages" style="flex:1; overflow-y:auto; padding:12px; display:flex; flex-direction:column; gap:8px; min-height:200px; max-height:300px; background:#f5f5f5;"></div>
        <div style="display:flex; border-top:1px solid #eee; padding:8px;">
            <input id="chat-input" type="text" placeholder="Type a message..." 
                style="flex:1; border:1px solid #ddd; border-radius:8px; padding:8px 12px; font-size:14px; outline:none;"
                onkeydown="if(event.key==='Enter') sendChatMessage()" />
            <button onclick="sendChatMessage()" style="margin-left:8px; background:#1976D2; color:#fff; border:none; border-radius:8px; padding:8px 14px; cursor:pointer; font-size:16px;">➤</button>
        </div>
    `;
    document.body.appendChild(panel);

    // Listen for incoming chat messages
    socket.on('chat_message', (data) => {
        if (data.from !== 'supervisor') {
            const guardId = data.from;
            if (!appData.chatHistory[guardId]) appData.chatHistory[guardId] = [];
            appData.chatHistory[guardId].push({ sender: data.fromName || guardId, message: data.message, self: false });
            
            // If chat is currently open with this guard, append it visually
            if (chatTargetId === guardId && document.getElementById('chat-panel').style.display !== 'none') {
                appendChatMessage(data.fromName || guardId, data.message, false);
            } else {
                showToast(`💬 Message from ${data.fromName || guardId}: ${data.message}`);
            }
        }
    });
}

function openChat(guardId, guardName) {
    chatTargetId = guardId;
    chatTargetName = guardName;
    const panel = document.getElementById('chat-panel');
    document.getElementById('chat-header-title').textContent = `💬 Chat with ${guardName}`;
    
    // Load chat history
    const box = document.getElementById('chat-messages');
    box.innerHTML = '';
    const history = appData.chatHistory[guardId] || [];
    history.forEach(m => appendChatMessage(m.sender, m.message, m.self));

    panel.style.display = 'flex';
    document.getElementById('chat-input').focus();
}

function sendChatMessage() {
    const input = document.getElementById('chat-input');
    const msg = input.value.trim();
    if (!msg || !chatTargetId) return;
    
    socket.emit('chat_message', {
        from: 'supervisor',
        fromName: 'Sarah Manager',
        to: chatTargetId,
        toName: chatTargetName,
        message: msg,
        timestamp: new Date()
    });
    
    if (!appData.chatHistory[chatTargetId]) appData.chatHistory[chatTargetId] = [];
    appData.chatHistory[chatTargetId].push({ sender: 'You', message: msg, self: true });
    
    appendChatMessage('You', msg, true);
    input.value = '';
}

function appendChatMessage(sender, message, isSelf) {
    const box = document.getElementById('chat-messages');
    if (!box) return;
    const div = document.createElement('div');
    div.style.cssText = `
        max-width:80%; padding:8px 12px; border-radius:12px; font-size:13px;
        ${isSelf 
            ? 'background:#1976D2; color:#fff; align-self:flex-end; border-bottom-right-radius:2px;'
            : 'background:#fff; color:#333; align-self:flex-start; border-bottom-left-radius:2px; box-shadow:0 1px 3px rgba(0,0,0,.1);'}
    `;
    div.innerHTML = isSelf ? message : `<small style="opacity:0.6;display:block;margin-bottom:2px;">${sender}</small>${message}`;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
}

