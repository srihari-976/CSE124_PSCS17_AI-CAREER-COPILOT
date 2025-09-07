import React, { useState, useEffect } from 'react';
import { Globe } from 'lucide-react';

const CustomTranslate = () => {
  const [selectedLang, setSelectedLang] = useState('en');
  const [isTranslated, setIsTranslated] = useState(false);

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिंदी' },
    { code: 'bn', name: 'বাংলা' },
    { code: 'te', name: 'తెలుగు' },
    { code: 'mr', name: 'मराठी' },
    { code: 'ta', name: 'தமிழ்' },
    { code: 'gu', name: 'ગુજરાતી' },
    { code: 'kn', name: 'ಕನ್ನಡ' },
    { code: 'ml', name: 'മലയാളം' },
    { code: 'pa', name: 'ਪੰਜਾਬੀ' },
    { code: 'or', name: 'ଓଡ଼ିଆ' },
    { code: 'as', name: 'অসমীয়া' },
    { code: 'ur', name: 'اردو' }
  ];

  const handleLanguageChange = (langCode) => {
    setSelectedLang(langCode);
    
    const selectElement = document.querySelector('.goog-te-combo');
    if (selectElement) {
      selectElement.value = langCode;
      selectElement.dispatchEvent(new Event('change'));
      
      if (langCode !== 'en') {
        setIsTranslated(true);
      } else {
        setIsTranslated(false);
      }
    }
  };

  return (
    <>
      {/* Translation Header */}
      {isTranslated && (
        <div className="bg-blue-600 text-white text-center py-2 text-sm fixed top-0 left-0 right-0 z-50">
          This page has been translated to {languages.find(l => l.code === selectedLang)?.name}
          <button 
            onClick={() => handleLanguageChange('en')}
            className="ml-4 underline hover:no-underline"
          >
            View Original
          </button>
        </div>
      )}

      {/* Custom Language Selector */}
      <div className={`fixed {isTranslated ? 'top-12' : 'top-4'} right-4 z-40`}>
        <div className="bg-white rounded-lg shadow-lg border p-3 flex items-center gap-2">
          <Globe size={18} className="text-blue-600" />
          <select
            value={selectedLang}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="border-none bg-transparent focus:outline-none text-sm cursor-pointer"
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </>
  );
};

export default CustomTranslate;