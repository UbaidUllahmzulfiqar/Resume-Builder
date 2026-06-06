/**
 * api.test.js — Integration Tests for AI Resume Builder API
 * ─────────────────────────────────────────────────────────────────────────────
 * Tests all core endpoints: health, generate, export PDF, score, templates.
 * Uses supertest to make HTTP requests against the Express app.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const request = require('supertest');
const path = require('path');
const fs = require('fs');

// Ensure outputs directory exists before tests
const outputsDir = path.resolve(__dirname, '..', 'outputs');
if (!fs.existsSync(outputsDir)) fs.mkdirSync(outputsDir, { recursive: true });

const app = require('../src/server');

// ──────────────────────────────────────────────────────────────────────────────
// Health Check
// ──────────────────────────────────────────────────────────────────────────────

describe('GET /health', () => {
  it('should return 200 with healthy status', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('healthy');
    expect(res.body).toHaveProperty('uptime');
    expect(res.body).toHaveProperty('timestamp');
  });
});

// ──────────────────────────────────────────────────────────────────────────────
// Resume Generation
// ──────────────────────────────────────────────────────────────────────────────

describe('POST /api/resume/generate', () => {
  it('should return proper JSON structure with enhanced resume', async () => {
    const payload = {
      name: 'Jane Smith',
      email: 'jane@example.com',
      phone: '+1 555 987 6543',
      summary: 'I am a software engineer with 5 years of experience.',
      skills: ['JavaScript', 'React', 'Node.js'],
      experience: [
        {
          company: 'TechCorp',
          role: 'Senior Developer',
          startDate: 'Jan 2020',
          endDate: 'Present',
          description: 'Built web applications and managed a team.',
        },
      ],
      education: [
        { degree: 'B.S. Computer Science', school: 'Stanford University', year: '2018' },
      ],
      jobTitle: 'Full Stack Developer',
    };

    const res = await request(app)
      .post('/api/resume/generate')
      .send(payload)
      .expect('Content-Type', /json/)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('name', 'Jane Smith');
    expect(res.body.data).toHaveProperty('email', 'jane@example.com');
    expect(res.body.data).toHaveProperty('summary');
    expect(res.body.data).toHaveProperty('skills');
    expect(res.body.data).toHaveProperty('suggestedSkills');
    expect(res.body.data).toHaveProperty('experience');
    expect(res.body.data).toHaveProperty('education');
    expect(res.body.data).toHaveProperty('enhancedAt');
    expect(Array.isArray(res.body.data.skills)).toBe(true);
    expect(Array.isArray(res.body.data.experience)).toBe(true);
  });

  it('should return 400 when name or email is missing', async () => {
    const res = await request(app)
      .post('/api/resume/generate')
      .send({ name: '', email: '' })
      .expect(400);

    expect(res.body.error).toBe('Validation failed');
  });
});

// ──────────────────────────────────────────────────────────────────────────────
// PDF Export
// ──────────────────────────────────────────────────────────────────────────────

describe('POST /api/resume/export/pdf', () => {
  it('should return a file path for the generated PDF', async () => {
    const payload = {
      resume: {
        name: 'Jane Smith',
        email: 'jane@example.com',
        phone: '+1 555 987 6543',
        jobTitle: 'Developer',
        summary: 'A talented developer.',
        skills: ['JavaScript'],
        experience: [
          {
            company: 'TechCorp',
            role: 'Dev',
            startDate: '2020',
            endDate: 'Present',
            description: 'Built things.',
          },
        ],
        education: [{ degree: 'B.S.', school: 'MIT', year: '2018' }],
      },
      template: 'modern',
    };

    const res = await request(app)
      .post('/api/resume/export/pdf')
      .send(payload)
      .expect('Content-Type', /json/)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('fileName');
    expect(res.body.data).toHaveProperty('downloadUrl');
    expect(res.body.data.fileName).toMatch(/\.pdf$/);
    expect(res.body.data.downloadUrl).toContain('/outputs/');

    // Verify file exists on disk
    const fullPath = path.join(outputsDir, res.body.data.fileName);
    expect(fs.existsSync(fullPath)).toBe(true);

    // Cleanup
    fs.unlinkSync(fullPath);
  });

  it('should return 400 when resume data is missing', async () => {
    const res = await request(app)
      .post('/api/resume/export/pdf')
      .send({})
      .expect(400);

    expect(res.body.error).toBe('Validation failed');
  });
});

// ──────────────────────────────────────────────────────────────────────────────
// ATS Scoring
// ──────────────────────────────────────────────────────────────────────────────

describe('POST /api/resume/score', () => {
  it('should return a score between 0 and 100', async () => {
    const payload = {
      resumeText: 'Summary: Led a team of 10 engineers. Optimized performance by 40%. Managed CI/CD pipeline. Skills: JavaScript, React, Docker. Experience at Google. Education: BS Computer Science.',
      jobTitle: 'Software Engineer',
    };

    const res = await request(app)
      .post('/api/resume/score')
      .send(payload)
      .expect('Content-Type', /json/)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(typeof res.body.data.score).toBe('number');
    expect(res.body.data.score).toBeGreaterThanOrEqual(0);
    expect(res.body.data.score).toBeLessThanOrEqual(100);
    expect(res.body.data).toHaveProperty('tips');
    expect(Array.isArray(res.body.data.tips)).toBe(true);
  });

  it('should return 400 when resumeText is empty', async () => {
    const res = await request(app)
      .post('/api/resume/score')
      .send({ resumeText: '' })
      .expect(400);

    expect(res.body.error).toBe('Validation failed');
  });
});

// ──────────────────────────────────────────────────────────────────────────────
// Templates
// ──────────────────────────────────────────────────────────────────────────────

describe('GET /api/resume/templates', () => {
  it('should return 3 templates with correct metadata', async () => {
    const res = await request(app)
      .get('/api/resume/templates')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data).toHaveLength(3);

    res.body.data.forEach(t => {
      expect(t).toHaveProperty('id');
      expect(t).toHaveProperty('name');
      expect(t).toHaveProperty('description');
      expect(t).toHaveProperty('colors');
    });

    const ids = res.body.data.map(t => t.id);
    expect(ids).toContain('modern');
    expect(ids).toContain('classic');
    expect(ids).toContain('minimal');
  });
});
