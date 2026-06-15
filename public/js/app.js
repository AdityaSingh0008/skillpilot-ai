// ── SkillPilot AI — Frontend App ──

const API = '/api';
let chatHistory = [];
let totalTokens = 0;

// ── DOM Elements ──
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');
const welcomeState = document.getElementById('welcomeState');
const loadingOverlay = document.getElementById('loadingOverlay');
const loadingText = document.getElementById('loadingText');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const tokenFill = document.getElementById('tokenFill');
const tokenTextEl = document.getElementById('tokenText');
const sidebar = document.getElementById('sidebar');
const topbarTitle = document.getElementById('topbarTitle');

// ── Panel Navigation ──
const panels = {
  chat: { panel: 'panel-chat', title: 'AI Career Chat' },
  roadmap: { panel: 'panel-roadmap', title: 'Career Roadmap' },
  resume: { panel: 'panel-resume', title: 'Resume Analyzer' },
  skills: { panel: 'panel-skills', title: 'Skill Tracker' }
};

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.panel;
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    document.getElementById(panels[key].panel).classList.add('active');
    topbarTitle.textContent = panels[key].title;
    if (key === 'skills') renderSkills();
    if (window.innerWidth <= 768) sidebar.classList.remove('open');
  });
});

// ── Sidebar Mobile ──
document.getElementById('menuBtn').addEventListener('click', () => sidebar.classList.toggle('open'));
document.getElementById('sidebarClose').addEventListener('click', () => sidebar.classList.remove('open'));

// ── User Name Sync ──
const userNameInput = document.getElementById('userName');
const welcomeName = document.getElementById('welcomeName');
const avatarInitial = document.getElementById('avatarInitial');

userNameInput.addEventListener('input', () => {
  const name = userNameInput.value.trim();
  welcomeName.textContent = name || 'Student';
  avatarInitial.textContent = (name[0] || 'S').toUpperCase();
});

// ── Quick Chips & Welcome Cards ──
document.querySelectorAll('.chip, .wcard').forEach(el => {
  el.addEventListener('click', () => {
    const prompt = el.dataset.prompt;
    sendMessage(prompt);
    document.querySelector('[data-panel="chat"]').click();
  });
});

// ── Chat Input ──
chatInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

chatInput.addEventListener('input', () => {
  chatInput.style.height = 'auto';
  chatInput.style.height = Math.min(chatInput.scrollHeight, 150) + 'px';
});

sendBtn.addEventListener('click', () => sendMessage());

// ── Send Message ──
async function sendMessage(forcedText = null) {
  const text = forcedText || chatInput.value.trim();
  if (!text) return;

  // Hide welcome state
  if (welcomeState) welcomeState.style.display = 'none';

  chatInput.value = '';
  chatInput.style.height = 'auto';
  sendBtn.disabled = true;
  setStatus('thinking');

  appendMessage('user', text);
  chatHistory.push({ role: 'user', content: text });

  const typingEl = appendTyping();

  try {
    const res = await fetch(`${API}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: chatHistory,
        userProfile: {
          name: userNameInput.value || 'Student',
          year: '4th Year',
          branch: 'B.Tech CSE (UX/UI)',
          university: 'K.R. Mangalam University'
        }
      })
    });

    const data = await res.json();
    typingEl.remove();

    if (data.error) {
      appendMessage('ai', `⚠️ **Error:** ${data.error}\n\nMake sure your Anthropic API key is set in the \`.env\` file.`);
    } else {
      appendMessage('ai', data.reply);
      chatHistory.push({ role: 'assistant', content: data.reply });
      if (data.usage) {
        totalTokens += data.usage.input_tokens + data.usage.output_tokens;
        updateTokens();
      }
    }
  } catch (err) {
    typingEl.remove();
    appendMessage('ai', `⚠️ **Connection error.** Make sure the server is running (\`npm start\`).`);
  }

  sendBtn.disabled = false;
  setStatus('ready');
  scrollToBottom();
}

function appendMessage(role, text) {
  const msg = document.createElement('div');
  msg.className = `message ${role}`;

  const name = role === 'user' ? (userNameInput.value[0] || 'A').toUpperCase() : 'SP';
  msg.innerHTML = `
    <div class="msg-avatar">${name}</div>
    <div class="msg-bubble">${formatMessage(text)}</div>
  `;
  chatMessages.appendChild(msg);
  scrollToBottom();
  return msg;
}

function appendTyping() {
  const el = document.createElement('div');
  el.className = 'message ai';
  el.innerHTML = `
    <div class="msg-avatar">SP</div>
    <div class="msg-bubble">
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    </div>
  `;
  chatMessages.appendChild(el);
  scrollToBottom();
  return el;
}

function formatMessage(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    .replace(/^### (.*$)/gm, '<h3>$1</h3>')
    .replace(/^## (.*$)/gm, '<h3>$1</h3>')
    .replace(/^\- (.*$)/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(?!<[hul])(.+)$/gm, (_, l) => l ? `<p>${l}</p>` : '')
    .replace(/<\/ul><ul>/g, '');
}

function scrollToBottom() {
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function setStatus(state) {
  if (state === 'thinking') {
    statusDot.className = 'status-dot thinking';
    statusText.textContent = 'Thinking...';
  } else {
    statusDot.className = 'status-dot';
    statusText.textContent = 'Ready';
  }
}

function updateTokens() {
  const max = 50000;
  const pct = Math.min((totalTokens / max) * 100, 100);
  tokenFill.style.width = pct + '%';
  tokenTextEl.textContent = `${totalTokens.toLocaleString()} tokens used`;
}

// ── Roadmap Generator ──
document.getElementById('generateRoadmap').addEventListener('click', async () => {
  const btn = document.getElementById('generateRoadmap');
  const output = document.getElementById('roadmapOutput');
  
  btn.disabled = true;
  showLoading('Generating your personalized roadmap...');
  output.innerHTML = '';

  try {
    const res = await fetch(`${API}/roadmap/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        goal: document.getElementById('roadmapGoal').value,
        currentSkills: document.getElementById('currentSkills').value,
        timeframe: document.getElementById('roadmapTime').value
      })
    });

    const data = await res.json();
    hideLoading();

    if (data.error) {
      output.innerHTML = `<div class="analysis-card"><p style="color:var(--red)">⚠️ ${data.error}</p></div>`;
      return;
    }

    renderRoadmap(data.roadmap, output);
  } catch (err) {
    hideLoading();
    output.innerHTML = `<div class="analysis-card"><p style="color:var(--red)">⚠️ Server error. Make sure the backend is running.</p></div>`;
  }
  btn.disabled = false;
});

function renderRoadmap(r, container) {
  const companiesHtml = (r.topCompanies || []).map(c => `<span class="roadmap-badge">${c}</span>`).join('');
  
  container.innerHTML = `
    <div class="roadmap-header">
      <h3 style="font-size:19px;font-weight:700;margin-bottom:8px">${r.title}</h3>
      <div class="roadmap-meta">
        <span class="roadmap-badge">⏱ ${r.duration}</span>
        <span class="roadmap-badge">💰 ${r.salaryRange || '6-15 LPA'}</span>
        ${companiesHtml}
      </div>
    </div>
    ${(r.phases || []).map((p, i) => `
      <div class="phase-card" style="animation-delay:${i * 0.1}s">
        <div class="phase-header">
          <div>
            <div class="phase-num">Phase ${p.phase}</div>
            <div class="phase-name">${p.name}</div>
            <div class="phase-focus">${p.focus}</div>
          </div>
          <div class="phase-duration">${p.duration}</div>
        </div>
        <div class="phase-section">
          <div class="phase-section-title">Skills to Learn</div>
          <div class="phase-tags">${(p.skills || []).map(s => `<span class="phase-tag">${s}</span>`).join('')}</div>
        </div>
        <div class="phase-section" style="margin-top:10px">
          <div class="phase-section-title">Projects</div>
          <div class="phase-tags">${(p.projects || []).map(s => `<span class="phase-tag" style="border-color:rgba(99,102,241,0.2);color:var(--accent2)">${s}</span>`).join('')}</div>
        </div>
        <div class="milestone-text">🎯 Milestone: ${p.milestone}</div>
      </div>
    `).join('')}
  `;
}

// ── Resume Analyzer ──
document.getElementById('analyzeResume').addEventListener('click', async () => {
  const resumeText = document.getElementById('resumeText').value.trim();
  if (!resumeText) { alert('Please paste your resume text first.'); return; }

  const btn = document.getElementById('analyzeResume');
  const output = document.getElementById('resumeOutput');
  btn.disabled = true;
  showLoading('Analyzing your resume...');
  output.innerHTML = '';

  try {
    const res = await fetch(`${API}/resume/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        resumeText,
        targetRole: document.getElementById('targetRole').value
      })
    });

    const data = await res.json();
    hideLoading();

    if (data.error) {
      output.innerHTML = `<div class="analysis-card"><p style="color:var(--red)">⚠️ ${data.error}</p></div>`;
      return;
    }

    renderResumeAnalysis(data.analysis, output);
  } catch (err) {
    hideLoading();
    output.innerHTML = `<div class="analysis-card"><p style="color:var(--red)">⚠️ Server error.</p></div>`;
  }
  btn.disabled = false;
});

function renderResumeAnalysis(a, container) {
  const pct = Math.round((a.score / 100) * 360);
  const color = a.score >= 75 ? 'var(--green)' : a.score >= 55 ? 'var(--orange)' : 'var(--red)';
  
  container.innerHTML = `
    <div class="score-hero">
      <div class="score-ring" style="background: conic-gradient(${color} ${a.score}%, var(--surface2) 0)">
        <div class="score-inner">
          <span class="score-num" style="color:${color}">${a.score}</span>
          <span class="score-grade">${a.grade}</span>
        </div>
      </div>
      <div class="score-info">
        <h3>Resume Score</h3>
        <p>${a.summary}</p>
        <div style="margin-top:10px;padding:8px 12px;background:rgba(99,102,241,0.1);border-radius:8px;border:1px solid rgba(99,102,241,0.2)">
          <span style="font-size:13px;color:var(--text2)">ATS Compatibility: </span>
          <span style="font-size:14px;font-weight:700;color:var(--accent2)">${a.atsScore}%</span>
        </div>
      </div>
    </div>

    <div class="analysis-grid">
      <div class="analysis-card">
        <div class="analysis-card-title">✅ Strengths</div>
        ${(a.strengths || []).map(s => `<div class="strength-item">${s}</div>`).join('')}
      </div>
      <div class="analysis-card">
        <div class="analysis-card-title">🔑 Missing Keywords</div>
        <div class="keywords-wrap">
          ${(a.missingKeywords || []).map(k => `<span class="kw-tag">${k}</span>`).join('')}
        </div>
      </div>
    </div>

    <div class="analysis-card" style="margin-bottom:16px">
      <div class="analysis-card-title">🔧 Improvements</div>
      ${(a.improvements || []).map(imp => `
        <div class="fix-item">
          <div class="fix-issue">${imp.issue}</div>
          <div class="fix-text">${imp.fix}</div>
          <div class="fix-priority priority-${imp.priority || 'medium'}">Priority: ${(imp.priority || 'medium').toUpperCase()}</div>
        </div>
      `).join('')}
    </div>

    <div class="analysis-card">
      <div class="analysis-card-title">⚡ Next Step</div>
      <p style="font-size:15px;color:var(--text2);line-height:1.6">${a.recommendation}</p>
    </div>
  `;
}

// ── Skill Tracker ──
const skillData = [
  {
    title: '🎨 UX/UI Design',
    color: 'var(--accent)',
    skills: [
      { name: 'Figma', pct: 75 },
      { name: 'User Research', pct: 55 },
      { name: 'Wireframing', pct: 70 },
      { name: 'Prototyping', pct: 65 },
      { name: 'Design Systems', pct: 45 }
    ]
  },
  {
    title: '💻 Frontend Dev',
    color: 'var(--accent2)',
    skills: [
      { name: 'HTML/CSS', pct: 80 },
      { name: 'JavaScript', pct: 60 },
      { name: 'React', pct: 45 },
      { name: 'Responsive Design', pct: 70 },
      { name: 'Tailwind CSS', pct: 50 }
    ]
  },
  {
    title: '🔧 Backend & DB',
    color: 'var(--accent3)',
    skills: [
      { name: 'Node.js', pct: 35 },
      { name: 'Express.js', pct: 30 },
      { name: 'MySQL', pct: 50 },
      { name: 'REST APIs', pct: 40 },
      { name: 'MongoDB', pct: 25 }
    ]
  },
  {
    title: '🚀 Career & Soft Skills',
    color: 'var(--green)',
    skills: [
      { name: 'Communication', pct: 70 },
      { name: 'Problem Solving', pct: 65 },
      { name: 'Portfolio', pct: 50 },
      { name: 'DSA Knowledge', pct: 45 },
      { name: 'Git & GitHub', pct: 60 }
    ]
  }
];

function renderSkills() {
  const grid = document.getElementById('skillsGrid');
  if (grid.innerHTML) return; // Already rendered

  grid.innerHTML = skillData.map((cat, ci) => `
    <div class="skill-category" style="animation-delay:${ci * 0.1}s">
      <div class="skill-cat-title" style="color:${cat.color}">${cat.title}</div>
      ${cat.skills.map(s => `
        <div class="skill-item">
          <div class="skill-row">
            <span class="skill-name">${s.name}</span>
            <span class="skill-pct">${s.pct}%</span>
          </div>
          <div class="skill-bar">
            <div class="skill-fill" style="width:${s.pct}%; background: linear-gradient(90deg, ${cat.color}, ${cat.color}88)"></div>
          </div>
        </div>
      `).join('')}
    </div>
  `).join('');

  // Animate bars after render
  setTimeout(() => {
    document.querySelectorAll('.skill-fill').forEach(fill => {
      fill.style.transform = 'scaleX(0)';
      fill.style.width = fill.style.width;
    });
    requestAnimationFrame(() => {
      document.querySelectorAll('.skill-fill').forEach(fill => {
        fill.style.transition = 'transform 0.8s cubic-bezier(0.4,0,0.2,1)';
        fill.style.transform = 'scaleX(1)';
        fill.style.transformOrigin = 'left';
      });
    });
  }, 100);
}

// ── Loading ──
function showLoading(text = 'Processing...') {
  loadingText.textContent = text;
  loadingOverlay.classList.add('active');
}
function hideLoading() {
  loadingOverlay.classList.remove('active');
}

// ── Keyboard shortcuts ──
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    sidebar.classList.remove('open');
    hideLoading();
  }
});

// ── Health Check ──
async function checkHealth() {
  try {
    const res = await fetch(`${API}/health`);
    const data = await res.json();
    console.log('✅ SkillPilot AI:', data.message);
  } catch (e) {
    console.warn('⚠️ Server not reachable. Make sure backend is running.');
    statusText.textContent = 'Offline';
    statusDot.style.background = 'var(--red)';
  }
}

// Init
checkHealth();
