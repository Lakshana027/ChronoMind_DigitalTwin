import { API } from './api.js';

export const renderDashboardView = async (container) => {
  container.innerHTML = `
    <div class="space-y-8 animate-fade-in">
      <!-- Welcome Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="font-display font-extrabold text-3xl text-white tracking-tight" id="dash-welcome">Welcome to ChronoMind</h1>
          <p class="text-sm text-slate-400">Configure your digital twin, manage knowledge nodes, and review analytics.</p>
        </div>
        <div class="flex items-center gap-3">
          <a href="#/chat" class="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-600/10 hover:scale-[1.01] active:scale-95 transition-all">
            <i data-lucide="message-square" class="w-4 h-4"></i> Chat With Twin
          </a>
          <a href="#/library" class="px-5 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white text-sm font-semibold rounded-xl flex items-center gap-2 transition-all">
            <i data-lucide="upload-cloud" class="w-4 h-4 text-indigo-400"></i> Add Knowledge
          </a>
        </div>
      </div>

      <!-- Quick Metrics Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <!-- Metric Card 1 -->
        <div class="glass-card rounded-2xl p-6 border border-white/10 flex items-center justify-between">
          <div class="space-y-1">
            <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Knowledge Nodes</span>
            <h3 class="text-3xl font-extrabold text-white" id="stat-docs">0</h3>
            <span class="text-[10px] text-indigo-400 flex items-center gap-1 font-medium mt-1">
              <i data-lucide="arrow-up" class="w-3 h-3"></i> Document libraries
            </span>
          </div>
          <div class="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 text-indigo-400">
            <i data-lucide="file-text" class="w-6 h-6"></i>
          </div>
        </div>

        <!-- Metric Card 2 -->
        <div class="glass-card rounded-2xl p-6 border border-white/10 flex items-center justify-between">
          <div class="space-y-1">
            <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Total Chats</span>
            <h3 class="text-3xl font-extrabold text-white" id="stat-chats">0</h3>
            <span class="text-[10px] text-indigo-400 flex items-center gap-1 font-medium mt-1">
              <i data-lucide="trending-up" class="w-3 h-3"></i> Queries logged
            </span>
          </div>
          <div class="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center border border-purple-500/20 text-purple-400">
            <i data-lucide="messages-square" class="w-6 h-6"></i>
          </div>
        </div>

        <!-- Metric Card 3 -->
        <div class="glass-card rounded-2xl p-6 border border-white/10 flex items-center justify-between">
          <div class="space-y-1">
            <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Avg Confidence</span>
            <h3 class="text-3xl font-extrabold text-white" id="stat-accuracy">100%</h3>
            <span class="text-[10px] text-green-400 flex items-center gap-1 font-medium mt-1">
              <i data-lucide="check-circle-2" class="w-3 h-3"></i> RAG match index
            </span>
          </div>
          <div class="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 text-emerald-400">
            <i data-lucide="badge-check" class="w-6 h-6"></i>
          </div>
        </div>

        <!-- Metric Card 4 -->
        <div class="glass-card rounded-2xl p-6 border border-white/10 flex items-center justify-between">
          <div class="space-y-1">
            <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Training Status</span>
            <h3 class="text-lg font-bold text-white flex items-center gap-2 mt-1.5" id="stat-training">
              <span class="w-2.5 h-2.5 rounded-full bg-yellow-500 animate-pulse inline-block"></span> Processing
            </h3>
            <span class="text-[10px] text-slate-500 block">Digital Twin model</span>
          </div>
          <div class="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20 text-amber-400" id="train-trigger-badge">
            <i data-lucide="cpu" class="w-6 h-6"></i>
          </div>
        </div>
      </div>

      <!-- Main Layout Sub-grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Chart Section -->
        <div class="lg:col-span-2 glass-card rounded-3xl p-6 border border-white/10 flex flex-col">
          <div class="flex justify-between items-center mb-6">
            <div>
              <h3 class="font-display font-bold text-lg text-white">Daily Conversations</h3>
              <p class="text-xs text-slate-400">Track inquiries received by your AI digital twin model.</p>
            </div>
            <a href="#/analytics" class="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1">
              Analytics Reports <i data-lucide="arrow-right" class="w-3 h-3"></i>
            </a>
          </div>
          <div class="h-64 relative flex-1">
            <canvas id="dashboard-chat-chart"></canvas>
          </div>
        </div>

        <!-- Digital Twin Profile Card Preview -->
        <div class="glass-card rounded-3xl p-6 border border-white/10 flex flex-col justify-between">
          <div class="space-y-5">
            <h3 class="font-display font-bold text-lg text-white mb-2">My Digital Twin Card</h3>
            
            <div class="flex flex-col items-center text-center pb-4 border-b border-white/5">
              <div class="w-20 h-20 rounded-full bg-indigo-600/20 border border-indigo-500/40 overflow-hidden flex items-center justify-center shadow-lg relative mb-3" id="dash-avatar-wrapper">
                <i data-lucide="user" class="w-10 h-10 text-indigo-400"></i>
              </div>
              <h4 class="font-display font-bold text-lg text-white" id="dash-profile-name">Twin User</h4>
              <span class="text-xs text-indigo-400 font-medium" id="dash-profile-job">Digital Creator</span>
            </div>

            <div class="space-y-3 text-xs">
              <div class="flex justify-between">
                <span class="text-slate-400">Personality Style:</span>
                <span class="text-slate-200 font-semibold" id="dash-profile-personality">Empathetic & Precise</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-400">Voice Synthesis:</span>
                <span class="text-slate-200 font-semibold flex items-center gap-1"><span class="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span> Active</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-400">Shared Access:</span>
                <span class="text-slate-200 font-semibold hover:text-indigo-400 cursor-pointer flex items-center gap-1" id="dash-share-trigger">
                  <i data-lucide="external-link" class="w-3 h-3"></i> Public URL
                </span>
              </div>
            </div>
          </div>

          <a href="#/my-twin" class="w-full text-center py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-semibold text-white transition-all mt-6">
            Configure Twin Settings
          </a>
        </div>
      </div>
    </div>
  `;

  try {
    window.showSpinner(true);
    // Populate user profile info from storage
    const userString = localStorage.getItem('chronomind_user');
    if (userString) {
      const userObj = JSON.parse(userString);
      document.getElementById('dash-welcome').innerText = `Welcome to ChronoMind, ${userObj.name}!`;
    }

    // Call API to fetch live analytics metrics
    const data = await API.analytics.getUserAnalytics();
    
    // Bind stats metrics values
    document.getElementById('stat-docs').innerText = data.metrics.totalDocs;
    document.getElementById('stat-chats').innerText = data.metrics.totalConversations;
    document.getElementById('stat-accuracy').innerText = `${data.metrics.averageConfidence}%`;
    
    // Status text format
    const statusText = document.getElementById('stat-training');
    if (data.metrics.totalDocs > 0) {
      statusText.innerHTML = `<span class="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span> Completed`;
    } else {
      statusText.innerHTML = `<span class="w-2.5 h-2.5 rounded-full bg-yellow-500 animate-pulse inline-block"></span> Pending`;
    }

    // Bind twin details
    const fullProfile = await API.auth.getProfile();
    const user = fullProfile.user;
    
    document.getElementById('dash-profile-name').innerText = user.name || 'Twin Owner';
    document.getElementById('dash-profile-job').innerText = user.occupation || 'Digital Creator';
    document.getElementById('dash-profile-personality').innerText = user.personality || 'Empathetic & Precise';

    // Avatar profile picture logic
    const avatarWrapper = document.getElementById('dash-avatar-wrapper');
    if (user.profileImage) {
      avatarWrapper.innerHTML = `<img src="${user.profileImage}" alt="avatar" class="w-full h-full object-cover">`;
    }

    // Bind public share modal triggers
    const triggerShare = () => {
      window.openShareModal(user.id || user._id);
    };
    document.getElementById('dash-share-trigger').addEventListener('click', triggerShare);

    // Initialize the line chart
    const ctx = document.getElementById('dashboard-chat-chart').getContext('2d');
    
    const chartColor = document.documentElement.classList.contains('light-mode') ? '#4f46e5' : '#6366f1';
    const gridColor = document.documentElement.classList.contains('light-mode') ? '#e2e8f0' : 'rgba(255, 255, 255, 0.05)';
    const labelColor = document.documentElement.classList.contains('light-mode') ? '#475569' : '#94a3b8';

    new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Conversations Logged',
          data: data.charts.dailyConversations,
          borderColor: chartColor,
          backgroundColor: 'rgba(99, 102, 241, 0.1)',
          fill: true,
          tension: 0.4,
          borderWidth: 2.5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            grid: { color: gridColor },
            ticks: { color: labelColor }
          },
          y: {
            grid: { color: gridColor },
            ticks: { 
              color: labelColor,
              stepSize: 1
            },
            min: 0
          }
        }
      }
    });

    lucide.createIcons();
  } catch (err) {
    window.showToast(err.message, 'error');
  } finally {
    window.showSpinner(false);
  }
};
