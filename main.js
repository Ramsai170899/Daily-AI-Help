import './style.css'
import { agent } from './agent.js'

function renderApp() {
  const currentView = document.querySelector('.nav-item.active')?.getAttribute('data-view') || 'dashboard';

  document.querySelector('#app').innerHTML = `
    <aside class="sidebar">
      <div class="logo">
        <i data-lucide="zap"></i>
        <span>Aegis AI</span>
      </div>
      <nav>
        <ul class="nav-links">
          <li><a class="nav-item ${currentView === 'dashboard' ? 'active' : ''}" data-view="dashboard"><i data-lucide="layout-dashboard"></i>Dashboard</a></li>
          <li><a class="nav-item ${currentView === 'tasks' ? 'active' : ''}" data-view="tasks"><i data-lucide="check-circle"></i>Tasks</a></li>
          <li><a class="nav-item ${currentView === 'schedule' ? 'active' : ''}" data-view="schedule"><i data-lucide="calendar"></i>Schedule</a></li>
          <li><a class="nav-item ${currentView === 'goals' ? 'active' : ''}" data-view="goals"><i data-lucide="target"></i>Goals</a></li>
          <li><a class="nav-item ${currentView === 'assistant' ? 'active' : ''}" data-view="assistant"><i data-lucide="message-square"></i>AI Assistant</a></li>
          <li><a class="nav-item ${currentView === 'settings' ? 'active' : ''}" data-view="settings"><i data-lucide="settings"></i>Settings</a></li>
        </ul>
      </nav>
    </aside>

    <main class="main-content">
      ${getViewContent(currentView)}
    </main>
  `;

  lucide.createIcons();
  attachEventListeners();
  if (currentView === 'dashboard') loadInsights();
}

function getViewContent(view) {
  switch (view) {
    case 'dashboard': return renderDashboardContent();
    case 'schedule': return renderScheduleContent();
    case 'settings': return renderSettingsContent();
    case 'assistant': return renderAssistantContent();
    default: return renderDashboardContent();
  }
}

function renderDashboardContent() {
  return `
    <header>
      <h1>Good evening, ${agent.preferences.name}</h1>
      <p class="subtitle">Focus on your high-impact work today.</p>
    </header>

    <div class="dashboard-grid">
      <div class="glass-panel col-8">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
          <h3 class="section-title" style="margin-bottom: 0;">Priority Tasks</h3>
          <button id="add-task-trigger" class="btn-primary" style="padding: 0.4rem 0.75rem; font-size: 0.8rem;"><i data-lucide="plus"></i> Add</button>
        </div>

        <div id="add-task-form" style="display: none; margin-bottom: 1rem; padding: 1rem; background: #fff; border-radius: 1rem; border: 1px solid var(--glass-border);">
          <div style="display: flex; gap: 0.5rem; margin-bottom: 0.5rem;">
             <input type="text" id="new-task-title" placeholder="Task..." class="input-field">
             <input type="text" id="new-task-time" placeholder="10 AM" class="input-field" style="width: 80px;">
          </div>
          <div style="display: flex; justify-content: flex-end; gap: 0.5rem;">
            <button id="cancel-task" class="nav-item" style="padding: 0.25rem 0.75rem; font-size: 0.8rem;">Cancel</button>
            <button id="save-task" class="btn-primary" style="padding: 0.4rem 0.75rem; font-size: 0.8rem;">Save</button>
          </div>
        </div>

        <div class="scroll-area">
          <div id="task-list">
            ${agent.tasks.sort((a, b) => a.hour - b.hour).map(task => `
              <div class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                <div class="task-checkbox">
                  <i data-lucide="check" style="width: 12px; height: 12px; opacity: ${task.completed ? 1 : 0}; color: white;"></i>
                </div>
                <div class="task-content">
                  <span class="task-title">${task.title}</span>
                  <div class="task-meta">
                    <span>${task.time}</span> • <span>${task.category}</span>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="col-4" style="display: flex; flex-direction: column; gap: 1.25rem; overflow: hidden;">
        <div class="glass-panel" style="flex: 1;">
          <h3 class="section-title">Reminders</h3>
          <div class="scroll-area">
            ${agent.getReminders().map(rem => `
              <div class="insight-card" style="border-left: 3px solid ${rem.type === 'urgent' ? 'var(--accent-purple)' : 'var(--accent-blue)'}; padding: 0.65rem;">
                <p class="insight-text" style="font-size: 0.85rem;">${rem.text}</p>
              </div>
            `).join('')}
          </div>
        </div>
        
        <div class="glass-panel" style="flex: 1;">
          <h3 class="section-title">AI Insights</h3>
          <div id="ai-insights" class="scroll-area">
            <p style="font-size: 0.85rem; color: var(--text-dim);">Analyzing...</p>
          </div>
        </div>
      </div>

      <div class="col-12 glass-panel" style="padding: 1rem 1.25rem;">
        <div class="stats-row" style="margin-top: 0;">
           <div class="stat-card">
              <div class="stat-value">${agent.tasks.filter(t => t.completed).length}</div>
              <div class="stat-label">Tasks Done</div>
           </div>
           <div class="stat-card">
              <div class="stat-value">${Math.round((agent.tasks.filter(t => t.completed).length / (agent.tasks.length || 1)) * 100)}%</div>
              <div class="stat-label">Accuracy</div>
           </div>
           <div class="stat-card">
              <div class="stat-value">3.5h</div>
              <div class="stat-label">Focused</div>
           </div>
        </div>
      </div>
    </div>
  `;
}

function renderScheduleContent() {
  return `
    <header style="height: 60px; margin-bottom: 1rem;">
      <h1>Day Planner</h1>
    </header>
    <div class="glass-panel col-12" style="flex: 1; overflow: hidden; padding: 1rem;">
      <div class="scroll-area">
        <div class="timeline">
          ${Array.from({ length: 24 }, (_, i) => `
            <div class="timeline-hour">
              <span>${i === 0 ? '12 AM' : i < 12 ? i + ' AM' : i === 12 ? '12 PM' : (i - 12) + ' PM'}</span>
              ${agent.tasks.filter(t => t.hour === i).map(task => `
                <div class="time-block" style="${task.completed ? 'opacity: 0.5; filter: grayscale(1);' : ''}">
                  <span style="font-weight: 600;">${task.title}</span><br>
                  <span style="font-size: 0.7rem; color: var(--text-dim);">${task.time}</span>
                </div>
              `).join('')}
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderAssistantContent() {
  return `
    <header style="height: 60px; margin-bottom: 1rem;">
      <h1>Aegis AI</h1>
    </header>
    <div class="glass-panel col-12" style="flex: 1; display: flex; flex-direction: column;">
      <div class="scroll-area" id="chat-history" style="margin-bottom: 1rem;">
        <div class="insight-card" style="align-self: flex-start; max-width: 85%;">
          <p class="insight-text">Ready to help. Your schedule is optimized for the day.</p>
        </div>
      </div>
      <div style="display: flex; gap: 0.75rem; flex-shrink: 0;">
        <input type="text" id="chat-input" placeholder="Ask Aegis..." class="input-field">
        <button id="send-chat" class="btn-primary" style="padding: 0.75rem; aspect-ratio: 1;"><i data-lucide="send"></i></button>
      </div>
    </div>
  `;
}

function renderSettingsContent() {
  return `
    <header style="height: 60px; margin-bottom: 1rem;">
      <h1>Settings</h1>
    </header>
    <div class="glass-panel col-6">
      <h3 class="section-title">Profile Settings</h3>
      <div style="margin-bottom: 1.5rem;">
        <label style="display: block; margin-bottom: 0.4rem; color: var(--text-dim); font-size: 0.85rem;">Full Name</label>
        <input type="text" id="user-name-input" value="${agent.preferences.name}" class="input-field">
      </div>
      <button id="save-settings" class="btn-primary"><i data-lucide="save"></i> Update Profile</button>
    </div>
  `;
}

async function loadInsights() {
  const insights = await agent.getInsights();
  const container = document.querySelector('#ai-insights');
  if (container) {
    container.innerHTML = insights.map(insight => `
      <div class="insight-card" style="padding: 0.65rem; margin-bottom: 0.5rem;">
        <p class="insight-text" style="font-size: 0.85rem;">${insight.text}</p>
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
      if (view) {
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        item.classList.add('active');
        renderApp();
      }
    });
  });

  // Task Toggle
  document.querySelectorAll('.task-item').forEach(item => {
    item.addEventListener('click', () => {
      const id = parseInt(item.getAttribute('data-id'));
      agent.toggleTask(id);
      renderApp();
    });
  });

  // Add Task
  const trigger = document.querySelector('#add-task-trigger');
  const form = document.querySelector('#add-task-form');
  if (trigger && form) {
    trigger.addEventListener('click', () => {
      form.style.display = 'block';
      trigger.style.display = 'none';
    });
    document.querySelector('#cancel-task').addEventListener('click', () => {
      form.style.display = 'none';
      trigger.style.display = 'flex';
    });
    document.querySelector('#save-task').addEventListener('click', () => {
      const title = document.querySelector('#new-task-title').value.trim();
      const time = document.querySelector('#new-task-time').value.trim() || '12:00 PM';
      if (title) { agent.addTask(title, time, 'General'); renderApp(); }
    });
  }

  // Profile
  document.querySelector('#save-settings')?.addEventListener('click', () => {
    agent.updatePreference('name', document.querySelector('#user-name-input').value.trim());
    renderApp();
  });

  // Chat
  const chatInput = document.querySelector('#chat-input');
  if (chatInput) {
    const handleChat = async () => {
      const text = chatInput.value.trim();
      if (!text) return;
      const history = document.querySelector('#chat-history');
      history.innerHTML += `<div class="insight-card" style="align-self: flex-end; margin-left: auto; max-width: 85%; background: rgba(14, 165, 233, 0.05);">
        <p class="insight-text">${text}</p>
      </div>`;
      chatInput.value = '';
      const response = await agent.processNaturalLanguage(text);
      history.innerHTML += `<div class="insight-card" style="align-self: flex-start; max-width: 85%;">
        <p class="insight-text">${response.action === 'ADD_TASK' ? 'Task added.' : response.message}</p>
      </div>`;
      history.scrollTop = history.scrollHeight;
      lucide.createIcons();
    };
    document.querySelector('#send-chat').addEventListener('click', handleChat);
    chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleChat(); });
  }
}

window.addEventListener('load', () => {
  renderApp();
});
