import { API } from './api.js';

export const renderTwinView = async (container) => {
  // Main layout grid for Twin Lab
  container.innerHTML = `
    <!-- scan line effect -->
    <div class="twin-scan-line"></div>

    <div class="relative z-10 max-w-7xl mx-auto space-y-8 animate-fade-in text-left">
      
      <!-- HERO AREA -->
      <div class="relative overflow-hidden py-10 px-8 rounded-3xl border border-white/10 bg-slate-950/40 backdrop-blur-xl">
        <div class="absolute inset-0 opacity-[0.03] twin-lab-grid pointer-events-none"></div>
        <div class="absolute -top-1/3 -left-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-[100px] pointer-events-none"></div>
        <div class="absolute -bottom-1/3 -right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-[100px] pointer-events-none"></div>
        
        <div class="relative z-10 space-y-3">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-bold tracking-[0.2em] uppercase bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full">
            <span class="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping"></span>
            AI Virtual Human Laboratory
          </span>
          <h1 class="font-display font-extrabold text-4xl md:text-5xl text-white tracking-tight leading-none">
            ChronoMind <span class="bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">Digital Twin Engine</span>
          </h1>
          <p class="text-sm text-slate-400 max-w-2xl">
            Upgrade your digital self. Upload photos, documents, and voice recordings to train an intelligent, vector-indexed virtual human replica that speaks and reacts like you.
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        <!-- ================= LEFT: CONFIGURATION PANEL ================= -->
        <div class="xl:col-span-2 space-y-8">
          
          <!-- 1. IDENTITY CAPTURE -->
          <div class="glass-card rounded-3xl p-8 border border-white/10 relative overflow-hidden">
            <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-violet-500"></div>
            <div class="flex items-center gap-3 mb-6">
              <div class="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                <i data-lucide="fingerprint" class="w-5 h-5"></i>
              </div>
              <div>
                <h3 class="font-display font-bold text-lg text-white">Digital Identity</h3>
                <p class="text-xs text-slate-400">Specify core biodata and identity media keys.</p>
              </div>
            </div>

            <form id="identity-form" class="space-y-6">
              <div class="flex flex-col md:flex-row gap-6 items-start">
                
                <!-- Profile Image Uploader -->
                <div class="flex flex-col items-center gap-2">
                  <div class="relative w-28 h-28 rounded-2xl bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center group cursor-pointer" id="avatar-drop-zone">
                    <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all z-20 text-[10px] font-bold text-white uppercase tracking-wider">
                      <i data-lucide="camera" class="w-5 h-5 mb-1 block"></i>
                      Change
                    </div>
                    <div id="avatar-uploader-preview" class="w-full h-full object-cover z-10 flex items-center justify-center text-slate-500">
                      <i data-lucide="user" class="w-12 h-12 text-slate-400"></i>
                    </div>
                  </div>
                  <input type="file" id="avatar-file-input" accept="image/*" class="hidden">
                  <span class="text-[10px] text-slate-400 font-medium">Profile Image</span>
                </div>

                <!-- Multiple Photo Uploads -->
                <div class="flex-1 w-full space-y-4">
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Full Name</label>
                      <input type="text" id="twin-name" required class="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-all glass-input">
                    </div>
                    <div>
                      <label class="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Age</label>
                      <input type="number" id="twin-age" class="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-all glass-input">
                    </div>
                  </div>
                  <div>
                    <label class="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Occupation / Role</label>
                    <input type="text" id="twin-job" placeholder="AI/Full-Stack Engineer" class="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-all glass-input">
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Education / Institution</label>
                  <input type="text" id="twin-edu" placeholder="B.Tech Data Science" class="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-all glass-input">
                </div>
                <div>
                  <label class="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Interests (Comma separated)</label>
                  <input type="text" id="twin-interests" placeholder="Generative AI, Web3, Astronomy" class="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-all glass-input">
                </div>
              </div>

              <div>
                <label class="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Biography & Summary</label>
                <textarea id="twin-bio" rows="3" placeholder="Enter biography or professional profile..." class="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-all glass-input resize-none"></textarea>
              </div>

              <!-- Multiple Photos Display -->
              <div>
                <label class="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Additional Photos (For visual embedding)</label>
                <div class="flex flex-wrap gap-3 items-center" id="photos-list">
                  <div class="w-14 h-14 rounded-xl border-2 border-dashed border-white/10 hover:border-indigo-500 flex items-center justify-center cursor-pointer hover:bg-indigo-500/5 transition-all text-slate-400" id="add-photos-trigger">
                    <i data-lucide="plus" class="w-5 h-5"></i>
                  </div>
                </div>
                <input type="file" id="photos-file-input" multiple accept="image/*" class="hidden">
              </div>
            </form>
          </div>

          <!-- 2. KNOWLEDGE LIBRARY -->
          <div class="glass-card rounded-3xl p-8 border border-white/10 relative overflow-hidden">
            <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
            <div class="flex items-center justify-between mb-6">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                  <i data-lucide="database" class="w-5 h-5"></i>
                </div>
                <div>
                  <h3 class="font-display font-bold text-lg text-white">Knowledge Library</h3>
                  <p class="text-xs text-slate-400">Feed documents (PDF, DOCX, TXT, Images) to index.</p>
                </div>
              </div>
              <span class="text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold px-3 py-1.5 rounded-full" id="doc-counter">0 Sources</span>
            </div>

            <!-- Upload Zones -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div class="border-2 border-dashed border-white/10 hover:border-indigo-500/40 rounded-2xl p-6 text-center cursor-pointer hover:bg-indigo-500/5 transition-all group relative" id="upload-doc-zone">
                <i data-lucide="upload-cloud" class="w-8 h-8 text-indigo-400 mx-auto mb-2 group-hover:scale-115 transition-transform"></i>
                <h4 class="text-xs font-bold text-slate-200">Drag & Drop Files</h4>
                <p class="text-[10px] text-slate-500 mt-1">PDF, DOCX, TXT, MD, Images (OCR)</p>
              </div>
              
              <div class="border-2 border-dashed border-white/10 hover:border-violet-500/40 rounded-2xl p-6 text-center cursor-pointer hover:bg-violet-500/5 transition-all group relative" id="add-qna-zone">
                <i data-lucide="plus-circle" class="w-8 h-8 text-violet-400 mx-auto mb-2 group-hover:scale-115 transition-transform"></i>
                <h4 class="text-xs font-bold text-slate-200">Add Custom Q&A Note</h4>
                <p class="text-[10px] text-slate-500 mt-1">Write facts, memories, or notes directly</p>
              </div>
            </div>
            
            <input type="file" id="doc-file-input" accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg,.webp" class="hidden">

            <!-- Uploaded documents list -->
            <div class="space-y-2 max-h-56 overflow-y-auto" id="docs-list-container">
              <!-- Loaded dynamically -->
            </div>
          </div>

          <!-- 3. VOICE CAPTURE -->
          <div class="glass-card rounded-3xl p-8 border border-white/10 relative overflow-hidden">
            <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 to-orange-500"></div>
            <div class="flex items-center gap-3 mb-6">
              <div class="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                <i data-lucide="mic" class="w-5 h-5"></i>
              </div>
              <div>
                <h3 class="font-display font-bold text-lg text-white">Voice Cloning Engine</h3>
                <p class="text-xs text-slate-400">Upload audio samples to synthesize natural cloned speech.</p>
              </div>
            </div>

            <div class="flex flex-col md:flex-row items-center gap-6 p-4 bg-white/[0.02] border border-white/5 rounded-2xl">
              <div class="flex items-center justify-center w-14 h-14 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 shrink-0">
                <i data-lucide="volume-2" class="w-7 h-7"></i>
              </div>
              <div class="flex-1 w-full space-y-1">
                <h4 class="text-xs font-bold text-white">ElevenLabs Voice Synthesizer</h4>
                <p class="text-[10px] text-slate-500 leading-relaxed">
                  Provide an audio file (MP3/WAV) to clone your voice. Requires ELEVENLABS_API_KEY in the backend.
                </p>
              </div>
              <div class="shrink-0 flex items-center gap-2">
                <button type="button" id="voice-upload-trigger" class="px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all">
                  <i data-lucide="upload" class="w-3.5 h-3.5 text-amber-400"></i> Upload Audio
                </button>
              </div>
              <input type="file" id="voice-file-input" accept="audio/*" class="hidden">
            </div>

            <div class="mt-4 flex items-center justify-between text-xs p-3 bg-white/[0.01] border border-white/5 rounded-xl hidden" id="voice-status-box">
              <span class="text-slate-400 flex items-center gap-1"><i data-lucide="check-circle" class="w-4 h-4 text-emerald-400"></i> Voice Profile Active</span>
              <button id="test-voice-btn" class="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"><i data-lucide="play" class="w-3.5 h-3.5"></i> Play Sample</button>
            </div>
          </div>

          <!-- 4. PERSONALITY ARCHITECTURE -->
          <div class="glass-card rounded-3xl p-8 border border-white/10 relative overflow-hidden">
            <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-pink-500"></div>
            <div class="flex items-center gap-3 mb-6">
              <div class="w-10 h-10 rounded-xl bg-purple-500/10 border border-indigo-500/20 flex items-center justify-center text-purple-400 shrink-0">
                <i data-lucide="sparkles" class="w-5 h-5"></i>
              </div>
              <div>
                <h3 class="font-display font-bold text-lg text-white">Personality Matrix</h3>
                <p class="text-xs text-slate-400">Select or tune the character parameters of your digital human twin.</p>
              </div>
            </div>

            <div class="grid grid-cols-2 md:grid-cols-3 gap-4" id="personality-grid">
              <!-- Cards rendered dynamically -->
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div>
                <label class="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Communication Style</label>
                <input type="text" id="comm-style" placeholder="Detailed, professional, analytical" class="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-all glass-input">
              </div>
              <div>
                <label class="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Personality Traits</label>
                <input type="text" id="personality-traits" placeholder="Empathetic, humorous, polite" class="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-all glass-input">
              </div>
            </div>
          </div>

          <!-- 5. MEMORY TIMELINE -->
          <div class="glass-card rounded-3xl p-8 border border-white/10 relative overflow-hidden">
            <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-cyan-500"></div>
            <div class="flex items-center justify-between mb-6">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
                  <i data-lucide="calendar" class="w-5 h-5"></i>
                </div>
                <div>
                  <h3 class="font-display font-bold text-lg text-white">Memory Timeline Architecture</h3>
                  <p class="text-xs text-slate-400">Construct memories, key experiences, and preferences.</p>
                </div>
              </div>
            </div>

            <!-- Add memory inputs -->
            <form id="add-memory-form" class="space-y-4 p-4 bg-white/[0.02] border border-white/5 rounded-2xl">
              <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div class="md:col-span-2">
                  <label class="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Memory / Experience Detail</label>
                  <input type="text" id="mem-content" required placeholder="Graduated with honors in Data Science..." class="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-200 focus:outline-none glass-input">
                </div>
                <div>
                  <label class="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Category</label>
                  <select id="mem-category" class="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-slate-200 focus:outline-none glass-input">
                    <option value="education">Education</option>
                    <option value="project">Project</option>
                    <option value="experience">Work Experience</option>
                    <option value="achievement">Achievement</option>
                    <option value="preference">Preference</option>
                    <option value="relationship">Relationship</option>
                    <option value="memory">Other Memory</option>
                  </select>
                </div>
              </div>
              <div class="flex justify-between items-center pt-2">
                <span class="text-[10px] text-slate-500">Timeline events inject key facts into Gemini context searches.</span>
                <button type="submit" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all shadow-md">Add to Timeline</button>
              </div>
            </form>

            <!-- Memory List Timeline layout -->
            <div class="mt-6 space-y-4 relative pl-6 border-l border-white/10" id="memories-timeline-list">
              <!-- Rendered dynamically -->
            </div>
          </div>
        </div>

        <!-- ================= RIGHT: AVATAR / INTELLIGENCE / CONTROL ================= -->
        <div class="space-y-8">
          
          <!-- 9. TALKING AVATAR WINDOW -->
          <div class="glass-card rounded-3xl border border-indigo-500/20 p-6 flex flex-col items-center text-center relative overflow-hidden">
            <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
            
            <h4 class="font-display font-extrabold text-sm uppercase text-slate-400 mb-4 tracking-wider">AI Digital Human Output</h4>
            
            <!-- Avatar Frame Container -->
            <div class="relative w-48 h-48 rounded-full border-2 border-indigo-500/40 flex items-center justify-center bg-indigo-950/40 shadow-2xl overflow-hidden mb-6" id="avatar-frame">
              
              <!-- Glow ring overlay -->
              <div class="absolute -inset-1.5 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 blur opacity-40 animate-pulse z-0" id="avatar-glow"></div>
              
              <!-- 2D SVG/CSS Talking Avatar -->
              <div class="relative w-44 h-44 rounded-full overflow-hidden bg-slate-900 z-10 flex items-center justify-center" id="avatar-image-box">
                <!-- SVG Avatar elements (breathing, blinking, lip syncing) -->
                <svg id="svg-avatar" viewBox="0 0 100 100" class="w-full h-full scale-[1.05]">
                  <defs>
                    <linearGradient id="skin" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stop-color="#1e1b4b" />
                      <stop offset="100%" stop-color="#312e81" />
                    </linearGradient>
                    <linearGradient id="neonGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stop-color="#818cf8" />
                      <stop offset="100%" stop-color="#c084fc" />
                    </linearGradient>
                  </defs>
                  <!-- Face/Head -->
                  <circle cx="50" cy="45" r="22" fill="url(#skin)" stroke="#6366f1" stroke-width="1" />
                  <!-- Hair/Hood outline -->
                  <path d="M26,45 C26,20 74,20 74,45 C74,52 70,55 70,55 L30,55 S26,52 26,45 Z" fill="#0f172a" opacity="0.4" />
                  <!-- Eyes -->
                  <ellipse id="eye-left" cx="42" cy="42" rx="2.5" ry="3.5" fill="#818cf8" />
                  <ellipse id="eye-right" cx="58" cy="42" rx="2.5" ry="3.5" fill="#818cf8" />
                  <!-- Eyebrows -->
                  <path d="M38,36 Q42,34 46,37" stroke="#6366f1" stroke-width="1" fill="none" />
                  <path d="M54,37 Q58,34 62,36" stroke="#6366f1" stroke-width="1" fill="none" />
                  <!-- Mouth (sync target) -->
                  <path id="avatar-mouth" d="M43,53 Q50,53 57,53" stroke="url(#neonGlow)" stroke-width="2" fill="none" stroke-linecap="round" />
                  <!-- Neck & Shoulders -->
                  <path d="M44,66 L44,72 L56,72 L56,66 Z" fill="url(#skin)" />
                  <path d="M20,85 C20,72 32,70 50,70 C68,70 80,72 80,85 Z" fill="#312e81" stroke="#4f46e5" stroke-width="1" />
                </svg>
              </div>

              <!-- D-ID Talking Video Overlay player -->
              <video id="did-video-player" class="absolute inset-0 w-full h-full object-cover z-20 hidden" autoplay playsinline></video>

              <!-- Loading / Thinking ripple -->
              <div class="absolute inset-0 bg-slate-950/70 z-30 flex flex-col items-center justify-center gap-2 hidden" id="avatar-thinking">
                <div class="flex items-center gap-1.5">
                  <span class="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-bounce" style="animation-delay: 0.1s"></span>
                  <span class="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-bounce" style="animation-delay: 0.2s"></span>
                  <span class="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-bounce" style="animation-delay: 0.3s"></span>
                </div>
                <span class="text-[9px] uppercase tracking-wider text-indigo-400 font-bold">Synaptic Retrieval...</span>
              </div>
            </div>

            <div class="space-y-1 mb-4">
              <h4 class="text-base font-extrabold text-white" id="avatar-name">Owner's Twin</h4>
              <p class="text-xs text-indigo-400 font-semibold" id="avatar-job">Virtual Representation</p>
            </div>

            <!-- Start Chat Button trigger -->
            <button id="start-convo-btn" disabled class="w-full py-3.5 bg-indigo-600/30 border border-indigo-500/20 text-slate-500 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2" id="start-convo-btn">
              <i data-lucide="message-square" class="w-4 h-4"></i> Talk with Twin
            </button>
          </div>

          <!-- 7. TWIN STATUS CARD -->
          <div class="glass-card rounded-3xl p-6 border border-white/10 space-y-4">
            <div class="flex items-center justify-between">
              <h4 class="font-display font-bold text-sm text-white">Initialization Status</h4>
              <span class="text-[9px] font-extrabold uppercase px-2.5 py-0.5 rounded bg-slate-500/10 border border-slate-500/20 text-slate-400" id="status-badge">Waiting</span>
            </div>

            <!-- Dynamic Progress bar -->
            <div class="space-y-1.5">
              <div class="flex justify-between text-[10px] text-slate-500">
                <span>Memory Compression</span>
                <span id="init-pct">0%</span>
              </div>
              <div class="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div class="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300" id="init-progress-fill" style="width: 0%"></div>
              </div>
            </div>

            <div class="space-y-2 pt-2 text-[11px]" id="init-checklist">
              <div class="flex items-center gap-2 text-slate-500" id="step-id">
                <i data-lucide="circle" class="w-3.5 h-3.5"></i> Profile Details Saved
              </div>
              <div class="flex items-center gap-2 text-slate-500" id="step-doc">
                <i data-lucide="circle" class="w-3.5 h-3.5"></i> Knowledge Base Indexed
              </div>
              <div class="flex items-center gap-2 text-slate-500" id="step-voice">
                <i data-lucide="circle" class="w-3.5 h-3.5"></i> Voice Cloned / Checked
              </div>
              <div class="flex items-center gap-2 text-slate-500" id="step-con">
                <i data-lucide="circle" class="w-3.5 h-3.5"></i> Consciousness Active
              </div>
            </div>
          </div>

          <!-- 5. TWIN INTELLIGENCE MATRIX -->
          <div class="glass-card rounded-3xl p-6 border border-white/10 space-y-4">
            <h4 class="font-display font-bold text-sm text-white">Twin Intelligence Matrix</h4>
            <div class="space-y-3.5" id="intel-matrix">
              <!-- Dynamic matrices -->
            </div>
          </div>

          <!-- 6. INITIALIZE CONSCIOUSNESS BUTTON PANEL -->
          <div class="glass-card rounded-3xl p-6 border border-indigo-500/20 bg-indigo-950/5 relative overflow-hidden">
            <div class="space-y-3 relative z-10">
              <h4 class="text-xs font-bold text-white text-center">Activate Neural Matrix</h4>
              <button id="initialize-consciousness-btn" class="w-full py-4 bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-2xl text-xs font-extrabold shadow-lg transition-all flex items-center justify-center gap-2 active:scale-98">
                🧠 Initialize Consciousness
              </button>
            </div>
          </div>

        </div>

      </div>

      <!-- ================= POPUP: TALK WITH TWIN DIALOG INTERFACE ================= -->
      <div id="convo-modal" class="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 hidden transition-opacity duration-300">
        <div class="bg-slate-900/90 border border-white/10 p-6 rounded-3xl max-w-4xl w-full mx-4 shadow-2xl relative glass-card flex flex-col md:flex-row gap-6 max-h-[85vh]">
          
          <!-- Close trigger -->
          <button id="close-convo-modal" class="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/5 transition-all z-20">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>

          <!-- Left column: Dialog Chat -->
          <div class="flex-1 flex flex-col min-w-0 h-[65vh]">
            <div class="flex items-center gap-3 pb-3 border-b border-white/5">
              <div class="w-8 h-8 rounded-full bg-indigo-600/30 overflow-hidden flex items-center justify-center" id="chat-header-avatar">
                <i data-lucide="user" class="w-4 h-4 text-indigo-400"></i>
              </div>
              <div>
                <h4 class="text-sm font-bold text-white" id="chat-header-name">Twin Dialog</h4>
                <span class="text-[10px] text-emerald-400 font-semibold block flex items-center gap-1">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Active Connection
                </span>
              </div>
            </div>

            <!-- Messages Window -->
            <div class="flex-1 overflow-y-auto py-4 space-y-4" id="convo-messages">
              <!-- Loaded -->
            </div>

            <!-- Chat Inputs -->
            <div class="pt-3 border-t border-white/5">
              <form id="convo-input-form" class="flex gap-2 items-center">
                <button type="button" id="convo-mic-btn" class="p-3 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-all shrink-0">
                  <i data-lucide="mic" class="w-4 h-4"></i>
                </button>
                <input type="text" id="convo-text-input" placeholder="Ask your Digital Twin a question..." class="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500 glass-input">
                <button type="submit" class="p-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all shrink-0">
                  <i data-lucide="send" class="w-4 h-4"></i>
                </button>
              </form>
            </div>
          </div>

          <!-- Right column: Memory & Citations references -->
          <div class="w-full md:w-64 border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-6 flex flex-col justify-between shrink-0">
            <div class="space-y-4">
              <h5 class="text-[10px] font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5"><i data-lucide="shield-alert" class="w-3.5 h-3.5"></i> Synaptic Grounding</h5>
              
              <!-- Citations -->
              <div class="space-y-2">
                <span class="text-[10px] font-bold text-slate-400 block">Sources Referenced</span>
                <div class="space-y-1.5 text-[10px] text-slate-500 max-h-32 overflow-y-auto" id="citations-panel">
                  <span class="italic">No query matches yet.</span>
                </div>
              </div>

              <!-- Memories timeline used -->
              <div class="space-y-2 pt-2 border-t border-white/5">
                <span class="text-[10px] font-bold text-slate-400 block">Memories Retrieved</span>
                <div class="space-y-1.5 text-[10px] text-slate-500 max-h-32 overflow-y-auto" id="memories-retrieved-panel">
                  <span class="italic">No personal memories context used yet.</span>
                </div>
              </div>
            </div>

            <!-- Voice syntheses selection -->
            <div class="pt-4 border-t border-white/5">
              <label class="block text-[9px] font-bold uppercase tracking-wider text-slate-500 mb-1">Response Playback Method</label>
              <select id="voice-playback-mode" class="w-full px-2.5 py-1.5 bg-slate-900 border border-white/10 rounded-lg text-[10px] text-slate-300 focus:outline-none">
                <option value="browser">Browser Text-To-Speech (SpeechSynthesis)</option>
                <option value="elevenlabs">ElevenLabs Custom Clone (If key set)</option>
                <option value="mute">Muted / Text Only</option>
              </select>
            </div>

          </div>

        </div>
      </div>

    </div>
  `;

  // ========================================================
  // JS LOGIC & EVENT BINDS
  // ========================================================
  try {
    window.showSpinner(true);

    let userData = {};
    let docsData = [];
    let memoriesData = [];
    let selectedPersonality = 'professional';
    let audioContext = null;
    let audioAnalyser = null;
    let speakingLoopId = null;

    // Arch personalities config
    const personalities = [
      { id: 'professional', label: 'Professional', icon: 'briefcase', desc: 'Detailed, polished, polite and formal' },
      { id: 'friendly', label: 'Friendly', icon: 'smile', desc: 'Warm, approachable, casual, conversational' },
      { id: 'mentor', label: 'Mentor', icon: 'graduation-cap', desc: 'Guiding, encouraging, educational, informative' },
      { id: 'technical', label: 'Technical Expert', icon: 'cpu', desc: 'Analytical, code-heavy, logic-driven, objective' },
      { id: 'leader', label: 'Leader', icon: 'award', desc: 'Visionary, bold, brief, action-oriented, direct' },
      { id: 'custom', label: 'Custom Persona', icon: 'settings', desc: 'Strictly guided by custom parameter fields' }
    ];

    // Fetch details
    const resProfile = await API.auth.getProfile();
    userData = resProfile.user;
    selectedPersonality = userData.personalityEngine || 'professional';

    // Populate profile inputs
    document.getElementById('twin-name').value = userData.name || '';
    document.getElementById('twin-age').value = userData.age || '';
    document.getElementById('twin-job').value = userData.occupation || '';
    document.getElementById('twin-edu').value = userData.education || '';
    document.getElementById('twin-interests').value = userData.interests || '';
    document.getElementById('twin-bio').value = userData.bio || '';
    document.getElementById('comm-style').value = userData.communicationStyle || '';
    document.getElementById('personality-traits').value = userData.personality || '';

    // Load documents
    const loadDocs = async () => {
      try {
        const d = await API.twins.getDocuments();
        docsData = d.documents || [];
        document.getElementById('doc-counter').innerText = `${docsData.length} Source${docsData.length !== 1 ? 's' : ''}`;
        
        const containerList = document.getElementById('docs-list-container');
        if (docsData.length === 0) {
          containerList.innerHTML = `<span class="text-xs text-slate-500 block text-center py-4">No documents uploaded yet.</span>`;
          return;
        }

        containerList.innerHTML = docsData.map(doc => `
          <div class="flex items-center justify-between p-3 bg-white/[0.02] border border-white/5 rounded-xl hover:bg-white/[0.04] transition-all text-xs">
            <div class="flex items-center gap-2 truncate">
              <i data-lucide="file-text" class="w-4 h-4 text-emerald-400 shrink-0"></i>
              <span class="font-semibold text-slate-300 truncate">${doc.title}</span>
            </div>
            <div class="flex items-center gap-3 shrink-0">
              <span class="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-slate-400">${doc.documentType}</span>
              <button type="button" class="text-slate-500 hover:text-red-400 transition-colors delete-doc-btn" data-id="${doc.id}">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
        `).join('');

        // Bind deletes
        containerList.querySelectorAll('.delete-doc-btn').forEach(btn => {
          btn.addEventListener('click', async (e) => {
            const id = btn.dataset.id;
            if (confirm('Are you sure you want to delete this document from your RAG engine?')) {
              try {
                window.showSpinner(true);
                await API.twins.deleteDocument(id);
                window.showToast('Document deleted.', 'info');
                await loadDocs();
                updateAllMetrics();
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
        console.error(err);
      }
    };

    // Load memories
    const loadMemories = async () => {
      try {
        const m = await API.twins.getMemories();
        memoriesData = m.memories || [];
        const timelineList = document.getElementById('memories-timeline-list');
        
        if (memoriesData.length === 0) {
          timelineList.innerHTML = `<span class="text-xs text-slate-500 block">No memory events added yet.</span>`;
          return;
        }

        timelineList.innerHTML = memoriesData.map(mem => `
          <div class="relative pb-4 last:pb-0 text-xs">
            <div class="absolute -left-[30px] top-1 w-2 h-2 rounded-full bg-blue-500 border-2 border-slate-900 shadow-md"></div>
            <div class="flex justify-between items-start gap-4 p-3 bg-white/[0.02] border border-white/5 rounded-xl hover:bg-white/[0.04] transition-all">
              <div>
                <span class="text-[9px] font-bold text-blue-400 uppercase tracking-wider">${mem.category}</span>
                <p class="text-slate-300 mt-0.5">${mem.content}</p>
                <span class="text-[9px] text-slate-500 block mt-1">${new Date(mem.date).toLocaleDateString()}</span>
              </div>
              <button type="button" class="text-slate-600 hover:text-red-400 transition-colors delete-mem-btn" data-id="${mem._id || mem.id}">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
        `).join('');

        // Bind delete memory buttons
        timelineList.querySelectorAll('.delete-mem-btn').forEach(btn => {
          btn.addEventListener('click', async () => {
            const id = btn.dataset.id;
            try {
              window.showSpinner(true);
              await API.twins.deleteMemory(id);
              window.showToast('Memory event removed.', 'info');
              await loadMemories();
              updateAllMetrics();
            } catch (err) {
              window.showToast(err.message, 'error');
            } finally {
              window.showSpinner(false);
            }
          });
        });

        lucide.createIcons();
      } catch (err) {
        console.error(err);
      }
    };

    // Calculate Dynamic Scores
    const calculateMetrics = () => {
      const bioLen = (userData.bio || '').length;
      const docCount = docsData.length;
      const memCount = memoriesData.length;
      const skillsCount = (userData.skills || '').split(',').filter(s => s.trim()).length;

      // Knowledge Score
      const kScore = Math.min(100, Math.round(15 + docCount * 18 + (bioLen > 100 ? 20 : 5)));
      // Memory Strength
      const mScore = Math.min(100, Math.round(10 + memCount * 15 + (userData.education ? 10 : 0) + (bioLen > 50 ? 10 : 0)));
      // Communication Score
      const cScore = Math.min(100, Math.round(50 + (userData.communicationStyle ? 15 : 0) + (userData.voiceProfile ? 25 : 0)));
      // Reasoning Score
      const rScore = Math.min(100, Math.round(30 + skillsCount * 6 + docCount * 6 + memCount * 4));

      return { kScore, mScore, cScore, rScore };
    };

    // Render metrics
    const renderMetrics = () => {
      const { kScore, mScore, cScore, rScore } = calculateMetrics();
      const containerMetrics = document.getElementById('intel-matrix');

      const items = [
        { label: 'Knowledge Score', val: kScore, color: 'from-indigo-500 to-blue-500' },
        { label: 'Memory Strength', val: mScore, color: 'from-purple-500 to-violet-500' },
        { label: 'Communication Score', val: cScore, color: 'from-amber-500 to-orange-500' },
        { label: 'Reasoning Score', val: rScore, color: 'from-emerald-500 to-teal-500' }
      ];

      containerMetrics.innerHTML = items.map(it => `
        <div class="space-y-1.5 text-xs">
          <div class="flex justify-between font-semibold">
            <span class="text-slate-400">${it.label}</span>
            <span class="text-slate-200">${it.val}%</span>
          </div>
          <div class="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r ${it.color} transition-all duration-1000" style="width: ${it.val}%"></div>
          </div>
        </div>
      `).join('');
    };

    const updateAllMetrics = () => {
      renderMetrics();
      updateStatusDisplay();
    };

    // Update Status display
    const updateStatusDisplay = () => {
      const badge = document.getElementById('status-badge');
      const progressFill = document.getElementById('init-progress-fill');
      const pct = document.getElementById('init-pct');
      const startBtn = document.getElementById('start-convo-btn');

      // Check status flags
      const hasId = userData.name && userData.bio;
      const hasDoc = docsData.length > 0;
      const hasVoice = userData.voiceProfile ? true : false;
      const isCon = userData.twinStatus === 'ready';

      // Update checkboxes in checklist
      const updateStep = (id, check) => {
        const el = document.getElementById(id);
        if (check) {
          el.className = 'flex items-center gap-2 text-emerald-400 font-semibold';
          el.innerHTML = `<i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i> ${el.innerText}`;
        } else {
          el.className = 'flex items-center gap-2 text-slate-500';
          el.innerHTML = `<i data-lucide="circle" class="w-3.5 h-3.5"></i> ${el.innerText}`;
        }
      };

      updateStep('step-id', hasId);
      updateStep('step-doc', hasDoc);
      updateStep('step-voice', hasVoice);
      updateStep('step-con', isCon);
      lucide.createIcons();

      // Determine progress percentage
      let currentProgress = 0;
      if (hasId) currentProgress += 25;
      if (hasDoc) currentProgress += 25;
      if (hasVoice) currentProgress += 25;
      if (isCon) currentProgress += 25;

      progressFill.style.width = `${currentProgress}%`;
      pct.innerText = `${currentProgress}%`;

      if (isCon) {
        badge.innerText = 'Ready';
        badge.className = 'text-[9px] font-extrabold uppercase px-2.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400';
        startBtn.disabled = false;
        startBtn.className = 'w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 hover:scale-[1.01] active:scale-95';
      } else {
        badge.innerText = 'Waiting';
        badge.className = 'text-[9px] font-extrabold uppercase px-2.5 py-0.5 rounded bg-slate-500/10 border border-slate-500/20 text-slate-400';
        startBtn.disabled = true;
        startBtn.className = 'w-full py-3.5 bg-indigo-600/10 border border-indigo-500/10 text-slate-600 rounded-xl text-xs font-bold cursor-not-allowed flex items-center justify-center gap-2';
      }

      // Update avatar name & role info
      document.getElementById('avatar-name').innerText = userData.name || "Owner's Twin";
      document.getElementById('avatar-job').innerText = userData.occupation || "Digital Creator";

      // If profileImage exists, render avatar preview
      const avatarBox = document.getElementById('avatar-uploader-preview');
      if (userData.profileImage) {
        avatarBox.innerHTML = `<img src="${userData.profileImage}" class="w-full h-full object-cover rounded-2xl">`;
      }

      // Show checkmark on voice status if cloned voice is present
      const voiceStatusBox = document.getElementById('voice-status-box');
      if (userData.voiceProfile) {
        voiceStatusBox.classList.remove('hidden');
      } else {
        voiceStatusBox.classList.add('hidden');
      }
    };

    // Render personality grid
    const renderPersonalityGrid = () => {
      const grid = document.getElementById('personality-grid');
      grid.innerHTML = personalities.map(p => {
        const isSelected = selectedPersonality === p.id;
        const color = isSelected ? 'border-purple-500/50 bg-purple-500/10 text-purple-400' : 'border-white/10 bg-white/[0.01] text-slate-400 hover:border-white/20';
        return `
          <button type="button" class="personality-btn p-4 border rounded-2xl text-left transition-all duration-200 hover:-translate-y-0.5 ${color}" data-id="${p.id}">
            <i data-lucide="${p.icon}" class="w-6 h-6 mb-2"></i>
            <span class="text-xs font-bold text-white block">${p.label}</span>
            <span class="text-[10px] text-slate-500 mt-1 block leading-relaxed">${p.desc}</span>
          </button>
        `;
      }).join('');

      grid.querySelectorAll('.personality-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          selectedPersonality = btn.dataset.id;
          renderPersonalityGrid();
          saveProfileDetails();
        });
      });
      lucide.createIcons();
    };

    // Form profile saves
    const saveProfileDetails = async () => {
      const payload = {
        name: document.getElementById('twin-name').value,
        age: parseInt(document.getElementById('twin-age').value) || 0,
        occupation: document.getElementById('twin-job').value,
        education: document.getElementById('twin-edu').value,
        interests: document.getElementById('twin-interests').value,
        bio: document.getElementById('twin-bio').value,
        communicationStyle: document.getElementById('comm-style').value,
        personality: document.getElementById('personality-traits').value,
        personalityEngine: selectedPersonality
      };

      try {
        const updateRes = await API.auth.updateProfile(payload);
        userData = updateRes.user;
        
        // Cache user session
        localStorage.setItem('chronomind_user', JSON.stringify({
          id: userData._id || userData.id,
          name: userData.name,
          email: userData.email,
          profileImage: userData.profileImage,
          isAdmin: userData.isAdmin
        }));

        window.updateUserSessionState();
        updateAllMetrics();
      } catch (err) {
        console.error(err);
      }
    };

    // Bind inputs to automatic save profile (debounce-like or simple blur save)
    ['twin-name', 'twin-age', 'twin-job', 'twin-edu', 'twin-interests', 'twin-bio', 'comm-style', 'personality-traits'].forEach(id => {
      document.getElementById(id).addEventListener('blur', saveProfileDetails);
    });

    // Profile photo upload trigger
    const avatarDropZone = document.getElementById('avatar-drop-zone');
    const avatarFileInput = document.getElementById('avatar-file-input');

    avatarDropZone.addEventListener('click', () => avatarFileInput.click());
    avatarFileInput.addEventListener('change', async (e) => {
      if (e.target.files[0]) {
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('profileImage', file);

        try {
          window.showSpinner(true);
          // Standard custom image uploads or direct updateProfile
          // If updateProfile accepts base64 or multipart, let's use base64 conversion
          const reader = new FileReader();
          reader.onload = async (event) => {
            const base64String = event.target.result;
            const updated = await API.auth.updateProfile({ profileImage: base64String });
            userData = updated.user;
            
            // update cached image
            const session = JSON.parse(localStorage.getItem('chronomind_user') || '{}');
            session.profileImage = userData.profileImage;
            localStorage.setItem('chronomind_user', JSON.stringify(session));

            window.updateUserSessionState();
            updateAllMetrics();
            window.showToast('Profile image updated!', 'success');
          };
          reader.readAsDataURL(file);
        } catch (err) {
          window.showToast(err.message, 'error');
        } finally {
          window.showSpinner(false);
        }
      }
    });

    // Add multiple Photos upload trigger
    const addPhotosTrigger = document.getElementById('add-photos-trigger');
    const photosFileInput = document.getElementById('photos-file-input');
    const photosList = document.getElementById('photos-list');

    addPhotosTrigger.addEventListener('click', () => photosFileInput.click());
    photosFileInput.addEventListener('change', async (e) => {
      if (e.target.files.length > 0) {
        window.showSpinner(true);
        try {
          const files = Array.from(e.target.files);
          for (let file of files) {
            // Upload to document/image base64 list or user profilePhotos array
            const reader = new FileReader();
            reader.onload = async (event) => {
              const base64Str = event.target.result;
              const currentPhotos = userData.profilePhotos || [];
              currentPhotos.push(base64Str);
              const updated = await API.auth.updateProfile({ profilePhotos: currentPhotos });
              userData = updated.user;
              renderPhotosList();
            };
            reader.readAsDataURL(file);
          }
          window.showToast('Visual files processed.', 'success');
        } catch (err) {
          window.showToast(err.message, 'error');
        } finally {
          window.showSpinner(false);
        }
      }
    });

    const renderPhotosList = () => {
      const photos = userData.profilePhotos || [];
      const addTrigger = document.getElementById('add-photos-trigger');
      
      // Clear all items except trigger
      const items = photosList.querySelectorAll('.uploaded-photo-preview');
      items.forEach(it => it.remove());

      photos.forEach((src, idx) => {
        const div = document.createElement('div');
        div.className = 'uploaded-photo-preview w-14 h-14 rounded-xl overflow-hidden bg-white/5 border border-white/10 relative group';
        div.innerHTML = `
          <img src="${src}" class="w-full h-full object-cover">
          <button type="button" class="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center text-red-400" data-idx="${idx}">
            <i data-lucide="trash-2" class="w-4 h-4"></i>
          </button>
        `;

        div.querySelector('button').addEventListener('click', async (e) => {
          e.stopPropagation();
          const removeIdx = parseInt(e.currentTarget.dataset.idx);
          const currentPhotos = userData.profilePhotos || [];
          currentPhotos.splice(removeIdx, 1);
          
          window.showSpinner(true);
          try {
            const updated = await API.auth.updateProfile({ profilePhotos: currentPhotos });
            userData = updated.user;
            renderPhotosList();
            window.showToast('Photo removed.', 'info');
          } catch (err) {
            window.showToast(err.message, 'error');
          } finally {
            window.showSpinner(false);
          }
        });

        photosList.insertBefore(div, addTrigger);
      });
      lucide.createIcons();
    };

    renderPhotosList();

    // Documents upload zone
    const uploadDocZone = document.getElementById('upload-doc-zone');
    const docFileInput = document.getElementById('doc-file-input');

    uploadDocZone.addEventListener('click', () => docFileInput.click());
    docFileInput.addEventListener('change', async (e) => {
      if (e.target.files[0]) {
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('file', file);

        try {
          window.showSpinner(true);
          const res = await API.twins.upload(formData);
          window.showToast(res.message, 'success');
          await loadDocs();
          updateAllMetrics();
        } catch (err) {
          window.showToast(err.message, 'error');
        } finally {
          window.showSpinner(false);
        }
      }
    });

    // Custom QnA Modal trigger
    document.getElementById('add-qna-zone').addEventListener('click', async () => {
      const question = prompt("Enter Question:");
      if (!question) return;
      const answer = prompt("Enter Answer details:");
      if (!answer) return;

      try {
        window.showSpinner(true);
        await API.twins.addQna({ question, answer });
        window.showToast('Note added to library.', 'success');
        await loadDocs();
        updateAllMetrics();
      } catch (err) {
        window.showToast(err.message, 'error');
      } finally {
        window.showSpinner(false);
      }
    });

    // Voice Upload triggering
    const voiceUploadTrigger = document.getElementById('voice-upload-trigger');
    const voiceFileInput = document.getElementById('voice-file-input');

    voiceUploadTrigger.addEventListener('click', () => voiceFileInput.click());
    voiceFileInput.addEventListener('change', async (e) => {
      if (e.target.files[0]) {
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('audio', file);

        try {
          window.showSpinner(true);
          const res = await API.twins.uploadVoice(formData);
          window.showToast(res.message, 'success');
          
          // Re-fetch profile for updated voice id
          const resProfile = await API.auth.getProfile();
          userData = resProfile.user;
          
          updateAllMetrics();
        } catch (err) {
          window.showToast(err.message, 'error');
        } finally {
          window.showSpinner(false);
        }
      }
    });

    // Test Cloned Voice
    document.getElementById('test-voice-btn').addEventListener('click', async () => {
      try {
        window.showSpinner(true);
        const res = await fetch('/api/twins/speak', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('chronomind_token')}`
          },
          body: JSON.stringify({ text: `Hello! This is a voice cloning sample of my digital twin matrix.` })
        });

        if (!res.ok) throw new Error('Speech synthesis endpoint error.');

        const audioBlob = await res.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        
        playTwinAudio(audioUrl);
        window.showToast('Synthesizing voice playback...', 'info');
      } catch (err) {
        window.showToast('Local fallback speech used: ' + err.message, 'warning');
        // fall back to WebSpeech
        speakLocalBrowserTTS(`Hello! This is a voice cloning sample of my digital twin matrix.`);
      } finally {
        window.showSpinner(false);
      }
    });

    // Memories Form Binds
    document.getElementById('add-memory-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const content = document.getElementById('mem-content').value;
      const category = document.getElementById('mem-category').value;

      try {
        window.showSpinner(true);
        await API.twins.addMemory({ content, category });
        document.getElementById('mem-content').value = '';
        window.showToast('Memory timeline updated!', 'success');
        await loadMemories();
        updateAllMetrics();
      } catch (err) {
        window.showToast(err.message, 'error');
      } finally {
        window.showSpinner(false);
      }
    });

    // INITIALIZE CONSCIOUSNESS Sequence
    document.getElementById('initialize-consciousness-btn').addEventListener('click', async () => {
      // Start progress sequence
      const btn = document.getElementById('initialize-consciousness-btn');
      const progressFill = document.getElementById('init-progress-fill');
      const pct = document.getElementById('init-pct');

      btn.disabled = true;
      btn.innerText = '🧠 Compiling Neural Vectors...';

      let prog = 0;
      const interval = setInterval(() => {
        prog += 5;
        progressFill.style.width = `${prog}%`;
        pct.innerText = `${prog}%`;
        if (prog >= 100) {
          clearInterval(interval);
          completeConsciousnessInit();
        }
      }, 100);
    });

    const completeConsciousnessInit = async () => {
      try {
        window.showSpinner(true);
        const res = await API.twins.train();
        window.showToast(res.message, 'success');
        
        // Refresh User profile
        const resProfile = await API.auth.getProfile();
        userData = resProfile.user;

        document.getElementById('initialize-consciousness-btn').disabled = false;
        document.getElementById('initialize-consciousness-btn').innerText = '🧠 Re-Initialize Consciousness';

        updateAllMetrics();
      } catch (err) {
        window.showToast(err.message, 'error');
        document.getElementById('initialize-consciousness-btn').disabled = false;
        document.getElementById('initialize-consciousness-btn').innerText = '🧠 Initialize Consciousness';
      } finally {
        window.showSpinner(false);
      }
    };

    // Talking Avatar Audio Visualizer Player
    const playTwinAudio = (url) => {
      if (audioContext) {
        audioContext.close();
      }
      
      const audio = new Audio(url);
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioContext.createMediaElementSource(audio);
      audioAnalyser = audioContext.createAnalyser();
      
      source.connect(audioAnalyser);
      audioAnalyser.connect(audioContext.destination);
      audioAnalyser.fftSize = 64;

      const bufferLength = audioAnalyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      audio.play();
      animateMouthSync(dataArray);

      audio.onended = () => {
        cancelAnimationFrame(speakingLoopId);
        resetMouthPosition();
      };
    };

    const animateMouthSync = (dataArray) => {
      audioAnalyser.getByteFrequencyData(dataArray);
      
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        sum += dataArray[i];
      }
      const averageVolume = sum / dataArray.length; // 0 to 255

      // Map averageVolume to mouth height
      const mouthHeight = Math.max(1, Math.min(12, averageVolume / 10)); 
      const mouth = document.getElementById('avatar-mouth');
      if (mouth) {
        // Change SVG Q mouth path
        mouth.setAttribute('d', `M43,53 Q50,${53 + mouthHeight} 57,53`);
      }

      speakingLoopId = requestAnimationFrame(() => animateMouthSync(dataArray));
    };

    const resetMouthPosition = () => {
      const mouth = document.getElementById('avatar-mouth');
      if (mouth) {
        mouth.setAttribute('d', 'M43,53 Q50,53 57,53');
      }
    };

    const speakLocalBrowserTTS = (text) => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        
        // Retrieve english voice
        const voices = window.speechSynthesis.getVoices();
        const englishVoice = voices.find(v => v.lang.startsWith('en'));
        if (englishVoice) utterance.voice = englishVoice;

        // Simulate speaking loop since WebSpeech doesn't export analyser nodes
        utterance.onstart = () => {
          simulateSpeechWaves();
        };

        utterance.onend = () => {
          cancelAnimationFrame(speakingLoopId);
          resetMouthPosition();
        };

        window.speechSynthesis.speak(utterance);
      } else {
        window.showToast('Local TTS is not supported in this browser.', 'warning');
      }
    };

    const simulateSpeechWaves = () => {
      const mouth = document.getElementById('avatar-mouth');
      if (mouth) {
        const height = 1 + Math.random() * 8;
        mouth.setAttribute('d', `M43,53 Q50,${53 + height} 57,53`);
      }
      speakingLoopId = requestAnimationFrame(simulateSpeechWaves);
    };

    // SVGAntimation Blinking & Breathing Loop
    const startAvatarIdleBlinking = () => {
      setInterval(() => {
        const eyeLeft = document.getElementById('eye-left');
        const eyeRight = document.getElementById('eye-right');
        if (eyeLeft && eyeRight) {
          eyeLeft.setAttribute('ry', '0.5');
          eyeRight.setAttribute('ry', '0.5');
          setTimeout(() => {
            eyeLeft.setAttribute('ry', '3.5');
            eyeRight.setAttribute('ry', '3.5');
          }, 150);
        }
      }, 4000);
    };

    startAvatarIdleBlinking();

    // ==========================================
    // DIALOG DIALOG CHAT MODAL INTERACTION
    // ==========================================
    const convoModal = document.getElementById('convo-modal');
    const startConvoBtn = document.getElementById('start-convo-btn');
    const closeConvoModal = document.getElementById('close-convo-modal');
    const convoMessages = document.getElementById('convo-messages');
    const convoForm = document.getElementById('convo-input-form');
    const textInput = document.getElementById('convo-text-input');
    const convoMicBtn = document.getElementById('convo-mic-btn');
    const voicePlaybackMode = document.getElementById('voice-playback-mode');

    startConvoBtn.addEventListener('click', () => {
      // Reset chat window
      convoMessages.innerHTML = `
        <div class="message-bubble-twin bg-white/5 border border-white/5 p-3 rounded-2xl text-xs max-w-sm text-slate-300">
          Hello! I am the digital twin representation of ${userData.name || 'Owner'}. I have processed my identity and knowledge timeline successfully. Go ahead and ask me anything about my background, skills, or projects.
        </div>
      `;
      document.getElementById('chat-header-name').innerText = `${userData.name || 'Owner'} Twin`;
      
      const headerAvatar = document.getElementById('chat-header-avatar');
      if (userData.profileImage) {
        headerAvatar.innerHTML = `<img src="${userData.profileImage}" class="w-full h-full object-cover">`;
      }

      convoModal.classList.remove('hidden');
    });

    closeConvoModal.addEventListener('click', () => {
      convoModal.classList.add('hidden');
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      if (audioContext) audioContext.close();
      const videoPlayer = document.getElementById('did-video-player');
      if (videoPlayer) {
        videoPlayer.pause();
        videoPlayer.classList.add('hidden');
      }
    });

    // Chat submit
    convoForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const question = textInput.value.trim();
      if (!question) return;

      // Add user message
      convoMessages.insertAdjacentHTML('beforeend', `
        <div class="flex justify-end">
          <div class="message-bubble-user bg-indigo-600 text-white p-3 rounded-2xl text-xs max-w-sm">
            ${question}
          </div>
        </div>
      `);

      textInput.value = '';
      convoMessages.scrollTo({ top: convoMessages.scrollHeight, behavior: 'smooth' });

      // Show thinking status
      document.getElementById('avatar-thinking').classList.remove('hidden');

      try {
        const res = await API.twins.ask(question);
        
        // Hide thinking
        document.getElementById('avatar-thinking').classList.add('hidden');

        // Add twin response message
        convoMessages.insertAdjacentHTML('beforeend', `
          <div class="message-bubble-twin bg-white/5 border border-white/5 p-3 rounded-2xl text-xs max-w-sm text-slate-300">
            ${res.answer}
          </div>
        `);
        convoMessages.scrollTo({ top: convoMessages.scrollHeight, behavior: 'smooth' });

        // Update Grounding panels
        const citationsPanel = document.getElementById('citations-panel');
        if (res.citations && res.citations.length > 0) {
          citationsPanel.innerHTML = res.citations.map(c => `
            <div class="p-1.5 bg-white/[0.02] border border-white/5 rounded">
              <span class="font-semibold text-slate-400 block">${c.title}</span>
              <p class="text-[9px] text-slate-600 line-clamp-2">${c.snippet}</p>
            </div>
          `).join('');
        } else {
          citationsPanel.innerHTML = `<span class="italic text-slate-600">No documents references used.</span>`;
        }

        const memoriesPanel = document.getElementById('memories-retrieved-panel');
        if (res.memoriesUsed && res.memoriesUsed.length > 0) {
          memoriesPanel.innerHTML = res.memoriesUsed.map(m => `
            <div class="p-1.5 bg-white/[0.02] border border-white/5 rounded text-[9px] text-slate-400">
              ${m}
            </div>
          `).join('');
        } else {
          memoriesPanel.innerHTML = `<span class="italic text-slate-600">No personal memory contexts retrieved.</span>`;
        }

        // D-ID video playback
        const videoPlayer = document.getElementById('did-video-player');
        if (res.videoUrl && videoPlayer) {
          videoPlayer.src = res.videoUrl;
          videoPlayer.classList.remove('hidden');
          videoPlayer.play();
          videoPlayer.onended = () => {
            videoPlayer.classList.add('hidden');
          };
        } else {
          // Fall back to TTS synthesis
          const playback = voicePlaybackMode.value;
          if (playback === 'elevenlabs') {
            try {
              const speakRes = await fetch('/api/twins/speak', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${localStorage.getItem('chronomind_token')}`
                },
                body: JSON.stringify({ text: res.answer })
              });

              if (speakRes.ok) {
                const audioBlob = await speakRes.blob();
                const audioUrl = URL.createObjectURL(audioBlob);
                playTwinAudio(audioUrl);
              } else {
                speakLocalBrowserTTS(res.answer);
              }
            } catch (err) {
              speakLocalBrowserTTS(res.answer);
            }
          } else if (playback === 'browser') {
            speakLocalBrowserTTS(res.answer);
          }
        }

      } catch (err) {
        document.getElementById('avatar-thinking').classList.add('hidden');
        window.showToast(err.message, 'error');
      }
    });

    // Voice recognition (Speech to Text)
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      convoMicBtn.addEventListener('click', () => {
        recognition.start();
        convoMicBtn.innerHTML = `<i data-lucide="mic" class="w-4 h-4 text-red-500 animate-pulse"></i>`;
        lucide.createIcons();
      });

      recognition.onresult = (event) => {
        const result = event.results[0][0].transcript;
        textInput.value = result;
      };

      recognition.onend = () => {
        convoMicBtn.innerHTML = `<i data-lucide="mic" class="w-4 h-4 text-slate-400"></i>`;
        lucide.createIcons();
      };
    } else {
      convoMicBtn.style.display = 'none';
    }

    // Load elements initially
    await loadDocs();
    await loadMemories();
    renderPersonalityGrid();
    updateAllMetrics();

    lucide.createIcons();

  } catch (err) {
    console.error(err);
    window.showToast(err.message, 'error');
  } finally {
    window.showSpinner(false);
  }
};
