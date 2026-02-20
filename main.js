import './style.css'
import { agent } from './agent.js'

function renderApp() {
  document.querySelector('#app').innerHTML = `
    <aside class="sidebar">
      <div class="logo">
        <i data-lucide="zap"></i>
        <span>Aegis AI</span>
      </div>
      <nav>
        <ul class="nav-links">
          <li><a class="nav-item active" data-view="dashboard"><i data-lucide="layout-dashboard"></i>Dashboard</a></li>
          <li><a class="nav-item" data-view="tasks"><i data-lucide="check-circle"></i>Tasks</a></li>
          <li><a class="nav-item" data-view="schedule"><i data-lucide="calendar"></i>Schedule</a></li>
          <li><a class="nav-item" data-view="goals"><i data-lucide="target"></i>Goals</a></li>
          <li><a class="nav-item" data-view="assistant"><i data-lucide="message-square"></i>AI Assistant</a></li>
          <li><a class="nav-item" data-view="settings"><i data-lucide="settings"></i>Settings</a></li>
        </ul>
      </nav>
    </aside>

    <main class="main-content">
      <header>
        <h1>Good evening, ${agent.preferences.name}</h1>
        <p class="subtitle">Here's what's happening today.</p>
      </header>

      <div class="dashboard-grid">
        <div class="glass-panel col-8">
          <h3 class="section-title"><i data-lucide="list-todo"></i> Priority Tasks</h3>
          <div id="task-list">
            ${agent.tasks.map(task => `
              <div class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                <div class="task-checkbox">
                  <i data-lucide="check" style="width: 12px; height: 12px; opacity: ${task.completed ? 1 : 0};"></i>
                </div>
                <div class="task-content">
                  <span class="task-title">${task.title}</span>
                  <div class="task-meta">
                    <span><i data-lucide="clock" style="width: 12px; height: 12px; vertical-align: middle;"></i> ${task.time}</span>
                    <span><i data-lucide="tag" style="width: 12px; height: 12px; vertical-align: middle;"></i> ${task.category}</span>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="glass-panel col-4">
          <h3 class="section-title"><i data-lucide="bell"></i> Reminders</h3>
          <div id="reminders-list">
            ${agent.getReminders().map(rem => `
              <div class="insight-card" style="border-left: 4px solid ${rem.type === 'urgent' ? 'var(--accent-purple)' : 'var(--accent-blue)'};">
                <p class="insight-text">${rem.text}</p>
              </div>
            `).join('')}
          </div>
          <br>
          <h3 class="section-title"><i data-lucide="brain"></i> AI Insights</h3>
          <div id="ai-insights">
            <p class="loading">Analyzing...</p>
          </div>
        </div>

        <div class="glass-panel col-12">
          <h3 class="section-title"><i data-lucide="activity"></i> Daily Progress</h3>
          <div class="dashboard-grid" style="margin-top: 0;">
             <div class="stat-card col-4">
               <span class="stat-value">${agent.tasks.filter(t => t.completed).length}</span>
               <span class="stat-label">Tasks Completed</span>
             </div>
             <div class="stat-card col-4">
               <span class="stat-value">${Math.round((agent.tasks.filter(t => t.completed).length / (agent.tasks.length || 1)) * 100)}%</span>
               <span class="stat-label">Goal Accuracy</span>
             </div>
             <div class="stat-card col-4">
               <span class="stat-value">3.5h</span>
               <span class="stat-label">Focus Time</span>
             </div>
          </div>
        </div>
      </div>
    </main>
  `

  // Re-initialize Lucide icons
  lucide.createIcons();

  // Re-attach event listeners
  attachEventListeners();

  // Load AI Insights
  loadInsights();
}

async function loadInsights() {
  const insights = await agent.getInsights();
  const container = document.querySelector('#ai-insights');
  if (container) {
    container.innerHTML = insights.map(insight => `
      <div class="insight-card">
        <p class="insight-text">${insight.text}</p>
      </div>
    `).join('');
  }
}

function attachEventListeners() {
  // Navigation
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const view = item.getAttribute('data-view');
      switchView(view);
    });
  });

  // Task completion toggle
  document.querySelectorAll('.task-item').forEach(item => {
    item.addEventListener('click', () => {
      const id = parseInt(item.getAttribute('data-id'));
      agent.toggleTask(id);
      renderApp();
    });
  });
}

function switchView(viewName) {
  if (viewName === 'settings') {
    renderSettings();
  } else if (viewName === 'assistant') {
    renderAssistant();
  } else if (viewName === 'dashboard') {
    renderApp();
  } else {
    renderApp();
  }

  // Update active state in sidebar
  document.querySelectorAll('.nav-item').forEach(item => {
    if (item.getAttribute('data-view') === viewName) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });
}

function renderSettings() {
  document.querySelector('.main-content').innerHTML = `
    <header>
      <h1>Settings</h1>
      <p class="subtitle">Customize your AI companion.</p>
    </header>
    <div class="dashboard-grid">
      <div class="glass-panel col-6">
        <h3 class="section-title"><i data-lucide="user"></i> Personalization</h3>
        <div class="settings-form">
          <div style="margin-bottom: 1.5rem;">
            <label style="display: block; margin-bottom: 0.5rem; color: var(--text-dim);">Your Name</label>
            <input type="text" id="user-name-input" value="${agent.preferences.name}" style="width: 100%; padding: 0.85rem; border-radius: 0.75rem; background: rgba(255,255,255,0.05); border: 1px solid var(--glass-border); color: white; font-family: inherit;">
          </div>
          <button id="save-settings" class="btn-primary" style="padding: 0.85rem 1.5rem; border-radius: 0.75rem; background: var(--accent-blue); border: none; color: var(--primary-bg); font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 0.5rem;">
            <i data-lucide="save" style="width: 18px; height: 18px;"></i>
            Save Changes
          </button>
        </div>
      </div>
    </div>
  `;
  lucide.createIcons();

  document.querySelector('#save-settings')?.addEventListener('click', () => {
    const newName = document.querySelector('#user-name-input').value;
    agent.updatePreference('name', newName);
    switchView('dashboard');
  });
}

function renderAssistant() {
  document.querySelector('.main-content').innerHTML = `
    <header>
      <h1>AI Assistant</h1>
      <p class="subtitle">Ask me anything or give me a task.</p>
    </header>
    <div class="dashboard-grid">
      <div class="glass-panel col-12" style="height: calc(100vh - 250px); display: flex; flex-direction: column;">
        <div id="chat-history" style="flex: 1; overflow-y: auto; padding-right: 1rem; margin-bottom: 1.5rem;">
          <div class="insight-card" style="align-self: flex-start; max-width: 80%;">
            <p class="insight-text">Hello! I'm Aegis, your AI companion. How can I assist you today?</p>
          </div>
        </div>
        <div class="chat-input-area" style="display: flex; gap: 1rem;">
          <input type="text" id="chat-input" placeholder="Type a message..." style="flex: 1; padding: 1rem; border-radius: 1rem; background: rgba(255,255,255,0.05); border: 1px solid var(--glass-border); color: white; font-family: inherit;">
          <button id="send-chat" class="btn-primary" style="padding: 1rem; border-radius: 1rem; background: var(--accent-blue); border: none; color: var(--primary-bg); font-weight: 700; cursor: pointer; aspect-ratio: 1; display: flex; align-items: center; justify-content: center;">
            <i data-lucide="send" style="width: 20px; height: 20px;"></i>
          </button>
        </div>
      </div>
    </div>
  `;
  lucide.createIcons();

  const input = document.querySelector('#chat-input');
  const sendBtn = document.querySelector('#send-chat');
  const history = document.querySelector('#chat-history');

  const handleSend = async () => {
    const text = input.value.trim();
    if (!text) return;

    // Add user message
    history.innerHTML += `
          <div class="insight-card" style="align-self: flex-end; margin-left: auto; max-width: 80%; background: rgba(255,255,255,0.05);">
            <p class="insight-text">${text}</p>
          </div>
        `;
    input.value = '';

    // Process with agent
    const response = await agent.processNaturalLanguage(text);

    if (response.action === 'ADD_TASK') {
      agent.addTask(response.data.title, response.data.time, response.data.category);
      history.innerHTML += `
              <div class="insight-card" style="align-self: flex-start; max-width: 80%;">
                <p class="insight-text">I've added the task: "<strong>${response.data.title}</strong>". Should I set a reminder for it?</p>
              </div>
            `;
    } else {
      history.innerHTML += `
              <div class="insight-card" style="align-self: flex-start; max-width: 80%;">
                <p class="insight-text">${response.message}</p>
              </div>
            `;
    }

    history.scrollTop = history.scrollHeight;
    lucide.createIcons();
  };

  sendBtn.addEventListener('click', handleSend);
  input.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleSend(); });
}

window.addEventListener('load', () => {
  renderApp();
});





