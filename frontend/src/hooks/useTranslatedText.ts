import { useState, useEffect } from 'react';
import { useTranslation } from '../contexts/TranslationContext';

export function useTranslatedText(text: string, sourceLang: string = 'en') {
  const { currentLanguage, translate, translateSync } = useTranslation();
  const [translatedText, setTranslatedText] = useState(text);
  const [isTranslated, setIsTranslated] = useState(false);

  useEffect(() => {
    if (currentLanguage === 'en' || currentLanguage === sourceLang) {
      setTranslatedText(text);
      setIsTranslated(false);
      return;
    }

    // Try sync translation first (from cache)
    const syncTranslation = translateSync(text);
    if (syncTranslation !== text) {
      setTranslatedText(syncTranslation);
      setIsTranslated(true);
      return;
    }

    // Fall back to async translation
    setTranslatedText(text); // Show original while loading
    setIsTranslated(false);

    translate(text, sourceLang).then(translated => {
      setTranslatedText(translated);
      setIsTranslated(translated !== text);
    });
  }, [text, currentLanguage, sourceLang, translate, translateSync]);

  return { translatedText, isTranslated };
}
