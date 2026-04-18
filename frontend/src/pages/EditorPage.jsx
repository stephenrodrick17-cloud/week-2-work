import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { useDebounce } from 'use-debounce';
import toast from 'react-hot-toast';

import {
  fetchResume, saveResume, analyzeJD,
  rewriteAllBullets, generateSummary,
  updatePersonalInfo, updateSummary, updateSkills,
  addExperience, updateExperience, removeExperience,
  addBullet, updateBullet, removeBullet,
  setTargetJD, setTemplate,
} from '../store/resumeSlice';

import ResumePreview from '../components/Preview/ResumePreview';
import PersonalInfoForm from '../components/Editor/PersonalInfoForm';
import ExperienceForm from '../components/Editor/ExperienceForm';
import EducationForm from '../components/Editor/EducationForm';
import SkillsForm from '../components/Editor/SkillsForm';
import JDAnalyzer from '../components/Editor/JDAnalyzer';
import ATSScorePanel from '../components/Editor/ATSScorePanel';
import TemplateSelector from '../components/Editor/TemplateSelector';

import api from '../services/api';
import styles from './EditorPage.module.css';

const TABS = ['Personal', 'Experience', 'Education', 'Skills', 'Projects'];

export default function EditorPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { current: resume, currentId, isDirty, loading, aiLoading, lastSaved } = useSelector(s => s.resume);
  const { user } = useSelector(s => s.auth);

  const [activeTab, setActiveTab] = useState('Personal');
  const [isSaving, setIsSaving] = useState(false);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);

  const [debouncedResume] = useDebounce(resume, 2000);

  // ─── Load Resume ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (id && id !== 'new') dispatch(fetchResume(id));
  }, [id, dispatch]);

  // ─── Auto-save ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (autoSaveEnabled && isDirty && currentId) {
      handleSave(true);
    }
  }, [debouncedResume]);

  const handleSave = useCallback(async (silent = false) => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      await dispatch(saveResume({ id: currentId, resumeData: resume })).unwrap();
      if (!silent) toast.success('Resume saved!');
    } catch (err) {
      toast.error(err || 'Save failed');
    } finally {
      setIsSaving(false);
    }
  }, [dispatch, currentId, resume, isSaving]);

  // ─── PDF Download ────────────────────────────────────────────────────────────
  const handleDownloadPDF = async () => {
    if (!currentId) {
      toast.error('Save your resume first');
      return;
    }
    const toastId = toast.loading('Generating PDF...');
    try {
      const response = await api.get(`/resume/${currentId}/pdf`, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `${resume.personalInfo.firstName}_${resume.personalInfo.lastName}_Resume.pdf`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success('PDF downloaded!', { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.error || 'PDF generation failed', { id: toastId });
    }
  };

  // ─── JD Analysis ─────────────────────────────────────────────────────────────
  const handleAnalyzeJD = async (jdText) => {
    dispatch(setTargetJD(jdText));
    try {
      await dispatch(analyzeJD({ jdText, resumeId: currentId })).unwrap();
      toast.success('Keywords extracted! AI rewrite available.');
    } catch (err) {
      toast.error(err || 'JD analysis failed');
    }
  };

  // ─── AI Bullet Rewrite ────────────────────────────────────────────────────────
  const handleRewriteBullets = async (experienceIndex) => {
    const exp = resume.experience[experienceIndex];
    const bullets = exp.bullets.map(b => b.text);
    try {
      await dispatch(rewriteAllBullets({
        bullets,
        keywords: resume.extractedKeywords,
        jobTitle: exp.jobTitle,
        resumeId: currentId,
        experienceIndex,
      })).unwrap();
      toast.success('Bullets rewritten with AI!');
    } catch (err) {
      if (err?.upgradeRequired) {
        toast.error('Upgrade to Pro for unlimited AI rewrites');
        navigate('/pricing');
      } else {
        toast.error(err?.error || 'Rewrite failed');
      }
    }
  };

  // ─── AI Summary ───────────────────────────────────────────────────────────────
  const handleGenerateSummary = async () => {
    try {
      await dispatch(generateSummary({
        resumeId: currentId,
        keywords: resume.extractedKeywords,
      })).unwrap();
      toast.success('Summary generated!');
    } catch {
      toast.error('Summary generation failed');
    }
  };

  // ─── ATS Score recalculation ──────────────────────────────────────────────────
  const atsScore = resume.atsScore || 0;

  return (
    <div className={styles.editorLayout}>

      {/* ─── Top Bar ─────────────────────────────────────────────────────────── */}
      <header className={styles.topbar}>
        <div className={styles.topbarLeft}>
          <button className={styles.backBtn} onClick={() => navigate('/dashboard')}>← Dashboard</button>
          <input
            className={styles.resumeTitle}
            value={resume.title || 'My Resume'}
            onChange={e => dispatch(updatePersonalInfo({ title: e.target.value }))}
            placeholder="Resume title..."
          />
          {isSaving && <span className={styles.savingIndicator}>Saving...</span>}
          {lastSaved && !isSaving && <span className={styles.savedAt}>Saved {new Date(lastSaved).toLocaleTimeString()}</span>}
        </div>

        <div className={styles.atsDisplay}>
          <span className={styles.atsLabel}>ATS Score</span>
          <span className={styles.atsValue} style={{ color: atsScore >= 75 ? '#1D9E75' : atsScore >= 50 ? '#EF9F27' : '#E24B4A' }}>
            {atsScore}%
          </span>
          <div className={styles.atsBar}>
            <div className={styles.atsBarFill} style={{
              width: `${atsScore}%`,
              background: atsScore >= 75 ? '#1D9E75' : atsScore >= 50 ? '#EF9F27' : '#E24B4A',
            }} />
          </div>
        </div>

        <div className={styles.topbarRight}>
          <TemplateSelector current={resume.template} onChange={t => dispatch(setTemplate(t))} isPro={user?.isPro} />
          <button className={styles.btnSecondary} onClick={() => handleSave(false)} disabled={isSaving || loading}>
            {loading ? 'Saving...' : 'Save'}
          </button>
          <button className={styles.btnPrimary} onClick={handleDownloadPDF}>
            ↓ Export PDF
          </button>
        </div>
      </header>

      <div className={styles.editorBody}>

        {/* ─── Left Panel: Forms ─────────────────────────────────────────────── */}
        <aside className={styles.leftPanel}>

          <JDAnalyzer
            jdText={resume.targetJD}
            keywords={resume.extractedKeywords}
            onAnalyze={handleAnalyzeJD}
            isLoading={aiLoading}
          />

          <nav className={styles.tabs}>
            {TABS.map(tab => (
              <button
                key={tab}
                className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </nav>

          <div className={styles.formArea}>
            {activeTab === 'Personal' && (
              <PersonalInfoForm
                data={resume.personalInfo}
                summary={resume.summary}
                onChange={data => dispatch(updatePersonalInfo(data))}
                onSummaryChange={text => dispatch(updateSummary(text))}
                onGenerateSummary={handleGenerateSummary}
                aiLoading={aiLoading}
              />
            )}
            {activeTab === 'Experience' && (
              <ExperienceForm
                experience={resume.experience}
                keywords={resume.extractedKeywords}
                aiLoading={aiLoading}
                onAdd={() => dispatch(addExperience())}
                onUpdate={(index, data) => dispatch(updateExperience({ index, data }))}
                onRemove={index => dispatch(removeExperience(index))}
                onAddBullet={(expIndex, text) => dispatch(addBullet({ expIndex, text }))}
                onUpdateBullet={(expIndex, bulletIndex, text) => dispatch(updateBullet({ expIndex, bulletIndex, text }))}
                onRemoveBullet={(expIndex, bulletIndex) => dispatch(removeBullet({ expIndex, bulletIndex }))}
                onRewriteBullets={handleRewriteBullets}
              />
            )}
            {activeTab === 'Education' && (
              <EducationForm
                education={resume.education}
                onChange={data => dispatch(updateEducation(data))}
              />
            )}
            {activeTab === 'Skills' && (
              <SkillsForm
                skills={resume.skills}
                keywords={resume.extractedKeywords}
                onChange={skills => dispatch(updateSkills(skills))}
                isPro={user?.isPro}
              />
            )}
          </div>
        </aside>

        {/* ─── Right Panel: Preview ──────────────────────────────────────────── */}
        <main className={styles.rightPanel}>
          <div className={styles.previewHeader}>
            <span className={styles.previewLabel}>Live Preview</span>
            <ATSScorePanel keywords={resume.extractedKeywords} resumeText={JSON.stringify(resume)} />
          </div>
          <div className={styles.previewScroll}>
            <ResumePreview resume={resume} />
          </div>
        </main>

      </div>
    </div>
  );
}
