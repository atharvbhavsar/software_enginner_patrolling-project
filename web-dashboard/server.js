require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const path = require('path');
const { Server } = require('socket.io');
const multer = require('multer');
const fs = require('fs');

const app = express();
const server = http.createServer(app);

// --- Configuration ---
const PORT = process.env.PORT || 5000;
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// --- Middleware ---
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

app.use(express.static(__dirname));
app.use('/uploads', express.static(uploadDir));

// --- Multer for Incident Photos ---
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// =============================================================
// DATABASE (In-Memory)
// =============================================================
const DB_FILE = path.join(__dirname, 'db.json');

const now = new Date();
const daysAgo = (d) => new Date(now.getTime() - d * 86400000);
const minsAgo = (m) => new Date(now.getTime() - m * 60000);

const defaultDb = {
    users: [
        { id: 'usr-admin-01', name: 'Rahul Sharma',    email: 'admin@pirs.com',      password: 'admin',      role: 'Admin',      employeeId: 'ADM-001', status: 'Active',   createdAt: daysAgo(100) },
        { id: 'usr-sup-01',   name: 'Sarah Manager',   email: 'sarah@pirs.com',      password: 'sup',        role: 'Supervisor', employeeId: 'SUP-001', status: 'Active',   createdAt: daysAgo(90) },
        { id: 'usr-grd-01',   name: 'John Kumar',      email: 'john.kumar@pirs.com', password: 'guard',      role: 'Guard',      employeeId: 'GRD-001', status: 'Active',   createdAt: daysAgo(80) },
        { id: 'usr-grd-02',   name: 'Sarah Johnson',   email: 'sarah.j@pirs.com',    password: 'guard',      role: 'Guard',      employeeId: 'GRD-002', status: 'Active',   createdAt: daysAgo(75) },
        { id: 'usr-grd-03',   name: 'Mike Wilson',     email: 'mike.w@pirs.com',     password: 'guard',      role: 'Guard',      employeeId: 'GRD-003', status: 'Active',   createdAt: daysAgo(70) }
    ],
    routes: [
        { id: 'rte-001', name: 'Route A - VIT Campus Perimeter', description: 'Full perimeter patrol around VIT Pune', totalCheckpoints: 2, estimatedDuration: 120, status: 'Active' },
        { id: 'rte-002', name: 'Route B - Bibwewadi & Sukhsagar',  description: 'Main lobby, Upper Indira Nagar, Sukhsagar Nagar', totalCheckpoints: 3, estimatedDuration: 90,  status: 'Active' },
        { id: 'rte-003', name: 'Route C - Swargate & Saras Baug',   description: 'Swargate Bus Stand, Saras Baug, Bhapkar Petrol Pump',       totalCheckpoints: 3, estimatedDuration: 60,  status: 'Active' }
    ],
    checkpoints: [
        { id: 'cp1', name: 'VIT Main Gate', qrCode: 'QR-CP-001', routeId: 'rte-001', latitude: 18.4636, longitude: 73.8682 },
        { id: 'cp2', name: 'VIT Library', qrCode: 'QR-CP-002', routeId: 'rte-001', latitude: 18.4640, longitude: 73.8680 },
        { id: 'cp3', name: 'Bibwewadi Parking', qrCode: 'QR-CP-002', routeId: 'rte-002', latitude: 18.4650, longitude: 73.8670 },
        { id: 'cp4', name: 'Upper Indira Nagar', qrCode: 'QR-CP-004', routeId: 'rte-002', latitude: 18.4716, longitude: 73.8647 },
        { id: 'cp5', name: 'Sukhsagar Nagar', qrCode: 'QR-CP-005', routeId: 'rte-002', latitude: 18.4552, longitude: 73.8687 },
        { id: 'cp6', name: 'Chintamani Nagar', qrCode: 'QR-CP-006', routeId: 'rte-002', latitude: 18.4610, longitude: 73.8660 },
        { id: 'cp7', name: 'Bhapkar Petrol Pump', qrCode: 'QR-CP-007', routeId: 'rte-003', latitude: 18.4787, longitude: 73.8569 },
        { id: 'cp8', name: 'Swargate', qrCode: 'QR-CP-008', routeId: 'rte-003', latitude: 18.4996, longitude: 73.8586 },
        { id: 'cp9', name: 'Saras Baug', qrCode: 'QR-CP-009', routeId: 'rte-003', latitude: 18.4988, longitude: 73.8546 }
    ],
    assignments: [
        { id: 'asgn-01', guardId: 'usr-grd-01', routeId: 'rte-001', guardName: 'John Kumar', routeName: 'Route A - VIT Campus Perimeter', startTime: '18:00', endTime: '22:00', status: 'Active', assignedDate: now },
        { id: 'asgn-02', guardId: 'usr-grd-02', routeId: 'rte-002', guardName: 'Sarah Johnson', routeName: 'Route B - Bibwewadi & Sukhsagar', startTime: '14:00', endTime: '22:00', status: 'Active', assignedDate: now }
    ],
    patrols: [],
    incidents: [],
    alerts: [],
    auditLogs: [
        { id: 'log-0', timestamp: minsAgo(60), user: 'System', action: 'Initialize', details: 'Database initialized', ip: '127.0.0.1', status: 'Success' }
    ],
    locations: {} // Current guard locations indexed by guardId
};

let db;
if (fs.existsSync(DB_FILE)) {
    try {
        db = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
        console.log('[DB] Loaded existing db.json');
    } catch (e) {
        console.error('[DB] Error loading db.json, falling back to default', e);
        db = defaultDb;
    }
} else {
    console.log('[DB] No db.json found, creating new default database');
    db = defaultDb;
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

// Auto-save DB every 5 seconds
setInterval(() => {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}, 5000);
    
// --- Helpers ---
function genId() { return Math.random().toString(36).substr(2, 9); }
function addAuditLog(user, action, details, status = 'Success') {
    db.auditLogs.unshift({ id: genId(), timestamp: new Date(), user, action, details, ip: '127.0.0.1', status });
}

// =============================================================
// SOCKET.IO
// =============================================================
const io = new Server(server, { cors: { origin: '*' } });

io.on('connection', (socket) => {
    socket.on('join_supervisors', () => socket.join('supervisors'));
    socket.on('join_admins', () => socket.join('admins'));
    socket.on('join_guards', () => socket.join('guards'));

    socket.on('location_update', (data) => {
        db.locations[data.guardId] = { ...data, lastLocationUpdate: new Date() };
        io.to('supervisors').emit('location_updated', data);
    });

    socket.on('ping_guard', (data) => {
        io.to('guards').emit('guard_pinged', data);
        addAuditLog('Supervisor', 'Ping Guard', `Triggered alarm for ${data.guardId}`);
    });

    // Chat relay: supervisor -> guard or guard -> supervisor
    socket.on('chat_message', (data) => {
        io.emit('chat_message', data); // broadcast to all connected clients
    });
});

// =============================================================
// API ROUTES
// =============================================================

// --- Auth ---
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    let user = db.users.find(u => u.email === email);
    
    if (user) {
        if (user.password && user.password !== password) {
            return res.status(401).json({ success: false, message: 'Invalid password' });
        }
    } else {
        // For new users (auto-registration for demo)
        user = { id: genId(), name: 'Demo User', email, password: password || 'password123', role: 'Guard', status: 'Active', createdAt: new Date() };
        db.users.push(user);
    }
    
    addAuditLog(user.name, 'Login', `${user.role} authenticated`);
    res.json({ success: true, token: 'jwt-' + user.id, user });
});

// --- Patrols ---
app.get('/api/patrol/guard/:guardId', (req, res) => {
    const asgns = db.assignments.filter(a => a.guardId === req.params.guardId);
    res.json({ success: true, data: asgns });
});

app.post('/api/patrol/start', (req, res) => {
    const patrol = { id: genId(), ...req.body, status: 'Active', startTime: new Date(), checkpointsCompleted: [] };
    db.patrols.push(patrol);
    addAuditLog(req.body.guardName || 'Guard', 'Start Patrol', `Patrol started for route ${req.body.routeId}`);
    res.json({ success: true, data: patrol });
});

app.post('/api/patrol/checkpoint/scan', (req, res) => {
    const { patrolId, checkpointId, guardId } = req.body;
    const patrol = db.patrols.find(p => p.id === patrolId);
    if (patrol) {
        if (!patrol.checkpointsCompleted) patrol.checkpointsCompleted = [];
        if (!patrol.checkpointsCompleted.includes(checkpointId)) patrol.checkpointsCompleted.push(checkpointId);
    }
    const cpName = checkpointId; 
    const log = { id: genId(), patrolId, checkpointId, checkpointName: cpName, guardId, scannedAt: new Date() };
    io.to('supervisors').emit('checkpoint_completed', log); // Rename for consistency
    addAuditLog(guardId, 'Scan Checkpoint', `Verified point: ${log.checkpointName}`);
    res.json({ success: true, data: log });
});

app.get('/api/patrol/active/:guardId', (req, res) => {
    const patrol = db.patrols.find(p => p.guardId === req.params.guardId && p.status === 'Active');
    if (!patrol) return res.json({ success: false, message: 'No active patrol' });
    
    const asgn = db.assignments.find(a => a.guardId === req.params.guardId && a.status === 'Active');
    const route = db.routes.find(r => r.id === asgn?.routeId);
    
    res.json({ 
        success: true, 
        data: {
            ...patrol,
            totalCheckpoints: route?.totalCheckpoints || 0,
            completedCount: patrol.checkpointsCompleted?.length || 0
        } 
    });
});

app.post('/api/patrol/stop', (req, res) => {
    const { patrolId } = req.body;
    const patrol = db.patrols.find(p => p.id === patrolId);
    if (patrol) patrol.status = 'Completed';
    res.json({ success: true });
});

// --- Location Update (REST fallback alongside Socket) ---
app.post('/api/location/update', (req, res) => {
    const { guardId, guardName, latitude, longitude, locationAddress, accuracy, timestamp } = req.body;
    if (!guardId) return res.json({ success: false });
    db.locations[guardId] = {
        guardId, guardName, location: { latitude, longitude },
        latitude, longitude,
        locationAddress: locationAddress || null,
        lastLocationUpdate: timestamp || new Date()
    };
    io.to('supervisors').emit('location_updated', db.locations[guardId]);
    res.json({ success: true });
});

// --- Incidents & Alerts ---
app.post('/api/incident/report', upload.array('photos'), (req, res) => {
    const { guardId, title, severity } = req.body;
    const incident = {
        id: genId(),
        incidentNumber: `INC-${db.incidents.length + 101}`,
        ...req.body,
        photos: req.files ? req.files.map(f => `/uploads/${f.filename}`) : [],
        reportedAt: new Date(),
        status: 'Reported'
    };
    db.incidents.unshift(incident);
    addAuditLog(guardId, 'Incident Reported', `${title} (${severity})`);
    io.to('supervisors').emit('new_incident', incident);
    res.json({ success: true, data: incident });
});

app.post('/api/alert/panic', (req, res) => {
    const { guardName, guardId, locationAddress } = req.body;
    const label = guardName || guardId || 'Unknown Guard';
    const alert = {
        id: genId(),
        alertType: 'Panic',
        message: `🚨 Panic Alert — ${label}`,
        ...req.body,
        status: 'Active',
        priority: 'Critical',
        createdAt: new Date()
    };
    db.alerts.push(alert);
    addAuditLog(label, 'Panic Triggered', 'Emergency SOS signal sent');
    io.to('supervisors').emit('panic_received', alert);
    res.json({ success: true, data: alert });
});

app.get('/api/alert/active', (req, res) => {
    res.json({ success: true, data: db.alerts.filter(a => a.status === 'Active') });
});

app.post('/api/alert/respond', (req, res) => {
    const { alertId, responderName, responderId } = req.body;
    const alert = db.alerts.find(a => a.id === alertId);
    if (!alert) return res.json({ success: false, message: 'Alert not found' });
    
    alert.status = 'Responded';
    alert.responderName = responderName || responderId || 'A guard';
    alert.respondedAt = new Date();
    
    addAuditLog(alert.responderName, 'Alert Responded', `Responded to ${alert.alertType} alert`);
    
    // Send real-time notification to supervisors
    io.to('supervisors').emit('alert_responded', alert);
    
    res.json({ success: true, data: alert });
});

// --- Admin APIs ---
app.get('/api/admin/users', (req, res) => res.json({ success: true, data: db.users }));
app.post('/api/admin/users', (req, res) => {
    const u = { id: genId(), ...req.body, createdAt: new Date(), status: 'Active' };
    db.users.push(u);
    addAuditLog('Admin', 'Create User', `Added ${u.name}`);
    res.json({ success: true, data: u });
});
app.delete('/api/admin/users/:id', (req, res) => {
    db.users = db.users.filter(u => u.id !== req.params.id);
    addAuditLog('Admin', 'Delete User', `Removed user ${req.params.id}`);
    res.json({ success: true });
});

app.get('/api/admin/routes', (req, res) => res.json({ success: true, data: db.routes }));
app.get('/api/admin/checkpoints', (req, res) => res.json({ success: true, data: db.checkpoints }));
app.post('/api/admin/routes', (req, res) => {
    const { name, duration, description, checkpoints } = req.body;
    const r = { id: genId(), name, description, estimatedDuration: duration, status: 'Active', totalCheckpoints: checkpoints?.length || 0 };
    db.routes.push(r);
    
    if (checkpoints && Array.isArray(checkpoints)) {
        checkpoints.forEach((cp, idx) => {
            db.checkpoints.push({
                id: genId(),
                name: cp.name,
                qrCode: `QR-${r.id}-${idx}`,
                routeId: r.id,
                latitude: parseFloat(cp.lat) || 0,
                longitude: parseFloat(cp.lng) || 0
            });
        });
    }
    
    addAuditLog('Admin', 'Create Route', `Added route ${r.name}`);
    res.json({ success: true, data: r });
});

app.put('/api/admin/routes/:id', (req, res) => {
    const { id } = req.params;
    const { name, duration, description, checkpoints } = req.body;
    
    const routeIndex = db.routes.findIndex(r => r.id === id);
    if (routeIndex === -1) return res.status(404).json({ success: false, message: 'Route not found' });
    
    db.routes[routeIndex] = { ...db.routes[routeIndex], name, description, estimatedDuration: duration, totalCheckpoints: checkpoints?.length || 0 };
    
    // Replace checkpoints
    db.checkpoints = db.checkpoints.filter(cp => cp.routeId !== id);
    if (checkpoints && Array.isArray(checkpoints)) {
        checkpoints.forEach((cp, idx) => {
            db.checkpoints.push({
                id: genId(),
                name: cp.name,
                qrCode: `QR-${id}-${idx}`,
                routeId: id,
                latitude: parseFloat(cp.lat) || 0,
                longitude: parseFloat(cp.lng) || 0
            });
        });
    }

    addAuditLog('Admin', 'Update Route', `Updated route ${name}`);
    res.json({ success: true, data: db.routes[routeIndex] });
});

app.delete('/api/admin/routes/:id', (req, res) => {
    db.routes = db.routes.filter(r => r.id !== req.params.id);
    db.checkpoints = db.checkpoints.filter(cp => cp.routeId !== req.params.id);
    addAuditLog('Admin', 'Delete Route', `Removed route ${req.params.id}`);
    res.json({ success: true });
});

app.get('/api/admin/assignments', (req, res) => res.json({ success: true, data: db.assignments }));
app.post('/api/admin/assignments', (req, res) => {
    const guard = db.users.find(u => u.id === req.body.guardId);
    const route = db.routes.find(r => r.id === req.body.routeId);
    const asgn = { id: genId(), ...req.body, guardName: guard?.name, routeName: route?.name, status: 'Active', assignedDate: new Date() };
    db.assignments.push(asgn);
    addAuditLog('Admin', 'Create Assignment', `Assigned ${guard?.name} to ${route?.name}`);
    res.json({ success: true, data: asgn });
});

app.delete('/api/admin/assignments/:id', (req, res) => {
    db.assignments = db.assignments.filter(a => a.id !== req.params.id);
    addAuditLog('Admin', 'Cancel Assignment', `Assignment ${req.params.id} cancelled`);
    res.json({ success: true });
});

app.get('/api/admin/audit', (req, res) => res.json({ success: true, data: db.auditLogs }));

// --- Supervisor APIs ---
app.get('/api/supervisor/dashboard', (req, res) => {
    res.json({
        success: true,
        data: {
            activeGuards: Object.keys(db.locations).length,
            activeAlerts: db.alerts.filter(a => a.status === 'Active').length,
            incidentsToday: db.incidents.length,
            completedCheckpoints: db.patrols.reduce((acc, p) => acc + (p.checkpointsCompleted?.length || 0), 0)
        }
    });
});

// Returns ALL assigned guards enriched with live location + patrol progress
app.get('/api/supervisor/guards/live', (req, res) => {
    const guards = db.assignments
        .filter(a => a.status === 'Active')
        .map(asgn => {
            const user = db.users.find(u => u.id === asgn.guardId) || {};
            const liveLocation = db.locations[asgn.guardId];
            const route = db.routes.find(r => r.id === asgn.routeId) || {};
            const patrol = db.patrols.find(p => p.guardId === asgn.guardId && p.status === 'Active');
            const completed = patrol?.checkpointsCompleted?.length || 0;
            const total = route.totalCheckpoints || 1;
            const progress = Math.round((completed / total) * 100);

            return {
                id: asgn.guardId,
                name: user.name || asgn.guardName,
                employeeId: user.employeeId || asgn.guardId,
                status: liveLocation ? 'Active' : 'Standby',
                assignedRoute: asgn.routeName || route.name,
                routeTotalCheckpoints: total,
                checkpointsDone: completed,
                progress,
                lastLocationAddress: liveLocation?.locationAddress || (liveLocation ? `${liveLocation.latitude?.toFixed(4)}, ${liveLocation.longitude?.toFixed(4)}` : 'Not reporting'),
                lastLocation: liveLocation ? { latitude: liveLocation.latitude || liveLocation.location?.latitude, longitude: liveLocation.longitude || liveLocation.location?.longitude } : null,
                lastLocationUpdate: liveLocation?.lastLocationUpdate || null,
            };
        });
    res.json({ success: true, data: guards });
});

app.get('/api/supervisor/alerts', (req, res) => {
    res.json({ success: true, data: db.alerts.filter(a => a.status !== 'Resolved') });
});

app.get('/api/supervisor/incidents', (req, res) => {
    res.json({ success: true, data: db.incidents.filter(i => i.status !== 'Closed') });
});

app.get('/api/supervisor/reports/generate', (req, res) => {
    const reportData = {
        generatedAt: new Date(),
        totalGuards: db.users.filter(u => u.role === 'Guard').length,
        activePatrols: db.patrols.filter(p => p.status === 'Active').length,
        totalIncidents: db.incidents.length,
        criticalAlerts: db.alerts.filter(a => a.priority === 'Critical').length,
        patrols: db.patrols,
        incidents: db.incidents
    };
    addAuditLog('Supervisor', 'Generate Report', 'Downloaded Shift Summary Report');
    res.json({ success: true, data: reportData });
});

// --- App Pages ---
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'admin.html')));

// --- Automation: Missed Checkpoint Monitor ---
setInterval(() => {
    const now = new Date();
    db.patrols.forEach(p => {
        if (p.status === 'Active') {
            const lastActive = p.lastScanTime || p.startTime;
            if (now - new Date(lastActive) > 15 * 60000) { // 15 mins
                const alertExists = db.alerts.find(a => a.guardId === p.guardId && a.alertType === 'Missed Checkpoint');
                if (!alertExists) {
                    const alert = { id: genId(), alertType: 'Missed Checkpoint', guardId: p.guardId, message: `⚠️ ${p.guardName} missed checkpoint timeout!`, status: 'Active', createdAt: new Date() };
                    db.alerts.push(alert);
                    io.to('supervisors').emit('panic_received', alert);
                }
            }
        }
    });
}, 60000);

server.listen(PORT, () => {
    console.log(`\n🚀 PIRS Backend: http://localhost:${PORT}`);
    console.log(`👔 Supervisor: http://localhost:${PORT}/`);
    console.log(`👑 Admin:      http://localhost:${PORT}/admin\n`);
});
