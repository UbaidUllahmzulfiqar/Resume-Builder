/**
 * app.js — Frontend Application Logic
 * ═══════════════════════════════════════════════════════════════════════════
 * Handles multi-step form navigation, live preview, template switching,
 * AI enhancement, ATS scoring, PDF download, and dark/light mode toggle.
 * ═══════════════════════════════════════════════════════════════════════════
 */

// ──────────────────────────────────────────────────────────────────────────────
// State
// ──────────────────────────────────────────────────────────────────────────────

const state = {
  currentStep: 1,
  totalSteps: 4,
  selectedTemplate: 'modern',
  skills: [],
  experiences: [],
  educations: [],
  enhancedResume: null,
  atsScore: null,
};

// ──────────────────────────────────────────────────────────────────────────────
// API Base
// ──────────────────────────────────────────────────────────────────────────────

const API = '';  // Same origin

// ──────────────────────────────────────────────────────────────────────────────
// Theme Toggle
// ──────────────────────────────────────────────────────────────────────────────

(function initTheme() {
  const saved = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  updateThemeIcon(saved);
})();

document.getElementById('theme-toggle').addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  updateThemeIcon(next);
});

function updateThemeIcon(theme) {
  document.getElementById('theme-toggle').textContent = theme === 'dark' ? '☀️' : '🌙';
}

// ──────────────────────────────────────────────────────────────────────────────
// Step Navigation
// ──────────────────────────────────────────────────────────────────────────────

function goToStep(step) {
  if (step < 1 || step > state.totalSteps) return;

  // Hide all sections, show target
  document.querySelectorAll('.form-section').forEach(s => s.classList.remove('active'));
  document.getElementById(`step-${step}`).classList.add('active');

  // Update step circles
  document.querySelectorAll('.step-circle').forEach(circle => {
    const s = parseInt(circle.dataset.step);
    circle.classList.remove('active', 'completed');
    if (s === step) circle.classList.add('active');
    else if (s < step) circle.classList.add('completed');
  });

  // Update connector lines
  for (let i = 1; i < state.totalSteps; i++) {
    const line = document.getElementById(`line-${i}-${i + 1}`);
    if (line) {
      line.classList.toggle('completed', i < step);
    }
  }

  state.currentStep = step;
  updatePreview();

  // Scroll form panel to top
  document.getElementById('form-panel').scrollTop = 0;
}

// ──────────────────────────────────────────────────────────────────────────────
// Experience Management
// ──────────────────────────────────────────────────────────────────────────────

function addExperience() {
  const id = Date.now();
  state.experiences.push({ id, company: '', role: '', startDate: '', endDate: '', description: '' });
  renderExperiences();
}

function removeExperience(id) {
  state.experiences = state.experiences.filter(e => e.id !== id);
  renderExperiences();
  updatePreview();
}

function renderExperiences() {
  const container = document.getElementById('experience-list');
  container.innerHTML = state.experiences.map((exp, i) => `
    <div class="dynamic-card" data-exp-id="${exp.id}">
      <div class="dynamic-card__header">
        <span class="dynamic-card__title">Experience #${i + 1}</span>
        <button class="btn-remove" onclick="removeExperience(${exp.id})" title="Remove">✕</button>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Company</label>
          <input type="text" value="${escapeHtml(exp.company)}" placeholder="Google"
            oninput="updateExperience(${exp.id},'company',this.value)" />
        </div>
        <div class="form-group">
          <label>Role / Title</label>
          <input type="text" value="${escapeHtml(exp.role)}" placeholder="Software Engineer"
            oninput="updateExperience(${exp.id},'role',this.value)" />
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Start Date</label>
          <input type="text" value="${escapeHtml(exp.startDate)}" placeholder="Jan 2021"
            oninput="updateExperience(${exp.id},'startDate',this.value)" />
        </div>
        <div class="form-group">
          <label>End Date</label>
          <input type="text" value="${escapeHtml(exp.endDate)}" placeholder="Present"
            oninput="updateExperience(${exp.id},'endDate',this.value)" />
        </div>
      </div>
      <div class="form-group">
        <label>Description</label>
        <textarea rows="3" placeholder="Describe your key responsibilities and achievements..."
          oninput="updateExperience(${exp.id},'description',this.value)">${escapeHtml(exp.description)}</textarea>
      </div>
    </div>
  `).join('');
}

function updateExperience(id, field, value) {
  const exp = state.experiences.find(e => e.id === id);
  if (exp) { exp[field] = value; debouncePreview(); }
}

// ──────────────────────────────────────────────────────────────────────────────
// Education Management
// ──────────────────────────────────────────────────────────────────────────────

function addEducation() {
  const id = Date.now();
  state.educations.push({ id, degree: '', school: '', year: '' });
  renderEducations();
}

function removeEducation(id) {
  state.educations = state.educations.filter(e => e.id !== id);
  renderEducations();
  updatePreview();
}

function renderEducations() {
  const container = document.getElementById('education-list');
  container.innerHTML = state.educations.map((edu, i) => `
    <div class="dynamic-card" data-edu-id="${edu.id}">
      <div class="dynamic-card__header">
        <span class="dynamic-card__title">Education #${i + 1}</span>
        <button class="btn-remove" onclick="removeEducation(${edu.id})" title="Remove">✕</button>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Degree / Certificate</label>
          <input type="text" value="${escapeHtml(edu.degree)}" placeholder="B.S. Computer Science"
            oninput="updateEducation(${edu.id},'degree',this.value)" />
        </div>
        <div class="form-group">
          <label>School / University</label>
          <input type="text" value="${escapeHtml(edu.school)}" placeholder="MIT"
            oninput="updateEducation(${edu.id},'school',this.value)" />
        </div>
      </div>
      <div class="form-group">
        <label>Graduation Year</label>
        <input type="text" value="${escapeHtml(edu.year)}" placeholder="2020"
          oninput="updateEducation(${edu.id},'year',this.value)" />
      </div>
    </div>
  `).join('');
}

function updateEducation(id, field, value) {
  const edu = state.educations.find(e => e.id === id);
  if (edu) { edu[field] = value; debouncePreview(); }
}

// ──────────────────────────────────────────────────────────────────────────────
// Skills Management
// ──────────────────────────────────────────────────────────────────────────────

function addSkill() {
  const input = document.getElementById('input-skill');
  const skill = input.value.trim();
  if (!skill || state.skills.includes(skill)) { input.value = ''; return; }

  state.skills.push(skill);
  input.value = '';
  renderSkills();
  updatePreview();
}

function removeSkill(skill) {
  state.skills = state.skills.filter(s => s !== skill);
  renderSkills();
  updatePreview();
}

function renderSkills() {
  document.getElementById('skills-tags').innerHTML = state.skills.map(s => `
    <span class="skill-tag">
      ${escapeHtml(s)}
      <button onclick="removeSkill('${escapeHtml(s)}')" title="Remove">✕</button>
    </span>
  `).join('');
}

// ──────────────────────────────────────────────────────────────────────────────
// Template Selector
// ──────────────────────────────────────────────────────────────────────────────

function selectTemplate(template) {
  state.selectedTemplate = template;
  document.querySelectorAll('.template-card').forEach(card => {
    card.classList.toggle('selected', card.dataset.template === template);
  });
  updatePreviewTheme();
}

function updatePreviewTheme() {
  const palettes = {
    modern:  { bg: '#1B2A4A', accent: '#C9A84C' },
    classic: { bg: '#1A1A2E', accent: '#0F3460' },
    minimal: { bg: '#333333', accent: '#888888' },
  };
  const p = palettes[state.selectedTemplate] || palettes.modern;
  const header = document.getElementById('preview-header');
  header.style.background = p.bg;

  const jobTitle = document.getElementById('preview-jobtitle');
  jobTitle.style.color = p.accent;

  document.querySelectorAll('.preview-section-title').forEach(el => {
    el.style.borderBottomColor = p.accent;
  });
}

// ──────────────────────────────────────────────────────────────────────────────
// Live Preview
// ──────────────────────────────────────────────────────────────────────────────

let previewTimer = null;
function debouncePreview() {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(updatePreview, 200);
}

// Attach live-typing listeners for personal info fields
['input-name', 'input-jobtitle', 'input-email', 'input-phone', 'input-summary'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', debouncePreview);
});

function updatePreview() {
  const data = gatherResumeData();

  // Header
  document.getElementById('preview-name').textContent = data.name || 'Your Name';
  document.getElementById('preview-jobtitle').textContent = data.jobTitle || 'Professional Title';

  // Contact
  const contacts = [];
  if (data.email) contacts.push(`📧 ${data.email}`);
  if (data.phone) contacts.push(`📞 ${data.phone}`);
  document.getElementById('preview-contact').innerHTML = contacts.map(c => `<span>${c}</span>`).join('');

  // Summary
  const summarySection = document.getElementById('preview-summary-section');
  const summaryEl = document.getElementById('preview-summary');
  if (data.summary) {
    summarySection.style.display = 'block';
    summaryEl.textContent = data.summary;
  } else {
    summarySection.style.display = 'none';
  }

  // Experience
  const expSection = document.getElementById('preview-experience-section');
  const expEl = document.getElementById('preview-experience');
  if (data.experience && data.experience.length) {
    expSection.style.display = 'block';
    expEl.innerHTML = data.experience.map(exp => `
      <div class="preview-exp-item">
        <div class="preview-exp-role">${escapeHtml(exp.role || 'Role')}</div>
        <div class="preview-exp-company">${escapeHtml(exp.company || 'Company')} · ${escapeHtml(exp.startDate || '')} – ${escapeHtml(exp.endDate || 'Present')}</div>
        <div class="preview-exp-desc">${escapeHtml(exp.description || '')}</div>
      </div>
    `).join('');
  } else {
    expSection.style.display = 'none';
  }

  // Skills
  const skillsSection = document.getElementById('preview-skills-section');
  const skillsEl = document.getElementById('preview-skills');
  if (data.skills && data.skills.length) {
    skillsSection.style.display = 'block';
    skillsEl.innerHTML = data.skills.map(s => `<span class="preview-skill-tag">${escapeHtml(s)}</span>`).join('');
  } else {
    skillsSection.style.display = 'none';
  }

  // Education
  const eduSection = document.getElementById('preview-education-section');
  const eduEl = document.getElementById('preview-education');
  if (data.education && data.education.length) {
    eduSection.style.display = 'block';
    eduEl.innerHTML = data.education.map(edu => `
      <div class="preview-edu-item">
        <div class="preview-edu-degree">${escapeHtml(edu.degree || 'Degree')}</div>
        <div class="preview-edu-school">${escapeHtml(edu.school || 'School')} · ${escapeHtml(edu.year || '')}</div>
      </div>
    `).join('');
  } else {
    eduSection.style.display = 'none';
  }

  updatePreviewTheme();
}

// ──────────────────────────────────────────────────────────────────────────────
// Data Gathering
// ──────────────────────────────────────────────────────────────────────────────

function gatherResumeData() {
  return {
    name:       document.getElementById('input-name').value.trim(),
    email:      document.getElementById('input-email').value.trim(),
    phone:      document.getElementById('input-phone').value.trim(),
    jobTitle:   document.getElementById('input-jobtitle').value.trim(),
    summary:    document.getElementById('input-summary').value.trim(),
    skills:     [...state.skills],
    experience: state.experiences.map(e => ({
      company:   e.company,
      role:      e.role,
      startDate: e.startDate,
      endDate:   e.endDate,
      description: e.description,
    })),
    education: state.educations.map(e => ({
      degree: e.degree,
      school: e.school,
      year:   e.year,
    })),
  };
}

function resumeToText(data) {
  let text = '';
  text += `Name: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone}\n\n`;
  text += `Summary:\n${data.summary}\n\n`;
  text += `Experience:\n`;
  (data.experience || []).forEach(e => {
    text += `${e.role} at ${e.company} (${e.startDate} - ${e.endDate})\n${e.description}\n\n`;
  });
  text += `Skills: ${(data.skills || []).join(', ')}\n\n`;
  text += `Education:\n`;
  (data.education || []).forEach(e => {
    text += `${e.degree} - ${e.school} (${e.year})\n`;
  });
  return text;
}

// ──────────────────────────────────────────────────────────────────────────────
// AI Enhancement
// ──────────────────────────────────────────────────────────────────────────────

async function enhanceWithAI() {
  const btn = document.getElementById('btn-enhance');
  const originalText = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Enhancing...';

  try {
    const data = gatherResumeData();

    if (!data.name || !data.email) {
      showToast('Please fill in your name and email first.', 'error');
      return;
    }

    const res = await fetch(`${API}/api/resume/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Enhancement failed');

    state.enhancedResume = json.data;

    // Update form with enhanced data
    document.getElementById('input-summary').value = json.data.summary || '';

    // Update experiences if enhanced
    if (json.data.experience) {
      state.experiences = json.data.experience.map((e, i) => ({
        id: state.experiences[i]?.id || Date.now() + i,
        ...e,
      }));
      renderExperiences();
    }

    // Add suggested skills
    if (json.data.suggestedSkills) {
      json.data.suggestedSkills.forEach(s => {
        if (!state.skills.includes(s)) state.skills.push(s);
      });
      renderSkills();
    }

    updatePreview();
    showToast('✨ Resume enhanced with AI!', 'success');
  } catch (err) {
    showToast(`Enhancement failed: ${err.message}`, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalText;
  }
}

// ──────────────────────────────────────────────────────────────────────────────
// ATS Scoring
// ──────────────────────────────────────────────────────────────────────────────

async function getATSScore() {
  const btn = document.getElementById('btn-score');
  const originalText = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Analyzing...';

  try {
    const data = gatherResumeData();
    const text = resumeToText(data);

    if (text.trim().length < 50) {
      showToast('Add more content to your resume before scoring.', 'error');
      return;
    }

    const res = await fetch(`${API}/api/resume/score`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resumeText: text, jobTitle: data.jobTitle }),
    });

    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Scoring failed');

    state.atsScore = json.data;
    renderATSScore(json.data);
    showToast('📊 ATS score calculated!', 'success');
  } catch (err) {
    showToast(`Scoring failed: ${err.message}`, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalText;
  }
}

function renderATSScore(data) {
  const widget = document.getElementById('ats-widget');
  widget.style.display = 'block';

  // Animate score ring
  const circumference = 2 * Math.PI * 52; // ~326.7
  const offset = circumference - (data.score / 100) * circumference;
  const ring = document.getElementById('ats-ring-progress');

  // Determine color based on score
  let color = '#E74C3C'; // red
  if (data.score >= 70) color = '#27AE60'; // green
  else if (data.score >= 40) color = '#F39C12'; // amber

  ring.setAttribute('stroke', color);
  setTimeout(() => { ring.style.strokeDashoffset = offset; }, 100);

  document.getElementById('ats-score-value').textContent = data.score;

  // Breakdown
  const breakdown = document.getElementById('ats-breakdown');
  if (data.breakdown) {
    breakdown.innerHTML = Object.entries(data.breakdown).map(([key, val]) => `
      <div class="ats-breakdown-item">
        <span>${capitalize(key)}</span>
        <span>${val}/25</span>
      </div>
    `).join('');
  }

  // Tips
  const tipsContainer = document.getElementById('ats-tips');
  if (data.tips && data.tips.length) {
    tipsContainer.innerHTML = `
      <h4>💡 Improvement Tips</h4>
      ${data.tips.map(tip => `
        <div class="ats-tip">
          <span class="ats-tip__icon">▸</span>
          <span>${escapeHtml(tip)}</span>
        </div>
      `).join('')}
    `;
  }

  // Scroll to widget
  widget.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ──────────────────────────────────────────────────────────────────────────────
// PDF Download
// ──────────────────────────────────────────────────────────────────────────────

async function downloadPDF() {
  const btn = document.getElementById('btn-download');
  const originalText = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Generating...';

  try {
    const data = gatherResumeData();

    if (!data.name || !data.email) {
      showToast('Please fill in your name and email first.', 'error');
      return;
    }

    const res = await fetch(`${API}/api/resume/export/pdf`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resume: data, template: state.selectedTemplate }),
    });

    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'PDF generation failed');

    // Trigger download
    const link = document.createElement('a');
    link.href = json.data.downloadUrl;
    link.download = `${data.name.replace(/\s+/g, '_')}_Resume.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('📥 PDF downloaded successfully!', 'success');
  } catch (err) {
    showToast(`PDF download failed: ${err.message}`, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalText;
  }
}

// ──────────────────────────────────────────────────────────────────────────────
// Toast Notifications
// ──────────────────────────────────────────────────────────────────────────────

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    if (toast.parentNode) toast.parentNode.removeChild(toast);
  }, 3000);
}

// ──────────────────────────────────────────────────────────────────────────────
// Utilities
// ──────────────────────────────────────────────────────────────────────────────

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// ──────────────────────────────────────────────────────────────────────────────
// Initialise
// ──────────────────────────────────────────────────────────────────────────────

// Add one empty experience and education by default
addExperience();
addEducation();
updatePreview();
