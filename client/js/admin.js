import { API } from './api.js';

export const renderAdminView = async (container) => {
  container.innerHTML = `
    <div class="space-y-8 animate-fade-in">
      <!-- Header -->
      <div>
        <h1 class="font-display font-extrabold text-3xl text-indigo-400 tracking-tight">System Supervision Console</h1>
        <p class="text-sm text-slate-400">Configure global parameters, manage active user twin contexts, and monitor log records.</p>
      </div>

      <!-- Quick stats grids -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div class="glass-card rounded-2xl p-6 border border-white/10 flex justify-between items-center">
          <div>
            <span class="text-xs text-slate-400 font-semibold block uppercase">Total Users</span>
            <h3 class="text-3xl font-extrabold text-white mt-1" id="admin-stat-users">0</h3>
          </div>
          <i data-lucide="users" class="w-8 h-8 text-indigo-400"></i>
        </div>
        <div class="glass-card rounded-2xl p-6 border border-white/10 flex justify-between items-center">
          <div>
            <span class="text-xs text-slate-400 font-semibold block uppercase">Active twins</span>
            <h3 class="text-3xl font-extrabold text-white mt-1" id="admin-stat-twins">0</h3>
          </div>
          <i data-lucide="cpu" class="w-8 h-8 text-purple-400"></i>
        </div>
        <div class="glass-card rounded-2xl p-6 border border-white/10 flex justify-between items-center">
          <div>
            <span class="text-xs text-slate-400 font-semibold block uppercase">Global Documents</span>
            <h3 class="text-3xl font-extrabold text-white mt-1" id="admin-stat-docs">0</h3>
          </div>
          <i data-lucide="files" class="w-8 h-8 text-amber-400"></i>
        </div>
        <div class="glass-card rounded-2xl p-6 border border-white/10 flex justify-between items-center">
          <div>
            <span class="text-xs text-slate-400 font-semibold block uppercase">Storage size</span>
            <h3 class="text-3xl font-extrabold text-white mt-1" id="admin-stat-storage">0 KB</h3>
          </div>
          <i data-lucide="database" class="w-8 h-8 text-emerald-400"></i>
        </div>
      </div>

      <!-- Admin Tabs -->
      <div class="border-b border-white/10 flex gap-6 text-sm">
        <button id="tab-btn-users" class="pb-3 border-b-2 border-indigo-500 font-semibold text-white px-2">Manage Users</button>
        <button id="tab-btn-docs" class="pb-3 border-b-2 border-transparent font-semibold text-slate-400 hover:text-white px-2">Manage Documents</button>
        <button id="tab-btn-logs" class="pb-3 border-b-2 border-transparent font-semibold text-slate-400 hover:text-white px-2">System Logs</button>
      </div>

      <!-- 1. Users Panel -->
      <div id="panel-users" class="glass-card rounded-3xl p-6 border border-white/10 space-y-4">
        <h3 class="font-display font-bold text-lg text-white">Registered Users Accounts</h3>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="border-b border-white/5 text-slate-400 uppercase tracking-wider font-semibold">
                <th class="py-3 px-4">Name</th>
                <th class="py-3 px-4">Email</th>
                <th class="py-3 px-4">Created On</th>
                <th class="py-3 px-4">Role</th>
                <th class="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody id="admin-users-table" class="divide-y divide-white/5 text-slate-300">
              <!-- JS filled -->
            </tbody>
          </table>
        </div>
      </div>

      <!-- 2. Documents Panel -->
      <div id="panel-docs" class="glass-card rounded-3xl p-6 border border-white/10 space-y-4 hidden">
        <h3 class="font-display font-bold text-lg text-white">Global Preservation Documents</h3>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="border-b border-white/5 text-slate-400 uppercase tracking-wider font-semibold">
                <th class="py-3 px-4">Document Title</th>
                <th class="py-3 px-4">Owner</th>
                <th class="py-3 px-4">Format</th>
                <th class="py-3 px-4">Length (Chars)</th>
                <th class="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody id="admin-docs-table" class="divide-y divide-white/5 text-slate-300">
              <!-- JS filled -->
            </tbody>
          </table>
        </div>
      </div>

      <!-- 3. Logs Panel -->
      <div id="panel-logs" class="glass-card rounded-3xl p-6 border border-white/10 space-y-4 hidden">
        <h3 class="font-display font-bold text-lg text-white">Real-Time System Logs</h3>
        <div class="divide-y divide-white/5 max-h-96 overflow-y-auto text-xs font-mono pr-2" id="admin-logs-list">
          <!-- JS filled -->
        </div>
      </div>

    </div>
  `;

  // Tabs navigation logic
  const tabs = {
    users: { btn: 'tab-btn-users', panel: 'panel-users' },
    docs: { btn: 'tab-btn-docs', panel: 'panel-docs' },
    logs: { btn: 'tab-btn-logs', panel: 'panel-logs' }
  };

  const switchTab = (activeKey) => {
    Object.keys(tabs).forEach(key => {
      const isCurrent = key === activeKey;
      const btn = document.getElementById(tabs[key].btn);
      const panel = document.getElementById(tabs[key].panel);
      
      if (isCurrent) {
        btn.className = 'pb-3 border-b-2 border-indigo-500 font-semibold text-white px-2';
        panel.classList.remove('hidden');
      } else {
        btn.className = 'pb-3 border-b-2 border-transparent font-semibold text-slate-400 hover:text-white px-2';
        panel.classList.add('hidden');
      }
    });
  };

  Object.keys(tabs).forEach(key => {
    document.getElementById(tabs[key].btn).addEventListener('click', () => switchTab(key));
  });

  // Load Admin Data
  const loadAdminMetrics = async () => {
    try {
      window.showSpinner(true);
      const dashboard = await API.admin.getDashboard();
      
      // Bind statistics counter cards
      document.getElementById('admin-stat-users').innerText = dashboard.stats.totalUsers;
      document.getElementById('admin-stat-twins').innerText = dashboard.stats.activeTwins;
      document.getElementById('admin-stat-docs').innerText = dashboard.stats.totalDocs;
      document.getElementById('admin-stat-storage').innerText = `${dashboard.stats.storageUsageKB} KB`;

      // 1. Populate Users Table
      const usersRes = await API.admin.getUsers();
      const usersTable = document.getElementById('admin-users-table');
      usersTable.innerHTML = usersRes.users.map(u => {
        const dateStr = new Date(u.createdAt).toLocaleDateString();
        const roleBadge = u.isAdmin 
          ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' 
          : 'bg-slate-500/10 text-slate-400 border border-slate-500/10';

        return `
          <tr class="hover:bg-white/[0.01]">
            <td class="py-3 px-4 font-bold text-white">${u.name}</td>
            <td class="py-3 px-4 text-slate-400">${u.email}</td>
            <td class="py-3 px-4 text-slate-400">${dateStr}</td>
            <td class="py-3 px-4">
              <span class="px-2.5 py-0.5 rounded text-[10px] uppercase font-bold ${roleBadge}">${u.isAdmin ? 'Admin' : 'User'}</span>
            </td>
            <td class="py-3 px-4 text-right space-x-2">
              <button class="px-2 py-1 bg-white/5 border border-white/10 text-[10px] font-bold rounded-lg hover:bg-indigo-600/20 hover:text-indigo-400 transition-colors toggle-role-btn" data-id="${u.id}">
                Toggle Role
              </button>
              <button class="p-1.5 rounded-lg border border-white/5 hover:bg-red-500/10 text-slate-400 hover:text-red-400 transition-colors purge-user-btn" data-id="${u.id}">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </td>
          </tr>
        `;
      }).join('');

      // 2. Populate Documents Table
      const docsRes = await API.admin.getDocuments();
      const docsTable = document.getElementById('admin-docs-table');
      docsTable.innerHTML = docsRes.documents.length === 0 
        ? `<tr><td colspan="5" class="text-center py-6 text-slate-500">No documents stored in the system.</td></tr>`
        : docsRes.documents.map(d => `
          <tr class="hover:bg-white/[0.01]">
            <td class="py-3 px-4 font-bold text-white">${d.title}</td>
            <td class="py-3 px-4 text-indigo-400 font-semibold">${d.ownerName} <span class="text-slate-500 font-normal">(${d.ownerEmail})</span></td>
            <td class="py-3 px-4"><span class="px-1.5 py-0.5 rounded bg-white/5 text-[9px] uppercase font-bold text-slate-300">${d.documentType}</span></td>
            <td class="py-3 px-4 text-slate-400">${d.contentLength.toLocaleString()}</td>
            <td class="py-3 px-4 text-right">
              <button class="p-1.5 rounded-lg border border-white/5 hover:bg-red-500/10 text-slate-400 hover:text-red-400 transition-colors delete-global-doc-btn" data-id="${d.id}">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </td>
          </tr>
        `).join('');

      // 3. Populate Logs list
      const logsList = document.getElementById('admin-logs-list');
      logsList.innerHTML = dashboard.recentLogs.length === 0
        ? `<div class="py-4 text-center text-slate-500">No activity logged yet.</div>`
        : dashboard.recentLogs.map(l => {
          const t = new Date(l.timestamp).toLocaleTimeString();
          const actionColor = l.action.includes('REGISTER') || l.action.includes('LOGIN') ? 'text-indigo-400' : l.action.includes('DELETE') || l.action.includes('PURG') ? 'text-red-400' : 'text-slate-300';
          return `
            <div class="py-2.5 flex items-center gap-3">
              <span class="text-slate-500 shrink-0">[${t}]</span>
              <span class="font-bold uppercase tracking-wider ${actionColor} shrink-0">${l.action}:</span>
              <span class="text-slate-400 truncate">${l.details}</span>
            </div>
          `;
        }).join('');

      // Attach Event triggers
      // A. Toggle Admin role
      document.querySelectorAll('.toggle-role-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
          const id = e.currentTarget.getAttribute('data-id');
          try {
            window.showSpinner(true);
            const res = await API.admin.toggleRole(id);
            window.showToast(res.message, 'success');
            loadAdminMetrics();
          } catch (err) {
            window.showToast(err.message, 'error');
          } finally {
            window.showSpinner(false);
          }
        });
      });

      // B. Purge User Account
      document.querySelectorAll('.purge-user-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
          const id = e.currentTarget.getAttribute('data-id');
          if (confirm('CAUTION: This will permanently delete this user account, their digital twin settings, and all uploaded documents! Proceed?')) {
            try {
              window.showSpinner(true);
              const res = await API.admin.deleteUser(id);
              window.showToast(res.message, 'success');
              loadAdminMetrics();
            } catch (err) {
              window.showToast(err.message, 'error');
            } finally {
              window.showSpinner(false);
            }
          }
        });
      });

      // C. Delete global documents
      document.querySelectorAll('.delete-global-doc-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
          const id = e.currentTarget.getAttribute('data-id');
          if (confirm('Delete this document from the system?')) {
            try {
              window.showSpinner(true);
              // Reuse twin document deletion API
              const res = await API.twins.deleteDocument(id);
              window.showToast(res.message, 'success');
              loadAdminMetrics();
            } catch (err) {
              window.showToast(err.message, 'error');
            } finally {
              window.showSpinner(false);
            }
          }
        });
      });

      lucide.createIcons();
    } catch (err) {
      window.showToast(err.message, 'error');
    } finally {
      window.showSpinner(false);
    }
  };

  await loadAdminMetrics();
  lucide.createIcons();
};
