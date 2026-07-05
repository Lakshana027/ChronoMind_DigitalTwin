import { API } from './api.js';

export const renderLoginView = (container) => {
  container.innerHTML = `
    <div class="max-w-md w-full mx-auto my-12 px-6">
      <div class="glass-card rounded-3xl p-8 border border-white/10 relative overflow-hidden">
        <div class="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
        <div class="text-center mb-8">
          <h2 class="font-display font-extrabold text-3xl text-white mb-2">Welcome Back</h2>
          <p class="text-sm text-slate-400">Log in to manage your AI digital twin and knowledge library.</p>
        </div>
        
        <form id="login-form" class="space-y-5">
          <div>
            <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2" for="email">Email Address</label>
            <input type="email" id="login-email" required placeholder="you@example.com" class="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition-all text-slate-200 glass-input">
          </div>
          <div>
            <div class="flex justify-between items-center mb-2">
              <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider" for="password">Password</label>
              <a href="#/forgot-password" class="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">Forgot Password?</a>
            </div>
            <input type="password" id="login-password" required placeholder="••••••••" class="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition-all text-slate-200 glass-input">
          </div>
          
          <button type="submit" class="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/20 hover:scale-[1.01] active:scale-95 transition-all text-sm mt-4">
            Sign In
          </button>
        </form>
        
        <div class="text-center mt-6 pt-6 border-t border-white/5 text-sm text-slate-400">
          Don't have an account? 
          <a href="#/register" class="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">Register here</a>
        </div>
      </div>
    </div>
  `;

  // Bind submit event
  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
      window.showSpinner(true);
      const data = await API.auth.login({ email, password });
      localStorage.setItem('chronomind_token', data.token);
      localStorage.setItem('chronomind_user', JSON.stringify(data.user));
      
      window.showToast('Login successful! Welcome back.', 'success');
      
      // Update global user details and route to dashboard
      window.updateUserSessionState();
      window.location.hash = '#/dashboard';
    } catch (err) {
      window.showToast(err.message, 'error');
    } finally {
      window.showSpinner(false);
    }
  });
};

export const renderRegisterView = (container) => {
  container.innerHTML = `
    <div class="max-w-md w-full mx-auto my-12 px-6">
      <div class="glass-card rounded-3xl p-8 border border-white/10 relative overflow-hidden">
        <div class="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
        <div class="text-center mb-8">
          <h2 class="font-display font-extrabold text-3xl text-white mb-2">Create Account</h2>
          <p class="text-sm text-slate-400">Start preserving your legacy with a digital twin representation today.</p>
        </div>
        
        <form id="register-form" class="space-y-5">
          <div>
            <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2" for="reg-name">Full Name</label>
            <input type="text" id="reg-name" required placeholder="John Doe" class="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition-all text-slate-200 glass-input">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2" for="reg-email">Email Address</label>
            <input type="email" id="reg-email" required placeholder="john@example.com" class="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition-all text-slate-200 glass-input">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2" for="reg-password">Password</label>
            <input type="password" id="reg-password" required placeholder="Min 6 characters" class="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition-all text-slate-200 glass-input">
          </div>
          
          <button type="submit" class="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/20 hover:scale-[1.01] active:scale-95 transition-all text-sm mt-4">
            Register Account
          </button>
        </form>
        
        <div class="text-center mt-6 pt-6 border-t border-white/5 text-sm text-slate-400">
          Already registered? 
          <a href="#/login" class="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">Sign in here</a>
        </div>
      </div>
    </div>
  `;

  // Bind submit event
  document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;

    try {
      window.showSpinner(true);
      const data = await API.auth.register({ name, email, password });
      localStorage.setItem('chronomind_token', data.token);
      localStorage.setItem('chronomind_user', JSON.stringify(data.user));
      
      window.showToast('Registration successful! Profile initialized.', 'success');
      
      // Update global user details and route to twin settings
      window.updateUserSessionState();
      window.location.hash = '#/my-twin';
    } catch (err) {
      window.showToast(err.message, 'error');
    } finally {
      window.showSpinner(false);
    }
  });
};

export const renderForgotPasswordView = (container) => {
  container.innerHTML = `
    <div class="max-w-md w-full mx-auto my-12 px-6">
      <div class="glass-card rounded-3xl p-8 border border-white/10 relative overflow-hidden">
        <div class="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
        <div class="text-center mb-8">
          <h2 class="font-display font-extrabold text-3xl text-white mb-2">Reset Password</h2>
          <p class="text-sm text-slate-400">Specify your email below to request a simulated recovery code.</p>
        </div>
        
        <form id="forgot-form" class="space-y-5">
          <div>
            <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2" for="forgot-email">Email Address</label>
            <input type="email" id="forgot-email" required placeholder="you@example.com" class="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition-all text-slate-200 glass-input">
          </div>
          
          <button type="submit" class="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/20 hover:scale-[1.01] active:scale-95 transition-all text-sm mt-4">
            Reset Password
          </button>
        </form>
        
        <div class="text-center mt-6 pt-6 border-t border-white/5 text-sm text-slate-400">
          Remembered details? 
          <a href="#/login" class="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">Sign in here</a>
        </div>
      </div>
    </div>
  `;

  // Bind submit event
  document.getElementById('forgot-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('forgot-email').value;

    try {
      window.showSpinner(true);
      const data = await API.auth.forgotPassword(email);
      window.showToast(data.message, 'success');
      window.location.hash = '#/login';
    } catch (err) {
      window.showToast(err.message, 'error');
    } finally {
      window.showSpinner(false);
    }
  });
};
