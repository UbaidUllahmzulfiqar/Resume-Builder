/**
 * routes.js — API Route Definitions
 * ─────────────────────────────────────────────────────────────────────────────
 * All resume-related endpoints: generate, export PDF, score, templates, health.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const express = require('express');
const path = require('path');
const { enhanceResume, scoreResume } = require('./ai');
const { generatePDF } = require('./pdfGenerator');

const router = express.Router();

// Resolve project-level directories
const OUTPUTS_DIR = path.resolve(__dirname, '..', 'outputs');

// ──────────────────────────────────────────────────────────────────────────────
// POST /api/resume/generate
// Accepts raw resume fields, runs AI enhancement pipeline, returns polished JSON
// ──────────────────────────────────────────────────────────────────────────────

router.post('/resume/generate', async (req, res, next) => {
  try {
    const { name, email, phone, summary, skills, experience, education, jobTitle } = req.body;

    // Basic validation
    if (!name || !email) {
      return res.status(400).json({
        error: 'Validation failed',
        message: 'Name and email are required fields.',
      });
    }

    const enhanced = await enhanceResume({
      name, email, phone, summary,
      skills:     skills     || [],
      experience: experience || [],
      education:  education  || [],
      jobTitle:   jobTitle   || '',
    });

    res.status(200).json({
      success: true,
      data: enhanced,
    });
  } catch (err) {
    next(err);
  }
});

// ──────────────────────────────────────────────────────────────────────────────
// POST /api/resume/export/pdf
// Takes polished resume JSON + template choice, generates PDF, returns URL
// ──────────────────────────────────────────────────────────────────────────────

router.post('/resume/export/pdf', async (req, res, next) => {
  try {
    const { resume, template } = req.body;

    if (!resume || !resume.name) {
      return res.status(400).json({
        error: 'Validation failed',
        message: 'Resume data with at least a name is required.',
      });
    }

    const validTemplates = ['modern', 'classic', 'minimal'];
    const chosenTemplate = validTemplates.includes(template) ? template : 'modern';

    const filePath = await generatePDF(resume, chosenTemplate, OUTPUTS_DIR);
    const fileName = path.basename(filePath);

    res.status(200).json({
      success: true,
      data: {
        fileName,
        downloadUrl: `/outputs/${fileName}`,
        template: chosenTemplate,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
});

// ──────────────────────────────────────────────────────────────────────────────
// POST /api/resume/score
// Analyses resume text for ATS compatibility and returns score + tips
// ──────────────────────────────────────────────────────────────────────────────

router.post('/resume/score', async (req, res, next) => {
  try {
    const { resumeText, jobTitle } = req.body;

    if (!resumeText || typeof resumeText !== 'string' || resumeText.trim().length === 0) {
      return res.status(400).json({
        error: 'Validation failed',
        message: 'resumeText is required and must be a non-empty string.',
      });
    }

    const result = await scoreResume(resumeText, jobTitle || '');

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
});

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/resume/templates
// Returns metadata for available resume templates
// ──────────────────────────────────────────────────────────────────────────────

router.get('/resume/templates', (_req, res) => {
  const templates = [
    {
      id: 'modern',
      name: 'Modern',
      description: 'Clean two-column layout with navy header and gold accents. Best for tech and creative roles.',
      colors: { primary: '#1B2A4A', accent: '#C9A84C' },
      preview: '/assets/template-modern.png',
    },
    {
      id: 'classic',
      name: 'Classic',
      description: 'Traditional professional format with deep blues. Ideal for corporate and finance positions.',
      colors: { primary: '#1A1A2E', accent: '#0F3460' },
      preview: '/assets/template-classic.png',
    },
    {
      id: 'minimal',
      name: 'Minimal',
      description: 'Ultra-clean grayscale design. Perfect for academic and research applications.',
      colors: { primary: '#333333', accent: '#888888' },
      preview: '/assets/template-minimal.png',
    },
  ];

  res.status(200).json({
    success: true,
    data: templates,
  });
});

// ──────────────────────────────────────────────────────────────────────────────
// GET /health
// ──────────────────────────────────────────────────────────────────────────────

router.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    version: require('../package.json').version,
  });
});

module.exports = router;
