import { API } from './api.js';

export const renderChatView = async (container, publicTwinId = null) => {
  const isPublicMode = !!publicTwinId;
  
  // Set up structural layouts
  container.innerHTML = `
    <div class="max-w-4xl mx-auto h-[calc(100vh-240px)] flex flex-col gap-6 animate-fade-in">
      
      <!-- Chat Profile Banner Header -->
      <div class="glass-card rounded-2xl p-4 border border-white/10 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-full bg-indigo-600/20 border border-indigo-500/40 overflow-hidden flex items-center justify-center shadow-lg relative" id="chat-header-avatar">
            <i data-lucide="user" class="w-6 h-6 text-indigo-400"></i>
          </div>
          <div>
            <h3 class="font-display font-bold text-white text-base" id="chat-header-name">AI Digital Twin</h3>
            <span class="text-xs text-indigo-400 font-semibold flex items-center gap-1.5" id="chat-header-status">
              <span class="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span> Virtual Brain Online
            </span>
          </div>
        </div>
        
        <div class="flex items-center gap-2">
          <!-- Voice Output synthesized switch -->
          <button id="toggle-speech-synthesis" class="p-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-slate-400 hover:text-white transition-all" title="Toggle Text-to-Speech">
            <i data-lucide="volume-2" class="w-5 h-5"></i>
          </button>
          
          <button id="export-history-btn" class="p-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-slate-400 hover:text-white transition-all" title="Export Chat History">
            <i data-lucide="download" class="w-5 h-5"></i>
          </button>
          
          ${!isPublicMode ? `
            <button id="clear-chat-btn" class="p-2.5 rounded-xl border border-red-500/10 hover:bg-red-500/10 text-slate-400 hover:text-red-400 transition-all" title="Clear Conversations">
              <i data-lucide="trash" class="w-5 h-5"></i>
            </button>
          ` : ''}
        </div>
      </div>

      <!-- Messages Log Body -->
      <div id="chat-messages-container" class="flex-1 overflow-y-auto space-y-4 px-2 py-4 border border-white/5 rounded-2xl bg-slate-950/20 glass-card">
        <!-- Messages will load dynamically -->
      </div>

      <!-- Suggested Questions Grid -->
      <div id="suggested-container" class="flex flex-wrap gap-2 justify-center hidden">
        <!-- Dynamic suggest blocks -->
      </div>

      <!-- Input Area Container -->
      <div class="glass-card rounded-2xl p-3 border border-white/10 relative">
        <form id="chat-input-form" class="flex items-center gap-2">
          
          <!-- Voice Speech Recognition Microphone Toggle -->
          <button type="button" id="mic-toggle-btn" class="p-3 rounded-xl border border-white/10 hover:bg-white/5 text-slate-400 hover:text-white transition-all flex items-center justify-center shrink-0">
            <i data-lucide="mic" class="w-5 h-5" id="mic-icon"></i>
          </button>
          
          <input type="text" id="chat-input-text" autocomplete="off" placeholder="Ask my digital twin a question..." class="w-full bg-transparent border-none text-sm text-slate-200 py-3 pl-2 focus:outline-none placeholder-slate-500">
          
          <button type="submit" class="bg-indigo-600 hover:bg-indigo-500 text-white p-3 rounded-xl shadow-lg shadow-indigo-600/20 hover:scale-[1.02] active:scale-95 transition-all shrink-0">
            <i data-lucide="send" class="w-5 h-5"></i>
          </button>
        </form>
        
        <!-- Voice recording waves overlay -->
        <div id="voice-waves-overlay" class="absolute inset-0 bg-indigo-950/95 backdrop-blur-sm rounded-2xl flex items-center justify-between px-6 hidden z-10">
          <div class="flex items-center gap-3">
            <div class="flex items-end gap-1 h-5 text-indigo-400">
              <div class="w-1 bg-indigo-400 voice-wave-bar"></div>
              <div class="w-1 bg-indigo-400 voice-wave-bar"></div>
              <div class="w-1 bg-indigo-400 voice-wave-bar"></div>
              <div class="w-1 bg-indigo-400 voice-wave-bar"></div>
              <div class="w-1 bg-indigo-400 voice-wave-bar"></div>
            </div>
            <span class="text-xs text-indigo-300 font-semibold" id="speech-transcript">Listening to your voice...</span>
          </div>
          <button type="button" id="cancel-voice-btn" class="text-xs font-bold text-red-400 hover:text-red-300">Stop Recording</button>
        </div>
      </div>

    </div>
  `;

  // State flags
  let speechEnabled = localStorage.getItem('chat_speech_synthesis') === 'true';
  let chatHistory = [];
  let twinProfile = null;
  let recognitionInstance = null;

  const msgsBox = document.getElementById('chat-messages-container');

  // Handle SpeechSynthesis icon updates
  const updateSpeechIcon = () => {
    const btn = document.getElementById('toggle-speech-synthesis');
    if (speechEnabled) {
      btn.innerHTML = `<i data-lucide="volume-2" class="w-5 h-5 text-indigo-400"></i>`;
      btn.classList.add('border-indigo-500/20', 'bg-indigo-500/5');
    } else {
      btn.innerHTML = `<i data-lucide="volume-x" class="w-5 h-5 text-slate-400"></i>`;
      btn.classList.remove('border-indigo-500/20', 'bg-indigo-500/5');
    }
    lucide.createIcons();
  };

  // Toggle synthesise setting
  document.getElementById('toggle-speech-synthesis').addEventListener('click', () => {
    speechEnabled = !speechEnabled;
    localStorage.setItem('chat_speech_synthesis', speechEnabled);
    updateSpeechIcon();
    if (!speechEnabled && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  });

  // Read response aloud
  const speakText = (text) => {
    if (!speechEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Bind pitch rates from storage
    utterance.pitch = parseFloat(localStorage.getItem('twin_voice_pitch') || '1.0');
    utterance.rate = parseFloat(localStorage.getItem('twin_voice_rate') || '1.0');
    
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.startsWith('en'));
    if (englishVoice) utterance.voice = englishVoice;
    
    window.speechSynthesis.speak(utterance);
  };

  // Render a single message bubble
  const appendMessage = (sender, content, score = null, id = null) => {
    const isTwin = sender === 'twin';
    const isGreeting = id === 'greeting';
    
    // Compile alignment classes
    const alignClass = isTwin ? 'justify-start' : 'justify-end';
    const bgClass = isTwin 
      ? 'bg-white/5 border border-white/5 text-slate-200 message-bubble-twin' 
      : 'bg-indigo-600 text-white message-bubble-user';

    const confidenceMeter = (isTwin && score !== null && !isGreeting) ? `
      <div class="flex items-center gap-1.5 mt-2.5 pt-2 border-t border-white/5 text-[9px] text-slate-400">
        <span class="font-bold">Confidence Score:</span>
        <div class="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div class="h-full bg-gradient-to-r from-red-500 via-yellow-500 to-emerald-500" style="width: ${score}%"></div>
        </div>
        <span class="font-semibold text-slate-200">${score}%</span>
      </div>
    ` : '';

    const actionsBar = isTwin ? `
      <div class="flex items-center gap-2 mt-2 pt-1.5 text-[10px] text-slate-400 opacity-60 hover:opacity-100 transition-opacity">
        <button class="hover:text-indigo-400 copy-msg-btn flex items-center gap-0.5" data-text="${content.replace(/"/g, '&quot;')}">
          <i data-lucide="copy" class="w-3 h-3"></i> Copy
        </button>
      </div>
    ` : '';

    const bubbleHtml = `
      <div class="flex ${alignClass} w-full animate-fade-in">
        <div class="max-w-[80%] flex flex-col">
          <div class="px-4 py-3 rounded-2xl ${bgClass} text-sm whitespace-pre-wrap leading-relaxed shadow-lg">
            ${content}
            ${confidenceMeter}
            ${actionsBar}
          </div>
          <span class="text-[10px] text-slate-500 mt-1 ${isTwin ? 'text-left' : 'text-right'}">
            ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    `;

    msgsBox.insertAdjacentHTML('beforeend', bubbleHtml);
    msgsBox.scrollTop = msgsBox.scrollHeight;

    // Attach copy clipboard listener
    const copyBtns = msgsBox.querySelectorAll('.copy-msg-btn');
    if (copyBtns.length > 0) {
      const lastCopy = copyBtns[copyBtns.length - 1];
      lastCopy.addEventListener('click', (e) => {
        const text = e.currentTarget.getAttribute('data-text');
        navigator.clipboard.writeText(text);
        window.showToast('Response copied to clipboard!', 'info');
      });
    }

    lucide.createIcons();
  };

  // Render bubble dots indicator
  const toggleTypingIndicator = (show) => {
    const existing = document.getElementById('typing-indicator');
    if (existing) existing.remove();

    if (show) {
      const bubble = `
        <div id="typing-indicator" class="flex justify-start w-full animate-fade-in">
          <div class="px-4 py-3 rounded-2xl bg-white/5 border border-white/5 text-slate-400 text-sm message-bubble-twin flex items-center gap-1.5">
            <span class="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></span>
            <span class="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
            <span class="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
          </div>
        </div>
      `;
      msgsBox.insertAdjacentHTML('beforeend', bubble);
      msgsBox.scrollTop = msgsBox.scrollHeight;
    }
  };

  // Populate suggested questions buttons
  const renderSuggestedTags = (tags) => {
    const box = document.getElementById('suggested-container');
    if (!tags || tags.length === 0) {
      box.classList.add('hidden');
      return;
    }
    box.innerHTML = tags.map(tag => `
      <button class="suggested-tag-btn px-4 py-2 bg-white/5 border border-white/10 hover:border-indigo-500/40 text-slate-300 hover:text-white rounded-full text-xs transition-all">
        ${tag}
      </button>
    `).join('');
    box.classList.remove('hidden');

    // Attach click events
    box.querySelectorAll('.suggested-tag-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const queryText = e.currentTarget.innerText.trim();
        document.getElementById('chat-input-text').value = queryText;
        document.getElementById('chat-input-form').requestSubmit();
      });
    });
  };

  // Form query submit handler
  document.getElementById('chat-input-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const inputEl = document.getElementById('chat-input-text');
    const query = inputEl.value.trim();
    if (query === '') return;

    // Reset input
    inputEl.value = '';
    appendMessage('user', query);

    try {
      toggleTypingIndicator(true);
      
      let answerData;
      if (isPublicMode) {
        // Unauthenticated visitor route
        answerData = await API.chats.sendPublicMessage(publicTwinId, query);
      } else {
        // Authenticated owner route
        answerData = await API.chats.sendMessage(query);
      }

      toggleTypingIndicator(false);
      
      const chat = answerData.chat;
      appendMessage('twin', chat.answer, chat.confidenceScore);
      renderSuggestedTags(chat.suggestedQuestions);
      
      // Synthesis playback
      speakText(chat.answer);
      
    } catch (err) {
      toggleTypingIndicator(false);
      window.showToast(err.message, 'error');
    }
  });

  // Export history logic
  document.getElementById('export-history-btn').addEventListener('click', () => {
    try {
      if (chatHistory.length === 0) {
        window.showToast('No active conversation history to export.', 'warning');
        return;
      }
      
      let docContent = `ChronoMind AI Digital Twin Chat Log\n`;
      docContent += `Generated On: ${new Date().toLocaleString()}\n`;
      docContent += `==============================================\n\n`;

      chatHistory.forEach(item => {
        docContent += `Q: ${item.question}\n`;
        docContent += `A: ${item.answer}\n`;
        docContent += `Confidence Level: ${item.confidenceScore}%\n`;
        docContent += `Timestamp: ${new Date(item.timestamp).toLocaleString()}\n`;
        docContent += `----------------------------------------------\n\n`;
      });

      const blob = new Blob([docContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ChronoMind_ChatHistory_${new Date().toISOString().split('T')[0]}.txt`;
      link.click();
      window.showToast('Chat history logs downloaded successfully.', 'success');
    } catch (err) {
      window.showToast('Failed to download log details.', 'error');
    }
  });

  // Clear log triggers
  if (!isPublicMode) {
    document.getElementById('clear-chat-btn').addEventListener('click', async () => {
      if (confirm('Permanently clear all conversation logs for this twin?')) {
        try {
          window.showSpinner(true);
          const res = await API.chats.clearHistory();
          window.showToast(res.message, 'success');
          
          msgsBox.innerHTML = '';
          chatHistory = [];
          loadTwinBanner();
        } catch (err) {
          window.showToast(err.message, 'error');
        } finally {
          window.showSpinner(false);
        }
      }
    });
  }

  // --- AUDIO SYNTHESIS RECOGNITION (STT Speech-to-text) ---
  const micBtn = document.getElementById('mic-toggle-btn');
  const overlay = document.getElementById('voice-waves-overlay');
  const transcriptEl = document.getElementById('speech-transcript');
  const cancelBtn = document.getElementById('cancel-voice-btn');

  const setupSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      micBtn.style.display = 'none'; // hide if not supported
      return;
    }

    recognitionInstance = new SpeechRecognition();
    recognitionInstance.continuous = false;
    recognitionInstance.lang = 'en-US';
    recognitionInstance.interimResults = false;
    recognitionInstance.maxAlternatives = 1;

    recognitionInstance.onstart = () => {
      overlay.classList.remove('hidden');
      transcriptEl.innerText = 'Listening to your voice...';
    };

    recognitionInstance.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      transcriptEl.innerText = `Transcribed: "${transcript}"`;
      document.getElementById('chat-input-text').value = transcript;
      
      setTimeout(() => {
        overlay.classList.add('hidden');
        document.getElementById('chat-input-form').requestSubmit();
      }, 1000);
    };

    recognitionInstance.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      window.showToast(`Voice capture error: ${event.error}`, 'error');
      overlay.classList.add('hidden');
    };

    recognitionInstance.onend = () => {
      overlay.classList.add('hidden');
    };

    micBtn.addEventListener('click', () => {
      try {
        recognitionInstance.start();
      } catch (err) {
        recognitionInstance.stop();
      }
    });

    cancelBtn.addEventListener('click', () => {
      recognitionInstance.stop();
      overlay.classList.add('hidden');
    });
  };

  setupSpeechRecognition();

  // Load Banner parameters
  const loadTwinBanner = async () => {
    try {
      window.showSpinner(true);
      
      // Determine bio profile details
      if (isPublicMode) {
        const publicData = await API.chats.getPublicProfile(publicTwinId);
        twinProfile = publicData.twin;
      } else {
        const profileData = await API.auth.getProfile();
        twinProfile = profileData.user;
      }

      document.getElementById('chat-header-name').innerText = `${twinProfile.name || 'AI Twin'}'s Digital Twin`;
      
      const avatar = document.getElementById('chat-header-avatar');
      if (twinProfile.profileImage) {
        avatar.innerHTML = `<img src="${twinProfile.profileImage}" alt="avatar" class="w-full h-full object-cover">`;
      } else {
        avatar.innerHTML = `<i data-lucide="user" class="w-6 h-6 text-indigo-400"></i>`;
      }

      // Add default welcome greeting
      const greeting = `Hello! I am the AI-powered digital twin of ${twinProfile.name}. I'm fully trained on their biography and document context. Feel free to ask me anything about their background, interests, or professional experiences!`;
      appendMessage('twin', greeting, 100, 'greeting');

      // Retrieve histories if authenticated
      if (!isPublicMode) {
        const res = await API.chats.getHistory();
        chatHistory = res.history;
        if (chatHistory.length > 0) {
          // Clear default greeting if we already possess active history
          msgsBox.innerHTML = '';
          chatHistory.forEach(item => {
            appendMessage('user', item.question);
            appendMessage('twin', item.answer, item.confidenceScore);
          });
          // Show suggested items from last response
          const lastChat = chatHistory[chatHistory.length - 1];
          renderSuggestedTags(lastChat.suggestedQuestions);
        }
      }

    } catch (err) {
      window.showToast(err.message, 'error');
    } finally {
      window.showSpinner(false);
    }
  };

  updateSpeechIcon();
  await loadTwinBanner();
  lucide.createIcons();
};
