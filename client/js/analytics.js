import { API } from './api.js';

export const renderAnalyticsView = async (container) => {
  container.innerHTML = `
    <div class="space-y-8 animate-fade-in">
      <!-- Header -->
      <div>
        <h1 class="font-display font-extrabold text-3xl text-white tracking-tight">AI Twin Analytics</h1>
        <p class="text-sm text-slate-400">Track dialogue volumes, knowledge library metrics, and response accuracy stats.</p>
      </div>

      <!-- Overview stats grid -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="glass-card rounded-2xl p-6 border border-white/10 text-center">
          <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Total Interactions</span>
          <h3 class="text-4xl font-extrabold text-white mt-2" id="anal-total-chats">0</h3>
          <span class="text-[10px] text-slate-500 block mt-1">Queries parsed by twin</span>
        </div>
        <div class="glass-card rounded-2xl p-6 border border-white/10 text-center">
          <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Words Preserved</span>
          <h3 class="text-4xl font-extrabold text-indigo-400 mt-2" id="anal-words">0</h3>
          <span class="text-[10px] text-slate-500 block mt-1">preservation library total</span>
        </div>
        <div class="glass-card rounded-2xl p-6 border border-white/10 text-center">
          <span class="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Average confidence</span>
          <h3 class="text-4xl font-extrabold text-emerald-400 mt-2" id="anal-accuracy">0%</h3>
          <span class="text-[10px] text-slate-500 block mt-1">Accuracy match score</span>
        </div>
      </div>

      <!-- Charts Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        <!-- Accuracy trend -->
        <div class="glass-card rounded-3xl p-6 border border-white/10 flex flex-col h-80">
          <h3 class="font-display font-bold text-base text-white mb-4">Response Match Confidence Trend</h3>
          <div class="relative flex-1 min-h-0">
            <canvas id="accuracy-trend-chart"></canvas>
          </div>
        </div>

        <!-- Topics doughnut -->
        <div class="glass-card rounded-3xl p-6 border border-white/10 flex flex-col h-80">
          <h3 class="font-display font-bold text-base text-white mb-4">Most Asked Topics (Category breakdown)</h3>
          <div class="relative flex-1 min-h-0 flex items-center justify-center">
            <canvas id="topics-doughnut-chart"></canvas>
          </div>
        </div>

      </div>

    </div>
  `;

  try {
    window.showSpinner(true);
    const data = await API.analytics.getUserAnalytics();
    
    // Bind stats values
    document.getElementById('anal-total-chats').innerText = data.metrics.totalConversations;
    document.getElementById('anal-words').innerText = data.charts.growth.wordsPreserved.toLocaleString();
    document.getElementById('anal-accuracy').innerText = `${data.metrics.averageConfidence}%`;

    const chartColor = document.documentElement.classList.contains('light-mode') ? '#4f46e5' : '#6366f1';
    const gridColor = document.documentElement.classList.contains('light-mode') ? '#e2e8f0' : 'rgba(255, 255, 255, 0.05)';
    const labelColor = document.documentElement.classList.contains('light-mode') ? '#475569' : '#94a3b8';

    // 1. Render Accuracy Line Chart
    const ctx1 = document.getElementById('accuracy-trend-chart').getContext('2d');
    new Chart(ctx1, {
      type: 'line',
      data: {
        labels: data.charts.accuracyTrend.map((_, i) => `Msg ${i + 1}`),
        datasets: [{
          label: 'Confidence Percentage',
          data: data.charts.accuracyTrend,
          borderColor: '#10b981', // green
          backgroundColor: 'rgba(16, 185, 129, 0.08)',
          fill: true,
          tension: 0.3,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: gridColor }, ticks: { color: labelColor } },
          y: { grid: { color: gridColor }, ticks: { color: labelColor }, min: 0, max: 100 }
        }
      }
    });

    // 2. Render Topics Doughnut Chart
    const ctx2 = document.getElementById('topics-doughnut-chart').getContext('2d');
    const topicsLabels = data.charts.topicsCounts.map(t => t.topic);
    const topicsValues = data.charts.topicsCounts.map(t => t.count);

    new Chart(ctx2, {
      type: 'doughnut',
      data: {
        labels: topicsLabels,
        datasets: [{
          data: topicsValues,
          backgroundColor: [
            'rgba(99, 102, 241, 0.7)',
            'rgba(168, 85, 247, 0.7)',
            'rgba(245, 158, 11, 0.7)',
            'rgba(148, 163, 184, 0.7)'
          ],
          borderColor: 'rgba(255, 255, 255, 0.1)',
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: { color: labelColor, boxWidth: 12, font: { size: 11 } }
          }
        }
      }
    });

  } catch (err) {
    window.showToast(err.message, 'error');
  } finally {
    window.showSpinner(false);
  }
};
