require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

// --- Middleware ---
app.use(cors());
app.use(express.json());

// --- Serve Static HTML Frontend ---
const frontendPath = path.join(__dirname, '..');
app.use(express.static(frontendPath));

// =============================================================
// REALISTIC SEED DATA — Looks like a live production system
// =============================================================
const now = new Date('2026-03-20T00:00:00+05:30');
const minsAgo = (m) => new Date(now - m * 60000);
const daysAgo = (d) => new Date(now - d * 86400000);

let db = {
    users: [
        // Admins
        { id: 'usr-admin-01', name: 'Rahul Sharma',    email: 'admin@pirs.com',          password: 'admin123', role: 'Admin',      employeeId: 'ADM-001', phone: '+91 98765 43210', status: 'Active',   createdAt: daysAgo(180), lastLogin: minsAgo(30)  },
        // Supervisors
        { id: 'usr-sup-01',   name: 'Sarah Manager',   email: 'sarah@pirs.com',          password: 'pass123',  role: 'Supervisor', employeeId: 'SUP-001', phone: '+91 98765 43211', status: 'Active',   createdAt: daysAgo(120), lastLogin: minsAgo(5)   },
        { id: 'usr-sup-02',   name: 'Vikram Nair',     email: 'vikram@pirs.com',         password: 'pass123',  role: 'Supervisor', employeeId: 'SUP-002', phone: '+91 98765 43219', status: 'Active',   createdAt: daysAgo(90),  lastLogin: minsAgo(45)  },
        // Guards
        { id: 'usr-grd-01',   name: 'John Kumar',      email: 'john.kumar@pirs.com',     password: 'guard123', role: 'Guard',      employeeId: 'GRD-001', phone: '+91 99887 76543', status: 'Active',   createdAt: daysAgo(100), lastLogin: minsAgo(2)   },
        { id: 'usr-grd-02',   name: 'Sarah Johnson',   email: 'sarah.j@pirs.com',        password: 'guard123', role: 'Guard',      employeeId: 'GRD-002', phone: '+91 99887 76544', status: 'Active',   createdAt: daysAgo(95),  lastLogin: minsAgo(3)   },
        { id: 'usr-grd-03',   name: 'Mike Wilson',     email: 'mike.w@pirs.com',         password: 'guard123', role: 'Guard',      employeeId: 'GRD-003', phone: '+91 99887 76545', status: 'Active',   createdAt: daysAgo(80),  lastLogin: minsAgo(6)   },
        { id: 'usr-grd-04',   name: 'Emma Davis',      email: 'emma.d@pirs.com',         password: 'guard123', role: 'Guard',      employeeId: 'GRD-004', phone: '+91 99887 76546', status: 'Active',   createdAt: daysAgo(60),  lastLogin: minsAgo(8)   },
        { id: 'usr-grd-05',   name: 'Arjun Mehta',     email: 'arjun.m@pirs.com',        password: 'guard123', role: 'Guard',      employeeId: 'GRD-005', phone: '+91 99887 76547', status: 'Active',   createdAt: daysAgo(55),  lastLogin: minsAgo(12)  },
        { id: 'usr-grd-06',   name: 'Priya Patel',     email: 'priya.p@pirs.com',        password: 'guard123', role: 'Guard',      employeeId: 'GRD-006', phone: '+91 99887 76548', status: 'Active',   createdAt: daysAgo(45),  lastLogin: minsAgo(20)  },
        { id: 'usr-grd-07',   name: 'Rohan Desai',     email: 'rohan.d@pirs.com',        password: 'guard123', role: 'Guard',      employeeId: 'GRD-007', phone: '+91 99887 76549', status: 'OnLeave',  createdAt: daysAgo(40),  lastLogin: daysAgo(2)   },
        { id: 'usr-grd-08',   name: 'Neha Gupta',      email: 'neha.g@pirs.com',         password: 'guard123', role: 'Guard',      employeeId: 'GRD-008', phone: '+91 99887 76550', status: 'Inactive', createdAt: daysAgo(30),  lastLogin: daysAgo(5)   },
        { id: 'usr-grd-09',   name: 'Sanjay Rao',      email: 'sanjay.r@pirs.com',       password: 'guard123', role: 'Guard',      employeeId: 'GRD-009', phone: '+91 99887 76551', status: 'Active',   createdAt: daysAgo(20),  lastLogin: minsAgo(35)  },
    ],

    routes: [
        { id: 'rte-001', name: 'Route A - Building Perimeter', description: 'Full perimeter of main office building including parking', checkpoints: ['cp1','cp2','cp3','cp4','cp5','cp6','cp7','cp8'], totalCheckpoints: 8,  estimatedDuration: 120, status: 'Active',   createdBy: 'usr-admin-01', createdAt: daysAgo(60) },
        { id: 'rte-002', name: 'Route B - Interior Patrol',     description: 'All floors and interior sections of the main building',   checkpoints: ['cp9','cp10','cp11','cp12','cp13','cp14'],          totalCheckpoints: 6,  estimatedDuration: 90,  status: 'Active',   createdBy: 'usr-admin-01', createdAt: daysAgo(55) },
        { id: 'rte-003', name: 'Route C - Parking Lot',         description: 'Vehicle parking area and basement levels',                checkpoints: ['cp15','cp16','cp17','cp18','cp19'],                 totalCheckpoints: 5,  estimatedDuration: 60,  status: 'Active',   createdBy: 'usr-admin-01', createdAt: daysAgo(50) },
        { id: 'rte-004', name: 'Route D - North Campus',        description: 'North wing, cafeteria, research block',                   checkpoints: ['cp20','cp21','cp22'],                               totalCheckpoints: 3,  estimatedDuration: 45,  status: 'Inactive', createdBy: 'usr-sup-01',   createdAt: daysAgo(40) },
    ],

    patrols: [
        { id: 'pat-001', guardId: 'usr-grd-01', routeId: 'rte-001', status: 'Active',    startTime: minsAgo(90),  endTime: null,         checkpointsCompleted: ['cp1','cp2','cp3','cp4','cp5'], totalCheckpoints: 8, duration: null,  currentLocation: { latitude: 19.076, longitude: 72.877, timestamp: minsAgo(1) },  notes: '',   createdAt: minsAgo(90) },
        { id: 'pat-002', guardId: 'usr-grd-02', routeId: 'rte-002', status: 'Active',    startTime: minsAgo(60),  endTime: null,         checkpointsCompleted: ['cp9','cp10','cp11'],           totalCheckpoints: 6, duration: null,  currentLocation: { latitude: 19.079, longitude: 72.879, timestamp: minsAgo(3) },  notes: '',   createdAt: minsAgo(60) },
        { id: 'pat-003', guardId: 'usr-grd-03', routeId: 'rte-001', status: 'Active',    startTime: minsAgo(120), endTime: null,         checkpointsCompleted: ['cp1','cp2','cp3','cp4','cp5','cp6','cp7','cp8'], totalCheckpoints: 8, duration: null, currentLocation: { latitude: 19.074, longitude: 72.875, timestamp: minsAgo(2) }, notes: '', createdAt: minsAgo(120) },
        { id: 'pat-004', guardId: 'usr-grd-04', routeId: 'rte-003', status: 'Paused',    startTime: minsAgo(180), endTime: null,         checkpointsCompleted: ['cp15','cp16'],                 totalCheckpoints: 5, duration: null,  currentLocation: { latitude: 19.080, longitude: 72.873, timestamp: minsAgo(8) },  notes: 'On scheduled break', createdAt: minsAgo(180) },
        { id: 'pat-005', guardId: 'usr-grd-05', routeId: 'rte-002', status: 'Completed', startTime: minsAgo(240), endTime: minsAgo(90),  checkpointsCompleted: ['cp9','cp10','cp11','cp12','cp13','cp14'], totalCheckpoints: 6, duration: 150, currentLocation: null, notes: 'Completed without issues', createdAt: minsAgo(240), completedAt: minsAgo(90) },
        { id: 'pat-006', guardId: 'usr-grd-09', routeId: 'rte-003', status: 'Completed', startTime: minsAgo(360), endTime: minsAgo(240), checkpointsCompleted: ['cp15','cp16','cp17','cp18','cp19'], totalCheckpoints: 5, duration: 120, currentLocation: null, notes: '', createdAt: minsAgo(360), completedAt: minsAgo(240) },
    ],

    incidents: [
        { id: 'inc-001', incidentNumber: 'INC-001', guardId: 'usr-grd-03', title: 'Unauthorized Person at Main Gate',       description: 'Unidentified individual attempting entry without valid ID badge. Person became aggressive when questioned.', incidentType: 'Unauthorized Access',  severity: 'Critical', location: { latitude: 19.076, longitude: 72.877, address: 'Main Gate, Building A' }, photos: [], reportedAt: minsAgo(15),  status: 'Acknowledged', resolvedAt: null,        resolvedBy: null,       notes: 'Supervisor notified, police on standby' },
        { id: 'inc-002', incidentNumber: 'INC-002', guardId: 'usr-grd-01', title: 'Suspicious Vehicle in Parking Lot B',    description: 'Dark-coloured sedan parked without visible permit for over 4 hours. Engine running intermittently.',        incidentType: 'Suspicious Activity',  severity: 'High',     location: { latitude: 19.074, longitude: 72.875, address: 'Parking Lot B, Level 2' }, photos: [], reportedAt: minsAgo(45),  status: 'Reported',     resolvedAt: null,        resolvedBy: null,       notes: '' },
        { id: 'inc-003', incidentNumber: 'INC-003', guardId: 'usr-grd-02', title: 'Broken Window - Floor 3 Office',         description: 'Window pane shattered in conference room 3B. Cause unknown — under investigation.', incidentType: 'Property Damage',       severity: 'Medium',   location: { latitude: 19.079, longitude: 72.879, address: 'Floor 3, Building B - Room 3B' }, photos: [], reportedAt: minsAgo(120), status: 'Resolved',     resolvedAt: minsAgo(60), resolvedBy: 'usr-sup-01', notes: 'Maintenance team alerted. Window boarded up.' },
        { id: 'inc-004', incidentNumber: 'INC-004', guardId: 'usr-grd-04', title: 'Guard Fell — Minor Injury',              description: 'Guard slipped on wet floor near basement stairwell. Minor injury to knee, first aid administered.',         incidentType: 'Medical Emergency',    severity: 'Medium',   location: { latitude: 19.080, longitude: 72.873, address: 'Basement Level 1, Stairwell C' }, photos: [], reportedAt: minsAgo(180), status: 'Resolved',     resolvedAt: minsAgo(150), resolvedBy: 'usr-sup-02', notes: 'Guard sent for medical checkup. Wet floor sign placed.' },
        { id: 'inc-005', incidentNumber: 'INC-005', guardId: 'usr-grd-09', title: 'Fire Alarm Triggered — False Alarm',     description: 'Canteen smoke detector triggered. Evacuation initiated. Cause: kitchen smoke. All clear confirmed.',           incidentType: 'Other',                severity: 'Low',      location: { latitude: 19.077, longitude: 72.876, address: 'Cafeteria, Ground Floor' },       photos: [], reportedAt: minsAgo(300), status: 'Closed',       resolvedAt: minsAgo(270), resolvedBy: 'usr-sup-01', notes: 'False alarm. Cafeteria exhaust serviced.' },
        { id: 'inc-006', incidentNumber: 'INC-006', guardId: 'usr-grd-03', title: 'Laptop Stolen from Reception Desk',      description: 'Company laptop missing from reception area. Last seen at 6:00 PM. CCTV footage requested.',                  incidentType: 'Property Damage',       severity: 'High',     location: { latitude: 19.076, longitude: 72.877, address: 'Reception, Ground Floor' },       photos: [], reportedAt: minsAgo(400), status: 'Reported',     resolvedAt: null,        resolvedBy: null,       notes: 'CCTV requested from IT department' },
        { id: 'inc-007', incidentNumber: 'INC-007', guardId: 'usr-grd-05', title: 'Trespasser in Server Room',              description: 'Unauthorized staff member found attempting to access server room. Badge not authorized for that zone.',      incidentType: 'Unauthorized Access',  severity: 'Critical', location: { latitude: 19.078, longitude: 72.878, address: 'IT Server Room, Floor 4' },       photos: [], reportedAt: minsAgo(600), status: 'Resolved',     resolvedAt: minsAgo(560), resolvedBy: 'usr-sup-01', notes: 'Staff member removed. IT security audit scheduled.' },
        { id: 'inc-008', incidentNumber: 'INC-008', guardId: 'usr-grd-06', title: 'Power Outage in Parking Area',           description: 'All lights in East Parking Area went out due to tripped circuit breaker.',                                  incidentType: 'Other',                severity: 'Medium',   location: { latitude: 19.073, longitude: 72.874, address: 'East Parking Area' },              photos: [], reportedAt: minsAgo(720), status: 'Resolved',     resolvedAt: minsAgo(690), resolvedBy: 'usr-sup-02', notes: 'Electrician called. Breaker reset.' },
    ],

    alerts: [
        { id: 'alt-001', alertType: 'Panic',              guardId: 'usr-grd-03', supervisorId: null,          message: '🚨 PANIC ALERT — Guard Mike Wilson triggered emergency at Main Gate!',         location: { latitude: 19.076, longitude: 72.877 }, createdAt: minsAgo(2),  acknowledgedAt: null,        status: 'Active',       priority: 'Critical' },
        { id: 'alt-002', alertType: 'Missed Checkpoint',  guardId: 'usr-grd-02', supervisorId: null,          message: '⚠️ Checkpoint 5 (Rooftop Access) not scanned in 15 min by Sarah Johnson',    location: { latitude: 19.079, longitude: 72.879 }, createdAt: minsAgo(5),  acknowledgedAt: null,        status: 'Active',       priority: 'High'     },
        { id: 'alt-003', alertType: 'Incident',           guardId: 'usr-grd-01', supervisorId: null,          message: '📋 Incident INC-002 reported: Suspicious vehicle in Parking Lot B',          location: { latitude: 19.074, longitude: 72.875 }, createdAt: minsAgo(15), acknowledgedAt: null,        status: 'Active',       priority: 'High'     },
        { id: 'alt-004', alertType: 'Missed Checkpoint',  guardId: 'usr-grd-04', supervisorId: 'usr-sup-01',  message: '⚠️ Guard Emma Davis paused patrol — checkpoint timeout at Parking Level 2',  location: { latitude: 19.080, longitude: 72.873 }, createdAt: minsAgo(30), acknowledgedAt: minsAgo(20), status: 'Acknowledged', priority: 'Medium'   },
        { id: 'alt-005', alertType: 'System',             guardId: null,          supervisorId: null,          message: '🔧 System Alert: GPS signal lost for Guard GRD-007 (Rohan Desai)',            location: null,                                    createdAt: minsAgo(60), acknowledgedAt: null,        status: 'Active',       priority: 'Low'      },
    ],

    locations: [
        { id: 'loc-001', guardId: 'usr-grd-01', patrolId: 'pat-001', latitude: 19.076, longitude: 72.877, accuracy: 5,  timestamp: minsAgo(1),  speed: 1.2, address: 'Main Gate Entry, Building A' },
        { id: 'loc-002', guardId: 'usr-grd-01', patrolId: 'pat-001', latitude: 19.077, longitude: 72.878, accuracy: 6,  timestamp: minsAgo(5),  speed: 1.0, address: 'North Corridor, Building A'  },
        { id: 'loc-003', guardId: 'usr-grd-02', patrolId: 'pat-002', latitude: 19.079, longitude: 72.879, accuracy: 4,  timestamp: minsAgo(3),  speed: 0.8, address: 'Floor 2, Building B'         },
        { id: 'loc-004', guardId: 'usr-grd-03', patrolId: 'pat-003', latitude: 19.074, longitude: 72.875, accuracy: 7,  timestamp: minsAgo(2),  speed: 1.5, address: 'South Exit, Building A'      },
        { id: 'loc-005', guardId: 'usr-grd-04', patrolId: 'pat-004', latitude: 19.080, longitude: 72.873, accuracy: 5,  timestamp: minsAgo(8),  speed: 0.0, address: 'Parking Lot Level 2'         },
        { id: 'loc-006', guardId: 'usr-grd-01', patrolId: 'pat-001', latitude: 19.075, longitude: 72.876, accuracy: 5,  timestamp: minsAgo(10), speed: 1.1, address: 'East Wing, Building A'       },
        { id: 'loc-007', guardId: 'usr-grd-09', patrolId: 'pat-006', latitude: 19.077, longitude: 72.876, accuracy: 8,  timestamp: minsAgo(35), speed: 0.9, address: 'Cafeteria Ground Floor'      },
        { id: 'loc-008', guardId: 'usr-grd-05', patrolId: 'pat-005', latitude: 19.078, longitude: 72.878, accuracy: 6,  timestamp: minsAgo(90), speed: 0.0, address: 'Floor 4 - IT Server Room'    },
    ],

    assignments: [
        { id: 'asgn-001', guardId: 'usr-grd-01', routeId: 'rte-001', supervisorId: 'usr-sup-01', assignedDate: now, startTime: '18:00', endTime: '22:00', shiftType: 'Night',     status: 'Active',     notes: 'Patrol with extra vigilance near Gate A',            createdAt: daysAgo(1) },
        { id: 'asgn-002', guardId: 'usr-grd-02', routeId: 'rte-002', supervisorId: 'usr-sup-01', assignedDate: now, startTime: '14:00', endTime: '22:00', shiftType: 'Afternoon', status: 'Active',     notes: '',                                                    createdAt: daysAgo(1) },
        { id: 'asgn-003', guardId: 'usr-grd-03', routeId: 'rte-001', supervisorId: 'usr-sup-02', assignedDate: now, startTime: '22:00', endTime: '06:00', shiftType: 'Night',     status: 'Active',     notes: 'Night patrol, check basement every 30 mins',          createdAt: daysAgo(1) },
        { id: 'asgn-004', guardId: 'usr-grd-04', routeId: 'rte-003', supervisorId: 'usr-sup-01', assignedDate: now, startTime: '14:00', endTime: '22:00', shiftType: 'Afternoon', status: 'Active',     notes: '',                                                    createdAt: daysAgo(1) },
        { id: 'asgn-005', guardId: 'usr-grd-05', routeId: 'rte-002', supervisorId: 'usr-sup-02', assignedDate: now, startTime: '06:00', endTime: '14:00', shiftType: 'Morning',   status: 'Completed',  notes: 'Morning patrol completed',                            createdAt: daysAgo(2) },
        { id: 'asgn-006', guardId: 'usr-grd-06', routeId: 'rte-003', supervisorId: 'usr-sup-01', assignedDate: now, startTime: '06:00', endTime: '14:00', shiftType: 'Morning',   status: 'Completed',  notes: '',                                                    createdAt: daysAgo(2) },
        { id: 'asgn-007', guardId: 'usr-grd-09', routeId: 'rte-003', supervisorId: 'usr-sup-02', assignedDate: daysAgo(1), startTime: '18:00', endTime: '22:00', shiftType: 'Night', status: 'Completed', notes: '',                                                  createdAt: daysAgo(3) },
        { id: 'asgn-008', guardId: 'usr-grd-01', routeId: 'rte-001', supervisorId: 'usr-sup-01', assignedDate: daysAgo(1), startTime: '18:00', endTime: '22:00', shiftType: 'Night', status: 'Scheduled', notes: 'Tomorrow night shift',                               createdAt: daysAgo(1) },
    ],

    checkpoints: [
        { id: 'cp1',  name: 'Main Gate Entry',      qrCode: 'QR-CP-001', routeId: 'rte-001', latitude: 19.0760, longitude: 72.8770, order: 1, description: 'Main security gate, check all incoming vehicles' },
        { id: 'cp2',  name: 'North Entrance',       qrCode: 'QR-CP-002', routeId: 'rte-001', latitude: 19.0775, longitude: 72.8783, order: 2, description: 'North side entrance door' },
        { id: 'cp3',  name: 'Generator Room',       qrCode: 'QR-CP-003', routeId: 'rte-001', latitude: 19.0780, longitude: 72.8760, order: 3, description: 'Check generator fuel levels' },
        { id: 'cp4',  name: 'Parking Level 1',      qrCode: 'QR-CP-004', routeId: 'rte-001', latitude: 19.0750, longitude: 72.8750, order: 4, description: 'Ground floor parking area' },
        { id: 'cp5',  name: 'East Wing Corridor',   qrCode: 'QR-CP-005', routeId: 'rte-001', latitude: 19.0755, longitude: 72.8790, order: 5, description: 'East wing office corridor' },
        { id: 'cp6',  name: 'Rooftop Access Door',  qrCode: 'QR-CP-006', routeId: 'rte-001', latitude: 19.0765, longitude: 72.8785, order: 6, description: 'Ensure rooftop door is locked' },
        { id: 'cp7',  name: 'South Exit',           qrCode: 'QR-CP-007', routeId: 'rte-001', latitude: 19.0742, longitude: 72.8765, order: 7, description: 'South fire exit door' },
        { id: 'cp8',  name: 'Perimeter Fence Point',qrCode: 'QR-CP-008', routeId: 'rte-001', latitude: 19.0735, longitude: 72.8775, order: 8, description: 'Check perimeter fence integrity' },
        { id: 'cp9',  name: 'Lobby Reception',      qrCode: 'QR-CP-009', routeId: 'rte-002', latitude: 19.0790, longitude: 72.8790, order: 1, description: 'Front reception lobby' },
        { id: 'cp10', name: 'Floor 1 Corridor',     qrCode: 'QR-CP-010', routeId: 'rte-002', latitude: 19.0792, longitude: 72.8793, order: 2, description: 'First floor main corridor' },
        { id: 'cp11', name: 'IT Server Room',        qrCode: 'QR-CP-011', routeId: 'rte-002', latitude: 19.0788, longitude: 72.8780, order: 3, description: 'Ensure server room is locked and temperature normal' },
        { id: 'cp12', name: 'Floor 3 Offices',      qrCode: 'QR-CP-012', routeId: 'rte-002', latitude: 19.0795, longitude: 72.8798, order: 4, description: 'Third floor executive offices' },
        { id: 'cp13', name: 'Cafeteria',             qrCode: 'QR-CP-013', routeId: 'rte-002', latitude: 19.0785, longitude: 72.8786, order: 5, description: 'Ground floor cafeteria' },
        { id: 'cp14', name: 'Conference Hall',       qrCode: 'QR-CP-014', routeId: 'rte-002', latitude: 19.0782, longitude: 72.8776, order: 6, description: 'Main conference hall doors' },
        { id: 'cp15', name: 'Parking Entrance Gate', qrCode: 'QR-CP-015', routeId: 'rte-003', latitude: 19.0800, longitude: 72.8730, order: 1, description: 'Parking boom gate checkpoint' },
        { id: 'cp16', name: 'Parking Level B1',     qrCode: 'QR-CP-016', routeId: 'rte-003', latitude: 19.0795, longitude: 72.8728, order: 2, description: 'Basement Level 1 parking' },
        { id: 'cp17', name: 'Parking Level B2',     qrCode: 'QR-CP-017', routeId: 'rte-003', latitude: 19.0791, longitude: 72.8725, order: 3, description: 'Basement Level 2 parking' },
        { id: 'cp18', name: 'CCTV Control Room',    qrCode: 'QR-CP-018', routeId: 'rte-003', latitude: 19.0798, longitude: 72.8735, order: 4, description: 'Review CCTV feeds' },
        { id: 'cp19', name: 'Parking Exit',         qrCode: 'QR-CP-019', routeId: 'rte-003', latitude: 19.0803, longitude: 72.8740, order: 5, description: 'Vehicle exit gates' },
    ]
};

// Helper: generate simple unique IDs
function genId() {
    return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

// --- Socket.io ---
const io = new Server(server, { cors: { origin: '*' } });

// ================================================
// API ROUTES (All inline - no external files/models needed)
// ================================================

// === AUTH ===
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    // Auto-login: find or create user
    let user = db.users.find(u => u.email === email);
    if (!user) {
        user = { id: genId(), name: 'Admin User', email: email || 'admin@pirs.com', role: 'Admin', status: 'Active', createdAt: new Date() };
        db.users.push(user);
    }
    user.lastLogin = new Date();
    console.log(`[LOGIN] ${user.email} (${user.role})`);
    res.json({ success: true, token: 'mock-token-' + user.id, user });
});

app.post('/api/auth/register', (req, res) => {
    const { name, email, role } = req.body;
    let user = db.users.find(u => u.email === email);
    if (user) return res.status(400).json({ success: false, error: 'Email already exists' });
    user = { id: genId(), name, email, role: role || 'Guard', status: 'Active', createdAt: new Date() };
    db.users.push(user);
    res.status(201).json({ success: true, token: 'mock-token-' + user.id, user });
});

app.post('/api/auth/logout', (req, res) => {
    res.json({ success: true, message: 'Logged out' });
});

app.get('/api/auth/profile', (req, res) => {
    res.json({ success: true, data: { id: 'admin001', name: 'Admin User', role: 'Admin', email: 'admin@pirs.com' } });
});

// === USERS (Admin) ===
app.get('/api/admin/users', (req, res) => {
    res.json({ success: true, count: db.users.length, data: db.users });
});

app.post('/api/admin/users', (req, res) => {
    const user = { id: genId(), ...req.body, createdAt: new Date(), status: 'Active' };
    db.users.push(user);
    io.to('admins').emit('user_updated', user);
    res.status(201).json({ success: true, data: user });
});

app.get('/api/admin/users/:id', (req, res) => {
    const user = db.users.find(u => u.id === req.params.id);
    if (!user) return res.status(404).json({ success: false, error: 'Not found' });
    res.json({ success: true, data: user });
});

app.put('/api/admin/users/:id', (req, res) => {
    const idx = db.users.findIndex(u => u.id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, error: 'Not found' });
    db.users[idx] = { ...db.users[idx], ...req.body };
    res.json({ success: true, data: db.users[idx] });
});

app.delete('/api/admin/users/:id', (req, res) => {
    db.users = db.users.filter(u => u.id !== req.params.id);
    io.to('admins').emit('user_deleted', { id: req.params.id });
    res.json({ success: true, data: {} });
});

// === ROUTES (Admin) ===
app.get('/api/admin/routes', (req, res) => {
    res.json({ success: true, count: db.routes.length, data: db.routes });
});

app.post('/api/admin/routes', (req, res) => {
    const route = { id: genId(), ...req.body, status: 'Active', createdAt: new Date() };
    if (route.checkpoints) route.totalCheckpoints = route.checkpoints.length;
    db.routes.push(route);
    res.status(201).json({ success: true, data: route });
});

app.put('/api/admin/routes/:id', (req, res) => {
    const idx = db.routes.findIndex(r => r.id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, error: 'Not found' });
    db.routes[idx] = { ...db.routes[idx], ...req.body, updatedAt: new Date() };
    res.json({ success: true, data: db.routes[idx] });
});

app.delete('/api/admin/routes/:id', (req, res) => {
    db.routes = db.routes.filter(r => r.id !== req.params.id);
    res.json({ success: true, data: {} });
});

// === ASSIGNMENTS (Admin) ===
app.get('/api/admin/assignments', (req, res) => {
    res.json({ success: true, count: db.assignments.length, data: db.assignments });
});

app.post('/api/admin/assignments', (req, res) => {
    const assignment = { id: genId(), ...req.body, status: 'Scheduled', createdAt: new Date() };
    db.assignments.push(assignment);
    io.emit('patrol_assigned', assignment);
    res.status(201).json({ success: true, data: assignment });
});

app.put('/api/admin/assignments/:id', (req, res) => {
    const idx = db.assignments.findIndex(a => a.id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, error: 'Not found' });
    db.assignments[idx] = { ...db.assignments[idx], ...req.body };
    res.json({ success: true, data: db.assignments[idx] });
});

app.delete('/api/admin/assignments/:id', (req, res) => {
    db.assignments = db.assignments.filter(a => a.id !== req.params.id);
    res.json({ success: true, data: {} });
});

// Admin Settings
app.get('/api/admin/settings', (req, res) => res.json({ success: true, data: { gpsInterval: 30, alertTimeout: 300, timezone: 'Asia/Kolkata' } }));
app.put('/api/admin/settings', (req, res) => res.json({ success: true, data: req.body }));

// === PATROL ===
app.post('/api/patrol/start', (req, res) => {
    const patrol = { id: genId(), ...req.body, status: 'Active', startTime: new Date(), checkpointsCompleted: [], createdAt: new Date() };
    db.patrols.push(patrol);
    res.status(201).json({ success: true, data: patrol });
});

app.post('/api/patrol/stop', (req, res) => {
    const { patrolId } = req.body;
    const idx = db.patrols.findIndex(p => p.id === patrolId);
    if (idx === -1) return res.status(404).json({ success: false, error: 'Patrol not found' });
    db.patrols[idx].status = 'Completed';
    db.patrols[idx].endTime = new Date();
    db.patrols[idx].completedAt = new Date();
    res.json({ success: true, data: db.patrols[idx] });
});

app.get('/api/patrol/guard/:guardId', (req, res) => {
    const patrols = db.patrols.filter(p => p.guardId === req.params.guardId);
    res.json({ success: true, count: patrols.length, data: patrols });
});

app.get('/api/patrol/:id', (req, res) => {
    const patrol = db.patrols.find(p => p.id === req.params.id);
    if (!patrol) return res.status(404).json({ success: false, error: 'Not found' });
    res.json({ success: true, data: patrol });
});

// === INCIDENTS ===
app.post('/api/incident/report', (req, res) => {
    const count = db.incidents.length + 1;
    const incident = {
        id: genId(),
        incidentNumber: `INC-${String(count).padStart(3, '0')}`,
        ...req.body,
        status: 'Reported',
        reportedAt: new Date()
    };
    db.incidents.push(incident);
    io.to('supervisors').emit('new_incident', incident);
    res.status(201).json({ success: true, data: incident });
});

app.get('/api/incident/list', (req, res) => {
    let incidents = [...db.incidents];
    if (req.query.status) incidents = incidents.filter(i => i.status === req.query.status);
    incidents.sort((a, b) => new Date(b.reportedAt) - new Date(a.reportedAt));
    res.json({ success: true, count: incidents.length, data: incidents });
});

app.get('/api/incident/:id', (req, res) => {
    const incident = db.incidents.find(i => i.id === req.params.id);
    if (!incident) return res.status(404).json({ success: false, error: 'Not found' });
    res.json({ success: true, data: incident });
});

app.put('/api/incident/:id/resolve', (req, res) => {
    const idx = db.incidents.findIndex(i => i.id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, error: 'Not found' });
    db.incidents[idx].status = 'Resolved';
    db.incidents[idx].resolvedAt = new Date();
    db.incidents[idx].notes = req.body.notes;
    res.json({ success: true, data: db.incidents[idx] });
});

// === ALERTS ===
app.post('/api/alert/panic', (req, res) => {
    const alert = { id: genId(), alertType: 'Panic', ...req.body, status: 'Active', priority: 'Critical', createdAt: new Date(), message: 'PANIC ALERT' };
    db.alerts.push(alert);
    io.to('supervisors').emit('panic_received', { ...alert, priority: 'CRITICAL' });
    res.status(201).json({ success: true, data: alert });
});

app.post('/api/alert/acknowledge', (req, res) => {
    const { alertId } = req.body;
    const idx = db.alerts.findIndex(a => a.id === alertId);
    if (idx === -1) return res.status(404).json({ success: false, error: 'Not found' });
    db.alerts[idx].status = 'Acknowledged';
    db.alerts[idx].acknowledgedAt = new Date();
    io.to('supervisors').emit('alert_acknowledged', db.alerts[idx]);
    res.json({ success: true, data: db.alerts[idx] });
});

app.get('/api/alert/active', (req, res) => {
    const active = db.alerts.filter(a => a.status !== 'Resolved');
    res.json({ success: true, count: active.length, data: active });
});

app.get('/api/alert/history', (req, res) => {
    res.json({ success: true, count: db.alerts.length, data: db.alerts });
});

// === LOCATION ===
app.post('/api/location/update', (req, res) => {
    const loc = { id: genId(), ...req.body, timestamp: new Date() };
    db.locations.push(loc);
    io.to('supervisors').emit('location_updated', loc);
    res.status(201).json({ success: true, data: loc });
});

app.get('/api/location/guard/:guardId', (req, res) => {
    const locs = db.locations.filter(l => l.guardId === req.params.guardId).slice(-10);
    res.json({ success: true, count: locs.length, data: locs });
});

// === SUPERVISOR ===
app.get('/api/supervisor/dashboard', (req, res) => {
    res.json({
        success: true,
        data: {
            activeGuards: db.users.filter(u => u.role === 'Guard').length,
            activeAlerts: db.alerts.filter(a => a.status === 'Active').length,
            incidentsToday: db.incidents.length,
            completedPatrols: db.patrols.filter(p => p.status === 'Completed').length
        }
    });
});

app.get('/api/supervisor/guards/live', (req, res) => {
    const guards = db.users.filter(u => u.role === 'Guard');
    res.json({ success: true, count: guards.length, data: guards });
});

app.get('/api/supervisor/alerts', (req, res) => {
    const alerts = db.alerts.filter(a => a.status !== 'Resolved');
    res.json({ success: true, count: alerts.length, data: alerts });
});

app.get('/api/supervisor/incidents', (req, res) => {
    const incidents = db.incidents.filter(i => i.status !== 'Closed');
    res.json({ success: true, count: incidents.length, data: incidents });
});

// === REPORTS ===
app.get('/api/report/patrol', (req, res) => {
    res.json({ success: true, count: db.patrols.length, data: db.patrols });
});

app.get('/api/report/incidents', (req, res) => {
    res.json({ success: true, count: db.incidents.length, data: db.incidents });
});

// === FRONTEND PAGES ===
app.get('/', (req, res) => res.sendFile(path.join(frontendPath, 'index.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(frontendPath, 'admin.html')));

// === 404 Catch-all for API ===
app.use('/api/*', (req, res) => res.status(404).json({ error: 'API endpoint not found' }));

// ================================================
// WEBSOCKET EVENTS
// ================================================
io.on('connection', (socket) => {

    socket.on('guard_connect', (data) => {
        socket.join('guards');
        socket.guardId = data?.guardId;
        socket.emit('system_status', { message: 'Connected.' });
        io.to('supervisors').emit('guard_online', data);
        console.log(`✅ Guard connected: ${data?.guardName || socket.id}`);
    });

    socket.on('location_update', (data) => io.to('supervisors').emit('location_updated', data));
    socket.on('checkpoint_scanned', (data) => io.to('supervisors').emit('checkpoint_completed', data));
    socket.on('incident_reported', (data) => io.to('supervisors').emit('new_incident', data));

    socket.on('panic_alert', (data) => {
        console.log(`🚨 PANIC from guard: ${data?.guardId}`);
        io.to('supervisors').emit('panic_received', { ...data, priority: 'CRITICAL' });
    });

    socket.on('supervisor_connect', (data) => {
        socket.join('supervisors');
        socket.emit('system_status', { message: 'Connected to supervisor room.' });
        console.log(`👔 Supervisor: ${data?.supervisorName || socket.id}`);
    });

    socket.on('admin_connect', (data) => {
        socket.join('admins');
        socket.emit('system_status', { message: 'System Healthy' });
        console.log(`👑 Admin: ${data?.adminName || socket.id}`);
    });

    socket.on('alert_acknowledge', (data) => io.to('supervisors').emit('alert_acknowledged', data));

    socket.on('disconnect', () => {
        if (socket.guardId) io.emit('user_offline', { userId: socket.guardId });
    });
});

// ================================================
// START SERVER
// ================================================
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log('');
    console.log('🚀 PIRS Backend running on port ' + PORT);
    console.log('✅ Database ready (in-memory, no setup needed)');
    console.log('🔌 WebSocket enabled');
    console.log('');
    console.log('📄 Open in your browser:');
    console.log(`   Supervisor → http://localhost:${PORT}/`);
    console.log(`   Admin      → http://localhost:${PORT}/admin`);
    console.log(`   API        → http://localhost:${PORT}/api`);
    console.log('');
});
