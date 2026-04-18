import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

// ─── Thunks ───────────────────────────────────────────────────────────────────
export const fetchResumes = createAsyncThunk('resume/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/resume');
    return data.resumes;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch resumes');
  }
});

export const fetchResume = createAsyncThunk('resume/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/resume/${id}`);
    return data.resume;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error);
  }
});

export const saveResume = createAsyncThunk('resume/save', async ({ id, resumeData }, { rejectWithValue }) => {
  try {
    const { data } = id
      ? await api.put(`/resume/${id}`, resumeData)
      : await api.post('/resume', resumeData);
    return data.resume;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error);
  }
});

export const deleteResume = createAsyncThunk('resume/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/resume/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error);
  }
});

export const analyzeJD = createAsyncThunk('resume/analyzeJD', async ({ jdText, resumeId }, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/ai/analyze-jd', { jdText, resumeId });
    return data.keywords;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error);
  }
});

export const rewriteAllBullets = createAsyncThunk('resume/rewriteBullets', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/ai/rewrite-bullets', payload);
    return { bullets: data.bullets, experienceIndex: payload.experienceIndex };
  } catch (err) {
    return rejectWithValue(err.response?.data);
  }
});

export const generateSummary = createAsyncThunk('resume/generateSummary', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/ai/generate-summary', payload);
    return data.summary;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error);
  }
});

// ─── Slice ────────────────────────────────────────────────────────────────────
const initialResumeData = {
  title: 'My Resume',
  personalInfo: {
    firstName: '', lastName: '', email: '', phone: '',
    location: '', linkedin: '', github: '', portfolio: '', professionalTitle: '',
  },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
  template: 'classic',
  targetJD: '',
  extractedKeywords: { high: [], med: [], low: [] },
  atsScore: 0,
};

const resumeSlice = createSlice({
  name: 'resume',
  initialState: {
    list: [],
    current: { ...initialResumeData },
    currentId: null,
    isDirty: false,
    loading: false,
    aiLoading: false,
    error: null,
    aiError: null,
    lastSaved: null,
  },
  reducers: {
    setCurrentResume: (state, action) => {
      state.current = { ...initialResumeData, ...action.payload };
      state.isDirty = false;
    },
    resetResume: (state) => {
      state.current = { ...initialResumeData };
      state.currentId = null;
      state.isDirty = false;
    },
    updatePersonalInfo: (state, action) => {
      state.current.personalInfo = { ...state.current.personalInfo, ...action.payload };
      state.isDirty = true;
    },
    updateSummary: (state, action) => {
      state.current.summary = action.payload;
      state.isDirty = true;
    },
    addExperience: (state) => {
      state.current.experience.push({
        jobTitle: '', company: '', location: '', startDate: '', endDate: '',
        current: false, bullets: [],
      });
      state.isDirty = true;
    },
    updateExperience: (state, action) => {
      const { index, data } = action.payload;
      state.current.experience[index] = { ...state.current.experience[index], ...data };
      state.isDirty = true;
    },
    removeExperience: (state, action) => {
      state.current.experience.splice(action.payload, 1);
      state.isDirty = true;
    },
    addBullet: (state, action) => {
      const { expIndex, text } = action.payload;
      state.current.experience[expIndex].bullets.push({ text, aiEnhanced: false });
      state.isDirty = true;
    },
    updateBullet: (state, action) => {
      const { expIndex, bulletIndex, text } = action.payload;
      state.current.experience[expIndex].bullets[bulletIndex].text = text;
      state.isDirty = true;
    },
    removeBullet: (state, action) => {
      const { expIndex, bulletIndex } = action.payload;
      state.current.experience[expIndex].bullets.splice(bulletIndex, 1);
      state.isDirty = true;
    },
    updateSkills: (state, action) => {
      state.current.skills = action.payload;
      state.isDirty = true;
    },
    updateEducation: (state, action) => {
      state.current.education = action.payload;
      state.isDirty = true;
    },
    setTemplate: (state, action) => {
      state.current.template = action.payload;
      state.isDirty = true;
    },
    setTargetJD: (state, action) => {
      state.current.targetJD = action.payload;
    },
    updateATSScore: (state, action) => {
      state.current.atsScore = action.payload;
    },
    clearError: (state) => {
      state.error = null;
      state.aiError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchResumes.fulfilled, (state, action) => { state.list = action.payload; })
      .addCase(fetchResume.fulfilled, (state, action) => {
        state.current = { ...initialResumeData, ...action.payload };
        state.currentId = action.payload._id;
        state.isDirty = false;
      })
      .addCase(saveResume.pending, (state) => { state.loading = true; })
      .addCase(saveResume.fulfilled, (state, action) => {
        state.loading = false;
        state.currentId = action.payload._id;
        state.isDirty = false;
        state.lastSaved = new Date().toISOString();
        const idx = state.list.findIndex(r => r._id === action.payload._id);
        if (idx >= 0) state.list[idx] = action.payload;
        else state.list.unshift(action.payload);
      })
      .addCase(saveResume.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deleteResume.fulfilled, (state, action) => {
        state.list = state.list.filter(r => r._id !== action.payload);
      })
      .addCase(analyzeJD.pending, (state) => { state.aiLoading = true; })
      .addCase(analyzeJD.fulfilled, (state, action) => {
        state.aiLoading = false;
        state.current.extractedKeywords = action.payload;
      })
      .addCase(analyzeJD.rejected, (state, action) => {
        state.aiLoading = false;
        state.aiError = action.payload;
      })
      .addCase(rewriteAllBullets.pending, (state) => { state.aiLoading = true; })
      .addCase(rewriteAllBullets.fulfilled, (state, action) => {
        state.aiLoading = false;
        const { bullets, experienceIndex } = action.payload;
        if (state.current.experience[experienceIndex]) {
          state.current.experience[experienceIndex].bullets = bullets;
          state.isDirty = true;
        }
      })
      .addCase(rewriteAllBullets.rejected, (state, action) => {
        state.aiLoading = false;
        state.aiError = action.payload?.error || 'AI rewrite failed';
      })
      .addCase(generateSummary.fulfilled, (state, action) => {
        state.current.summary = action.payload;
        state.isDirty = true;
      });
  },
});

export const {
  setCurrentResume, resetResume, updatePersonalInfo, updateSummary,
  addExperience, updateExperience, removeExperience,
  addBullet, updateBullet, removeBullet,
  updateSkills, updateEducation, setTemplate,
  setTargetJD, updateATSScore, clearError,
} = resumeSlice.actions;

export default resumeSlice.reducer;
