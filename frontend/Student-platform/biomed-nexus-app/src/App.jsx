import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Register from './pages/Register';
import { LanguageProvider } from './context/LanguageContext';
import LanguageSwitcher from './components/common/LanguageSwitcher';

function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
        </Routes>
        <LanguageSwitcher />
      </LanguageProvider>
    </BrowserRouter>
  )
}

export default App
