/* ==========================================================================
   Smart College Assistance - Prototype Application Logic (ES6)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Global Application State
  const state = {
    currentScreen: 'splash',
    currentRole: 'student', // 'student' | 'faculty' | 'admin'
    viewMode: 'mobile', // 'mobile' | 'desktop'
    theme: 'light',
    activeDay: 'Mon',
    noticeFilter: 'all',
    assignmentFilter: 'all',
    user: {
      name: 'Alex Rivera',
      rollNo: '2024-CS-108',
      dept: 'Computer Science & Engineering',
      sem: 'Semester 6',
      email: 'alex.rivera@smartcollege.edu',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250'
    }
  };

  // DOM Elements
  const demoScreenSelect = document.getElementById('demo-screen-select');
  const toggleViewBtn = document.getElementById('toggle-view-btn');
  const toggleThemeBtn = document.getElementById('toggle-theme-btn');
  const appContainer = document.querySelector('.app-container');
  const navItems = document.querySelectorAll('.nav-item');
  const chatMessages = document.getElementById('chat-messages');
  const chatInput = document.getElementById('chat-input');
  const chatSendBtn = document.getElementById('chat-send-btn');

  // Initialize
  init();

  function init() {
    setupEventListeners();
    renderUser();
    updateTheme();
  }

  function setupEventListeners() {
    // Top Bar Demo Dropdown Navigation
    if (demoScreenSelect) {
      demoScreenSelect.addEventListener('change', (e) => {
        navigateTo(e.target.value);
      });
    }

    // Toggle Desktop / Mobile View
    if (toggleViewBtn) {
      toggleViewBtn.addEventListener('click', () => {
        state.viewMode = state.viewMode === 'mobile' ? 'desktop' : 'mobile';
        if (state.viewMode === 'desktop') {
          appContainer.classList.add('desktop-mode');
          toggleViewBtn.classList.add('active');
          toggleViewBtn.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
            Mobile Frame
          `;
        } else {
          appContainer.classList.remove('desktop-mode');
          toggleViewBtn.classList.remove('active');
          toggleViewBtn.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
            Desktop View
          `;
        }
      });
    }

    // Theme Toggle
    if (toggleThemeBtn) {
      toggleThemeBtn.addEventListener('click', () => {
        state.theme = state.theme === 'light' ? 'dark' : 'light';
        updateTheme();
      });
    }

    // Bottom Navigation Clicks
    navItems.forEach(item => {
      item.addEventListener('click', () => {
        const targetScreen = item.getAttribute('data-screen');
        if (targetScreen) navigateTo(targetScreen);
      });
    });

    // Quick Action Pill Triggers
    document.querySelectorAll('[data-navigate]').forEach(el => {
      el.addEventListener('click', () => {
        const target = el.getAttribute('data-navigate');
        if (target) navigateTo(target);
      });
    });

    // Role Autofill Buttons on Login Screen
    document.querySelectorAll('.role-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.role-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.currentRole = btn.getAttribute('data-role');
        autofillLoginCredentials(state.currentRole);
      });
    });

    // Login Form Submit
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const loginBtn = document.getElementById('login-submit-btn');
        loginBtn.innerHTML = `
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="spin"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/></svg>
          Authenticating...
        `;
        setTimeout(() => {
          loginBtn.innerHTML = `Login to Portal`;
          navigateTo('dashboard');
          showToast('Welcome back, Alex! Login successful.');
        }, 800);
      });
    }

    // Timetable Day Filter Tabs
    document.querySelectorAll('.timetable-day-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.timetable-day-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        state.activeDay = tab.innerText;
        filterTimetable(state.activeDay);
      });
    });

    // Notice Category Filters
    document.querySelectorAll('.notice-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.notice-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const filter = tab.getAttribute('data-filter');
        filterNotices(filter);
      });
    });

    // Notice Search Input
    const noticeSearch = document.getElementById('notice-search');
    if (noticeSearch) {
      noticeSearch.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        document.querySelectorAll('.notice-card').forEach(card => {
          const text = card.innerText.toLowerCase();
          card.style.display = text.includes(query) ? 'flex' : 'none';
        });
      });
    }

    // AI Chatbot Quick Prompt Chips
    document.querySelectorAll('.prompt-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const prompt = chip.innerText;
        sendChatMessage(prompt);
      });
    });

    // Chatbot Send Message Trigger
    if (chatSendBtn && chatInput) {
      chatSendBtn.addEventListener('click', () => {
        if (chatInput.value.trim()) {
          sendChatMessage(chatInput.value.trim());
          chatInput.value = '';
        }
      });

      chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && chatInput.value.trim()) {
          sendChatMessage(chatInput.value.trim());
          chatInput.value = '';
        }
      });
    }

    // Modal Close Buttons
    document.querySelectorAll('.modal-close-trigger').forEach(btn => {
      btn.addEventListener('click', () => {
        closeAllModals();
      });
    });

    // Open Hall Ticket Modal
    const viewHallTicketBtn = document.getElementById('open-hall-ticket-btn');
    if (viewHallTicketBtn) {
      viewHallTicketBtn.addEventListener('click', () => {
        openModal('modal-hall-ticket');
      });
    }

    // Open Upload Assignment Modal
    document.querySelectorAll('.open-upload-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const title = btn.getAttribute('data-asgn-title') || 'Assignment Submission';
        document.getElementById('upload-modal-title').innerText = title;
        openModal('modal-upload-assignment');
      });
    });

    // Download Report Simulation
    const downloadAttBtn = document.getElementById('download-att-report-btn');
    if (downloadAttBtn) {
      downloadAttBtn.addEventListener('click', () => {
        downloadAttBtn.innerText = 'Generating PDF...';
        setTimeout(() => {
          downloadAttBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Report Downloaded!
          `;
          showToast('Attendance_Report_Sem6_AlexRivera.pdf downloaded!');
          setTimeout(() => {
            downloadAttBtn.innerHTML = `
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Download PDF Report
            `;
          }, 3000);
        }, 1000);
      });
    }

    // Print Hall Ticket Action
    const printTicketBtn = document.getElementById('print-ticket-btn');
    if (printTicketBtn) {
      printTicketBtn.addEventListener('click', () => {
        showToast('Preparing Hall Ticket for printing...');
        window.print();
      });
    }
  }

  // Navigation Controller
  function navigateTo(screenId) {
    state.currentScreen = screenId;

    // Update Screens visibility
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const targetScreen = document.getElementById(`screen-${screenId}`);
    if (targetScreen) {
      targetScreen.classList.add('active');
    }

    // Update Top Dropdown Selector
    if (demoScreenSelect) {
      demoScreenSelect.value = screenId;
    }

    // Update Bottom Navigation items
    navItems.forEach(item => {
      if (item.getAttribute('data-screen') === screenId) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Hide bottom navbar on splash and login screens
    const bottomNav = document.querySelector('.bottom-nav');
    if (bottomNav) {
      if (screenId === 'splash' || screenId === 'login') {
        bottomNav.style.display = 'none';
      } else {
        bottomNav.style.display = 'flex';
      }
    }

    // Scroll to top of main viewport
    const viewport = document.querySelector('.main-viewport');
    if (viewport) viewport.scrollTop = 0;
  }

  // Render User Data in UI
  function renderUser() {
    document.querySelectorAll('.user-name-text').forEach(el => el.innerText = state.user.name);
    document.querySelectorAll('.user-roll-text').forEach(el => el.innerText = state.user.rollNo);
    document.querySelectorAll('.user-dept-text').forEach(el => el.innerText = state.user.dept);
    document.querySelectorAll('.user-email-text').forEach(el => el.innerText = state.user.email);
  }

  // Role Autofill Helper
  function autofillLoginCredentials(role) {
    const idInput = document.getElementById('login-id');
    const pwdInput = document.getElementById('login-password');
    if (!idInput || !pwdInput) return;

    if (role === 'student') {
      idInput.value = '2024-CS-108';
      pwdInput.value = '••••••••';
    } else if (role === 'faculty') {
      idInput.value = 'FAC-CS-402';
      pwdInput.value = '••••••••';
    } else if (role === 'admin') {
      idInput.value = 'ADM-OFFICE-01';
      pwdInput.value = '••••••••';
    }
  }

  // Timetable Day Filter
  function filterTimetable(day) {
    showToast(`Showing timetable for ${day}`);
  }

  // Notice Filtering
  function filterNotices(category) {
    document.querySelectorAll('.notice-card').forEach(card => {
      if (category === 'all' || card.getAttribute('data-category') === category) {
        card.style.display = 'flex';
      } else {
        card.style.display = 'none';
      }
    });
  }

  // AI Chatbot Core Interaction Logic
  function sendChatMessage(text) {
    // Append User Message
    const userBubble = document.createElement('div');
    userBubble.className = 'chat-bubble user';
    userBubble.innerText = text;
    chatMessages.appendChild(userBubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Simulate Bot Typing State
    const typingBubble = document.createElement('div');
    typingBubble.className = 'chat-bubble bot typing';
    typingBubble.innerHTML = `<span style="opacity: 0.6">Campus AI is thinking...</span>`;
    chatMessages.appendChild(typingBubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    setTimeout(() => {
      chatMessages.removeChild(typingBubble);
      const botResponse = generateBotResponse(text);
      const botBubble = document.createElement('div');
      botBubble.className = 'chat-bubble bot';
      botBubble.innerHTML = botResponse;
      chatMessages.appendChild(botBubble);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 900);
  }

  function generateBotResponse(query) {
    const q = query.toLowerCase();

    if (q.includes('attendance')) {
      return `
        <strong>📊 Attendance Summary:</strong><br>
        Your overall attendance is <strong>86.4%</strong> (Safe status &gt; 75%).<br><br>
        • DBMS: 88% (22/25)<br>
        • Web Technologies: 92% (23/25)<br>
        • AI & Machine Learning: 78% (18/23)<br>
        • Computer Networks: 85% (17/20)<br><br>
        <em>Tip: You can afford to miss 2 DBMS classes while keeping &gt;75%.</em>
      `;
    }

    if (q.includes('next class') || q.includes('timetable') || q.includes('schedule')) {
      return `
        <strong>⏰ Upcoming Classes Today (Mon):</strong><br>
        1. <strong>AI & Machine Learning Lab</strong> — 11:15 AM (Lab 402 - Ongoing)<br>
        2. <strong>Computer Networks</strong> — 02:00 PM (Seminar Hall B)<br>
        3. <strong>Database Systems Tutorial</strong> — 03:30 PM (Room 204)<br><br>
        <a href="#" style="color: var(--primary); text-decoration: underline;" onclick="window.navigateTo('timetable'); return false;">View Full Timetable &rarr;</a>
      `;
    }

    if (q.includes('exam') || q.includes('hall ticket')) {
      return `
        <strong>📝 End-Sem Exam Schedule:</strong><br>
        • <strong>Aug 14</strong>: DBMS (Code: CS601) - 10:00 AM<br>
        • <strong>Aug 16</strong>: Web Tech (Code: CS602) - 10:00 AM<br>
        • <strong>Aug 18</strong>: AI & ML (Code: CS603) - 10:00 AM<br><br>
        ✅ Your Hall Ticket is approved! <a href="#" style="color: var(--primary); font-weight:700;" onclick="window.openModal('modal-hall-ticket'); return false;">Click here to View & Download Hall Ticket</a>
      `;
    }

    if (q.includes('assignment') || q.includes('pending')) {
      return `
        <strong>📂 Pending Assignments:</strong><br>
        1. <strong>Web Tech Project Report</strong> — Due: Tomorrow, 11:59 PM<br>
        2. <strong>AI Model Training Lab Assignment</strong> — Due: Aug 08<br><br>
        <a href="#" style="color: var(--primary); font-weight:700;" onclick="window.navigateTo('assignments'); return false;">Submit Assignment Now &rarr;</a>
      `;
    }

    if (q.includes('leave') || q.includes('apply')) {
      return `
        <strong>📝 Leave Application Process:</strong><br>
        1. Go to Profile &rarr; Leave Requests.<br>
        2. Fill in dates and upload medical or parent recommendation note.<br>
        3. Department HOD approves within 24 hours.
      `;
    }

    return `
      I'm your <strong>Smart Campus AI Assistant</strong>! 🎓<br><br>
      You can ask me about:<br>
      • "What's my attendance status?"<br>
      • "When is my next class?"<br>
      • "Show upcoming exams & hall ticket"<br>
      • "List pending assignments"<br>
      • "Placement drive announcements"
    `;
  }

  // Toast Notification Helper
  function showToast(message) {
    let toast = document.getElementById('app-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'app-toast';
      toast.style.cssText = `
        position: fixed;
        bottom: 80px;
        left: 50%;
        transform: translateX(-50%);
        background: #0F172A;
        color: #FFFFFF;
        padding: 10px 20px;
        border-radius: 9999px;
        font-size: 13px;
        font-weight: 600;
        z-index: 2000;
        box-shadow: 0 10px 25px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        gap: 8px;
        transition: all 0.3s ease;
        opacity: 0;
      `;
      document.body.appendChild(toast);
    }

    toast.innerHTML = `✨ ${message}`;
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(-10px)';

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(0)';
    }, 2800);
  }

  // Modal Controllers
  window.openModal = function(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('active');
  };

  window.closeAllModals = function() {
    document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.remove('active'));
  };

  window.navigateTo = navigateTo;

  function updateTheme() {
    if (state.theme === 'dark') {
      document.body.classList.add('dark-theme');
      if (toggleThemeBtn) toggleThemeBtn.innerText = '☀️ Light Mode';
    } else {
      document.body.classList.remove('dark-theme');
      if (toggleThemeBtn) toggleThemeBtn.innerText = '🌙 Dark Mode';
    }
  }
});
