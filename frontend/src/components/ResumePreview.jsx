import React, { useMemo } from 'react';
import styles from './ResumePreview.module.css';

const THEME_COLORS = {
  classic:   { primary: '#534AB7', accent: '#EEEDFE', text: '#2C2C2A' },
  modern:    { primary: '#1D9E75', accent: '#E1F5EE', text: '#2C2C2A' },
  minimal:   { primary: '#2C2C2A', accent: '#F1EFE8', text: '#333' },
  executive: { primary: '#185FA5', accent: '#E6F1FB', text: '#1a1a1a' },
  creative:  { primary: '#993556', accent: '#FBEAF0', text: '#2C2C2A' },
};

export default function ResumePreview({ resume }) {
  const { personalInfo: p = {}, summary, experience = [], education = [], skills = [], projects = [], template = 'classic' } = resume;
  const colors = THEME_COLORS[template] || THEME_COLORS.classic;

  const cssVars = useMemo(() => ({
    '--r-primary': colors.primary,
    '--r-accent': colors.accent,
    '--r-text': colors.text,
  }), [colors]);

  return (
    <div className={styles.paper} style={cssVars}>

      {/* ─── Header ─────────────────────────────────────────────────────────── */}
      <div className={styles.header}>
        <h1 className={styles.name}>{p.firstName} {p.lastName}</h1>
        {p.professionalTitle && <div className={styles.role}>{p.professionalTitle}</div>}
        <div className={styles.contact}>
          {[p.email, p.phone, p.location, p.linkedin, p.github].filter(Boolean).map((item, i) => (
            <span key={i} className={styles.contactItem}>{item}</span>
          ))}
        </div>
      </div>

      {/* ─── Summary ────────────────────────────────────────────────────────── */}
      {summary && (
        <>
          <hr className={styles.divider} />
          <section>
            <div className={styles.sectionTitle}>Professional Summary</div>
            <p className={styles.summary}>{summary}</p>
          </section>
        </>
      )}

      {/* ─── Experience ─────────────────────────────────────────────────────── */}
      {experience.length > 0 && (
        <>
          <hr className={styles.divider} />
          <section>
            <div className={styles.sectionTitle}>Experience</div>
            {experience.map((exp, i) => (
              <div key={i} className={styles.job}>
                <div className={styles.jobHead}>
                  <div>
                    <span className={styles.jobTitle}>{exp.jobTitle}</span>
                    {exp.company && <span className={styles.company}> · {exp.company}{exp.location ? `, ${exp.location}` : ''}</span>}
                  </div>
                  <span className={styles.date}>{exp.startDate} – {exp.current ? 'Present' : (exp.endDate || '')}</span>
                </div>
                <ul className={styles.bullets}>
                  {(exp.bullets || []).map((b, bi) => (
                    <li key={bi} className={b.aiEnhanced ? styles.aiEnhanced : ''}>
                      {b.text}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        </>
      )}

      {/* ─── Education ──────────────────────────────────────────────────────── */}
      {education.length > 0 && (
        <>
          <hr className={styles.divider} />
          <section>
            <div className={styles.sectionTitle}>Education</div>
            {education.map((edu, i) => (
              <div key={i} className={styles.eduRow}>
                <div>
                  <strong className={styles.degree}>{edu.degree}</strong>
                  <div className={styles.institution}>{edu.institution}</div>
                </div>
                <div className={styles.eduRight}>
                  {edu.graduationYear}
                  {edu.gpa && <div className={styles.gpa}>GPA: {edu.gpa}</div>}
                </div>
              </div>
            ))}
          </section>
        </>
      )}

      {/* ─── Projects ───────────────────────────────────────────────────────── */}
      {projects.length > 0 && (
        <>
          <hr className={styles.divider} />
          <section>
            <div className={styles.sectionTitle}>Projects</div>
            {projects.map((proj, i) => (
              <div key={i} className={styles.job}>
                <div className={styles.jobHead}>
                  <span className={styles.jobTitle}>{proj.name}</span>
                  {proj.link && <a href={proj.link} className={styles.projLink} target="_blank" rel="noreferrer">{proj.link}</a>}
                </div>
                {proj.techStack?.length > 0 && (
                  <div className={styles.techStack}>{proj.techStack.join(' · ')}</div>
                )}
                <ul className={styles.bullets}>
                  {(proj.bullets || []).map((b, bi) => <li key={bi}>{b.text}</li>)}
                </ul>
              </div>
            ))}
          </section>
        </>
      )}

      {/* ─── Skills ─────────────────────────────────────────────────────────── */}
      {skills.length > 0 && (
        <>
          <hr className={styles.divider} />
          <section>
            <div className={styles.sectionTitle}>Skills</div>
            <div className={styles.skillsGrid}>
              {skills.map((skill, i) => (
                <span key={i} className={styles.skillChip}>{skill}</span>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
