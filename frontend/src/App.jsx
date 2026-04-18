// src/App.jsx
import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useDispatch } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { Toaster } from 'react-hot-toast';
import { store, persistor } from './store';

import DashboardPage from './pages/DashboardPage';
import EditorPage from './pages/EditorPage';
import PricingPage from './pages/PricingPage';
import { LoginPage, RegisterPage } from './pages/AuthPages';

// ─── Inner App (has access to Redux store) ────────────────────────────────────
function AppRoutes() {
  const dispatch = useDispatch();

  // Auto-login on app load (skip auth requirement)
  useEffect(() => {
    // Create a demo user if not logged in
    const demoUser = {
      id: 'demo_user',
      name: 'Demo User',
      email: 'demo@example.com',
      subscription: 'pro'
    };
    
    // Set demo user in localStorage for API requests
    if (!localStorage.getItem('user')) {
      localStorage.setItem('user', JSON.stringify(demoUser));
    }
  }, [dispatch]);

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            fontSize: '13px',
            fontFamily: 'var(--font-sans)',
            background: 'var(--color-background-primary)',
            color: 'var(--color-text-primary)',
            border: '0.5px solid var(--color-border-tertiary)',
          },
        }}
      />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/editor/:id" element={<EditorPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <AppRoutes />
      </PersistGate>
    </Provider>
  );
}
