import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import complaintReducer from '../features/complaints/complaintSlice';
import uploadReducer from '../features/upload/uploadSlice';
import aiReducer from '../features/ai/aiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    complaints: complaintReducer,
    upload: uploadReducer,
    ai: aiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['auth/setCredentials'],
      },
    }),
});
