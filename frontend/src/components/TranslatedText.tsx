import { useTranslatedText } from '../hooks/useTranslatedText';
import TranslationIndicator from './TranslationIndicator';

interface TranslatedTextProps {
  text: string;
  sourceLang?: string;
  showIndicator?: boolean;
  className?: string;
}

export default function TranslatedText({ 
  text, 
  sourceLang = 'en', 
  showIndicator = true,
  className = ''
}: TranslatedTextProps) {
  const { translatedText, isTranslated } = useTranslatedText(text, sourceLang);

  return (
    <span className={className}>
      {translatedText}
      {showIndicator && <TranslationIndicator originalLanguage={sourceLang} isTranslated={isTranslated} />}
    </span>
  );
}
