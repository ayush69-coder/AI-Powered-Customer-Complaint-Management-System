import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { uploadAPI } from '../../utils/api';

export const uploadFile = createAsyncThunk(
  'upload/uploadFile',
  async (file, { rejectWithValue }) => {
    try {
      const response = await uploadAPI.uploadFile(file);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Upload failed');
    }
  }
);

export const extractComplaint = createAsyncThunk(
  'upload/extract',
  async (file, { rejectWithValue }) => {
    try {
      const response = await uploadAPI.extract(file);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Extraction failed');
    }
  }
);

const uploadSlice = createSlice({
  name: 'upload',
  initialState: {
    uploadedFile: null,
    extractionResult: null,
    isUploading: false,
    isProcessing: false,
    progress: 0,
    error: null,
  },
  reducers: {
    clearUpload: (state) => {
      state.uploadedFile = null;
      state.extractionResult = null;
      state.error = null;
      state.progress = 0;
    },
    setProgress: (state, action) => {
      state.progress = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(uploadFile.pending, (state) => {
        state.isUploading = true;
        state.error = null;
      })
      .addCase(uploadFile.fulfilled, (state, action) => {
        state.isUploading = false;
        state.uploadedFile = action.payload;
      })
      .addCase(uploadFile.rejected, (state, action) => {
        state.isUploading = false;
        state.error = action.payload;
      })
      .addCase(extractComplaint.pending, (state) => {
        state.isProcessing = true;
        state.error = null;
      })
      .addCase(extractComplaint.fulfilled, (state, action) => {
        state.isProcessing = false;
        state.extractionResult = action.payload;
      })
      .addCase(extractComplaint.rejected, (state, action) => {
        state.isProcessing = false;
        state.error = action.payload;
      });
  },
});

export const { clearUpload, setProgress } = uploadSlice.actions;
export default uploadSlice.reducer;
