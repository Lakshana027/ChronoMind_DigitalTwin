import { API } from './api.js';

export const renderLibraryView = async (container) => {
  container.innerHTML = `
    <div class="space-y-8 animate-fade-in">
      <!-- Header -->
      <div class="flex justify-between items-center">
        <div>
          <h1 class="font-display font-extrabold text-3xl text-white tracking-tight">Knowledge Library</h1>
          <p class="text-sm text-slate-400">Feed your AI Digital Twin by uploading text logs, notes, articles, and resumes.</p>
        </div>
      </div>

      <!-- Upload Actions Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <!-- Drag & Drop Uploader -->
        <div class="lg:col-span-2 glass-card rounded-3xl p-8 border border-white/10 flex flex-col items-center justify-center min-h-[300px] relative" id="drop-zone">
          <input type="file" id="library-file-input" accept=".txt,.md,.pdf,.docx" class="hidden">
          
          <div class="text-center space-y-4 cursor-pointer" id="drop-zone-trigger">
            <div class="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 text-indigo-400 mx-auto transition-transform duration-300 hover:scale-115">
              <i data-lucide="upload-cloud" class="w-8 h-8"></i>
            </div>
            <div>
              <h3 class="font-display font-bold text-lg text-white">Drag & Drop files here</h3>
              <p class="text-xs text-slate-400 mt-1">Accepts PDF, DOCX, TXT, and Markdown documents up to 5MB.</p>
            </div>
            <button class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/10 transition-colors">
              Browse Files
            </button>
          </div>

          <div id="upload-status" class="absolute inset-0 bg-slate-900/90 backdrop-blur-sm rounded-3xl flex flex-col items-center justify-center gap-4 hidden">
            <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            <p class="text-xs text-indigo-400 font-semibold" id="upload-status-text">Parsing document syntax...</p>
          </div>
        </div>

        <!-- Add Custom Q&As -->
        <div class="glass-card rounded-3xl p-6 border border-white/10 flex flex-col justify-between">
          <div class="space-y-4">
            <h3 class="font-display font-bold text-base text-white flex items-center gap-2">
              <i data-lucide="message-square-plus" class="text-indigo-400"></i> Add Custom Response
            </h3>
            <p class="text-xs text-slate-400">Train your twin on exact Q&A replies to ensure high accuracy on specific topics.</p>
            
            <form id="custom-qna-form" class="space-y-4 pt-2">
              <div>
                <label class="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Question</label>
                <input type="text" id="qna-q" required placeholder="What is your favorite project?" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs focus:outline-none focus:border-indigo-500 transition-all text-slate-200 glass-input">
              </div>
              <div>
                <label class="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Response</label>
                <textarea id="qna-a" required rows="3" placeholder="My favorite project is ChronoMind..." class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs focus:outline-none focus:border-indigo-500 transition-all text-slate-200 glass-input resize-none"></textarea>
              </div>
              <button type="submit" class="w-full py-3 bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600/30 border border-indigo-500/25 text-xs font-semibold rounded-xl transition-all">
                Save Response
              </button>
            </form>
          </div>
        </div>

      </div>

      <!-- Documents Manager Table -->
      <div class="glass-card rounded-3xl p-6 border border-white/10">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h3 class="font-display font-bold text-lg text-white">Preserved Knowledge Base</h3>
            <p class="text-xs text-slate-400">Manage knowledge nodes currently in your twin's memory context.</p>
          </div>
          <div class="relative w-full max-w-xs">
            <i data-lucide="search" class="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400"></i>
            <input type="text" id="library-search" placeholder="Search files..." class="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs focus:outline-none focus:border-indigo-500 transition-all text-slate-200 glass-input">
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="border-b border-white/5 text-slate-400 uppercase tracking-wider font-semibold text-[10px]">
                <th class="py-3 px-4">Document Title</th>
                <th class="py-3 px-4">Format</th>
                <th class="py-3 px-4">Size (Chars)</th>
                <th class="py-3 px-4">Version</th>
                <th class="py-3 px-4">Added On</th>
                <th class="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody id="documents-table-body" class="divide-y divide-white/5 text-slate-300">
              <tr>
                <td colspan="6" class="text-center py-10 text-slate-500">
                  <div class="animate-pulse">Retrieving knowledge nodes...</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  let docsList = [];

  // Fetch and render document list
  const loadDocuments = async () => {
    try {
      const data = await API.twins.getDocuments();
      docsList = data.documents;
      renderTable(docsList);
    } catch (err) {
      window.showToast(err.message, 'error');
    }
  };

  const renderTable = (list) => {
    const tbody = document.getElementById('documents-table-body');
    if (!tbody) return;

    if (list.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center py-10 text-slate-500">
            No knowledge sources found. Drag and drop a file or add a custom Q&A to get started!
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = list.map(doc => {
      const date = new Date(doc.uploadedAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
      
      const typeBadge = doc.documentType === 'pdf' 
        ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
        : doc.documentType === 'docx' 
        ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' 
        : doc.documentType === 'md' 
        ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' 
        : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';

      return `
        <tr class="hover:bg-white/[0.02] transition-colors">
          <td class="py-3.5 px-4 font-semibold text-white">
            <span class="cursor-pointer hover:text-indigo-400 flex items-center gap-2 rename-trigger" data-id="${doc.id}">
              <i data-lucide="edit-3" class="w-3.5 h-3.5 text-slate-500 shrink-0"></i> 
              <span id="doc-title-${doc.id}">${doc.title}</span>
            </span>
          </td>
          <td class="py-3.5 px-4">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase ${typeBadge}">
              ${doc.documentType}
            </span>
          </td>
          <td class="py-3.5 px-4 text-slate-400">${doc.contentLength.toLocaleString()}</td>
          <td class="py-3.5 px-4 font-medium text-indigo-400">v${doc.version || 1}</td>
          <td class="py-3.5 px-4 text-slate-400">${date}</td>
          <td class="py-3.5 px-4 text-right space-x-2">
            <button class="p-1.5 rounded-lg border border-white/5 hover:bg-red-500/10 text-slate-400 hover:text-red-400 transition-all delete-btn" data-id="${doc.id}">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    // Attach row events
    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        if (confirm('Are you sure you want to delete this document from the twin context?')) {
          try {
            window.showSpinner(true);
            const res = await API.twins.deleteDocument(id);
            window.showToast(res.message, 'success');
            loadDocuments();
          } catch (err) {
            window.showToast(err.message, 'error');
          } finally {
            window.showSpinner(false);
          }
        }
      });
    });

    document.querySelectorAll('.rename-trigger').forEach(el => {
      el.addEventListener('click', async (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const span = document.getElementById(`doc-title-${id}`);
        const currentTitle = span.innerText;
        const newTitle = prompt('Rename knowledge document:', currentTitle);
        if (newTitle && newTitle.trim() !== '' && newTitle !== currentTitle) {
          try {
            window.showSpinner(true);
            const res = await API.twins.renameDocument(id, newTitle);
            window.showToast(res.message, 'success');
            loadDocuments();
          } catch (err) {
            window.showToast(err.message, 'error');
          } finally {
            window.showSpinner(false);
          }
        }
      });
    });

    lucide.createIcons();
  };

  // Bind custom search
  document.getElementById('library-search').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    const filtered = docsList.filter(d => d.title.toLowerCase().includes(q) || d.documentType.toLowerCase().includes(q));
    renderTable(filtered);
  });

  // Bind drag and drop events
  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('library-file-input');
  const trigger = document.getElementById('drop-zone-trigger');

  trigger.addEventListener('click', () => fileInput.click());

  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('border-indigo-500/50', 'bg-indigo-500/5');
  });

  ['dragleave', 'drop'].forEach(evName => {
    dropZone.addEventListener(evName, () => {
      dropZone.classList.remove('border-indigo-500/50', 'bg-indigo-500/5');
    });
  });

  // Upload file helper
  const uploadFile = async (file) => {
    const statusDiv = document.getElementById('upload-status');
    const statusText = document.getElementById('upload-status-text');

    const formData = new FormData();
    formData.append('file', file);

    try {
      statusDiv.classList.remove('hidden');
      statusText.innerText = `Parsing ${file.name}...`;

      const res = await API.twins.upload(formData);
      window.showToast(res.message, 'success');
      loadDocuments();
    } catch (err) {
      window.showToast(err.message, 'error');
    } finally {
      statusDiv.classList.add('hidden');
    }
  };

  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      uploadFile(e.target.files[0]);
    }
  });

  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    if (e.dataTransfer.files.length > 0) {
      uploadFile(e.dataTransfer.files[0]);
    }
  });

  // Bind custom Q&A Form
  document.getElementById('custom-qna-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const question = document.getElementById('qna-q').value;
    const answer = document.getElementById('qna-a').value;

    try {
      window.showSpinner(true);
      const res = await API.twins.addQna({ question, answer });
      window.showToast(res.message, 'success');
      
      // Reset form
      document.getElementById('qna-q').value = '';
      document.getElementById('qna-a').value = '';
      
      loadDocuments();
    } catch (err) {
      window.showToast(err.message, 'error');
    } finally {
      window.showSpinner(false);
    }
  });

  // Load files
  await loadDocuments();
  lucide.createIcons();
};
