import { configureStore } from '@reduxjs/toolkit'
import { persistStore, persistReducer } from 'redux-persist'
import storage from 'redux-persist/lib/storage'
import resumeReducer from './resumeSlice'
import authReducer from './authSlice'

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['resume', 'auth']
}

const persistedAuthReducer = persistReducer(persistConfig, authReducer)

export const store = configureStore({
  reducer: {
    resume: resumeReducer,
    auth: persistedAuthReducer
  }
})

export const persistor = persistStore(store)
