import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { aiAPI } from '../../utils/api';

export const generateSummary = createAsyncThunk(
  'ai/generateSummary',
  async (text, { rejectWithValue }) => {
    try {
      const response = await aiAPI.generateSummary(text);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Summary generation failed');
    }
  }
);

export const assessRisk = createAsyncThunk(
  'ai/assessRisk',
  async (text, { rejectWithValue }) => {
    try {
      const response = await aiAPI.assessRisk(text);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Risk assessment failed');
    }
  }
);

export const checkDuplicate = createAsyncThunk(
  'ai/checkDuplicate',
  async (text, { rejectWithValue }) => {
    try {
      const response = await aiAPI.checkDuplicate(text);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Duplicate check failed');
    }
  }
);

export const recommendCAPA = createAsyncThunk(
  'ai/recommendCAPA',
  async (text, { rejectWithValue }) => {
    try {
      const response = await aiAPI.recommendCAPA(text);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'CAPA recommendation failed');
    }
  }
);

const aiSlice = createSlice({
  name: 'ai',
  initialState: {
    summary: null,
    risk: null,
    duplicate: null,
    capa: null,
    isProcessing: false,
    error: null,
  },
  reducers: {
    clearAIResults: (state) => {
      state.summary = null;
      state.risk = null;
      state.duplicate = null;
      state.capa = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(generateSummary.pending, (state) => {
        state.isProcessing = true;
        state.error = null;
      })
      .addCase(generateSummary.fulfilled, (state, action) => {
        state.isProcessing = false;
        state.summary = action.payload;
      })
      .addCase(generateSummary.rejected, (state, action) => {
        state.isProcessing = false;
        state.error = action.payload;
      })
      .addCase(assessRisk.pending, (state) => {
        state.isProcessing = true;
        state.error = null;
      })
      .addCase(assessRisk.fulfilled, (state, action) => {
        state.isProcessing = false;
        state.risk = action.payload;
      })
      .addCase(assessRisk.rejected, (state, action) => {
        state.isProcessing = false;
        state.error = action.payload;
      })
      .addCase(checkDuplicate.pending, (state) => {
        state.isProcessing = true;
        state.error = null;
      })
      .addCase(checkDuplicate.fulfilled, (state, action) => {
        state.isProcessing = false;
        state.duplicate = action.payload;
      })
      .addCase(checkDuplicate.rejected, (state, action) => {
        state.isProcessing = false;
        state.error = action.payload;
      })
      .addCase(recommendCAPA.pending, (state) => {
        state.isProcessing = true;
        state.error = null;
      })
      .addCase(recommendCAPA.fulfilled, (state, action) => {
        state.isProcessing = false;
        state.capa = action.payload;
      })
      .addCase(recommendCAPA.rejected, (state, action) => {
        state.isProcessing = false;
        state.error = action.payload;
      });
  },
});

export const { clearAIResults } = aiSlice.actions;
export default aiSlice.reducer;
