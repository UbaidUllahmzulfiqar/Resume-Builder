/**
 * ai.js — AI Service Module
 * ─────────────────────────────────────────────────────────────────────────────
 * Provides AI-powered resume enhancement, ATS scoring, and skill suggestions.
 * Uses OpenAI-compatible API when AI_API_KEY is set; falls back to
 * high-quality mock responses so the app works fully without a key.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const OpenAI = require('openai');

// ──────────────────────────────────────────────────────────────────────────────
// Configuration
// ──────────────────────────────────────────────────────────────────────────────

const API_KEY = process.env.AI_API_KEY;
const USE_REAL_AI = API_KEY && API_KEY !== 'your_key_here';

let openai = null;
if (USE_REAL_AI) {
  openai = new OpenAI({ apiKey: API_KEY });
}

// ──────────────────────────────────────────────────────────────────────────────
// Utility – call OpenAI (or return null if unavailable)
// ──────────────────────────────────────────────────────────────────────────────

async function callAI(systemPrompt, userPrompt) {
  if (!USE_REAL_AI) return null;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 2048,
    });
    return completion.choices[0].message.content;
  } catch (err) {
    console.error('[AI] OpenAI call failed, using fallback:', err.message);
    return null;
  }
}

// ──────────────────────────────────────────────────────────────────────────────
// 1. Enhance Professional Summary
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Rewrites a raw summary into a polished, ATS-optimized professional summary.
 * @param {string} rawSummary - The user's draft summary
 * @param {string} jobTitle   - Target job title for keyword alignment
 * @returns {Promise<string>} Enhanced summary paragraph
 */
async function enhanceSummary(rawSummary, jobTitle) {
  const system = `You are an expert resume writer. Rewrite the professional summary to be compelling, 
concise (3-4 sentences), and ATS-optimized for the target role. Use strong action-oriented language 
and integrate industry keywords naturally.`;

  const user = `Job Title: ${jobTitle}\n\nOriginal Summary:\n${rawSummary}`;
  const result = await callAI(system, user);

  if (result) return result;

  // ── Fallback: intelligent enhancement without AI ──
  const enhanced = rawSummary
    .replace(/i am/gi, 'Accomplished professional')
    .replace(/i have/gi, 'Brings')
    .replace(/worked on/gi, 'spearheaded')
    .replace(/helped/gi, 'drove')
    .replace(/responsible for/gi, 'led');

  return `Results-driven ${jobTitle} with a proven track record of delivering impactful solutions. ${enhanced}. Passionate about leveraging cutting-edge technologies to drive business growth and operational excellence.`;
}

// ──────────────────────────────────────────────────────────────────────────────
// 2. Enhance Experience Bullet Points
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Rewrites experience descriptions with strong action verbs and quantified impact.
 * @param {Array} experiences - Array of {company, role, startDate, endDate, description}
 * @returns {Promise<Array>} Enhanced experience entries
 */
async function enhanceExperience(experiences) {
  if (!experiences || !experiences.length) return [];

  const system = `You are an expert resume writer. Rewrite each job description as 3-4 crisp bullet 
points starting with strong action verbs (Led, Architected, Spearheaded, Optimized, Delivered). 
Quantify impact where possible. Return JSON array with same structure but enhanced descriptions.`;

  const user = JSON.stringify(experiences);
  const result = await callAI(system, user);

  if (result) {
    try {
      // Strip markdown code fences if present
      const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      return JSON.parse(cleaned);
    } catch {
      // If AI response isn't valid JSON, fall through to fallback
    }
  }

  // ── Fallback: verb-boost each description ──
  const actionVerbs = [
    'Spearheaded', 'Architected', 'Optimized', 'Delivered', 'Orchestrated',
    'Engineered', 'Streamlined', 'Championed', 'Accelerated', 'Pioneered',
  ];

  return experiences.map((exp, idx) => {
    const verb = actionVerbs[idx % actionVerbs.length];
    let desc = exp.description || '';

    // Split into bullets if not already
    const bullets = desc.split(/[.\n]/).filter(Boolean).map((bullet, bi) => {
      const v = actionVerbs[(idx + bi) % actionVerbs.length];
      const cleaned = bullet.trim().replace(/^[-•]\s*/, '');
      if (/^[A-Z]/.test(cleaned)) return `${v} ${cleaned.charAt(0).toLowerCase()}${cleaned.slice(1)}`;
      return `${v} ${cleaned}`;
    });

    return {
      ...exp,
      description: bullets.join('. ') + '.',
    };
  });
}

// ──────────────────────────────────────────────────────────────────────────────
// 3. Suggest Missing Skills
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Suggests additional skills relevant to the target job title.
 * @param {string[]} currentSkills - User's listed skills
 * @param {string}   jobTitle      - Target role
 * @returns {Promise<string[]>} Suggested additional skills
 */
async function suggestSkills(currentSkills, jobTitle) {
  const system = `You are a career advisor. Given the job title and existing skills, suggest 5-8 
additional in-demand skills the candidate should consider adding. Return a JSON array of strings.`;

  const user = `Job Title: ${jobTitle}\nCurrent Skills: ${currentSkills.join(', ')}`;
  const result = await callAI(system, user);

  if (result) {
    try {
      const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      return JSON.parse(cleaned);
    } catch {
      // Fall through to mock
    }
  }

  // ── Fallback: role-based skill map ──
  const skillMap = {
    'software engineer':    ['System Design', 'CI/CD', 'Docker', 'Kubernetes', 'AWS', 'GraphQL'],
    'frontend developer':   ['TypeScript', 'Next.js', 'Tailwind CSS', 'Figma', 'Web Accessibility', 'Performance Optimization'],
    'backend developer':    ['PostgreSQL', 'Redis', 'Microservices', 'gRPC', 'Docker', 'Monitoring'],
    'data scientist':       ['TensorFlow', 'PyTorch', 'SQL', 'Tableau', 'Feature Engineering', 'MLOps'],
    'product manager':      ['Roadmapping', 'A/B Testing', 'SQL', 'Figma', 'Stakeholder Management', 'OKRs'],
    'devops engineer':      ['Terraform', 'Ansible', 'Prometheus', 'Grafana', 'Helm', 'ArgoCD'],
    'project manager':      ['Agile', 'Scrum', 'JIRA', 'Risk Management', 'Budgeting', 'Stakeholder Communication'],
    'ux designer':          ['Figma', 'User Research', 'Prototyping', 'Design Systems', 'A/B Testing', 'Accessibility'],
    'full stack developer': ['TypeScript', 'Docker', 'PostgreSQL', 'Redis', 'CI/CD', 'AWS'],
    'default':              ['Communication', 'Problem Solving', 'Leadership', 'Agile', 'Data Analysis', 'Project Management'],
  };

  const key = Object.keys(skillMap).find(k => jobTitle.toLowerCase().includes(k)) || 'default';
  const suggestions = skillMap[key].filter(s => !currentSkills.some(cs => cs.toLowerCase() === s.toLowerCase()));

  return suggestions;
}

// ──────────────────────────────────────────────────────────────────────────────
// 4. ATS Resume Scoring
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Scores a resume against ATS best-practices and returns actionable tips.
 * @param {string} resumeText  - Full resume text to analyse
 * @param {string} [jobTitle]  - Optional target role for keyword matching
 * @returns {Promise<{score: number, tips: string[], breakdown: object}>}
 */
async function scoreResume(resumeText, jobTitle = '') {
  const system = `You are an ATS (Applicant Tracking System) expert. Analyze the resume and return 
a JSON object with:
- "score": integer 0-100
- "breakdown": {"keywords": 0-25, "formatting": 0-25, "impact": 0-25, "completeness": 0-25}
- "tips": array of 3-5 specific improvement suggestions`;

  const user = `Job Title: ${jobTitle}\n\nResume:\n${resumeText}`;
  const result = await callAI(system, user);

  if (result) {
    try {
      const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      return JSON.parse(cleaned);
    } catch {
      // Fall through
    }
  }

  // ── Fallback: heuristic scoring ──
  const text = resumeText.toLowerCase();
  const tips = [];
  let keywords = 0, formatting = 0, impact = 0, completeness = 0;

  // Keywords check
  const buzzwords = ['led', 'managed', 'delivered', 'optimized', 'architected', 'built', 'designed', 'improved', 'increased', 'reduced'];
  const found = buzzwords.filter(w => text.includes(w));
  keywords = Math.min(25, Math.round((found.length / buzzwords.length) * 25));
  if (found.length < 4) tips.push('Add more action verbs like "Led", "Architected", "Optimized" to strengthen impact.');

  // Formatting check
  if (text.includes('@') && text.includes('phone'))  formatting += 8;
  else if (text.includes('@'))                        formatting += 5;
  if (text.length > 300)  formatting += 8;
  if (text.length > 800)  formatting += 5;
  formatting += 4; // base
  formatting = Math.min(25, formatting);
  if (text.length < 400) tips.push('Your resume is too short. Aim for at least 400-600 words for a comprehensive overview.');

  // Impact / quantification
  const numbers = text.match(/\d+%|\$\d+|\d+\+/g) || [];
  impact = Math.min(25, 5 + numbers.length * 5);
  if (numbers.length < 2) tips.push('Quantify your achievements — e.g., "Increased revenue by 30%" or "Managed a team of 12".');

  // Completeness
  const sections = ['summary', 'experience', 'education', 'skills'];
  const foundSections = sections.filter(s => text.includes(s));
  completeness = Math.min(25, Math.round((foundSections.length / sections.length) * 25));
  if (foundSections.length < sections.length) {
    const missing = sections.filter(s => !text.includes(s));
    tips.push(`Consider adding these sections: ${missing.join(', ')}.`);
  }

  if (tips.length < 3) {
    tips.push('Consider tailoring your resume to each specific job posting for higher ATS match rates.');
  }

  const score = keywords + formatting + impact + completeness;

  return {
    score: Math.min(100, Math.max(0, score)),
    breakdown: { keywords, formatting, impact, completeness },
    tips,
  };
}

// ──────────────────────────────────────────────────────────────────────────────
// 5. Full Resume Enhancement Pipeline
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Runs the complete AI enhancement pipeline on raw resume data.
 * @param {object} resumeData - Raw resume fields from the client
 * @returns {Promise<object>} Polished resume with enhanced sections + suggested skills
 */
async function enhanceResume(resumeData) {
  const { name, email, phone, summary, skills, experience, education, jobTitle } = resumeData;

  // Run independent enhancements in parallel for speed
  const [enhancedSummary, enhancedExperience, suggestedSkills] = await Promise.all([
    enhanceSummary(summary || '', jobTitle || ''),
    enhanceExperience(experience || []),
    suggestSkills(skills || [], jobTitle || ''),
  ]);

  return {
    name,
    email,
    phone,
    jobTitle,
    summary:          enhancedSummary,
    skills:           skills || [],
    suggestedSkills,
    experience:       enhancedExperience,
    education:        education || [],
    enhancedAt:       new Date().toISOString(),
    aiPowered:        USE_REAL_AI,
  };
}

// ──────────────────────────────────────────────────────────────────────────────
// Exports
// ──────────────────────────────────────────────────────────────────────────────

module.exports = {
  enhanceResume,
  enhanceSummary,
  enhanceExperience,
  suggestSkills,
  scoreResume,
};
