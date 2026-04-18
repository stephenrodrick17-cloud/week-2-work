import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { fetchResumes, deleteResume, resetResume } from '../store/resumeSlice';
import styles from './DashboardPage.module.css';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { list: resumes, loading } = useSelector(s => s.resume);
  const reduxUser = useSelector(s => s.auth?.user);
  const [confirmDelete, setConfirmDelete] = useState(null);

  // Get user from Redis or localStorage
  const user = reduxUser || JSON.parse(localStorage.getItem('user')) || { 
    name: 'User', 
    subscription: 'pro'
  };

  useEffect(() => {
    dispatch(fetchResumes());
  }, [dispatch]);

  const handleNew = () => {
    dispatch(resetResume());
    navigate('/editor/new');
  };

  const handleOpen = (id) => navigate(`/editor/${id}`);

  const handleDelete = async (id) => {
    try {
      await dispatch(deleteResume(id)).unwrap();
      toast.success('Resume deleted');
    } catch {
      toast.error('Delete failed');
    }
    setConfirmDelete(null);
  };

  const handleDownload = async (id, name) => {
    const toastId = toast.loading('Generating PDF...');
    try {
      const response = await fetch(`/api/resume/${id}/pdf`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${name}_Resume.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Downloaded!', { id: toastId });
    } catch {
      toast.error('PDF failed', { id: toastId });
    }
  };

  const isPro = user?.subscription?.plan === 'pro';
  const canCreate = isPro || resumes.length < 1;

  const atsColor = (score) => score >= 75 ? '#1D9E75' : score >= 50 ? '#EF9F27' : '#E24B4A';

  return (
    <div className={styles.dashboard}>
      {/* ─── Header ───────────────────────────────────────────────────────────── */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.logo}>
            <span className={styles.logoBadge}>AI</span> ResumeForge
          </div>
        </div>
        <div className={styles.headerRight}>
          <span className={styles.userInfo}>{user?.name}</span>
          <span className={`${styles.planBadge} ${isPro ? styles.proBadge : styles.freeBadge}`}>
            {isPro ? '⭐ Pro' : 'Free'}
          </span>
          {!isPro && (
            <button className={styles.upgradeBtn} onClick={() => navigate('/pricing')}>
              Upgrade to Pro
            </button>
          )}
        </div>
      </header>

      <div className={styles.content}>
        {/* ─── Stats Row ──────────────────────────────────────────────────────── */}
        <div className={styles.statsRow}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{resumes.length}</div>
            <div className={styles.statLabel}>Resumes</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>
              {resumes.length ? Math.round(resumes.reduce((a, r) => a + (r.atsScore || 0), 0) / resumes.length) : '--'}%
            </div>
            <div className={styles.statLabel}>Avg ATS Score</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{isPro ? '∞' : `${1 - resumes.length}`}</div>
            <div className={styles.statLabel}>Resumes Remaining</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{isPro ? '∞' : `${Math.max(0, 3 - (user?.usage?.aiRewritesUsed || 0))}`}</div>
            <div className={styles.statLabel}>AI Rewrites Left Today</div>
          </div>
        </div>

        {/* ─── Resumes Grid ───────────────────────────────────────────────────── */}
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>My Resumes</h2>
          <button
            className={styles.newBtn}
            onClick={handleNew}
            disabled={!canCreate}
            title={!canCreate ? 'Upgrade to Pro to create more resumes' : ''}
          >
            + New Resume
          </button>
        </div>

        {loading && <div className={styles.loadingState}>Loading resumes...</div>}

        {!loading && resumes.length === 0 && (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>📄</div>
            <h3>No resumes yet</h3>
            <p>Create your first AI-powered resume and land your dream job.</p>
            <button className={styles.newBtnLarge} onClick={handleNew}>+ Create Resume</button>
          </div>
        )}

        <div className={styles.resumeGrid}>
          {resumes.map((resume) => (
            <div key={resume._id} className={styles.resumeCard}>
              {/* ATS Score Ring */}
              <div className={styles.atsRing} style={{ '--ats-color': atsColor(resume.atsScore) }}>
                <svg viewBox="0 0 36 36" className={styles.atsSvg}>
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--color-background-secondary)" strokeWidth="2.5" />
                  <circle
                    cx="18" cy="18" r="15.9" fill="none"
                    stroke={atsColor(resume.atsScore)}
                    strokeWidth="2.5"
                    strokeDasharray={`${resume.atsScore} 100`}
                    strokeLinecap="round"
                    transform="rotate(-90 18 18)"
                  />
                </svg>
                <span className={styles.atsNum} style={{ color: atsColor(resume.atsScore) }}>
                  {resume.atsScore || 0}
                </span>
              </div>

              {/* Info */}
              <div className={styles.resumeInfo}>
                <div className={styles.resumeName}>
                  {resume.personalInfo?.firstName} {resume.personalInfo?.lastName}
                </div>
                <div className={styles.resumeTitle}>{resume.title}</div>
                <div className={styles.resumeMeta}>
                  Updated {new Date(resume.updatedAt).toLocaleDateString()}
                  <span className={`${styles.templateTag}`}>{resume.template || 'classic'}</span>
                </div>
              </div>

              {/* Actions */}
              <div className={styles.resumeActions}>
                <button className={styles.actionBtn} onClick={() => handleOpen(resume._id)}>Edit</button>
                <button className={styles.actionBtn} onClick={() => handleDownload(resume._id, `${resume.personalInfo?.firstName}_${resume.personalInfo?.lastName}`)}>PDF</button>
                <button
                  className={`${styles.actionBtn} ${styles.deleteBtn}`}
                  onClick={() => setConfirmDelete(resume._id)}
                >✕</button>
              </div>
            </div>
          ))}

          {/* ── New Resume Card ── */}
          {canCreate && (
            <button className={styles.newCard} onClick={handleNew}>
              <span className={styles.newCardIcon}>+</span>
              <span className={styles.newCardLabel}>New Resume</span>
            </button>
          )}
          {!canCreate && (
            <div className={styles.upgradeCard} onClick={() => navigate('/pricing')}>
              <span className={styles.lockIcon}>🔒</span>
              <span className={styles.upgradeCardLabel}>Upgrade for more resumes</span>
            </div>
          )}
        </div>
      </div>

      {/* ─── Delete Confirm Modal ────────────────────────────────────────────── */}
      {confirmDelete && (
        <div className={styles.modalBackdrop} onClick={() => setConfirmDelete(null)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h3 className={styles.modalTitle}>Delete Resume?</h3>
            <p className={styles.modalBody}>This action cannot be undone. The resume and all its versions will be permanently deleted.</p>
            <div className={styles.modalActions}>
              <button className={styles.btnSecondary} onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button className={styles.btnDanger} onClick={() => handleDelete(confirmDelete)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
