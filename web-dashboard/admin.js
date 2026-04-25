// ===================================================
// PIRS ADMIN DASHBOARD - Live Management
// ===================================================
const API = window.location.origin + '/api';

// State
let usersData = [];
let routesData = [];
let checkpointsData = [];
let assignmentsData = [];
let auditLogs = [];
let currentUserFilter = 'All';
let routeMap = null;
let routeMarkers = [];
let routeLines = [];

document.addEventListener('DOMContentLoaded', () => {
    fetchAdminData();
    setupNav();
    setupModals();
    setupLogout();
    setupForms();
});

async function fetchAdminData() {
    try {
        const [usersRes, routesRes, cpRes, asgnRes] = await Promise.all([
            fetch(`${API}/admin/users`).then(r => r.json()),
            fetch(`${API}/admin/routes`).then(r => r.json()),
            fetch(`${API}/admin/checkpoints`).then(r => r.json()),
            fetch(`${API}/admin/assignments`).then(r => r.json())
        ]);

        if (usersRes.success) usersData = usersRes.data;
        if (routesRes.success) routesData = routesRes.data;
        if (cpRes.success) checkpointsData = cpRes.data;
        if (asgnRes.success) assignmentsData = asgnRes.data;

        renderAll();
        populateSelects();
    } catch (e) {
        showToast('Failed to connect to backend', 'error');
    }
}

function renderAll() {
    renderStats();
    renderUsersTable();
    renderRoutesGrid();
    renderAssignmentsTable();
}

function renderStats() {
    const cards = document.querySelectorAll('.quick-stats .stat-number');
    if (cards.length > 0) {
        if (cards[0]) cards[0].textContent = usersData.length;
        if (cards[1]) cards[1].textContent = usersData.filter(u => u.role === 'Guard' && u.status === 'Active').length;
        if (cards[2]) cards[2].textContent = routesData.length;
        if (cards[3]) cards[3].textContent = assignmentsData.filter(a => a.status === 'Active').length;
    }
}

function populateSelects() {
    const guardSelect = document.getElementById('assign-guard-select');
    const routeSelect = document.getElementById('assign-route-select');
    
    if (guardSelect) {
        guardSelect.innerHTML = usersData.filter(u => u.role === 'Guard').map(u => 
            `<option value="${u.id}">${u.name} (${u.employeeId || u.id})</option>`
        ).join('');
    }
    
    if (routeSelect) {
        routeSelect.innerHTML = routesData.map(r => 
            `<option value="${r.id}">${r.name} (${r.totalCheckpoints} checkpoints)</option>`
        ).join('');
    }
}

function filterUsers(filter, btnElement) {
    currentUserFilter = filter;
    if (btnElement) {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btnElement.classList.add('active');
    }
    renderUsersTable();
}

function renderUsersTable() {
    const tbody = document.querySelector('#tab-users tbody');
    if (!tbody) return;
    
    let filteredUsers = usersData;
    if (currentUserFilter !== 'All') {
        if (currentUserFilter === 'Inactive') {
            filteredUsers = usersData.filter(u => u.status !== 'Active');
        } else {
            filteredUsers = usersData.filter(u => u.role === currentUserFilter && u.status === 'Active');
        }
    }

    if (filteredUsers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:20px;color:#888">No users found.</td></tr>';
        return;
    }

    tbody.innerHTML = filteredUsers.map(u => `
        <tr>
            <td><input type="checkbox"></td>
            <td class="user-cell">
                <div class="avatar avatar-sm" style="width:32px;height:32px;border-radius:50%;background:#1976D2;color:#fff;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700">
                    ${(u.name || 'U').charAt(0)}</div>
                ${u.name}
            </td>
            <td>${u.employeeId || '-'}</td>
            <td><span class="badge badge-blue">${u.role}</span></td>
            <td>${u.email}</td>
            <td>${u.phone || '-'}</td>
            <td><span class="badge ${u.status === 'Active' ? 'badge-green' : 'badge-gray'}">${u.status}</span></td>
            <td>${new Date(u.createdAt).toLocaleDateString()}</td>
            <td class="actions-cell">
                <button class="icon-btn" onclick="deleteUser('${u.id}')">🗑️</button>
            </td>
        </tr>
    `).join('');
}

function renderRoutesGrid() {
    const grid = document.querySelector('#route-grid-view');
    if (!grid) return;
    
    grid.innerHTML = routesData.map(r => `
        <div class="card">
            <div class="card-header">
                <h3 class="card-title">${r.name}</h3>
                <span class="badge badge-green">${r.status}</span>
            </div>
            <div class="card-body">
                <p style="font-size:13px; color:#666; margin-bottom:10px">${r.description || ''}</p>
                <div class="card-detail">📍 ${r.totalCheckpoints} Checkpoints</div>
                <div class="card-detail">⏱️ ${r.estimatedDuration} mins</div>
            </div>
            <div class="card-footer" style="display:flex; justify-content:space-between">
                <button class="btn-text" onclick="openEditRouteModal('${r.id}')">✏️ Edit</button>
                <button class="btn-text" onclick="toggleRouteView('map', '${r.id}')">🗺️ View Map</button>
                <button class="btn-text" style="color:#f44336" onclick="deleteRoute('${r.id}')">🗑️ Delete</button>
            </div>
        </div>
    `).join('');
}

function toggleRouteView(view, routeId = null) {
    const gridView = document.getElementById('route-grid-view');
    const mapView = document.getElementById('route-map-view');
    const btnList = document.getElementById('btn-route-list-view');
    const btnMap = document.getElementById('btn-route-map-view');

    if (view === 'list') {
        gridView.style.display = 'grid';
        mapView.style.display = 'none';
        btnList.classList.add('active');
        btnMap.classList.remove('active');
    } else {
        gridView.style.display = 'none';
        mapView.style.display = 'block';
        btnList.classList.remove('active');
        btnMap.classList.add('active');
        
        initRouteMap(routeId);
    }
}

function initRouteMap(routeId = null) {
    if (!routeMap) {
        routeMap = L.map('routes-map').setView([18.4636, 73.8682], 15);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap'
        }).addTo(routeMap);
    }
    
    // Clear existing markers and lines
    routeMarkers.forEach(m => routeMap.removeLayer(m));
    routeLines.forEach(l => routeMap.removeLayer(l));
    routeMarkers = [];
    routeLines = [];

    // Add checkpoint markers and draw routes
    const bounds = [];
    const pointsToPlot = routeId ? checkpointsData.filter(cp => cp.routeId === routeId) : checkpointsData;
    
    // Group by routeId to draw connected lines
    const routeGroups = {};

    pointsToPlot.forEach(cp => {
        if (cp.latitude && cp.longitude) {
            const marker = L.marker([cp.latitude, cp.longitude])
                .bindPopup(`<b>${cp.name}</b><br>QR: ${cp.qrCode}`)
                .addTo(routeMap);
            routeMarkers.push(marker);
            bounds.push([cp.latitude, cp.longitude]);
            
            if (!routeGroups[cp.routeId]) {
                routeGroups[cp.routeId] = [];
            }
            routeGroups[cp.routeId].push([cp.latitude, cp.longitude]);
        }
    });
    
    // Draw lines for each route
    const colors = ['#2196F3', '#FF9800', '#4CAF50', '#9C27B0', '#F44336'];
    let colorIdx = 0;
    
    for (const rId in routeGroups) {
        if (routeGroups[rId].length > 1) {
            // Add a directional polyline
            const polyline = L.polyline(routeGroups[rId], {
                color: colors[colorIdx % colors.length],
                weight: 4,
                opacity: 0.8,
                dashArray: '10, 10', // dashed line to indicate movement
                lineJoin: 'round'
            }).addTo(routeMap);
            routeLines.push(polyline);
            colorIdx++;
        }
    }

    // Fix map rendering issue due to hidden div
    setTimeout(() => {
        routeMap.invalidateSize();
        if (bounds.length > 0) {
            routeMap.fitBounds(bounds, { padding: [50, 50], maxZoom: 17 });
        } else {
            routeMap.setView([18.4636, 73.8682], 15);
        }
    }, 100);
}

function renderAssignmentsTable() {
    const tbody = document.getElementById('assignments-tbody');
    if (!tbody) return;
    
    if (assignmentsData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:20px;color:#888">No active assignments. Assign a patrol above.</td></tr>';
        return;
    }

    tbody.innerHTML = assignmentsData.map(a => `
        <tr>
            <td>${a.guardName || a.guardId}</td>
            <td>${a.routeName || a.routeId}</td>
            <td>${new Date(a.assignedDate).toLocaleDateString()}</td>
            <td>${a.startTime}</td>
            <td>${a.endTime}</td>
            <td><span class="badge badge-blue">${a.status}</span></td>
            <td class="actions-cell">
                <button class="icon-btn text-red" title="Cancel" onclick="deleteAssignment('${a.id}')">❌</button>
            </td>
        </tr>
    `).join('');
}

function renderAnalytics() {
    const tab = document.getElementById('tab-analytics');
    if (!tab) return;
    
    tab.innerHTML = `
        <div class="section-header">
            <div>
                <h2 class="section-title">📊 Analytics & KPI Dashboard</h2>
                <p class="section-subtitle">Real-time operational metrics and predictive insights</p>
            </div>
        </div>
        <div class="quick-stats" style="margin-bottom:24px">
            <div class="stat-card"><div class="stat-number" style="color:#2196F3">210</div><div class="stat-label">Patrols This Month</div></div>
            <div class="stat-card"><div class="stat-number" style="color:#F44336">89</div><div class="stat-label">Incidents Reported</div></div>
            <div class="stat-card"><div class="stat-number" style="color:#4CAF50">82</div><div class="stat-label">Resolved (92%)</div></div>
            <div class="stat-card"><div class="stat-number" style="color:#9C27B0">95%</div><div class="stat-label">Avg Coverage</div></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
            <div class="card" style="padding:20px">
                <h3 style="margin-bottom:16px;font-size:15px">Incidents by Severity</h3>
                <div style="height:200px; display:flex; flex-direction:column; gap:15px; justify-content:center">
                    ${[['Critical','#f44336',85],['High','#FF9800',60],['Medium','#FBC02D',40],['Low','#4CAF50',20]].map(([l,c,v])=>`
                    <div style="display:flex;align-items:center;gap:12px">
                        <div style="width:70px;font-size:13px">${l}</div>
                        <div style="flex:1;background:#f0f0f0;border-radius:10px;height:12px;overflow:hidden">
                            <div style="width:${v}%;background:${c};height:100%;border-radius:10px"></div>
                        </div>
                    </div>`).join('')}
                </div>
            </div>
            <div class="card" style="padding:20px">
                <h3 style="margin-bottom:16px;font-size:15px">Operational Efficiency</h3>
                <div style="height:200px; display:flex; align-items:flex-end; gap:20px; justify-content:space-around; padding-bottom:20px; border-bottom:1px solid #eee">
                    ${[70,85,60,90,75].map(v => `<div style="width:30px; height:${v}%; background:#2196F3; border-radius:4px 4px 0 0"></div>`).join('')}
                </div>
                <div style="display:flex; justify-content:space-around; margin-top:10px; font-size:11px; color:#666">
                    <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span>
                </div>
            </div>
        </div>
        <div style="margin-top: 24px;">
            <div class="card" style="padding: 20px; border-left: 5px solid #9C27B0; background: #fdfaff;">
                <h3 style="margin-bottom: 8px; font-size: 15px; color: #7B1FA2;">🔮 Predictive Insights (AI-Powered)</h3>
                <p style="font-size: 14px; line-height: 1.6; color: #444;">
                    Based on historical data from the last 30 days, the system predicts a <strong>25% increase in unauthorized access attempts</strong> during the upcoming holiday weekend at <strong>Main Gate Entry (CP-001)</strong>. 
                    <br><strong>Recommendation:</strong> Increase guard frequency on Route A between 22:00 and 02:00.
                </p>
            </div>
        </div>
    `;
}

async function handleAddUser(e) {
    const name = document.getElementById('user-name').value;
    const email = document.getElementById('user-email').value;
    const role = document.getElementById('user-role').value;
    
    if (!name || !email) {
        showToast('Name and Email are required', 'error');
        return;
    }

    const res = await fetch(`${API}/admin/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, role, status: 'Active' })
    }).then(r => r.json());
    
    if (res.success) {
        showToast('✅ User created successfully');
        closeModal('addUserModal');
        fetchAdminData();
    }
}

async function handleAddAssignment(e) {
    if (e) e.preventDefault();

    const guardId  = document.getElementById('assign-guard-select')?.value;
    const routeId  = document.getElementById('assign-route-select')?.value;
    const date     = document.getElementById('assign-date')?.value || new Date().toISOString().split('T')[0];
    const shift    = document.getElementById('assign-shift')?.value || 'Morning';

    if (!guardId || !routeId) {
        showToast('Please select a guard and a route', 'error');
        return;
    }

    const btn = document.getElementById('btn-assign-patrol');
    if (btn) { btn.textContent = 'Assigning...'; btn.disabled = true; }

    try {
        const res = await fetch(`${API}/admin/assignments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ guardId, routeId, assignedDate: date, shift })
        }).then(r => r.json());

        if (res.success) {
            showToast('✅ Patrol Assigned Successfully');
            fetchAdminData();
        } else {
            showToast('❌ Failed to assign patrol', 'error');
        }
    } catch (err) {
        showToast('❌ Server error: ' + err.message, 'error');
    } finally {
        if (btn) { btn.textContent = 'ASSIGN PATROL'; btn.disabled = false; }
    }
}

async function deleteUser(id) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    const res = await fetch(`${API}/admin/users/${id}`, { method: 'DELETE' }).then(r => r.json());
    if (res.success) { showToast('User deleted'); fetchAdminData(); }
}

async function deleteRoute(id) {
    if (!confirm('Are you sure you want to delete this route?')) return;
    const res = await fetch(`${API}/admin/routes/${id}`, { method: 'DELETE' }).then(r => r.json());
    if (res.success) { showToast('Route deleted'); fetchAdminData(); }
}

async function deleteAssignment(id) {
    if (!confirm('Cancel this assignment?')) return;
    const res = await fetch(`${API}/admin/assignments/${id}`, { method: 'DELETE' }).then(r => r.json());
    if (res.success) { showToast('Assignment cancelled'); fetchAdminData(); }
}

// PDF Generation
function generatePDFSummary() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    doc.setFontSize(22);
    doc.text("PIRS Operational Report", 14, 20);
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
    
    // Summary Table
    const data = [
        ["Total Guards", usersData.filter(u => u.role === 'Guard').length],
        ["Active Patrols", assignmentsData.filter(a => a.status === 'Active').length],
        ["Total Routes", routesData.length],
        ["Security Level", "Optimal"]
    ];
    
    doc.autoTable({
        startY: 40,
        head: [['Metric', 'Value']],
        body: data,
        theme: 'striped'
    });
    
    // Assignments Table
    doc.text("Current Assignments", 14, doc.lastAutoTable.finalY + 15);
    doc.autoTable({
        startY: doc.lastAutoTable.finalY + 20,
        head: [['Guard', 'Route', 'Start Time', 'End Time', 'Status']],
        body: assignmentsData.map(a => [a.guardName, a.routeName, a.startTime, a.endTime, a.status]),
    });

    doc.save(`PIRS_Report_${Date.now()}.pdf`);
    showToast('📄 Report downloaded');
}

function openEditRouteModal(routeId = null) {
    const modal = document.getElementById('editRouteModal');
    const title = document.getElementById('route-modal-title');
    const idInput = document.getElementById('route-id');
    const nameInput = document.getElementById('route-name');
    const durationInput = document.getElementById('route-duration');
    const descInput = document.getElementById('route-description');
    const cpInput = document.getElementById('route-checkpoints');

    if (routeId) {
        const route = routesData.find(r => r.id === routeId);
        if (!route) return;

        title.textContent = 'Edit Route';
        idInput.value = route.id;
        nameInput.value = route.name;
        durationInput.value = route.estimatedDuration || '';
        descInput.value = route.description || '';
        
        const routeCPs = checkpointsData.filter(cp => cp.routeId === routeId);
        cpInput.value = routeCPs.map(cp => `${cp.name}|${cp.latitude}|${cp.longitude}`).join('\n');
    } else {
        title.textContent = 'Create New Route';
        idInput.value = '';
        nameInput.value = '';
        durationInput.value = '';
        descInput.value = '';
        cpInput.value = '';
    }

    modal.style.display = 'block';
}

async function handleSaveRoute(e) {
    const id = document.getElementById('route-id').value;
    const name = document.getElementById('route-name').value;
    const duration = document.getElementById('route-duration').value;
    const description = document.getElementById('route-description').value;
    const cpsText = document.getElementById('route-checkpoints').value;
    
    if (!name) return showToast('Route name is required', 'error');

    const checkpoints = cpsText.split('\n').filter(l => l.trim() !== '').map(l => {
        const parts = l.split('|');
        return { name: parts[0] || 'Unknown', lat: parts[1] || 0, lng: parts[2] || 0 };
    });

    const isEdit = !!id;
    const url = isEdit ? `${API}/admin/routes/${id}` : `${API}/admin/routes`;
    const method = isEdit ? 'PUT' : 'POST';

    const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, duration, description, checkpoints })
    }).then(r => r.json());

    if (res.success) {
        showToast(isEdit ? '✅ Route updated successfully' : '✅ Route created successfully');
        closeModal('editRouteModal');
        fetchAdminData();
    } else {
        showToast('Failed to save route', 'error');
    }
}

function setupForms() {
    const userBtn = document.getElementById('btn-create-user');
    if (userBtn) userBtn.onclick = handleAddUser;
    
    const asgnBtn = document.getElementById('btn-assign-patrol');
    if (asgnBtn) asgnBtn.onclick = handleAddAssignment;

    const routeSaveBtn = document.getElementById('btn-save-route');
    if (routeSaveBtn) routeSaveBtn.onclick = handleSaveRoute;
}

function renderAuditLogs() {
    const tbody = document.querySelector('#tab-audit tbody');
    if (!tbody) return;
    
    tbody.innerHTML = auditLogs.map(l => {
        const badgeColor = l.action.includes('Delete') || l.action.includes('Cancel') ? '#FFF3E0; color:#F57C00' : '#E3F2FD; color:#1976D2';
        return `
            <tr>
                <td>${new Date(l.timestamp).toLocaleString()}</td>
                <td>${l.user}</td>
                <td><span class="badge" style="background:${badgeColor}">${l.action}</span></td>
                <td>${l.details}</td>
                <td style="font-family: monospace;">${l.ip}</td>
                <td><span class="${l.status === 'Success' ? 'text-green' : 'text-red'}">✓ ${l.status}</span></td>
            </tr>
        `;
    }).join('');
}

async function fetchAuditLogs() {
    const res = await fetch(`${API}/admin/audit`).then(r => r.json());
    if (res.success) {
        auditLogs = res.data;
        renderAuditLogs();
    }
}

function setupNav() {
    document.querySelectorAll('.nav-item[data-target]').forEach(item => {
        item.onclick = (e) => {
            e.preventDefault();
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            item.classList.add('active');
            document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
            const targetId = item.dataset.target;
            const target = document.getElementById(targetId);
            if (target) target.classList.add('active');
            
            if (targetId === 'tab-analytics') renderAnalytics();
            if (targetId === 'tab-audit') fetchAuditLogs();
        };
    });
}

function setupModals() {
    window.openModal = (id) => document.getElementById(id).style.display = 'flex';
    window.closeModal = (id) => document.getElementById(id).style.display = 'none';
    
    document.querySelectorAll('.close-modal').forEach(b => {
        b.onclick = () => b.closest('.modal').style.display = 'none';
    });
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

function showToast(msg, type = 'success') {
    let t = document.getElementById('admin-toast');
    if (!t) {
        t = document.createElement('div'); t.id = 'admin-toast';
        t.style.cssText = 'position:fixed;bottom:24px;right:24px;background:#323232;color:#fff;padding:12px 20px;border-radius:8px;font-size:14px;z-index:9999;box-shadow:0 4px 12px rgba(0,0,0,.3);max-width:320px;transition:opacity .4s';
        document.body.appendChild(t);
    }
    t.style.background = type === 'error' ? '#f44336' : '#323232';
    t.textContent = msg; t.style.opacity = '1'; t.style.display = 'block';
    setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.style.display = 'none', 400); }, 3000);
}
