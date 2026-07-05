import { renderLoginView, renderRegisterView, renderForgotPasswordView } from './auth.js';
import { renderDashboardView } from './dashboard.js';
import { renderTwinView } from './twin.js';
import { renderLibraryView } from './library.js';
import { renderChatView } from './chat.js';
import { renderAnalyticsView } from './analytics.js';
import { renderAdminView } from './admin.js';
import { API } from './api.js';

// --- GLOBAL NOTIFICATION STORE ---
let notificationList = [
  { id: 1, title: 'Upload Successful', text: 'Preserved knowledge documentation added successfully.', date: new Date() },
  { id: 2, title: 'Twin Ready', text: 'Your AI digital twin has compiled model weights.', date: new Date(Date.now() - 3600000) }
];

// --- CORE APPLICATION SPA ROUTER ---
const routes = {
  // Public Routes
  '#/': renderHome,
  '#/about': renderAbout,
  '#/features': renderFeatures,
  '#/how-it-works': renderHowItWorks,
  '#/contact': renderContact,
  
  // Auth Routes
  '#/login': renderLogin,
  '#/register': renderRegister,
  '#/forgot-password': renderForgotPassword,

  // Member Dashboard Routes
  '#/dashboard': renderDashboard,
  '#/my-twin': renderTwin,
  '#/library': renderLibrary,
  '#/chat': renderChat,
  '#/analytics': renderAnalytics,
  '#/notifications': renderNotifications,
  '#/settings': renderSettings,
  '#/admin': renderAdmin
};

// Route controller switcher
async function handleRouting() {
  const hash = window.location.hash || '#/';
  
  // Close any open drawers
  document.getElementById('search-results-dropdown').classList.add('hidden');

  // Handle dynamic routing pattern e.g., #/public-twin/6659c0...
  if (hash.startsWith('#/public-twin/')) {
    const publicTwinId = hash.replace('#/public-twin/', '');
    renderPublicTwinChat(publicTwinId);
    return;
  }

  const renderer = routes[hash] || renderNotFound;
  const isAuthRoute = ['#/login', '#/register', '#/forgot-password'].includes(hash);
  const isPublicRoute = ['#/', '#/about', '#/features', '#/how-it-works', '#/contact'].includes(hash);
  
  const token = localStorage.getItem('chronomind_token');

  // Route protection rules
  if (!token && !isPublicRoute && !isAuthRoute) {
    window.location.hash = '#/login';
    return;
  }

  if (token && isAuthRoute) {
    window.location.hash = '#/dashboard';
    return;
  }

  // Adjust container view layouts
  const publicLayout = document.getElementById('public-layout');
  const memberLayout = document.getElementById('member-layout');
  const publicHeader = document.getElementById('public-header');

  if (!token || isPublicRoute) {
    memberLayout.classList.add('hidden');
    publicLayout.classList.remove('hidden');
    publicHeader.classList.remove('hidden');
    
    const container = document.getElementById('public-view-container');
    container.innerHTML = '';
    renderer(container);
  } else {
    publicLayout.classList.add('hidden');
    publicHeader.classList.add('hidden');
    memberLayout.classList.remove('hidden');
    
    // Highlight sidebar active link
    updateActiveSidebarLink(hash);

    const container = document.getElementById('view-container');
    container.innerHTML = `<div class="skeleton h-96 w-full"></div>`;
    
    try {
      await renderer(container);
    } catch (err) {
      container.innerHTML = `
        <div class="glass-card rounded-2xl p-8 text-center border border-red-500/10">
          <i data-lucide="alert-triangle" class="w-12 h-12 text-red-500 mx-auto mb-4"></i>
          <h3 class="font-display font-bold text-lg text-white">View Rendering Failed</h3>
          <p class="text-sm text-slate-400 mt-2">${err.message}</p>
          <a href="#/dashboard" class="mt-4 inline-block px-4 py-2 bg-indigo-600 rounded-xl text-xs font-semibold text-white">Back to Dashboard</a>
        </div>
      `;
      lucide.createIcons();
    }
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Sidebar links highlight
function updateActiveSidebarLink(hash) {
  document.querySelectorAll('.sidebar-link').forEach(el => {
    el.classList.remove('bg-indigo-600/10', 'text-indigo-400', 'border-l-2', 'border-indigo-500');
  });

  const activeId = hash === '#/dashboard' ? 'nav-dashboard' 
                 : hash === '#/my-twin' ? 'nav-my-twin'
                 : hash === '#/library' ? 'nav-library'
                 : hash === '#/chat' ? 'nav-chat'
                 : hash === '#/analytics' ? 'nav-analytics'
                 : hash === '#/notifications' ? 'nav-notifications'
                 : hash === '#/settings' ? 'nav-settings'
                 : hash === '#/admin' ? 'nav-admin' : null;

  if (activeId) {
    const activeLink = document.getElementById(activeId);
    if (activeLink) {
      activeLink.classList.add('bg-indigo-600/10', 'text-indigo-400', 'border-l-2', 'border-indigo-500');
    }
  }
}

// --- STATE MANAGEMENT AND HELPER CONTROLLERS ---

// Sync User session header profiles
window.updateUserSessionState = () => {
  const token = localStorage.getItem('chronomind_token');
  const userStr = localStorage.getItem('chronomind_user');
  
  if (token && userStr) {
    const user = JSON.parse(userStr);
    
    document.getElementById('sidebar-user-name').innerText = user.name || 'Twin Owner';
    document.getElementById('sidebar-user-role').innerText = user.isAdmin ? 'System Admin' : 'Twin Owner';
    
    // Toggle Admin navigation
    const adminNav = document.getElementById('admin-nav-section');
    if (user.isAdmin) {
      adminNav.classList.remove('hidden');
    } else {
      adminNav.classList.add('hidden');
    }

    const avatarBox = document.getElementById('sidebar-avatar-container');
    if (user.profileImage) {
      avatarBox.innerHTML = `<img src="${user.profileImage}" alt="avatar" class="w-full h-full object-cover">`;
    } else {
      avatarBox.innerHTML = `<i data-lucide="user" class="w-5 h-5 text-indigo-400"></i>`;
      lucide.createIcons();
    }
    
    // Update Notification Badges
    const badge = document.getElementById('nav-badge');
    const bellBadge = document.getElementById('bell-badge');
    if (notificationList.length > 0) {
      badge.classList.remove('hidden');
      bellBadge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
      bellBadge.classList.add('hidden');
    }
  }
};

// Global spinner controller
window.showSpinner = (show) => {
  const spinner = document.getElementById('global-spinner');
  if (show) {
    spinner.classList.remove('hidden');
  } else {
    spinner.classList.add('hidden');
  }
};

// Global toast alert systems
window.showToast = (message, type = 'success') => {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const id = Date.now();
  const icon = type === 'success' ? 'check-circle' : type === 'error' ? 'alert-octagon' : type === 'warning' ? 'alert-triangle' : 'info';
  const color = type === 'success' ? 'border-emerald-500/20 text-emerald-400 bg-emerald-950/80' : type === 'error' ? 'border-red-500/20 text-red-400 bg-red-950/80' : type === 'warning' ? 'border-amber-500/20 text-amber-400 bg-amber-950/80' : 'border-indigo-500/20 text-indigo-400 bg-indigo-950/80';

  const toastHtml = `
    <div id="toast-${id}" class="glass-card flex items-center gap-3 px-4 py-3 rounded-2xl border text-sm max-w-sm pointer-events-auto shadow-2xl transition-all duration-300 transform translate-y-2 opacity-0 ${color}">
      <i data-lucide="${icon}" class="w-5 h-5 shrink-0"></i>
      <span class="font-medium">${message}</span>
    </div>
  `;

  container.insertAdjacentHTML('beforeend', toastHtml);
  lucide.createIcons();

  const toastEl = document.getElementById(`toast-${id}`);
  setTimeout(() => {
    toastEl.classList.remove('translate-y-2', 'opacity-0');
  }, 10);

  // Remove toast
  setTimeout(() => {
    toastEl.classList.add('translate-y-[-10px]', 'opacity-0');
    setTimeout(() => toastEl.remove(), 300);
  }, 4000);
};

// Global sharing modal triggers
window.openShareModal = (userId) => {
  const modal = document.getElementById('share-modal');
  const input = document.getElementById('share-link-input');
  
  const link = `${window.location.origin}/#/public-twin/${userId}`;
  input.value = link;
  
  modal.classList.remove('hidden');
  lucide.createIcons();
};

document.getElementById('close-share-modal').addEventListener('click', () => {
  document.getElementById('share-modal').classList.add('hidden');
});

document.getElementById('copy-share-link').addEventListener('click', () => {
  const input = document.getElementById('share-link-input');
  input.select();
  navigator.clipboard.writeText(input.value);
  window.showToast('Twin URL link copied to clipboard!', 'success');
});

// Bind Theme changes
const applyTheme = (theme) => {
  const html = document.documentElement;
  if (theme === 'light') {
    html.classList.remove('dark-mode');
    html.classList.add('light-mode');
    localStorage.setItem('chronomind_theme', 'light');
  } else {
    html.classList.remove('light-mode');
    html.classList.add('dark-mode');
    localStorage.setItem('chronomind_theme', 'dark');
  }
};

const setupThemeToggle = () => {
  const curTheme = localStorage.getItem('chronomind_theme') || 'dark';
  applyTheme(curTheme);

  ['theme-toggle', 'member-theme-toggle'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('click', () => {
        const active = document.documentElement.classList.contains('light-mode') ? 'dark' : 'light';
        applyTheme(active);
      });
    }
  });
};

// Bind Log Out
document.getElementById('logout-btn').addEventListener('click', () => {
  localStorage.removeItem('chronomind_token');
  localStorage.removeItem('chronomind_user');
  window.showToast('Logged out successfully.', 'info');
  window.location.hash = '#/';
  window.location.reload();
});

// Bind mobile sidebar toggle
document.getElementById('mobile-sidebar-toggle').addEventListener('click', () => {
  const sidebar = document.querySelector('aside');
  sidebar.classList.toggle('hidden');
  sidebar.classList.toggle('fixed');
  sidebar.classList.toggle('inset-y-0');
  sidebar.classList.toggle('left-0');
  sidebar.classList.toggle('z-50');
});

// --- RENDER STATIC PUBLIC PAGES ---

function renderHome(container) {
  container.innerHTML = `
    <!-- Hero Section -->
    <section class="max-w-7xl mx-auto px-6 py-20 text-center relative">
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none"></div>
      
      <div class="space-y-6 max-w-4xl mx-auto relative z-10">
        <span class="px-4 py-2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold uppercase tracking-widest rounded-full">
          Preserve Your Knowledge. Empower Your Digital Legacy.
        </span>
        <h1 class="font-display font-extrabold text-5xl md:text-7xl text-white tracking-tight leading-tight">
          Create Your AI-Powered <br><span class="bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-500 bg-clip-text text-transparent pulsing-glow">Human Digital Twin</span>
        </h1>
        <p class="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Build a virtual copy that learns your personal details, training notes, documents, and communication style. Remain available anytime, anywhere.
        </p>
        <div class="flex flex-col sm:flex-row justify-center items-center gap-4 pt-6">
          <a href="#/register" class="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/25 hover:scale-[1.02] active:scale-98 transition-all flex items-center justify-center gap-2 text-base">
            Get Started <i data-lucide="arrow-right" class="w-5 h-5"></i>
          </a>
          <a href="#/features" class="w-full sm:w-auto px-8 py-4 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold rounded-xl transition-all text-base">
            Explore Features
          </a>
        </div>
      </div>
    </section>

    <!-- Features Section Grid -->
    <section class="border-t border-white/5 py-24 bg-slate-950/20">
      <div class="max-w-7xl mx-auto px-6">
        <div class="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <h2 class="font-display font-extrabold text-3xl md:text-4xl text-white tracking-tight">Preserve Your Legacy With Advanced AI Modules</h2>
          <p class="text-slate-400 text-sm md:text-base">Explore the components that synthesize your memories, notes, documents, and communication tone into a virtual representation.</p>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <!-- Feature Card -->
          <div class="glass-card rounded-2xl p-6 border border-white/10 space-y-4 text-left">
            <div class="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shadow-lg shadow-indigo-500/5">
              <i data-lucide="cpu" class="w-6 h-6"></i>
            </div>
            <h3 class="font-display font-bold text-lg text-white">Human Digital Twin</h3>
            <p class="text-xs text-slate-400 leading-relaxed">Synthesizes personal experiences, values, and occupations into an active neural avatar.</p>
          </div>
          <!-- Feature Card -->
          <div class="glass-card rounded-2xl p-6 border border-white/10 space-y-4 text-left">
            <div class="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center shadow-lg shadow-purple-500/5">
              <i data-lucide="messages-square" class="w-6 h-6"></i>
            </div>
            <h3 class="font-display font-bold text-lg text-white">AI Conversations</h3>
            <p class="text-xs text-slate-400 leading-relaxed">Adopt your exact tone, greetings structure, and vocabulary during conversational dialogs.</p>
          </div>
          <!-- Feature Card -->
          <div class="glass-card rounded-2xl p-6 border border-white/10 space-y-4 text-left">
            <div class="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shadow-lg shadow-amber-500/5">
              <i data-lucide="library" class="w-6 h-6"></i>
            </div>
            <h3 class="font-display font-bold text-lg text-white">Knowledge Preservation</h3>
            <p class="text-xs text-slate-400 leading-relaxed">Accepts and cleans PDF, Word, and text documents into structured vector searchable nodes.</p>
          </div>
          <!-- Feature Card -->
          <div class="glass-card rounded-2xl p-6 border border-white/10 space-y-4 text-left">
            <div class="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/5">
              <i data-lucide="mic" class="w-6 h-6"></i>
            </div>
            <h3 class="font-display font-bold text-lg text-white">Voice Interaction</h3>
            <p class="text-xs text-slate-400 leading-relaxed">Integrated browser Web Speech systems enabling speech queries and voice synthesis readouts.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- How ChronoMind Works Flowchart -->
    <section class="border-t border-white/5 py-24">
      <div class="max-w-7xl mx-auto px-6 text-center">
        <h2 class="font-display font-extrabold text-3xl text-white mb-16 tracking-tight">How ChronoMind Works</h2>
        <div class="grid grid-cols-1 md:grid-cols-5 gap-6 max-w-5xl mx-auto text-xs text-slate-300 font-semibold relative">
          
          <div class="glass-card rounded-2xl p-6 border border-white/10 flex flex-col items-center gap-3">
            <span class="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-bold shadow-md shadow-indigo-600/30">1</span>
            <span class="text-sm font-bold text-white">Create Account</span>
            <p class="text-[10px] text-slate-400 font-normal">Register and set up secure credentials</p>
          </div>
          
          <div class="flex items-center justify-center text-indigo-400/50 hidden md:flex"><i data-lucide="arrow-right" class="w-6 h-6"></i></div>
          
          <div class="glass-card rounded-2xl p-6 border border-white/10 flex flex-col items-center gap-3">
            <span class="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-bold shadow-md shadow-indigo-600/30">2</span>
            <span class="text-sm font-bold text-white">Complete Profile</span>
            <p class="text-[10px] text-slate-400 font-normal">Define biography, values, and skills</p>
          </div>
          
          <div class="flex items-center justify-center text-indigo-400/50 hidden md:flex"><i data-lucide="arrow-right" class="w-6 h-6"></i></div>
          
          <div class="glass-card rounded-2xl p-6 border border-white/10 flex flex-col items-center gap-3">
            <span class="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-bold shadow-md shadow-indigo-600/30">3</span>
            <span class="text-sm font-bold text-white">Upload Knowledge</span>
            <p class="text-[10px] text-slate-400 font-normal">Feed text files, PDF libraries, or notes</p>
          </div>
          
        </div>
      </div>
    </section>
  `;
  lucide.createIcons();
}

function renderAbout(container) {
  container.innerHTML = `
    <div class="max-w-4xl mx-auto px-6 py-20 space-y-8 animate-fade-in text-left">
      <h1 class="font-display font-extrabold text-4xl text-white tracking-tight">About ChronoMind</h1>
      <p class="text-slate-400 leading-relaxed text-base">
        ChronoMind represents a leap in knowledge preservation technology. Designed to serve as a digital vault, our system analyzes uploaded documents, transcripts, and biographical fields to build a virtual representation (a digital twin) of a human mind. 
      </p>
      <div class="glass-card rounded-3xl p-8 border border-white/10 space-y-4">
        <h3 class="font-display font-bold text-lg text-white">Our Core Mission</h3>
        <p class="text-xs text-slate-400 leading-relaxed">
          Our mission is to enable individuals, leaders, researchers, and creators to preserve their philosophies, knowledge, and style of interaction. Through embedding-based vector similarity architectures and advanced NLP models, we create active virtual avatars that carry on dialogues exactly as the original user would.
        </p>
      </div>
    </div>
  `;
  lucide.createIcons();
}

function renderFeatures(container) {
  container.innerHTML = `
    <div class="max-w-4xl mx-auto px-6 py-20 space-y-8 animate-fade-in text-left">
      <h1 class="font-display font-extrabold text-4xl text-white tracking-tight">System Features</h1>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="glass-card p-6 rounded-2xl border border-white/10 space-y-2">
          <h3 class="font-bold text-base text-indigo-400">Embedding-based Knowledge Search</h3>
          <p class="text-xs text-slate-400">Your twin scans thousands of document characters to answer questions with extreme factual compliance.</p>
        </div>
        <div class="glass-card p-6 rounded-2xl border border-white/10 space-y-2">
          <h3 class="font-bold text-base text-indigo-400">Voice Synthesis & Speech Recognition</h3>
          <p class="text-xs text-slate-400">Convert spoken prompts to textual context and listen to your twin's responses spoken aloud.</p>
        </div>
      </div>
    </div>
  `;
  lucide.createIcons();
}

function renderHowItWorks(container) {
  container.innerHTML = `
    <div class="max-w-4xl mx-auto px-6 py-20 space-y-8 animate-fade-in text-left">
      <h1 class="font-display font-extrabold text-4xl text-white tracking-tight">How It Works</h1>
      <p class="text-slate-400 leading-relaxed text-sm">
        ChronoMind leverages Retrieval-Augmented Generation (RAG). When files are uploaded, text content is parsed and indexed. During a chat dialogue, the system matches user keywords to identify context blocks and synthesizes answers formatted in the owner's defined communication tone.
      </p>
    </div>
  `;
  lucide.createIcons();
}

function renderContact(container) {
  container.innerHTML = `
    <div class="max-w-md w-full mx-auto my-12 px-6">
      <div class="glass-card rounded-3xl p-8 border border-white/10 text-left">
        <h2 class="font-display font-extrabold text-2xl text-white mb-2">Contact Us</h2>
        <p class="text-xs text-slate-400 mb-6">Have questions regarding digital twin legacies? Shoot us a message.</p>
        
        <form class="space-y-4" onsubmit="event.preventDefault(); window.showToast('Message sent successfully! We will contact you soon.', 'success');">
          <div>
            <label class="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Email</label>
            <input type="email" required placeholder="you@example.com" class="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-200 glass-input">
          </div>
          <div>
            <label class="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Message</label>
            <textarea required rows="4" placeholder="Write your details here..." class="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-200 glass-input resize-none"></textarea>
          </div>
          <button type="submit" class="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs shadow-lg transition-all">Send Message</button>
        </form>
      </div>
    </div>
  `;
  lucide.createIcons();
}

// --- RENDERING AUTH ENTRIES ---
function renderLogin(container) { renderLoginView(container); }
function renderRegister(container) { renderRegisterView(container); }
function renderForgotPassword(container) { renderForgotPasswordView(container); }

// --- RENDERING MEMBER VIEWS ---
async function renderDashboard(container) { await renderDashboardView(container); }
async function renderTwin(container) { await renderTwinView(container); }
async function renderLibrary(container) { await renderLibraryView(container); }
async function renderChat(container) { await renderChatView(container, null); }
async function renderAnalytics(container) { await renderAnalyticsView(container); }

// Render notifications view
function renderNotifications(container) {
  container.innerHTML = `
    <div class="max-w-2xl mx-auto space-y-6 animate-fade-in text-left">
      <div class="flex justify-between items-center mb-2">
        <div>
          <h1 class="font-display font-extrabold text-3xl text-white">Notifications Center</h1>
          <p class="text-sm text-slate-400">Review system activities, upload histories, and logs alerts.</p>
        </div>
        <button id="clear-notifications-btn" class="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white text-xs font-semibold rounded-xl transition-all">
          Clear All
        </button>
      </div>

      <div class="space-y-4" id="notifications-list-container">
        <!-- Filled by JS -->
      </div>
    </div>
  `;

  const renderList = () => {
    const listDiv = document.getElementById('notifications-list-container');
    if (!listDiv) return;

    if (notificationList.length === 0) {
      listDiv.innerHTML = `
        <div class="glass-card rounded-2xl p-8 border border-white/5 text-center text-slate-500 text-sm">
          No notifications found. Active notifications will be displayed here.
        </div>
      `;
      return;
    }

    listDiv.innerHTML = notificationList.map(n => `
      <div class="glass-card rounded-2xl p-5 border border-white/10 flex gap-4 items-start relative overflow-hidden">
        <div class="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
          <i data-lucide="bell" class="w-5 h-5"></i>
        </div>
        <div class="space-y-1">
          <h3 class="font-display font-bold text-sm text-white">${n.title}</h3>
          <p class="text-xs text-slate-400">${n.text}</p>
          <span class="text-[10px] text-slate-500 block">${new Date(n.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>
    `).join('');
    
    lucide.createIcons();
  };

  document.getElementById('clear-notifications-btn').addEventListener('click', () => {
    notificationList = [];
    renderList();
    window.updateUserSessionState();
    window.showToast('Notifications cleared.', 'info');
  });

  renderList();
  lucide.createIcons();
}

// Render settings page
function renderSettings(container) {
  container.innerHTML = `
    <div class="max-w-2xl mx-auto space-y-8 animate-fade-in text-left">
      <div>
        <h1 class="font-display font-extrabold text-3xl text-white">System Settings</h1>
        <p class="text-sm text-slate-400">Configure global preferences, export data, and manage your account.</p>
      </div>

      <!-- Theme & Preferences -->
      <div class="glass-card rounded-3xl p-6 border border-white/10 space-y-6">
        <h3 class="font-display font-bold text-lg text-white">Global Preferences</h3>
        
        <div class="flex items-center justify-between py-2">
          <div>
            <span class="text-sm font-semibold text-white block">Theme Mode</span>
            <span class="text-xs text-slate-400">Toggle dark and light styles for the dashboard interface.</span>
          </div>
          <button id="settings-theme-toggle" class="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-xs font-semibold text-white transition-all">
            Toggle Theme
          </button>
        </div>

        <div class="flex items-center justify-between py-2 border-t border-white/5 pt-4">
          <div>
            <span class="text-sm font-semibold text-white block">Export Legacy Knowledge</span>
            <span class="text-xs text-slate-400">Download a full JSON backup of all biography and document records.</span>
          </div>
          <button id="settings-export-btn" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition-all">
            Export JSON
          </button>
        </div>
      </div>

      <!-- Account Settings -->
      <div class="glass-card rounded-3xl p-6 border border-white/10 space-y-6">
        <h3 class="font-display font-bold text-lg text-red-400">Danger Zone</h3>
        
        <div class="flex items-center justify-between py-2">
          <div>
            <span class="text-sm font-semibold text-white block">Reset Digital Twin</span>
            <span class="text-xs text-slate-400">Purges all uploaded documents and reset twin weights to zero.</span>
          </div>
          <button id="settings-reset-btn" class="px-4 py-2 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 rounded-xl text-xs font-semibold transition-all">
            Reset Twin
          </button>
        </div>

        <div class="flex items-center justify-between py-2 border-t border-white/5 pt-4">
          <div>
            <span class="text-sm font-semibold text-white block">Delete Account</span>
            <span class="text-xs text-slate-400">Permanently delete your user profile and all digital twin legacies.</span>
          </div>
          <button id="settings-delete-btn" class="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-semibold transition-all">
            Delete Account
          </button>
        </div>
      </div>
    </div>
  `;

  // Bind settings events
  document.getElementById('settings-theme-toggle').addEventListener('click', () => {
    const active = document.documentElement.classList.contains('light-mode') ? 'dark' : 'light';
    applyTheme(active);
    window.showToast('Theme updated.', 'info');
  });

  // Export JSON backups
  document.getElementById('settings-export-btn').addEventListener('click', async () => {
    try {
      window.showSpinner(true);
      const docs = await API.twins.getDocuments();
      const profile = await API.auth.getProfile();
      
      const backup = {
        exportedAt: new Date(),
        profile: profile.user,
        knowledgeBase: docs.documents
      };

      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ChronoMind_LegacyBackup_${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      window.showToast('Backup JSON downloaded successfully!', 'success');
    } catch (err) {
      window.showToast(err.message, 'error');
    } finally {
      window.showSpinner(false);
    }
  });

  // Reset Twin weights
  document.getElementById('settings-reset-btn').addEventListener('click', async () => {
    if (confirm('CAUTION: This will delete all files in your knowledge library. This action is irreversible! Proceed?')) {
      try {
        window.showSpinner(true);
        const docs = await API.twins.getDocuments();
        
        for (let doc of docs.documents) {
          await API.twins.deleteDocument(doc.id);
        }
        
        window.showToast('Digital twin context reset successfully.', 'success');
      } catch (err) {
        window.showToast(err.message, 'error');
      } finally {
        window.showSpinner(false);
      }
    }
  });

  // Delete Account
  document.getElementById('settings-delete-btn').addEventListener('click', async () => {
    if (confirm('WARNING: Deleting your account will remove everything from ChronoMind permanently. Are you absolutely sure?')) {
      try {
        window.showSpinner(true);
        const res = await API.auth.deleteAccount();
        window.showToast(res.message, 'success');
        
        localStorage.removeItem('chronomind_token');
        localStorage.removeItem('chronomind_user');
        window.location.hash = '#/';
        window.location.reload();
      } catch (err) {
        window.showToast(err.message, 'error');
      } finally {
        window.showSpinner(false);
      }
    }
  });

  lucide.createIcons();
}

async function renderAdmin(container) { await renderAdminView(container); }

// Render Public Visitor Chat view
async function renderPublicTwinChat(userId) {
  const publicLayout = document.getElementById('public-layout');
  const memberLayout = document.getElementById('member-layout');
  const publicHeader = document.getElementById('public-header');

  memberLayout.classList.add('hidden');
  publicLayout.classList.remove('hidden');
  publicHeader.classList.remove('hidden');

  const container = document.getElementById('public-view-container');
  container.innerHTML = `<div class="skeleton h-96 max-w-4xl mx-auto my-12"></div>`;

  try {
    await renderChatView(container, userId);
  } catch (err) {
    container.innerHTML = `
      <div class="max-w-md mx-auto my-12 px-6 text-center glass-card p-8 rounded-2xl border border-red-500/15">
        <h3 class="font-display font-bold text-lg text-white mb-2">Twin Profile Unavailable</h3>
        <p class="text-sm text-slate-400 mb-6">${err.message}</p>
        <a href="#/" class="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-semibold">Back to Home</a>
      </div>
    `;
  }
}

// 404 Route
function renderNotFound(container) {
  container.innerHTML = `
    <div class="max-w-md mx-auto my-20 px-6 text-center space-y-6 animate-fade-in">
      <h1 class="font-display font-extrabold text-7xl text-indigo-500 tracking-tight">404</h1>
      <h3 class="font-display font-bold text-xl text-white">Legacy Page Not Found</h3>
      <p class="text-xs text-slate-400">The route context you are requesting is missing or has expired.</p>
      <a href="#/" class="inline-block px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs shadow-lg transition-colors">Return Home</a>
    </div>
  `;
  lucide.createIcons();
}

// --- GLOBAL BINDINGS & SEARCH EXTENSIONS ---

const handleGlobalSearch = async () => {
  const query = document.getElementById('global-search').value.trim().toLowerCase();
  const dropdown = document.getElementById('search-results-dropdown');
  
  if (query.length < 2) {
    dropdown.classList.add('hidden');
    return;
  }

  try {
    const data = await API.twins.getDocuments();
    const docs = data.documents;

    const matched = docs.filter(d => d.title.toLowerCase().includes(query) || d.documentType.toLowerCase().includes(query));

    if (matched.length === 0) {
      dropdown.innerHTML = `<span class="text-xs text-slate-500">No matching documents found.</span>`;
    } else {
      dropdown.innerHTML = `
        <span class="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block mb-2">Matched Documents (${matched.length})</span>
        <div class="divide-y divide-white/5 text-xs text-slate-300">
          ${matched.map(d => `
            <a href="#/library" class="py-2 block hover:text-indigo-400 flex justify-between">
              <span class="font-semibold">${d.title}</span>
              <span class="text-[9px] uppercase font-bold text-slate-500 px-1 bg-white/5 rounded border border-white/5">${d.documentType}</span>
            </a>
          `).join('')}
        </div>
      `;
    }
    dropdown.classList.remove('hidden');
  } catch (err) {
    dropdown.classList.add('hidden');
  }
};

document.getElementById('global-search').addEventListener('input', handleGlobalSearch);

// Initialize system routing
window.addEventListener('hashchange', handleRouting);
window.addEventListener('load', () => {
  setupThemeToggle();
  handleRouting();
  window.updateUserSessionState();
});
