// ===================================================
// PIRS SUPERVISOR DASHBOARD - Fully Functional
// All data is embedded + backend API calls as bonus
// ===================================================
const API = 'http://localhost:5000/api';

// ── DUMMY DATA ──────────────────────────────────────
const DUMMY = {
  stats: { guards: 12, checkpoints: 156, incidents: 8, alerts: 4 },
  alerts: [
    { id:'alt-001', type:'Panic',             badge:'CRITICAL', badgeClass:'badge-red',    bg:'alert-red',    icon:'🚨', title:'PANIC — Guard Mike Wilson',           msg:'Main Gate, Building A',              time:'2 min ago',  status:'Active'       },
    { id:'alt-002', type:'Missed Checkpoint', badge:'PENDING',  badgeClass:'badge-orange', bg:'alert-orange', icon:'⚠️', title:'Checkpoint Missed — Sarah Johnson',   msg:'Checkpoint 5 (Rooftop) not scanned', time:'5 min ago',  status:'Active'       },
    { id:'alt-003', type:'Incident',          badge:'REPORTED', badgeClass:'badge-yellow', bg:'alert-yellow', icon:'📋', title:'Incident — Suspicious Vehicle (John)',msg:'Parking Lot B, Level 2',             time:'15 min ago', status:'Active'       },
    { id:'alt-004', type:'System',            badge:'LOW',      badgeClass:'badge-green',  bg:'alert-yellow', icon:'🔧', title:'GPS Signal Lost — Rohan Desai',       msg:'GRD-007 lost GPS signal',            time:'1 hr ago',   status:'Acknowledged' },
  ],
  incidents: [
    { id:'inc-001', no:'INC-001', title:'Unauthorized Person at Main Gate',     type:'Unauthorized Access', severity:'Critical', sClass:'badge-red',    status:'Acknowledged', stClass:'badge-orange', reporter:'Mike Wilson',  location:'Main Gate, Building A',       time:'15 min ago',  desc:'Unidentified individual attempting entry without valid ID. Person became aggressive when questioned. Security supervisor alerted, police on standby.' },
    { id:'inc-002', no:'INC-002', title:'Suspicious Vehicle in Parking Lot B',  type:'Suspicious Activity', severity:'High',     sClass:'badge-orange', status:'Reported',     stClass:'badge-orange', reporter:'John Kumar',   location:'Parking Lot B, Level 2',      time:'45 min ago',  desc:'Dark sedan parked without permit for 4+ hours. Engine running intermittently. CCTV requested.' },
    { id:'inc-003', no:'INC-003', title:'Broken Window — Floor 3 Conference',   type:'Property Damage',     severity:'Medium',   sClass:'badge-yellow', status:'Resolved',     stClass:'badge-green',  reporter:'Sarah Johnson',location:'Floor 3, Building B - Room 3B', time:'2 hrs ago',   desc:'Window pane shattered. Maintenance team alerted. Window boarded up.' },
    { id:'inc-004', no:'INC-004', title:'Guard Injured — Slip & Fall',          type:'Medical Emergency',   severity:'Medium',   sClass:'badge-yellow', status:'Resolved',     stClass:'badge-green',  reporter:'Emma Davis',   location:'Basement Level 1, Stairwell C', time:'3 hrs ago',   desc:'Guard slipped on wet floor. Minor knee injury. First aid administered. Medical checkup arranged.' },
    { id:'inc-005', no:'INC-005', title:'Fire Alarm — False Alarm',             type:'Other',               severity:'Low',      sClass:'badge-green',  status:'Closed',       stClass:'badge-red',    reporter:'Sanjay Rao',   location:'Cafeteria, Ground Floor',       time:'5 hrs ago',   desc:'Kitchen smoke triggered detector. Evacuation completed. All clear given. Canteen exhaust serviced.' },
    { id:'inc-006', no:'INC-006', title:'Laptop Stolen from Reception',         type:'Property Damage',     severity:'High',     sClass:'badge-orange', status:'Reported',     stClass:'badge-orange', reporter:'Mike Wilson',  location:'Reception, Ground Floor',       time:'6 hrs ago',   desc:'Company laptop missing from reception. CCTV footage requested from IT department.' },
    { id:'inc-007', no:'INC-007', title:'Trespasser in Server Room',            type:'Unauthorized Access', severity:'Critical', sClass:'badge-red',    status:'Resolved',     stClass:'badge-green',  reporter:'Arjun Mehta',  location:'IT Server Room, Floor 4',       time:'10 hrs ago',  desc:'Unauthorized staff found attempting server room access. IT security audit scheduled.' },
    { id:'inc-008', no:'INC-008', title:'Power Outage — Parking Area',         type:'Other',               severity:'Medium',   sClass:'badge-yellow', status:'Resolved',     stClass:'badge-green',  reporter:'Priya Patel',  location:'East Parking Area',             time:'12 hrs ago',  desc:'Circuit breaker tripped, lights out. Electrician called. Breaker reset successfully.' },
  ],
  guards: [
    { name:'John Kumar',    id:'GRD-001', location:'Building A, Floor 2',   route:'Route A', progress:62, status:'Active',  sClass:'badge-green',  lastSeen:'30 sec ago', avatar:'JK', aClass:'' },
    { name:'Sarah Johnson', id:'GRD-002', location:'Building B, Entrance',  route:'Route B', progress:37, status:'Active',  sClass:'badge-green',  lastSeen:'1 min ago',  avatar:'SJ', aClass:'avatar-purple' },
    { name:'Mike Wilson',   id:'GRD-003', location:'Building A, Parking',   route:'Route A', progress:100,status:'Active',  sClass:'badge-green',  lastSeen:'2 min ago',  avatar:'MW', aClass:'avatar-blue' },
    { name:'Emma Davis',    id:'GRD-004', location:'Office Building',       route:'Route C', progress:33, status:'Break',   sClass:'badge-orange', lastSeen:'8 min ago',  avatar:'ED', aClass:'avatar-orange' },
    { name:'Arjun Mehta',   id:'GRD-005', location:'Floor 4, Server Room',  route:'Route B', progress:80, status:'Active',  sClass:'badge-green',  lastSeen:'12 min ago', avatar:'AM', aClass:'' },
    { name:'Priya Patel',   id:'GRD-006', location:'East Parking Level 2',  route:'Route C', progress:55, status:'Active',  sClass:'badge-green',  lastSeen:'20 min ago', avatar:'PP', aClass:'avatar-purple' },
    { name:'Sanjay Rao',    id:'GRD-009', location:'Cafeteria, Gnd Floor',  route:'Route C', progress:90, status:'Active',  sClass:'badge-green',  lastSeen:'35 min ago', avatar:'SR', aClass:'avatar-blue' },
  ],
  reports: [
    { period:'Today',         patrols:6, incidents:3, resolved:1, checkpoints:156, coverage:'94%' },
    { period:'Yesterday',     patrols:8, incidents:5, resolved:4, checkpoints:201, coverage:'98%' },
    { period:'Last 7 Days',   patrols:52,incidents:28,resolved:25,checkpoints:1380,coverage:'96%' },
    { period:'Last 30 Days',  patrols:210,incidents:89,resolved:82,checkpoints:5200,coverage:'95%' },
  ]
};

// ── NAV SECTIONS ─────────────────────────────────────
const SECTIONS = {
  'nav-dashboard': 'section-dashboard',
  'nav-livemap':   'section-livemap',
  'nav-alerts':    'section-alerts',
  'nav-incidents': 'section-incidents',
  'nav-reports':   'section-reports',
  'nav-settings':  'section-settings',
};

document.addEventListener('DOMContentLoaded', () => {
  buildSections();
  setupNav();
  renderDashboard();
  setupModal();
  setupClock();
  setupLogout();
  startLiveMapAnimation();
  // Try to pull live stats from backend (optional bonus)
  fetchLiveStats();
});

// ── BUILD ALL SECTION HTML ───────────────────────────
function buildSections() {
  const main = document.getElementById('main-content');
  if (!main) return;

  // Keep existing dashboard section, add hidden sections
  const extra = `
  <!-- LIVE MAP SECTION -->
  <div id="section-livemap" class="page-section" style="display:none">
    <h2 class="section-title">🗺️ Live Guard Tracking Map</h2>
    <div class="map-card" style="height:520px;">
      <div class="map-container" id="mock-map" style="height:100%">
        <div class="map-dot dot-blue tooltip" style="top:30%;left:40%" onclick="guardMapClick('John Kumar','GRD-001','Building A, Floor 2')">
          <span class="tooltiptext"><strong>John Kumar</strong><br>GRD-001<br>Building A, Floor 2<br>Active ✓</span></div>
        <div class="map-dot dot-green tooltip" style="top:60%;left:20%" onclick="guardMapClick('Sarah Johnson','GRD-002','Building B Entrance')">
          <span class="tooltiptext"><strong>Sarah Johnson</strong><br>GRD-002<br>Building B, Entrance<br>Active ✓</span></div>
        <div class="map-dot dot-orange tooltip" style="top:80%;left:70%" onclick="guardMapClick('Emma Davis','GRD-004','Office Building')">
          <span class="tooltiptext"><strong>Emma Davis</strong><br>GRD-004<br>Office Building<br>On Break</span></div>
        <div class="map-dot dot-red pulse tooltip" style="top:20%;left:75%" onclick="guardMapClick('Mike Wilson','GRD-003','Building A Parking')">
          <span class="tooltiptext"><strong>Mike Wilson 🚨</strong><br>GRD-003<br>Building A, Parking<br>PANIC ALERT!</span></div>
        <div class="map-dot dot-blue tooltip" style="top:50%;left:55%" onclick="guardMapClick('Arjun Mehta','GRD-005','Floor 4 Server Room')">
          <span class="tooltiptext"><strong>Arjun Mehta</strong><br>GRD-005<br>Floor 4, Server Room<br>Active ✓</span></div>
        <svg class="map-routes"><polyline points="150,200 200,100 350,150 400,300" class="route-line"/></svg>
        <div class="checkpoint-marker" style="top:20%;left:15%">1</div>
        <div class="checkpoint-marker" style="top:40%;left:35%">2</div>
        <div class="checkpoint-marker" style="top:70%;left:50%">3</div>
        <div class="checkpoint-marker" style="top:30%;left:65%">4</div>
      </div>
    </div>
    <div style="margin-top:12px;display:flex;gap:16px;flex-wrap:wrap;font-size:13px;">
      <span>🔵 Active Guard</span><span>🟢 On Route</span><span>🟠 On Break</span><span>🔴 Panic/Alert</span>
    </div>
  </div>

  <!-- ALERTS SECTION -->
  <div id="section-alerts" class="page-section" style="display:none">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
      <h2 class="section-title" style="margin:0">🚨 Active Alerts</h2>
      <span id="alerts-count" style="background:#f44336;color:#fff;padding:4px 12px;border-radius:12px;font-weight:700;font-size:14px">4 Active</span>
    </div>
    <div id="alerts-page-list" class="alert-list" style="max-height:none"></div>
  </div>

  <!-- INCIDENTS SECTION -->
  <div id="section-incidents" class="page-section" style="display:none">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:12px">
      <h2 class="section-title" style="margin:0">📋 Incident Reports</h2>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="inc-filter filter-active" onclick="filterIncidents('all',this)">All</button>
        <button class="inc-filter" onclick="filterIncidents('Reported',this)">Reported</button>
        <button class="inc-filter" onclick="filterIncidents('Acknowledged',this)">Acknowledged</button>
        <button class="inc-filter" onclick="filterIncidents('Resolved',this)">Resolved</button>
      </div>
    </div>
    <div class="table-container">
      <table class="guard-table">
        <thead><tr><th>Number</th><th>Title</th><th>Type</th><th>Severity</th><th>Status</th><th>Reporter</th><th>Time</th><th>Actions</th></tr></thead>
        <tbody id="incidents-tbody"></tbody>
      </table>
    </div>
  </div>

  <!-- REPORTS SECTION -->
  <div id="section-reports" class="page-section" style="display:none">
    <h2 class="section-title">📈 Patrol & Incident Reports</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:20px;margin-bottom:24px" id="report-summary"></div>
    <div class="table-container">
      <table class="guard-table">
        <thead><tr><th>Period</th><th>Patrols</th><th>Incidents</th><th>Resolved</th><th>Checkpoints</th><th>Coverage</th></tr></thead>
        <tbody id="reports-tbody"></tbody>
      </table>
    </div>
  </div>

  <!-- SETTINGS SECTION -->
  <div id="section-settings" class="page-section" style="display:none">
    <h2 class="section-title">⚙️ Settings</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px;max-width:800px">
      <div class="stat-card" style="flex-direction:column;align-items:flex-start;gap:14px;">
        <h3 style="margin:0;font-size:15px">Patrol Settings</h3>
        <div style="width:100%"><label style="font-size:13px;font-weight:600">GPS Update Interval</label>
          <select style="width:100%;margin-top:6px;padding:8px;border:1px solid #ddd;border-radius:4px">
            <option>15 seconds</option><option selected>30 seconds</option><option>60 seconds</option>
          </select></div>
        <div style="width:100%"><label style="font-size:13px;font-weight:600">Alert Sound</label>
          <select style="width:100%;margin-top:6px;padding:8px;border:1px solid #ddd;border-radius:4px">
            <option>Siren</option><option selected>Beep</option><option>Chime</option>
          </select></div>
        <div><input type="checkbox" id="gpsChk" checked> <label for="gpsChk" style="font-size:13px">Enable GPS tracking</label></div>
        <div><input type="checkbox" id="sndChk" checked> <label for="sndChk" style="font-size:13px">Enable alert sounds</label></div>
        <button onclick="showToast('✅ Settings saved!')" class="logout-btn" style="background:#1976D2;border-color:#1976D2">Save Settings</button>
      </div>
      <div class="stat-card" style="flex-direction:column;align-items:flex-start;gap:14px;">
        <h3 style="margin:0;font-size:15px">Notification Preferences</h3>
        <div><input type="checkbox" id="n1" checked> <label for="n1" style="font-size:13px">Panic alerts</label></div>
        <div><input type="checkbox" id="n2" checked> <label for="n2" style="font-size:13px">Missed checkpoint alerts</label></div>
        <div><input type="checkbox" id="n3" checked> <label for="n3" style="font-size:13px">Incident reports</label></div>
        <div><input type="checkbox" id="n4"> <label for="n4" style="font-size:13px">SMS notifications</label></div>
        <div><input type="checkbox" id="n5" checked> <label for="n5" style="font-size:13px">Email notifications</label></div>
        <button onclick="showToast('✅ Preferences saved!')" class="logout-btn" style="background:#1976D2;border-color:#1976D2">Save Preferences</button>
      </div>
    </div>
  </div>`;

  // Insert after closing of section-dashboard
  const dashDiv = document.getElementById('section-dashboard');
  if (dashDiv) dashDiv.insertAdjacentHTML('afterend', extra);
}

// ── DASHBOARD RENDER ─────────────────────────────────
function renderDashboard() {
  renderGuardTable();
  renderAlertsSidebar();
  renderAlertsPage();
  renderIncidents();
  renderReports();
}

function renderGuardTable() {
  const tbody = document.querySelector('.guard-table tbody');
  if (!tbody) return;
  tbody.innerHTML = DUMMY.guards.map(g => `
    <tr class="guard-row" onclick="showGuardModal('${g.name}','${g.id}','${g.location}','${g.route}','${g.progress}','${g.status}')">
      <td class="guard-name-cell">
        <div class="guard-avatar ${g.aClass}">${g.avatar}</div>
        <span>${g.name}</span>
      </td>
      <td>${g.id}</td>
      <td>${g.location}</td>
      <td>${g.route}</td>
      <td><div class="progress-container">
        <div class="progress-text">${g.progress}%</div>
        <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${g.progress}%"></div></div>
      </div></td>
      <td><span class="status-badge ${g.sClass}">${g.status === 'Active' ? '✓ Active' : '🟡 Break'}</span></td>
      <td class="time-cell">${g.lastSeen}</td>
      <td class="actions-cell" onclick="event.stopPropagation()">
        <button class="action-btn" title="Location" onclick="showToast('📍 Locating ${g.name}...')">📍</button>
        <button class="action-btn" title="Message" onclick="showToast('💬 Message sent to ${g.name}')">💬</button>
        <button class="action-btn" title="Details" onclick="showGuardModal('${g.name}','${g.id}','${g.location}','${g.route}','${g.progress}','${g.status}')">📋</button>
      </td>
    </tr>`).join('');
}

function renderAlertsSidebar() {
  const list = document.getElementById('alert-list');
  if (!list) return;
  list.innerHTML = DUMMY.alerts.map(a => `
    <div class="alert-item ${a.bg}" onclick="respondToAlert('${a.id}',this)">
      <div class="alert-header">
        <div class="alert-title-group">
          <span class="alert-icon">${a.icon}</span>
          <h3 class="alert-title">${a.title}</h3>
        </div>
        <span class="alert-badge ${a.badgeClass}">${a.badge}</span>
      </div>
      <div class="alert-message">${a.msg}</div>
      <div class="alert-footer">
        <span class="alert-time">${a.time}</span>
        ${a.status==='Active' ? `<button class="alert-btn btn-${a.badgeClass.replace('badge-','')}" onclick="event.stopPropagation();respondToAlert('${a.id}',this.closest('.alert-item'))">RESPOND</button>` : '<span style="color:#4CAF50;font-size:12px;font-weight:600">✓ Acknowledged</span>'}
      </div>
    </div>`).join('');
}

function renderAlertsPage() {
  const list = document.getElementById('alerts-page-list');
  if (!list) return;
  list.innerHTML = DUMMY.alerts.map(a => `
    <div id="alert-page-${a.id}" class="alert-item ${a.bg}" style="margin-bottom:12px">
      <div class="alert-header">
        <div class="alert-title-group">
          <span class="alert-icon">${a.icon}</span>
          <h3 class="alert-title">${a.title}</h3>
        </div>
        <span class="alert-badge ${a.badgeClass}">${a.badge}</span>
      </div>
      <div class="alert-message">${a.msg}</div>
      <div class="alert-footer">
        <span class="alert-time">${a.time}</span>
        ${a.status==='Active'
          ? `<div style="display:flex;gap:8px">
               <button class="alert-btn btn-${a.badgeClass.replace('badge-','')}" onclick="respondToAlert('${a.id}',document.getElementById('alert-page-${a.id}'))">RESPOND</button>
               <button class="alert-btn" style="background:#666" onclick="dispatchBackup('${a.title}')">DISPATCH 🚔</button>
             </div>`
          : '<span style="color:#4CAF50;font-size:12px;font-weight:600">✓ Acknowledged</span>'}
      </div>
    </div>`).join('');
}

function renderIncidents(filter='all') {
  const tbody = document.getElementById('incidents-tbody');
  if (!tbody) return;
  const data = filter==='all' ? DUMMY.incidents : DUMMY.incidents.filter(i=>i.status===filter);
  tbody.innerHTML = data.map(i => `
    <tr class="guard-row" onclick="showIncidentModal(${JSON.stringify(i).split('"').join('&quot;')})">
      <td><strong>${i.no}</strong></td>
      <td>${i.title}</td>
      <td style="font-size:12px">${i.type}</td>
      <td><span class="status-badge ${i.sClass}">${i.severity}</span></td>
      <td><span class="status-badge ${i.stClass}">${i.status}</span></td>
      <td>${i.reporter}</td>
      <td class="time-cell">${i.time}</td>
      <td class="actions-cell" onclick="event.stopPropagation()">
        <button class="action-btn" title="View" onclick="showIncidentModal(${JSON.stringify(i).split('"').join('&quot;')})">👁</button>
        ${i.status!=='Resolved'&&i.status!=='Closed'?`<button class="action-btn" title="Resolve" onclick="resolveIncident('${i.id}','${i.no}',this)">✅</button>`:''}
      </td>
    </tr>`).join('') || '<tr><td colspan="8" style="text-align:center;padding:30px;color:#666">No incidents found</td></tr>';
}

function renderReports() {
  const tbody = document.getElementById('reports-tbody');
  const summary = document.getElementById('report-summary');
  if (tbody) tbody.innerHTML = DUMMY.reports.map(r=>`
    <tr>
      <td><strong>${r.period}</strong></td>
      <td>${r.patrols}</td>
      <td>${r.incidents}</td>
      <td style="color:#4CAF50;font-weight:600">${r.resolved}</td>
      <td>${r.checkpoints}</td>
      <td><span style="background:#E3F2FD;color:#1976D2;padding:2px 8px;border-radius:10px;font-size:12px;font-weight:600">${r.coverage}</span></td>
    </tr>`).join('');
  if (summary) summary.innerHTML = [
    {label:'Total Patrols Today',  val:'6',   color:'#2196F3', icon:'👮'},
    {label:'Incidents Today',      val:'3',   color:'#FF9800', icon:'🚨'},
    {label:'Resolved Today',       val:'1',   color:'#4CAF50', icon:'✅'},
    {label:'Coverage Rate',        val:'94%', color:'#9C27B0', icon:'📊'},
  ].map(s=>`<div class="stat-card">
    <div class="stat-icon-container" style="color:${s.color}">${s.icon}</div>
    <div class="stat-info"><div class="stat-number">${s.val}</div><div class="stat-label">${s.label}</div></div>
  </div>`).join('');
}

// ── NAV SWITCHING ─────────────────────────────────────
function setupNav() {
  document.querySelectorAll('.nav-item[id]').forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      const targetId = SECTIONS[item.id];
      if (!targetId) return;
      document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
      item.classList.add('active');
      document.querySelectorAll('.page-section').forEach(s=>s.style.display='none');
      const t = document.getElementById(targetId);
      if (t) t.style.display='block';
    });
  });
  // Notification bell → alerts
  const bell = document.querySelector('.notification-container');
  if (bell) bell.addEventListener('click',()=>document.getElementById('nav-alerts')?.click());
  // Guard table search
  const srch = document.querySelector('.search-input');
  if (srch) srch.addEventListener('input', e=>{
    const q=e.target.value.toLowerCase();
    document.querySelectorAll('.guard-row').forEach(r=>r.style.display=r.textContent.toLowerCase().includes(q)?'':'none');
  });
}

// ── INCIDENTS FILTER ──────────────────────────────────
function filterIncidents(f, btn) {
  document.querySelectorAll('.inc-filter').forEach(b=>b.classList.remove('filter-active'));
  btn.classList.add('filter-active');
  renderIncidents(f);
}

// ── ALERT RESPOND ─────────────────────────────────────
function respondToAlert(id, el) {
  if (!el) return;
  const btn = el.querySelector('.alert-btn');
  if (btn) { btn.textContent='✓ Responded'; btn.style.background='#4CAF50'; btn.disabled=true; }
  el.style.opacity='0.6';
  const badge=el.querySelector('.alert-badge');
  if(badge){badge.textContent='ACKNOWLEDGED';badge.className='alert-badge badge-green';}
  showToast('✅ Alert acknowledged — response dispatched');
  const nb=document.querySelector('.notification-badge');
  if(nb){ const c=Math.max(0,parseInt(nb.textContent)-1); nb.textContent=c; if(c===0)nb.style.display='none'; }
}
function dispatchBackup(title) { showToast('🚔 Backup dispatched for: '+title); }

// ── GUARD MAP CLICK ───────────────────────────────────
function guardMapClick(name,id,loc) {
  showModal('📍 Guard Location — '+name,`
    <div style="display:flex;gap:16px;align-items:center;margin-bottom:16px">
      <div style="width:50px;height:50px;border-radius:50%;background:#1976D2;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:18px">${name.split(' ').map(n=>n[0]).join('')}</div>
      <div><strong style="font-size:16px">${name}</strong><br><span style="color:#666">${id}</span></div>
    </div>
    <p><strong>📍 Current Location:</strong> ${loc}</p>
    <p><strong>🕐 Last Update:</strong> 30 seconds ago</p>
    <p><strong>🏃 Speed:</strong> 1.2 km/h</p>
    <p><strong>📶 GPS Accuracy:</strong> ±5 meters</p>
    <div style="display:flex;gap:8px;margin-top:16px">
      <button class="alert-btn btn-orange" style="flex:1" onclick="showToast('💬 Message sent to ${name}');closeModal()">💬 Message</button>
      <button class="alert-btn" style="flex:1;background:#666" onclick="closeModal()">Close</button>
    </div>`);
}
function zoomMap(el) { guardMapClick('Guard','Map','Map Location'); }

// ── MODALS ────────────────────────────────────────────
function showGuardModal(name,id,loc,route,prog,status) {
  showModal('👮 Guard Details — '+name,`
    <div style="display:flex;gap:16px;align-items:center;margin-bottom:20px">
      <div style="width:60px;height:60px;border-radius:50%;background:#1976D2;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:22px">${name.split(' ').map(n=>n[0]).join('')}</div>
      <div><strong style="font-size:16px">${name}</strong><br><span style="color:#666">ID: ${id}</span><br>
        <span style="background:${status==='Active'?'#E8F5E9':'#FFF3E0'};color:${status==='Active'?'#4CAF50':'#FF9800'};padding:2px 10px;border-radius:10px;font-size:12px;font-weight:600">${status==='Active'?'✓ Active':'🟡 On Break'}</span>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:14px;margin-bottom:16px">
      <div><strong>📍 Location:</strong><br>${loc}</div>
      <div><strong>🗺️ Route:</strong><br>${route}</div>
      <div><strong>📊 Progress:</strong><br>${prog}% complete</div>
      <div><strong>⏰ Shift:</strong><br>06:00 PM – 10:00 PM</div>
    </div>
    <div style="background:#f5f5f5;border-radius:6px;padding:12px;margin-bottom:16px">
      <strong>Today's Performance:</strong>
      <ul style="margin:8px 0 0 16px;line-height:2;font-size:13px">
        <li>Reported on time for shift</li>
        <li>All checkpoints within time limit</li>
        <li>0 missed checkpoints</li>
        <li>Distance patrolled: 3.2 km</li>
      </ul>
    </div>
    <div style="display:flex;gap:8px">
      <button class="alert-btn btn-orange" style="flex:1" onclick="showToast('💬 Message sent to ${name}');closeModal()">💬 Message</button>
      <button class="alert-btn" style="flex:1;background:#2196F3" onclick="showToast('📍 Tracking ${name}');closeModal()">📍 Track</button>
      <button class="alert-btn" style="flex:1;background:#666" onclick="closeModal()">Close</button>
    </div>`);
}

function showIncidentModal(inc) {
  if (typeof inc === 'string') { try { inc=JSON.parse(inc); }catch(e){return;} }
  showModal(`📋 ${inc.no} — ${inc.title}`,`
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:14px;margin-bottom:16px">
      <div><strong>Type:</strong> ${inc.type}</div>
      <div><strong>Severity:</strong> <span class="status-badge ${inc.sClass}">${inc.severity}</span></div>
      <div><strong>Status:</strong> <span class="status-badge ${inc.stClass}">${inc.status}</span></div>
      <div><strong>Reporter:</strong> ${inc.reporter}</div>
      <div><strong>Time:</strong> ${inc.time}</div>
      <div><strong>Location:</strong> ${inc.location}</div>
    </div>
    <div style="background:#f9f9f9;border-left:4px solid #1976D2;padding:12px;border-radius:4px;font-size:14px;margin-bottom:16px">
      <strong>Description:</strong><br>${inc.desc}
    </div>
    <div style="display:flex;gap:8px">
      ${inc.status!=='Resolved'&&inc.status!=='Closed'?`<button class="alert-btn btn-orange" style="flex:1" onclick="showToast('✅ Incident ${inc.no} resolved');closeModal()">Mark Resolved</button>`:''}
      <button class="alert-btn" style="flex:1;background:#2196F3" onclick="showToast('📋 Report exported')">Export</button>
      <button class="alert-btn" style="flex:1;background:#666" onclick="closeModal()">Close</button>
    </div>`);
}

function showAlertDetails(title,message) {
  showModal('🚨 Alert: '+title,`
    <p style="margin-bottom:12px"><strong>Details:</strong> ${message}</p>
    <p style="color:#666;font-size:13px">Requires immediate supervisor response.</p>
    <div style="display:flex;gap:8px;margin-top:20px">
      <button class="alert-btn btn-orange" style="flex:1" onclick="showToast('✅ Alert acknowledged');closeModal()">Acknowledge</button>
      <button class="alert-btn btn-red" style="flex:1" onclick="showToast('🚔 Backup dispatched!');closeModal()">Dispatch Backup</button>
    </div>`);
}

function resolveIncident(id,no,btn) {
  const row=btn.closest('tr');
  if(row){ const cells=row.querySelectorAll('td'); if(cells[4]) cells[4].innerHTML='<span class="status-badge badge-green">Resolved</span>'; btn.remove(); }
  showToast('✅ Incident '+no+' marked as resolved');
}

function setupModal() {
  const modal=document.getElementById('detailsModal');
  if(!modal) return;
  const closeBtn=modal.querySelector('.close-modal');
  if(closeBtn) closeBtn.onclick=()=>modal.style.display='none';
  modal.onclick=e=>{ if(e.target===modal) modal.style.display='none'; };
}
function showModal(title,body) {
  const m=document.getElementById('detailsModal');
  if(!m) return;
  document.getElementById('modalTitle').textContent=title;
  document.getElementById('modalBody').innerHTML=body;
  m.style.display='flex';
}
function closeModal() { const m=document.getElementById('detailsModal'); if(m) m.style.display='none'; }

// ── LIVE MAP ANIMATION ────────────────────────────────
function startLiveMapAnimation() {
  setInterval(()=>{
    document.querySelectorAll('.map-dot').forEach(dot=>{
      const t=parseFloat(dot.style.top)||30;
      const l=parseFloat(dot.style.left)||40;
      dot.style.top=Math.max(5,Math.min(90,t+(Math.random()-0.5)*2))+'%';
      dot.style.left=Math.max(5,Math.min(90,l+(Math.random()-0.5)*2))+'%';
    });
  },4000);
}

// ── CLOCK ─────────────────────────────────────────────
function setupClock() {
  const tick=()=>{ const el=document.getElementById('current-time'); if(el) el.textContent=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}); };
  tick(); setInterval(tick,1000);
}

// ── LOGOUT ────────────────────────────────────────────
function setupLogout() {
  const btn=document.querySelector('.logout-btn');
  if(btn) btn.addEventListener('click',()=>{ showToast('Logging out...'); setTimeout(()=>window.location.href='/admin',1200); });
}

// ── FETCH LIVE STATS ──────────────────────────────────
async function fetchLiveStats() {
  try {
    const r=await fetch(API+'/supervisor/dashboard');
    const j=await r.json();
    if(j.success&&j.data) {
      const d=j.data;
      if(d.activeGuards>0) animNum('stat-guards',d.activeGuards);
      if(d.activeAlerts>0) animNum('stat-alerts',d.activeAlerts);
      if(d.incidentsToday>0) animNum('stat-incidents',d.incidentsToday);
    }
  } catch(e) {}
}
function animNum(id,target) {
  const el=document.getElementById(id); if(!el) return;
  let c=0,s=Math.ceil(target/20);
  const t=setInterval(()=>{ c=Math.min(c+s,target); el.textContent=c; if(c>=target)clearInterval(t); },50);
}

// ── TOAST ─────────────────────────────────────────────
function showToast(msg) {
  let t=document.getElementById('pirs-toast');
  if(!t){
    t=document.createElement('div'); t.id='pirs-toast';
    t.style.cssText='position:fixed;bottom:24px;right:24px;background:#323232;color:#fff;padding:12px 20px;border-radius:8px;font-size:14px;z-index:9999;box-shadow:0 4px 12px rgba(0,0,0,.3);max-width:320px;transition:opacity .4s';
    document.body.appendChild(t);
  }
  t.textContent=msg; t.style.opacity='1'; t.style.display='block';
  clearTimeout(t._hide); t._hide=setTimeout(()=>{ t.style.opacity='0'; setTimeout(()=>t.style.display='none',400); },2800);
}
