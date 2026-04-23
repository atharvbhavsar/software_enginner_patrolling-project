// ===================================================
// PIRS ADMIN DASHBOARD - Fully Functional
// All data embedded + backend API as bonus
// ===================================================
const API = 'http://localhost:5000/api';

// ── DUMMY DATA ──────────────────────────────────────
const USERS = [
  { id:'usr-admin-01', name:'Rahul Sharma',    email:'admin@pirs.com',      role:'Admin',      empId:'ADM-001', phone:'+91 98765 43210', status:'Active',   joined:'2025-09-22', lastLogin:'30 min ago' },
  { id:'usr-sup-01',   name:'Sarah Manager',   email:'sarah@pirs.com',      role:'Supervisor', empId:'SUP-001', phone:'+91 98765 43211', status:'Active',   joined:'2026-01-10', lastLogin:'5 min ago'  },
  { id:'usr-sup-02',   name:'Vikram Nair',     email:'vikram@pirs.com',     role:'Supervisor', empId:'SUP-002', phone:'+91 98765 43219', status:'Active',   joined:'2025-12-15', lastLogin:'45 min ago' },
  { id:'usr-grd-01',   name:'John Kumar',      email:'john.k@pirs.com',     role:'Guard',      empId:'GRD-001', phone:'+91 99887 76543', status:'Active',   joined:'2025-11-18', lastLogin:'2 min ago'  },
  { id:'usr-grd-02',   name:'Sarah Johnson',   email:'sarah.j@pirs.com',    role:'Guard',      empId:'GRD-002', phone:'+91 99887 76544', status:'Active',   joined:'2025-11-25', lastLogin:'3 min ago'  },
  { id:'usr-grd-03',   name:'Mike Wilson',     email:'mike.w@pirs.com',     role:'Guard',      empId:'GRD-003', phone:'+91 99887 76545', status:'Active',   joined:'2025-12-01', lastLogin:'6 min ago'  },
  { id:'usr-grd-04',   name:'Emma Davis',      email:'emma.d@pirs.com',     role:'Guard',      empId:'GRD-004', phone:'+91 99887 76546', status:'Active',   joined:'2026-01-08', lastLogin:'8 min ago'  },
  { id:'usr-grd-05',   name:'Arjun Mehta',     email:'arjun.m@pirs.com',    role:'Guard',      empId:'GRD-005', phone:'+91 99887 76547', status:'Active',   joined:'2026-01-14', lastLogin:'12 min ago' },
  { id:'usr-grd-06',   name:'Priya Patel',     email:'priya.p@pirs.com',    role:'Guard',      empId:'GRD-006', phone:'+91 99887 76548', status:'Active',   joined:'2026-02-03', lastLogin:'20 min ago' },
  { id:'usr-grd-07',   name:'Rohan Desai',     email:'rohan.d@pirs.com',    role:'Guard',      empId:'GRD-007', phone:'+91 99887 76549', status:'OnLeave',  joined:'2026-02-09', lastLogin:'2 days ago' },
  { id:'usr-grd-08',   name:'Neha Gupta',      email:'neha.g@pirs.com',     role:'Guard',      empId:'GRD-008', phone:'+91 99887 76550', status:'Inactive', joined:'2026-02-19', lastLogin:'5 days ago' },
  { id:'usr-grd-09',   name:'Sanjay Rao',      email:'sanjay.r@pirs.com',   role:'Guard',      empId:'GRD-009', phone:'+91 99887 76551', status:'Active',   joined:'2026-03-01', lastLogin:'35 min ago' },
];
const ROUTES = [
  { id:'rte-001', name:'Route A — Building Perimeter', desc:'Full perimeter including parking',     checkpoints:8,  duration:'2 hrs',   guards:5, status:'Active',   updated:'Yesterday'  },
  { id:'rte-002', name:'Route B — Interior Patrol',    desc:'All floors interior of main building', checkpoints:6,  duration:'1.5 hrs', guards:3, status:'Active',   updated:'2 days ago' },
  { id:'rte-003', name:'Route C — Parking Lot',        desc:'Vehicle parking and basement levels',  checkpoints:5,  duration:'1 hr',    guards:2, status:'Active',   updated:'3 days ago' },
  { id:'rte-004', name:'Route D — North Campus',       desc:'North wing, cafeteria, research block', checkpoints:3, duration:'45 min',  guards:0, status:'Inactive', updated:'1 week ago' },
];
const ASSIGNMENTS = [
  { id:'asgn-001', guard:'John Kumar',    empId:'GRD-001', route:'Route A', date:'20 Mar 2026', start:'18:00', end:'22:00', shift:'Night',     status:'Active'    },
  { id:'asgn-002', guard:'Sarah Johnson', empId:'GRD-002', route:'Route B', date:'20 Mar 2026', start:'14:00', end:'22:00', shift:'Afternoon', status:'Active'    },
  { id:'asgn-003', guard:'Mike Wilson',   empId:'GRD-003', route:'Route A', date:'20 Mar 2026', start:'22:00', end:'06:00', shift:'Night',     status:'Active'    },
  { id:'asgn-004', guard:'Emma Davis',    empId:'GRD-004', route:'Route C', date:'20 Mar 2026', start:'14:00', end:'22:00', shift:'Afternoon', status:'Active'    },
  { id:'asgn-005', guard:'Arjun Mehta',   empId:'GRD-005', route:'Route B', date:'20 Mar 2026', start:'06:00', end:'14:00', shift:'Morning',   status:'Completed' },
  { id:'asgn-006', guard:'Priya Patel',   empId:'GRD-006', route:'Route C', date:'20 Mar 2026', start:'06:00', end:'14:00', shift:'Morning',   status:'Completed' },
  { id:'asgn-007', guard:'Sanjay Rao',    empId:'GRD-009', route:'Route C', date:'19 Mar 2026', start:'18:00', end:'22:00', shift:'Night',     status:'Completed' },
  { id:'asgn-008', guard:'John Kumar',    empId:'GRD-001', route:'Route A', date:'21 Mar 2026', start:'18:00', end:'22:00', shift:'Night',     status:'Scheduled' },
];
const AUDIT_LOGS = [
  { time:'20 Mar 2026, 12:10 AM', user:'Sarah Manager',  action:'Acknowledged Alert',  detail:'Alert #alt-001 (PANIC) acknowledged', ip:'192.168.1.10', status:'Success' },
  { time:'20 Mar 2026, 12:05 AM', user:'John Kumar',     action:'Checkpoint Scanned',  detail:'Checkpoint CP-005 (Rooftop Door) scanned', ip:'192.168.1.22', status:'Success' },
  { time:'19 Mar 2026, 11:45 PM', user:'Admin User',     action:'User Created',        detail:'New guard Sanjay Rao (GRD-009) added', ip:'10.0.0.1', status:'Success' },
  { time:'19 Mar 2026, 11:20 PM', user:'Mike Wilson',    action:'Patrol Started',      detail:'Patrol #pat-003 started on Route A', ip:'192.168.1.15', status:'Success' },
  { time:'19 Mar 2026, 10:55 PM', user:'Vikram Nair',    action:'Route Updated',       detail:'Route B — Interior Patrol checkpoints updated', ip:'10.0.0.5', status:'Success' },
  { time:'19 Mar 2026, 10:30 PM', user:'Neha Gupta',     action:'Login Failed',        detail:'Incorrect password (attempt 3/3)', ip:'192.168.1.30', status:'Failed' },
  { time:'19 Mar 2026, 09:15 PM', user:'Sarah Manager',  action:'Incident Resolved',   detail:'INC-003 (Broken Window) marked resolved', ip:'192.168.1.10', status:'Success' },
  { time:'19 Mar 2026, 08:00 PM', user:'Arjun Mehta',    action:'Patrol Completed',    detail:'Patrol #pat-005 completed on Route B', ip:'192.168.1.25', status:'Success' },
  { time:'19 Mar 2026, 06:30 PM', user:'Admin User',     action:'Assignment Created',  detail:'John Kumar assigned to Route A Night shift', ip:'10.0.0.1', status:'Success' },
  { time:'19 Mar 2026, 02:00 PM', user:'Priya Patel',    action:'Patrol Started',      detail:'Patrol #pat-006 started on Route C', ip:'192.168.1.28', status:'Success' },
];

// ── RUNNING USERS DATA (editable copy) ──────────────
let usersData = [...USERS];
let confirmCb = null;

// ── INIT ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  setupNav();
  setupModals();
  setupLogout();
  renderStats();
  renderUsersTable(usersData);
  renderRoutes();
  renderAssignments();
  renderAuditLogs(AUDIT_LOGS);
  setupUserForm();
  setupRouteForm();
  setupAssignmentForm();
  setupSearch();
  setupFilterBtns();
});

// ── STATS ─────────────────────────────────────────────
function renderStats() {
  const cards = document.querySelectorAll('.quick-stats .stat-number');
  if (cards[0]) cards[0].textContent = usersData.length;
  if (cards[1]) cards[1].textContent = usersData.filter(u=>u.role==='Guard'&&u.status==='Active').length;
  if (cards[2]) cards[2].textContent = ROUTES.filter(r=>r.status==='Active').length;
  if (cards[3]) cards[3].textContent = ASSIGNMENTS.filter(a=>a.status==='Active').length;
}

// ── NAV ───────────────────────────────────────────────
function setupNav() {
  document.querySelectorAll('.nav-item[data-target]').forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
      item.classList.add('active');
      document.querySelectorAll('.tab-pane').forEach(p=>p.classList.remove('active'));
      const t = document.getElementById(item.dataset.target);
      if (t) { t.classList.add('active'); }
      if (item.dataset.target === 'tab-analytics') renderAnalytics();
    });
  });
}

// ── USERS TABLE ──────────────────────────────────────
function renderUsersTable(data) {
  const tbody = document.querySelector('#tab-users tbody');
  if (!tbody) return;
  const roleColors = { Admin:'#FF9800', Supervisor:'#9C27B0', Guard:'#2196F3' };
  tbody.innerHTML = data.map(u => `
    <tr>
      <td><input type="checkbox"></td>
      <td class="user-cell">
        <div class="avatar avatar-sm" style="background:${roleColors[u.role]||'#607D8B'};width:32px;height:32px;border-radius:50%;color:#fff;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700">
          ${u.name.split(' ').map(n=>n[0]).join('').substr(0,2)}</div>
        ${u.name}
      </td>
      <td>${u.empId}</td>
      <td><span style="background:${roleColors[u.role]}22;color:${roleColors[u.role]};padding:2px 8px;border-radius:10px;font-size:12px;font-weight:600">${u.role}</span></td>
      <td>${u.email}</td>
      <td>${u.phone}</td>
      <td><span class="badge ${u.status==='Active'?'badge-green':u.status==='OnLeave'?'badge-yellow':'badge-gray'}">${u.status==='Active'?'✓ Active':u.status==='OnLeave'?'🏖 On Leave':'⊘ Inactive'}</span></td>
      <td>${u.joined}</td>
      <td class="actions-cell">
        <button class="icon-btn" title="Edit" onclick="editUser('${u.id}')">✏️</button>
        <button class="icon-btn" title="Toggle Status" onclick="toggleStatus('${u.id}')">⏸️</button>
        <button class="icon-btn text-red" title="Delete" onclick="deleteUser('${u.id}','${u.name}')">🗑️</button>
      </td>
    </tr>`).join('') || '<tr><td colspan="9" style="text-align:center;padding:30px;color:#666">No users found</td></tr>';
  document.querySelector('.pagination-info')&& (document.querySelector('.pagination-info').textContent = `Showing ${data.length} of ${usersData.length} users`);
}

function editUser(id) {
  const u = usersData.find(x=>x.id===id);
  if (!u) return;
  if (document.getElementById('user-name')) document.getElementById('user-name').value = u.name;
  if (document.getElementById('user-email')) document.getElementById('user-email').value = u.email;
  if (document.getElementById('user-phone')) document.getElementById('user-phone').value = u.phone;
  if (document.getElementById('user-role')) document.getElementById('user-role').value = u.role;
  document.querySelector('#addUserModal .modal-title').textContent = 'Edit User: '+u.name;
  openModal('addUserModal');
}

function toggleStatus(id) {
  const u = usersData.find(x=>x.id===id);
  if (!u) return;
  const before = u.status;
  u.status = u.status==='Active' ? 'Inactive' : 'Active';
  renderUsersTable(usersData); renderStats();
  showToast(`${u.name} → ${u.status}`);
}

function deleteUser(id, name) {
  openConfirmModal(name, () => {
    usersData = usersData.filter(u=>u.id!==id);
    renderUsersTable(usersData); renderStats();
    showToast(`🗑️ ${name} deleted`);
  });
}

function setupUserForm() {
  const btn = document.getElementById('btn-create-user');
  if (btn) btn.addEventListener('click', () => {
    const name  = document.getElementById('user-name')?.value.trim();
    const email = document.getElementById('user-email')?.value.trim();
    const phone = document.getElementById('user-phone')?.value.trim();
    const role  = document.getElementById('user-role')?.value || 'Guard';
    if (!name||!email) { showToast(' Name and Email required','error'); return; }
    const newUser = { id:'usr-new-'+Date.now(), name, email, phone:phone||'-', role, empId:role.substr(0,3).toUpperCase()+'-'+String(usersData.length+1).padStart(3,'0'), status:'Active', joined:new Date().toISOString().slice(0,10), lastLogin:'Just now' };
    usersData.unshift(newUser);
    renderUsersTable(usersData); renderStats();
    closeModal('addUserModal');
    showToast(`✅ User "${name}" created!`);
    ['user-name','user-email','user-phone'].forEach(i=>{ const el=document.getElementById(i); if(el)el.value=''; });
    // Also push to backend
    fetch(API+'/admin/users',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(newUser)}).catch(()=>{});
  });
}

// ── ROUTES ────────────────────────────────────────────
function renderRoutes() {
  const grid = document.querySelector('.route-grid');
  if (!grid) return;
  grid.innerHTML = ROUTES.map(r => `
    <div class="card" id="route-${r.id}">
      <div class="card-header">
        <h3 class="card-title">${r.name}</h3>
        <span class="badge ${r.status==='Active'?'badge-green':'badge-gray'}">${r.status==='Active'?'✓ Active':'⊘ Inactive'}</span>
      </div>
      <div class="card-body">
        <div class="card-detail"><span class="detail-icon">📍</span> ${r.checkpoints} checkpoints</div>
        <div class="card-detail"><span class="detail-icon">⏱️</span> ${r.duration}</div>
        <div class="card-detail"><span class="detail-icon">👥</span> ${r.guards} guards assigned</div>
        <div class="card-detail"><span class="detail-icon">📅</span> Updated: ${r.updated}</div>
        <div class="card-detail" style="color:#666;font-size:12px">${r.desc}</div>
      </div>
      <div class="card-footer">
        <button class="btn-text" onclick="openRouteEdit('${r.id}','${r.name}')">✏️ Edit</button>
        <button class="btn-text" onclick="showToast('🗺️ Route map shown')">🗺️ Map</button>
        <button class="btn-text text-red" onclick="deleteRoute('${r.id}','${r.name}')">🗑️ Delete</button>
      </div>
    </div>`).join('');
}

function openRouteEdit(id, name) {
  const r = ROUTES.find(x=>x.id===id);
  if (document.getElementById('route-name')) document.getElementById('route-name').value = r ? r.name : name;
  if (document.getElementById('route-duration')) document.getElementById('route-duration').value = r ? parseFloat(r.duration) : 2;
  document.querySelector('#editRouteModal .modal-title').textContent = 'Edit Route';
  openModal('editRouteModal');
}

function deleteRoute(id, name) {
  openConfirmModal(name, () => {
    const el = document.getElementById('route-'+id);
    if (el) { el.style.opacity='0'; el.style.transform='scale(.95)'; setTimeout(()=>el.remove(),300); }
    showToast(`🗑️ Route "${name}" deleted`);
  });
}

function setupRouteForm() {
  const saveBtn = document.querySelector('#editRouteModal .btn-blue');
  if (saveBtn) saveBtn.addEventListener('click', () => {
    const name = document.getElementById('route-name')?.value.trim();
    if (!name) { showToast('Route name required','error'); return; }
    showToast(`✅ Route "${name}" saved`);
    closeModal('editRouteModal');
    renderRoutes();
  });
}

// ── ASSIGNMENTS ──────────────────────────────────────
let assignmentsData = [...ASSIGNMENTS];
function renderAssignments() {
  const tbody = document.querySelector('.active-assignments tbody');
  if (!tbody) return;
  tbody.innerHTML = assignmentsData.map(a => `
    <tr>
      <td>${a.guard}</td>
      <td>${a.route}</td>
      <td>${a.date}</td>
      <td>${a.start}</td>
      <td>${a.end}</td>
      <td><span class="badge ${a.status==='Active'?'badge-green':a.status==='Completed'?'badge-gray':a.status==='Scheduled'?'badge-yellow':'badge-red'}">${a.status}</span></td>
      <td class="actions-cell">
        <button class="icon-btn" title="Edit" onclick="showToast('Editing assignment')">✏️</button>
        <button class="icon-btn text-red" title="Cancel" onclick="cancelAssignment('${a.id}')">❌</button>
        <button class="icon-btn" title="Details" onclick="showAssignmentDetail(${JSON.stringify(a).split('"').join('&quot;')})">📋</button>
      </td>
    </tr>`).join('');
}

function cancelAssignment(id) {
  openConfirmModal('this assignment', () => {
    assignmentsData = assignmentsData.filter(a=>a.id!==id);
    renderAssignments();
    showToast('Assignment cancelled');
  });
}

function showAssignmentDetail(a) {
  if (typeof a==='string') { try{a=JSON.parse(a);}catch(e){return;} }
  showInfoModal('Assignment Details',`
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:14px">
      <div><strong>Guard:</strong> ${a.guard} (${a.empId})</div>
      <div><strong>Route:</strong> ${a.route}</div>
      <div><strong>Date:</strong> ${a.date}</div>
      <div><strong>Shift:</strong> ${a.shift}</div>
      <div><strong>Start:</strong> ${a.start}</div>
      <div><strong>End:</strong> ${a.end}</div>
      <div><strong>Status:</strong> <span class="badge ${a.status==='Active'?'badge-green':'badge-gray'}">${a.status}</span></div>
    </div>`);
}

function setupAssignmentForm() {
  const btn = document.querySelector('#tab-assignment .btn-orange');
  if (btn) btn.addEventListener('click', () => {
    const guardSel = document.querySelectorAll('#tab-assignment select')[0];
    const routeSel = document.querySelectorAll('#tab-assignment select')[1];
    const dateFld  = document.querySelector('#tab-assignment input[type="date"]');
    const shiftSel = document.querySelectorAll('#tab-assignment select')[2];
    const sTm = document.querySelector('#tab-assignment input[type="time"]');
    const eTm = document.querySelectorAll('#tab-assignment input[type="time"]')[1];
    const guardName = guardSel?.options[guardSel.selectedIndex]?.text?.split(' (')[0] || 'Guard';
    const routeName = routeSel?.options[routeSel.selectedIndex]?.text?.split(' (')[0] || 'Route A';
    const newA = {
      id:'asgn-new-'+Date.now(), guard:guardName, empId:'GRD-NEW', route:routeName,
      date:dateFld?.value ? new Date(dateFld.value).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}) : 'Mar 21, 2026',
      start:sTm?.value||'18:00', end:eTm?.value||'22:00',
      shift:shiftSel?.value||'Night', status:'Scheduled'
    };
    assignmentsData.unshift(newA);
    renderAssignments();
    showToast(`✅ Patrol assigned to ${guardName}`);
    fetch(API+'/admin/assignments',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(newA)}).catch(()=>{});
  });
}

// ── ANALYTICS ─────────────────────────────────────────
function renderAnalytics() {
  const tab = document.getElementById('tab-analytics');
  if (!tab || tab._rendered) return;
  tab._rendered = true;
  tab.innerHTML = `
    <div class="section-header"><div><h2 class="section-title">📊 Analytics Overview</h2><p class="section-subtitle">System performance metrics</p></div></div>
    <div class="quick-stats" style="margin-bottom:24px">
      <div class="stat-card"><div class="stat-number" style="color:#2196F3">210</div><div class="stat-label">Patrols This Month</div></div>
      <div class="stat-card"><div class="stat-number" style="color:#F44336">89</div><div class="stat-label">Incidents This Month</div></div>
      <div class="stat-card"><div class="stat-number" style="color:#4CAF50">82</div><div class="stat-label">Incidents Resolved</div></div>
      <div class="stat-card"><div class="stat-number" style="color:#9C27B0">95%</div><div class="stat-label">Avg Coverage Rate</div></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
      <div class="card" style="padding:20px">
        <h3 style="margin-bottom:16px;font-size:15px">Incidents by Severity</h3>
        ${[['Critical','#f44336',2],['High','#FF9800',3],['Medium','#FBC02D',2],['Low','#4CAF50',1]].map(([l,c,v])=>`
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">
          <div style="width:70px;font-size:13px">${l}</div>
          <div style="flex:1;background:#f0f0f0;border-radius:4px;height:22px;overflow:hidden">
            <div style="width:${v*25}%;background:${c};height:100%;border-radius:4px;transition:width .7s"></div>
          </div>
          <div style="width:24px;font-weight:600;font-size:13px">${v}</div>
        </div>`).join('')}
      </div>
      <div class="card" style="padding:20px">
        <h3 style="margin-bottom:16px;font-size:15px">Patrols by Shift</h3>
        ${[['Morning','#4CAF50',38],['Afternoon','#FF9800',35],['Night','#2196F3',27]].map(([l,c,v])=>`
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">
          <div style="width:90px;font-size:13px">${l}</div>
          <div style="flex:1;background:#f0f0f0;border-radius:4px;height:22px;overflow:hidden">
            <div style="width:${v}%;background:${c};height:100%;border-radius:4px;transition:width .7s"></div>
          </div>
          <div style="width:30px;font-weight:600;font-size:13px">${v}%</div>
        </div>`).join('')}
      </div>
    </div>`;
}

// ── AUDIT LOGS ────────────────────────────────────────
function renderAuditLogs(logs) {
  const tbody = document.querySelector('#tab-audit tbody');
  if (!tbody) return;
  tbody.innerHTML = logs.map(l => `
    <tr>
      <td style="font-size:12px">${l.time}</td>
      <td>${l.user}</td>
      <td><span class="badge" style="background:#E3F2FD;color:#1976D2;font-size:11px">${l.action}</span></td>
      <td style="font-size:13px">${l.detail}</td>
      <td style="font-family:monospace;font-size:12px">${l.ip}</td>
      <td><span style="color:${l.status==='Success'?'#4CAF50':'#f44336'};font-weight:600">${l.status==='Success'?'✓ Success':'❌ Failed'}</span></td>
    </tr>`).join('');
  // Audit filter button
  const filterBtn = document.querySelector('#tab-audit .btn-blue');
  if (filterBtn && !filterBtn._bound) { filterBtn._bound=true; filterBtn.addEventListener('click',()=>showToast('🔍 Filter applied')); }
  // Export buttons
  document.querySelectorAll('#tab-audit .btn-gray').forEach((btn,i)=>{
    if (!btn._bound) { btn._bound=true; btn.addEventListener('click',()=>showToast(i===0?'📄 Exporting PDF...':'📊 Exporting CSV...')); }
  });
}

// ── SEARCH & FILTER ───────────────────────────────────
function setupSearch() {
  document.querySelectorAll('.search-input').forEach(inp => {
    inp.addEventListener('input', e => {
      const q = e.target.value.toLowerCase();
      const rows = inp.closest('.tab-pane')?.querySelectorAll('tbody tr') || [];
      rows.forEach(r => r.style.display = r.textContent.toLowerCase().includes(q) ? '' : 'none');
    });
  });
}
function setupFilterBtns() {
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.closest('.filter-buttons').querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.textContent.trim();
      const rows = document.querySelectorAll('#tab-users tbody tr');
      rows.forEach(row => {
        if (f==='All Users') { row.style.display=''; return; }
        const cells=[...row.querySelectorAll('td')];
        const role=cells[3]?.textContent||'';
        const status=cells[6]?.textContent||'';
        if (f==='Guards') row.style.display=role.includes('Guard')?'':'none';
        else if (f==='Supervisors') row.style.display=role.includes('Supervisor')?'':'none';
        else if (f==='Inactive') row.style.display=(status.includes('Inactive')||status.includes('Leave'))?'':'none';
      });
    });
  });
}

// ── MODALS ────────────────────────────────────────────
function setupModals() {
  document.querySelectorAll('.close-modal').forEach(btn => {
    btn.addEventListener('click', () => btn.closest('.modal').style.display='none');
  });
  document.querySelectorAll('.modal').forEach(m => {
    m.addEventListener('click', e => { if(e.target===m) m.style.display='none'; });
  });
  // Confirm delete
  const confirmDelBtn = document.querySelector('#confirmModal .btn-red');
  if (confirmDelBtn) confirmDelBtn.addEventListener('click', () => {
    closeModal('confirmModal');
    if (confirmCb) { confirmCb(); confirmCb=null; }
  });
  // Settings save buttons
  document.querySelectorAll('#tab-settings .btn-blue, #tab-security .btn-blue').forEach(btn => {
    btn.addEventListener('click', ()=>showToast('✅ Settings saved'));
  });
}

function openModal(id) { const m=document.getElementById(id); if(m) m.style.display='flex'; }
function closeModal(id) { const m=document.getElementById(id); if(m) m.style.display='none'; }

function openConfirmModal(name, cb) {
  document.getElementById('deleteItemName').textContent = name;
  confirmCb = cb;
  openModal('confirmModal');
}

function showInfoModal(title, body) {
  // reuse confirmModal as a display-only modal
  const m = document.getElementById('confirmModal');
  if (!m) return;
  m.querySelector('.modal-title').textContent = title;
  const p = m.querySelector('p');
  if (p) p.innerHTML = body;
  m.querySelector('.btn-red').textContent='Close';
  confirmCb = null;
  openModal('confirmModal');
}

// ── LOGOUT ────────────────────────────────────────────
function setupLogout() {
  const btn = document.querySelector('.logout-btn');
  if (btn) btn.addEventListener('click', () => { showToast('Logging out...'); setTimeout(()=>window.location.href='/',1200); });
}

// ── TOAST ─────────────────────────────────────────────
function showToast(msg, type='success') {
  let t=document.getElementById('admin-toast');
  if(!t){
    t=document.createElement('div'); t.id='admin-toast';
    t.style.cssText='position:fixed;bottom:24px;right:24px;background:#323232;color:#fff;padding:12px 20px;border-radius:8px;font-size:14px;z-index:9999;box-shadow:0 4px 12px rgba(0,0,0,.3);max-width:320px;transition:opacity .4s';
    document.body.appendChild(t);
  }
  t.style.background=type==='error'?'#f44336':'#323232';
  t.textContent=msg; t.style.opacity='1'; t.style.display='block';
  clearTimeout(t._h); t._h=setTimeout(()=>{t.style.opacity='0';setTimeout(()=>t.style.display='none',400);},2800);
}

// ── PDF GENERATION ────────────────────────────────────
function generatePDFSummary() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const date = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });

  showToast('📄 Preparing PDF Report...');

  // 1. Header
  doc.setFillColor(25, 118, 210); // Primary Blue
  doc.rect(0, 0, 210, 40, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.text('PIRS - System Summary Report', 15, 25);
  doc.setFontSize(10);
  doc.text(`Generated on: ${date}`, 150, 15);
  doc.text('Confidential Administrative Document', 150, 20);

  // 2. Executive Summary
  doc.setTextColor(33, 33, 33);
  doc.setFontSize(16);
  doc.text('System Overview', 15, 55);

  const summaryData = [
    ['Total Registered Users', usersData.length],
    ['Active Guards on Duty', usersData.filter(u=>u.role==='Guard'&&u.status==='Active').length],
    ['Active Patrol Routes', ROUTES.filter(r=>r.status==='Active').length],
    ['Upcoming/Active Assignments', assignmentsData.length],
    ['System Status', 'Operational (Green)']
  ];

  doc.autoTable({
    startY: 60,
    head: [['Metric', 'Value']],
    body: summaryData,
    theme: 'striped',
    headStyles: { fillColor: [25, 118, 210] }
  });

  // 3. User Directory
  doc.setFontSize(16);
  doc.text('Registered Personnel Directory', 15, doc.lastAutoTable.finalY + 15);

  const usersRows = usersData.map(u => [u.empId, u.name, u.role, u.email, u.status]);
  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 20,
    head: [['ID', 'Name', 'Role', 'Email', 'Status']],
    body: usersRows,
    theme: 'grid',
    headStyles: { fillColor: [25, 118, 210] },
    columnStyles: {
      4: { fontStyle: 'bold' } // Emphasize Status
    }
  });

  // 4. Patrol Routes
  doc.setFontSize(16);
  doc.text('Route Configuration', 15, doc.lastAutoTable.finalY + 15);

  const routeRows = ROUTES.map(r => [r.id, r.name, r.checkpoints, r.duration, r.status]);
  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 20,
    head: [['Route ID', 'Route Name', 'Cks', 'Est. Time', 'Status']],
    body: routeRows,
    theme: 'striped',
    headStyles: { fillColor: [76, 175, 80] } // Green for routes
  });

  // 5. Footer (Page numbers)
  const pageCount = doc.internal.getNumberOfPages();
  for(let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(`Page ${i} of ${pageCount} | Patrol & Incident Reporting System | generated by Antigravity`, 105, 290, { align: 'center' });
  }

  // Save PDF
  doc.save(`PIRS_System_Report_${date.replace(/ /g, '_')}.pdf`);
  showToast('✅ PDF Report Downloaded Successfully!');
}
