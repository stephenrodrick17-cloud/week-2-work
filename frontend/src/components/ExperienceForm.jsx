import React, { useState } from 'react';
import styles from './ExperienceForm.module.css';

export default function ExperienceForm({
  experience, keywords, aiLoading,
  onAdd, onUpdate, onRemove,
  onAddBullet, onUpdateBullet, onRemoveBullet,
  onRewriteBullets,
}) {
  const [openIndex, setOpenIndex] = useState(0);
  const [newBulletText, setNewBulletText] = useState({});

  const handleAddBullet = (expIdx) => {
    const text = newBulletText[expIdx]?.trim();
    if (!text) return;
    onAddBullet(expIdx, text);
    setNewBulletText(prev => ({ ...prev, [expIdx]: '' }));
  };

  return (
    <div className={styles.expContainer}>
      <div className={styles.expHeader}>
        <h3 className={styles.sectionLabel}>Work Experience</h3>
        <button className={styles.addBtn} onClick={onAdd}>+ Add Role</button>
      </div>

      {experience.length === 0 && (
        <div className={styles.emptyState}>
          <p>No experience added yet.</p>
          <button className={styles.addBtnLarge} onClick={onAdd}>+ Add your first role</button>
        </div>
      )}

      {experience.map((exp, idx) => (
        <div key={idx} className={styles.expCard}>
          {/* ── Card Header ── */}
          <div className={styles.cardHead} onClick={() => setOpenIndex(openIndex === idx ? -1 : idx)}>
            <div className={styles.cardHeadLeft}>
              <span className={styles.collapseIcon}>{openIndex === idx ? '▼' : '▶'}</span>
              <div>
                <div className={styles.cardTitle}>{exp.jobTitle || 'New Role'}</div>
                <div className={styles.cardSub}>{exp.company || 'Company'} · {exp.startDate || '—'}</div>
              </div>
            </div>
            <button className={styles.removeBtn} onClick={e => { e.stopPropagation(); onRemove(idx); }}>✕</button>
          </div>

          {openIndex === idx && (
            <div className={styles.cardBody}>
              {/* ── Fields ── */}
              <div className={styles.fieldRow}>
                <div className={styles.field}>
                  <label>Job Title</label>
                  <input value={exp.jobTitle} onChange={e => onUpdate(idx, { jobTitle: e.target.value })} placeholder="Software Engineer" />
                </div>
                <div className={styles.field}>
                  <label>Company</label>
                  <input value={exp.company} onChange={e => onUpdate(idx, { company: e.target.value })} placeholder="Acme Corp" />
                </div>
              </div>
              <div className={styles.fieldRow}>
                <div className={styles.field}>
                  <label>Location</label>
                  <input value={exp.location} onChange={e => onUpdate(idx, { location: e.target.value })} placeholder="San Francisco, CA" />
                </div>
                <div className={styles.field}>
                  <label>Start Date</label>
                  <input value={exp.startDate} onChange={e => onUpdate(idx, { startDate: e.target.value })} placeholder="Jan 2022" />
                </div>
              </div>
              <div className={styles.fieldRow}>
                <div className={styles.field}>
                  <label>End Date</label>
                  <input value={exp.endDate} onChange={e => onUpdate(idx, { endDate: e.target.value })} placeholder="Dec 2024" disabled={exp.current} />
                </div>
                <div className={styles.field} style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: '2px' }}>
                  <label className={styles.checkLabel}>
                    <input type="checkbox" checked={exp.current} onChange={e => onUpdate(idx, { current: e.target.checked })} />
                    Current role
                  </label>
                </div>
              </div>

              {/* ── Bullets Section ── */}
              <div className={styles.bulletsSection}>
                <div className={styles.bulletsHeader}>
                  <span className={styles.bulletsLabel}>Bullet Points</span>
                  <button
                    className={styles.aiRewriteBtn}
                    onClick={() => onRewriteBullets(idx)}
                    disabled={aiLoading || !exp.bullets?.length}
                  >
                    {aiLoading ? (
                      <span className={styles.loadingDots}><span /><span /><span /></span>
                    ) : '✦'} {aiLoading ? 'Rewriting...' : 'AI Rewrite All'}
                  </button>
                </div>

                {(exp.bullets || []).map((bullet, bi) => (
                  <div key={bi} className={`${styles.bulletItem} ${bullet.aiEnhanced ? styles.aiEnhanced : ''}`}>
                    {bullet.aiEnhanced && <span className={styles.aiTag}>✦ AI</span>}
                    <textarea
                      value={bullet.text}
                      onChange={e => onUpdateBullet(idx, bi, e.target.value)}
                      rows={2}
                      placeholder="Describe your impact with metrics..."
                    />
                    <button className={styles.removeBulletBtn} onClick={() => onRemoveBullet(idx, bi)}>✕</button>
                  </div>
                ))}

                {/* ── Add Bullet ── */}
                <div className={styles.addBulletRow}>
                  <textarea
                    value={newBulletText[idx] || ''}
                    onChange={e => setNewBulletText(prev => ({ ...prev, [idx]: e.target.value }))}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAddBullet(idx); } }}
                    rows={2}
                    placeholder="Add a new bullet point (Enter to add)..."
                  />
                  <button className={styles.addBulletBtn} onClick={() => handleAddBullet(idx)}>+ Add</button>
                </div>

                {keywords?.high?.length > 0 && (
                  <div className={styles.kwHint}>
                    <span className={styles.kwHintLabel}>Target keywords:</span>
                    {keywords.high.slice(0, 5).map(kw => (
                      <span key={kw} className={styles.kwHintTag}>{kw}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
