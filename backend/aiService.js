const Anthropic = require('@anthropic-ai/sdk');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// ─── Clients ─────────────────────────────────────────────────────────────────
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const geminiFlash = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

// ─── JD Analysis Agent ────────────────────────────────────────────────────────
/**
 * Parses a job description and returns ranked keyword tiers.
 * Uses Gemini 1.5 Flash for speed and cost efficiency.
 */
async function analyzeJobDescription(jdText) {
  const prompt = `
You are a senior ATS expert and recruiter. Analyze the following job description and extract keywords in three tiers:

- HIGH: Must-have technical skills, tools, certifications, languages (max 10)
- MED: Preferred methodologies, frameworks, soft-skill-adjacent competencies (max 6)
- LOW: Nice-to-have qualities, general experience phrases (max 4)

Return ONLY valid JSON in this exact shape, no markdown or explanation:
{"high":["Keyword1","Keyword2"],"med":["Keyword3"],"low":["Keyword4"]}

Job Description:
${jdText}
`.trim();

  const result = await geminiFlash.generateContent(prompt);
  const text = result.response.text().replace(/```json|```/g, '').trim();
  const keywords = JSON.parse(text);

  return {
    high: keywords.high || [],
    med: keywords.med || [],
    low: keywords.low || [],
  };
}

// ─── Bullet Rewriter ──────────────────────────────────────────────────────────
/**
 * Rewrites all bullet points for one experience entry to include JD keywords.
 * Uses Claude claude-sonnet-4-20250514 for highest quality prose.
 */
async function rewriteBullets(bullets, keywords, jobTitle = '') {
  const allKeywords = [...keywords.high, ...keywords.med].join(', ');

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    system: `You are an expert resume writer and career coach. 
Rules:
- Start every bullet with a strong past-tense action verb (Led, Architected, Engineered, Delivered, Spearheaded)
- Include at least 1-2 keywords from the provided list per bullet, woven in naturally
- Add quantifiable impact where plausible (%, $, time saved, users served, team size)
- Keep each bullet under 20 words
- Do NOT fabricate specific company names or technologies not implied by the original
- Return ONLY a JSON array of rewritten strings, no markdown, no explanation`,
    messages: [
      {
        role: 'user',
        content: `Role being applied for: ${jobTitle}
Keywords to weave in: ${allKeywords}

Rewrite these ${bullets.length} bullet points:
${bullets.map((b, i) => `${i + 1}. ${b}`).join('\n')}`,
      },
    ],
  });

  const raw = message.content[0].text.replace(/```json|```/g, '').trim();
  const rewritten = JSON.parse(raw);

  return rewritten.map((text, i) => ({
    text,
    original: bullets[i],
    aiEnhanced: true,
  }));
}

// ─── Single Bullet Rewriter ───────────────────────────────────────────────────
async function rewriteSingleBullet(bullet, keywords, style = 'authoritative') {
  const allKeywords = [...keywords.high, ...keywords.med].slice(0, 6).join(', ');

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 200,
    messages: [
      {
        role: 'user',
        content: `Rewrite this resume bullet point to sound ${style} and include 1-2 of these keywords naturally: ${allKeywords}

Original: ${bullet}

Return ONLY the rewritten bullet, no quotes, no explanation.`,
      },
    ],
  });

  return {
    text: message.content[0].text.trim(),
    original: bullet,
    aiEnhanced: true,
  };
}

// ─── Summary Generator ────────────────────────────────────────────────────────
async function generateSummary(resumeData, keywords) {
  const topKeywords = keywords.high.slice(0, 5).join(', ');
  const yearsExp = resumeData.experience?.length
    ? `${resumeData.experience.length * 2}+`
    : '5+';

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 300,
    messages: [
      {
        role: 'user',
        content: `Write a 2-3 sentence professional summary for a resume.
Name: ${resumeData.personalInfo?.firstName}
Role: ${resumeData.personalInfo?.professionalTitle}
Years experience: ${yearsExp}
Key skills: ${resumeData.skills?.join(', ')}
Target keywords: ${topKeywords}
Existing summary to improve: ${resumeData.summary || ''}

Return ONLY the summary text.`,
      },
    ],
  });

  return message.content[0].text.trim();
}

// ─── Cover Letter Generator (Pro) ─────────────────────────────────────────────
async function generateCoverLetter(resumeData, jdText, companyName) {
  const prompt = `Write a professional, personalized cover letter. 
Candidate: ${resumeData.personalInfo?.firstName} ${resumeData.personalInfo?.lastName}
Role applying for: ${resumeData.personalInfo?.professionalTitle}
Company: ${companyName}
Key experience: ${resumeData.experience?.map(e => e.jobTitle + ' at ' + e.company).join(', ')}
Top skills: ${resumeData.skills?.slice(0, 8).join(', ')}

Job Description:
${jdText}

Write 3 paragraphs: opening hook, relevant experience match, closing CTA.
Keep it under 350 words. Professional but not robotic.`;

  const result = await geminiFlash.generateContent(prompt);
  return result.response.text().trim();
}

// ─── ATS Score Calculator ─────────────────────────────────────────────────────
function calculateATSScore(resumeText, keywords) {
  const text = resumeText.toLowerCase();
  const all = [...keywords.high, ...keywords.med, ...keywords.low];
  if (!all.length) return 0;

  const weights = { high: 3, med: 2, low: 1 };
  let earned = 0;
  let maxPossible = 0;
  const details = { matched: [], missing: [] };

  keywords.high.forEach((kw) => {
    maxPossible += weights.high;
    if (text.includes(kw.toLowerCase())) { earned += weights.high; details.matched.push(kw); }
    else details.missing.push(kw);
  });
  keywords.med.forEach((kw) => {
    maxPossible += weights.med;
    if (text.includes(kw.toLowerCase())) { earned += weights.med; details.matched.push(kw); }
    else details.missing.push(kw);
  });
  keywords.low.forEach((kw) => {
    maxPossible += weights.low;
    if (text.includes(kw.toLowerCase())) { earned += weights.low; details.matched.push(kw); }
    else details.missing.push(kw);
  });

  return {
    score: Math.round((earned / maxPossible) * 100),
    matched: details.matched,
    missing: details.missing,
    breakdown: { earned, maxPossible },
  };
}

module.exports = {
  analyzeJobDescription,
  rewriteBullets,
  rewriteSingleBullet,
  generateSummary,
  generateCoverLetter,
  calculateATSScore,
};
