const puppeteer = require('puppeteer');
const path = require('path');

/**
 * Renders a React resume template to PDF using headless Chrome (Puppeteer).
 * Strategy: pass resume data as JSON → inject into a standalone HTML template
 * → Puppeteer screenshots the HTML → returns PDF buffer.
 */

// ─── HTML Template Builder ────────────────────────────────────────────────────
function buildResumeHTML(resumeData, template = 'classic') {
  const { personalInfo: p, summary, experience = [], education = [], skills = [], projects = [] } = resumeData;

  const themeColors = {
    classic:   { primary: '#534AB7', accent: '#EEEDFE', divider: '#534AB7' },
    modern:    { primary: '#1D9E75', accent: '#E1F5EE', divider: '#1D9E75' },
    minimal:   { primary: '#2C2C2A', accent: '#F1EFE8', divider: '#B4B2A9' },
    executive: { primary: '#185FA5', accent: '#E6F1FB', divider: '#185FA5' },
    creative:  { primary: '#993556', accent: '#FBEAF0', divider: '#993556' },
  };
  const colors = themeColors[template] || themeColors.classic;

  const expHTML = experience.map(exp => `
    <div class="job">
      <div class="job-head">
        <div>
          <span class="job-title">${exp.jobTitle}</span>
          <span class="company"> · ${exp.company}${exp.location ? ', ' + exp.location : ''}</span>
        </div>
        <span class="date">${exp.startDate} – ${exp.current ? 'Present' : (exp.endDate || '')}</span>
      </div>
      <ul class="bullets">
        ${(exp.bullets || []).map(b => `<li>${b.text}</li>`).join('')}
      </ul>
    </div>
  `).join('');

  const eduHTML = education.map(edu => `
    <div class="edu-row">
      <div>
        <strong>${edu.degree}</strong><br/>
        <span class="muted">${edu.institution}</span>
      </div>
      <div class="text-right">
        <span>${edu.graduationYear}</span><br/>
        ${edu.gpa ? `<span class="muted">GPA: ${edu.gpa}</span>` : ''}
      </div>
    </div>
  `).join('');

  const skillHTML = skills.map(s => `<span class="skill-chip">${s}</span>`).join('');

  const projHTML = projects.length ? `
    <hr class="divider"/>
    <div class="section-title">Projects</div>
    ${projects.map(proj => `
      <div class="job">
        <div class="job-head">
          <strong>${proj.name}</strong>
          ${proj.link ? `<a href="${proj.link}" style="font-size:11px;color:${colors.primary}">${proj.link}</a>` : ''}
        </div>
        <p style="font-size:12px;margin:4px 0">${proj.description || ''}</p>
        ${proj.techStack?.length ? `<p style="font-size:11px;color:#888">${proj.techStack.join(' · ')}</p>` : ''}
        <ul class="bullets">${(proj.bullets||[]).map(b=>`<li>${b.text}</li>`).join('')}</ul>
      </div>
    `).join('')}
  ` : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Helvetica Neue', Arial, sans-serif;
    font-size: 13px;
    color: #2C2C2A;
    line-height: 1.55;
    background: white;
  }
  .page {
    width: 794px;
    min-height: 1123px;
    padding: 52px 56px;
    background: white;
  }
  .name { font-size: 28px; font-weight: 700; color: #1a1a1a; }
  .role { font-size: 14px; color: ${colors.primary}; margin: 3px 0 6px; }
  .contact { font-size: 11px; color: #666; display: flex; gap: 18px; flex-wrap: wrap; }
  .divider { border: none; border-top: 2px solid ${colors.divider}; margin: 14px 0 10px; }
  .section-title {
    font-size: 11px; font-weight: 700; letter-spacing: 1.4px;
    text-transform: uppercase; color: ${colors.primary}; margin-bottom: 10px;
  }
  .job { margin-bottom: 14px; }
  .job-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 3px; }
  .job-title { font-size: 13px; font-weight: 700; }
  .company { font-size: 12px; color: #555; }
  .date { font-size: 11px; color: #888; white-space: nowrap; }
  .bullets { list-style: none; padding: 0; }
  .bullets li {
    padding: 2px 0 2px 14px; position: relative;
    font-size: 12px; color: #2C2C2A;
  }
  .bullets li::before {
    content: "▸"; position: absolute; left: 0;
    color: ${colors.primary}; font-size: 10px; top: 3px;
  }
  .edu-row { display: flex; justify-content: space-between; margin-bottom: 8px; }
  .muted { color: #888; font-size: 12px; }
  .text-right { text-align: right; font-size: 12px; }
  .skills { display: flex; flex-wrap: wrap; gap: 6px; }
  .skill-chip {
    background: ${colors.accent}; color: ${colors.primary};
    font-size: 11px; padding: 3px 9px; border-radius: 3px;
  }
  .summary { font-size: 12px; color: #333; margin-bottom: 14px; line-height: 1.65; }
  @page { margin: 0; size: A4; }
  @media print { body { -webkit-print-color-adjust: exact; } }
</style>
</head>
<body>
<div class="page">
  <div class="name">${p.firstName} ${p.lastName}</div>
  <div class="role">${p.professionalTitle || ''}</div>
  <div class="contact">
    ${p.email ? `<span>${p.email}</span>` : ''}
    ${p.phone ? `<span>${p.phone}</span>` : ''}
    ${p.location ? `<span>${p.location}</span>` : ''}
    ${p.linkedin ? `<span>${p.linkedin}</span>` : ''}
    ${p.github ? `<span>${p.github}</span>` : ''}
    ${p.portfolio ? `<span>${p.portfolio}</span>` : ''}
  </div>

  ${summary ? `<hr class="divider"/><div class="section-title">Professional Summary</div><p class="summary">${summary}</p>` : ''}

  ${experience.length ? `<hr class="divider"/><div class="section-title">Experience</div>${expHTML}` : ''}

  ${education.length ? `<hr class="divider"/><div class="section-title">Education</div>${eduHTML}` : ''}

  ${skills.length ? `<hr class="divider"/><div class="section-title">Skills</div><div class="skills">${skillHTML}</div>` : ''}

  ${projHTML}
</div>
</body>
</html>`;
}

// ─── PDF Generator ────────────────────────────────────────────────────────────
async function generatePDF(resumeData, template = 'classic') {
  const html = buildResumeHTML(resumeData, template);

  const browser = await puppeteer.launch({
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
    ],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });

    // A4 dimensions in px at 96dpi
    await page.setViewport({ width: 794, height: 1123 });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0px', right: '0px', bottom: '0px', left: '0px' },
    });

    return pdfBuffer;
  } finally {
    await browser.close();
  }
}

// ─── Resume Text Extractor (for uploaded PDF parsing) ─────────────────────────
const pdfParse = require('pdf-parse');
const fs = require('fs');

async function extractTextFromPDF(filePath) {
  const buffer = fs.readFileSync(filePath);
  const data = await pdfParse(buffer);
  return data.text;
}

module.exports = { generatePDF, buildResumeHTML, extractTextFromPDF };
