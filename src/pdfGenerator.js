/**
 * pdfGenerator.js — Resume PDF Generator
 * ─────────────────────────────────────────────────────────────────────────────
 * Creates beautifully formatted PDF resumes using PDFKit.
 * Supports three template styles: Modern, Classic, and Minimal.
 * Features two-column layout, color accents, section icons, and clean typography.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// ──────────────────────────────────────────────────────────────────────────────
// Template Colour Palettes
// ──────────────────────────────────────────────────────────────────────────────

const PALETTES = {
  modern: {
    primary:    '#1B2A4A',   // Navy
    secondary:  '#2D5016',   // Forest accent
    accent:     '#C9A84C',   // Gold
    sidebar:    '#F0F2F5',   // Light gray
    text:       '#2C3E50',
    lightText:  '#7F8C8D',
    white:      '#FFFFFF',
    divider:    '#D5D8DC',
  },
  classic: {
    primary:    '#1A1A2E',
    secondary:  '#16213E',
    accent:     '#0F3460',
    sidebar:    '#F8F9FA',
    text:       '#212529',
    lightText:  '#6C757D',
    white:      '#FFFFFF',
    divider:    '#CED4DA',
  },
  minimal: {
    primary:    '#333333',
    secondary:  '#555555',
    accent:     '#888888',
    sidebar:    '#FAFAFA',
    text:       '#333333',
    lightText:  '#999999',
    white:      '#FFFFFF',
    divider:    '#E0E0E0',
  },
};

// ──────────────────────────────────────────────────────────────────────────────
// Unicode Section Icons
// ──────────────────────────────────────────────────────────────────────────────

const ICONS = {
  summary:    '\u2726',   // ✦
  experience: '\u2692',   // ⚒
  education:  '\u{1F393}', // 🎓
  skills:     '\u2605',   // ★
  contact:    '\u2709',   // ✉
  phone:      '\u260E',   // ☎
  email:      '\u2709',   // ✉
};

// ──────────────────────────────────────────────────────────────────────────────
// Helper: hex colour to RGB array
// ──────────────────────────────────────────────────────────────────────────────

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [
    parseInt(h.substring(0, 2), 16),
    parseInt(h.substring(2, 4), 16),
    parseInt(h.substring(4, 6), 16),
  ];
}

// ──────────────────────────────────────────────────────────────────────────────
// Main Generator
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Generates a PDF resume and saves it to /outputs.
 * @param {object} resumeData - Polished resume JSON
 * @param {string} template   - 'modern' | 'classic' | 'minimal'
 * @param {string} outputDir  - Absolute path to outputs directory
 * @returns {Promise<string>} Absolute path to the generated PDF
 */
function generatePDF(resumeData, template = 'modern', outputDir) {
  return new Promise((resolve, reject) => {
    try {
      const palette = PALETTES[template] || PALETTES.modern;
      const fileName = `resume_${Date.now()}.pdf`;
      const filePath = path.join(outputDir, fileName);

      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 0, bottom: 40, left: 0, right: 0 },
        bufferPages: true,
      });

      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      const PAGE_W = doc.page.width;   // 595.28
      const PAGE_H = doc.page.height;  // 841.89
      const SIDEBAR_W = 200;
      const MAIN_X = SIDEBAR_W + 30;
      const MAIN_W = PAGE_W - MAIN_X - 40;

      // ── Sidebar Background ───────────────────────────────────────────
      doc.rect(0, 0, SIDEBAR_W, PAGE_H)
         .fill(palette.sidebar);

      // ── Header Band ──────────────────────────────────────────────────
      const HEADER_H = 120;
      doc.rect(0, 0, PAGE_W, HEADER_H)
         .fill(palette.primary);

      // ── Name ─────────────────────────────────────────────────────────
      doc.font('Helvetica-Bold')
         .fontSize(26)
         .fillColor(palette.white)
         .text(resumeData.name || 'Your Name', 30, 30, { width: PAGE_W - 60 });

      // ── Job Title ────────────────────────────────────────────────────
      doc.font('Helvetica')
         .fontSize(14)
         .fillColor(palette.accent)
         .text(resumeData.jobTitle || 'Professional', 30, 65, { width: PAGE_W - 60 });

      // ── Contact Row ──────────────────────────────────────────────────
      const contactParts = [];
      if (resumeData.email) contactParts.push(resumeData.email);
      if (resumeData.phone) contactParts.push(resumeData.phone);
      doc.font('Helvetica')
         .fontSize(9)
         .fillColor(palette.white)
         .text(contactParts.join('  |  '), 30, 92, { width: PAGE_W - 60 });

      // ────────────────────────────────────────────────────────────────
      //  SIDEBAR CONTENT (Skills)
      // ────────────────────────────────────────────────────────────────

      let sideY = HEADER_H + 30;

      // Skills section
      if (resumeData.skills && resumeData.skills.length) {
        doc.font('Helvetica-Bold')
           .fontSize(12)
           .fillColor(palette.primary)
           .text(`${ICONS.skills}  SKILLS`, 20, sideY, { width: SIDEBAR_W - 40 });

        sideY += 22;

        // Divider
        doc.moveTo(20, sideY).lineTo(SIDEBAR_W - 20, sideY)
           .strokeColor(palette.divider).lineWidth(1).stroke();
        sideY += 10;

        resumeData.skills.forEach(skill => {
          doc.font('Helvetica')
             .fontSize(9.5)
             .fillColor(palette.text)
             .text(`•  ${skill}`, 25, sideY, { width: SIDEBAR_W - 50 });
          sideY += 16;
        });
      }

      // Suggested Skills
      if (resumeData.suggestedSkills && resumeData.suggestedSkills.length) {
        sideY += 15;
        doc.font('Helvetica-Bold')
           .fontSize(10)
           .fillColor(palette.accent)
           .text('SUGGESTED SKILLS', 20, sideY, { width: SIDEBAR_W - 40 });
        sideY += 18;

        resumeData.suggestedSkills.forEach(skill => {
          doc.font('Helvetica-Oblique')
             .fontSize(9)
             .fillColor(palette.lightText)
             .text(`+  ${skill}`, 25, sideY, { width: SIDEBAR_W - 50 });
          sideY += 15;
        });
      }

      // Education in sidebar
      if (resumeData.education && resumeData.education.length) {
        sideY += 20;
        doc.font('Helvetica-Bold')
           .fontSize(12)
           .fillColor(palette.primary)
           .text('EDUCATION', 20, sideY, { width: SIDEBAR_W - 40 });
        sideY += 22;

        doc.moveTo(20, sideY).lineTo(SIDEBAR_W - 20, sideY)
           .strokeColor(palette.divider).lineWidth(1).stroke();
        sideY += 10;

        resumeData.education.forEach(edu => {
          doc.font('Helvetica-Bold')
             .fontSize(9.5)
             .fillColor(palette.text)
             .text(edu.degree || 'Degree', 25, sideY, { width: SIDEBAR_W - 50 });
          sideY += 14;

          doc.font('Helvetica')
             .fontSize(8.5)
             .fillColor(palette.lightText)
             .text(edu.school || 'Institution', 25, sideY, { width: SIDEBAR_W - 50 });
          sideY += 13;

          if (edu.year || edu.graduationDate) {
            doc.font('Helvetica')
               .fontSize(8)
               .fillColor(palette.lightText)
               .text(edu.year || edu.graduationDate, 25, sideY, { width: SIDEBAR_W - 50 });
            sideY += 13;
          }
          sideY += 8;
        });
      }

      // ────────────────────────────────────────────────────────────────
      //  MAIN CONTENT AREA
      // ────────────────────────────────────────────────────────────────

      let mainY = HEADER_H + 30;

      // Summary
      if (resumeData.summary) {
        doc.font('Helvetica-Bold')
           .fontSize(13)
           .fillColor(palette.primary)
           .text('PROFESSIONAL SUMMARY', MAIN_X, mainY, { width: MAIN_W });

        mainY += 20;
        doc.moveTo(MAIN_X, mainY).lineTo(MAIN_X + MAIN_W, mainY)
           .strokeColor(palette.accent).lineWidth(2).stroke();
        mainY += 12;

        doc.font('Helvetica')
           .fontSize(10)
           .fillColor(palette.text)
           .text(resumeData.summary, MAIN_X, mainY, {
             width: MAIN_W,
             lineGap: 4,
           });
        mainY += doc.heightOfString(resumeData.summary, { width: MAIN_W, lineGap: 4 }) + 20;
      }

      // Experience
      if (resumeData.experience && resumeData.experience.length) {
        doc.font('Helvetica-Bold')
           .fontSize(13)
           .fillColor(palette.primary)
           .text('EXPERIENCE', MAIN_X, mainY, { width: MAIN_W });

        mainY += 20;
        doc.moveTo(MAIN_X, mainY).lineTo(MAIN_X + MAIN_W, mainY)
           .strokeColor(palette.accent).lineWidth(2).stroke();
        mainY += 12;

        resumeData.experience.forEach(exp => {
          // Role + Company
          doc.font('Helvetica-Bold')
             .fontSize(11)
             .fillColor(palette.text)
             .text(exp.role || exp.title || 'Role', MAIN_X, mainY, { width: MAIN_W });
          mainY += 16;

          // Company + dates
          const dateRange = [exp.startDate, exp.endDate].filter(Boolean).join(' – ') || '';
          doc.font('Helvetica')
             .fontSize(9)
             .fillColor(palette.lightText)
             .text(`${exp.company || 'Company'}  |  ${dateRange}`, MAIN_X, mainY, { width: MAIN_W });
          mainY += 16;

          // Description bullets
          if (exp.description) {
            const bullets = exp.description.split(/[.\n]/).filter(b => b.trim());
            bullets.forEach(bullet => {
              const bulletText = `•  ${bullet.trim()}`;
              doc.font('Helvetica')
                 .fontSize(9.5)
                 .fillColor(palette.text)
                 .text(bulletText, MAIN_X + 10, mainY, { width: MAIN_W - 15, lineGap: 3 });
              mainY += doc.heightOfString(bulletText, { width: MAIN_W - 15, lineGap: 3 }) + 5;
            });
          }

          mainY += 10;
        });
      }

      // ── Footer ──────────────────────────────────────────────────────
      doc.font('Helvetica')
         .fontSize(7)
         .fillColor(palette.lightText)
         .text('Generated by AI Resume Builder', MAIN_X, PAGE_H - 30, {
           width: MAIN_W,
           align: 'right',
         });

      doc.end();

      stream.on('finish', () => resolve(filePath));
      stream.on('error', reject);
    } catch (err) {
      reject(err);
    }
  });
}

// ──────────────────────────────────────────────────────────────────────────────
// Exports
// ──────────────────────────────────────────────────────────────────────────────

module.exports = { generatePDF, PALETTES };
