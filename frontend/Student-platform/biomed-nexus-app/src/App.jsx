import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Courses from './pages/Courses';
import CourseDetails from './pages/CourseDetails';
import Account from './pages/Account';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import LanguageSwitcher from './components/common/LanguageSwitcher';
import AccountButton from './components/common/AccountButton';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LanguageProvider>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/register" element={<Auth />} />
            <Route path="/login" element={<Auth />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/:id" element={<CourseDetails />} />
            <Route path="/account" element={<Account />} />
          </Routes>
          <LanguageSwitcher />
          <AccountButton />
        </LanguageProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
