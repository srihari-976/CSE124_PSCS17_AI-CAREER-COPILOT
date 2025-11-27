import React, { useState, useEffect } from 'react';
import { Globe, ChevronDown } from 'lucide-react';

const CustomTranslate = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState('en');

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'hi', name: 'हिंदी', flag: '🇮🇳' },
    { code: 'kn', name: 'ಕನ್ನಡ', flag: '🇮🇳' },
    { code: 'te', name: 'తెలుగు', flag: '🇮🇳' },
    { code: 'ta', name: 'தமிழ்', flag: '🇮🇳' },
    { code: 'ml', name: 'മലയാളം', flag: '🇮🇳' },
    { code: 'bn', name: 'বাংলা', flag: '🇮🇳' },
    { code: 'gu', name: 'ગુજરાતી', flag: '🇮🇳' },
    { code: 'mr', name: 'मराठी', flag: '🇮🇳' },
    { code: 'pa', name: 'ਪੰਜਾਬੀ', flag: '🇮🇳' },
    { code: 'or', name: 'ଓଡ଼ିଆ', flag: '🇮🇳' },
    { code: 'as', name: 'অসমীয়া', flag: '🇮🇳' },
    { code: 'ur', name: 'اردو', flag: '🇮🇳' }
  ];

  // Initialize Google Translate once on mount
  useEffect(() => {
    // Prevent double initialization
    if (window.googleTranslateInit || document.querySelector('.goog-te-combo')) {
      console.log('Google Translate already initialized, skipping...');
      return;
    }

    window.googleTranslateInit = true;

    // Define the initialization function
    window.googleTranslateElementInit = function () {
      console.log('Google Translate initializing...');
      try {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: 'en',
            includedLanguages: 'en,hi,kn,te,ta,ml,bn,gu,mr,pa,or,as,ur',
            layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE
          },
          'google-translate-element'
        );
        console.log('Google Translate initialized successfully');
      } catch (error) {
        console.error('Error initializing Google Translate:', error);
        window.googleTranslateInit = false; // Allow retry
      }
    };

    // Only load script if not already present
    if (!document.querySelector('script[src*="translate.google.com"]')) {
      const script = document.createElement('script');
      script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      script.onerror = () => {
        console.error('Failed to load Google Translate script');
        window.googleTranslateInit = false; // Allow retry
      };
      document.body.appendChild(script);
    }
  }, []); // Empty dependency array - run only once

  const translatePage = (langCode) => {
    console.log('Attempting translation to:', langCode);
    setSelectedLang(langCode);
    setIsOpen(false);

    if (langCode === 'en') {
      // Restore original English
      console.log('Reloading to restore English');
      window.location.reload();
      return;
    }

    // Wait a bit for widget to be ready, then try translation
    setTimeout(() => {
      tryTranslate(langCode);
    }, 1500);
  };

  const tryTranslate = (langCode) => {
    let attempts = 0;
    const maxAttempts = 20;

    const attemptTranslation = () => {
      attempts++;
      console.log(`Translation attempt ${attempts}/${maxAttempts}`);

      // Try different selectors
      let select = document.querySelector('select.goog-te-combo');
      if (!select) {
        select = document.querySelector('.goog-te-combo');
      }
      if (!select) {
        select = document.querySelector('#google_translate_element select');
      }
      // Check inside iframe
      if (!select) {
        const iframe = document.querySelector('.goog-te-menu-frame');
        if (iframe && iframe.contentDocument) {
          select = iframe.contentDocument.querySelector('.goog-te-combo');
        }
      }

      if (select) {
        console.log('Found translate select element:', select);
        console.log('Current value:', select.value);
        console.log('Setting to:', langCode);

        // Set the value
        select.value = langCode;

        // Fire change event
        const event = new Event('change', { bubbles: true, cancelable: true });
        select.dispatchEvent(event);

        console.log('Translation triggered, new value:', select.value);
        return true;
      } else {
        console.warn(`Select element not found (attempt ${attempts}/${maxAttempts})`);

        if (attempts < maxAttempts) {
          setTimeout(attemptTranslation, 500);
        } else {
          console.error('Failed to find translation element after', maxAttempts, 'attempts');
          alert('Translation not available. Please refresh the page and try again.');
        }
      }
    };

    attemptTranslation();
  };

  const currentLang = languages.find(lang => lang.code === selectedLang);

  return (
    <>
      {/* Hidden Google Translate Element - positioned off-screen */}
      <div id="google-translate-element"></div>

      {/* Custom Dropdown */}
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 shadow-sm transition-all duration-200 min-w-[120px]"
        >
          <Globe size={16} className="text-gov-blue" />
          <span className="text-xs font-medium text-gray-700">
            {currentLang?.name}
          </span>
          <ChevronDown
            size={14}
            className={`text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {isOpen && (
          <div className="absolute top-full right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-xl py-2 min-w-[160px] max-h-80 overflow-y-auto z-50">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => translatePage(lang.code)}
                className={`w-full text-left px-4 py-2 hover:bg-blue-50 transition-colors duration-150 flex items-center gap-3 ${selectedLang === lang.code ? 'bg-blue-50 text-gov-blue' : 'text-gray-700'
                  }`}
              >
                <span className="text-lg">{lang.flag}</span>
                <span className="text-sm font-medium">{lang.name}</span>
                {selectedLang === lang.code && (
                  <span className="ml-auto text-gov-blue">✓</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Click outside to close */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
};

export default CustomTranslate;