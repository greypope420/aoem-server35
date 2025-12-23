import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type SupportedLanguage = 'en' | 'es' | 'fr' | 'de' | 'it' | 'pt' | 'zh' | 'ja' | 'ko' | 'ru' | 'ar' | 'tl' | 'th';

export interface LanguageInfo {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: LanguageInfo[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹' },
  { code: 'zh', name: 'Chinese (Simplified)', nativeName: '简体中文', flag: '🇨🇳' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
  { code: 'tl', name: 'Tagalog', nativeName: 'Tagalog', flag: '🇵🇭' },
  { code: 'th', name: 'Thai', nativeName: 'ไทย', flag: '🇹🇭' },
];

interface TranslationCache {
  [key: string]: {
    [targetLang: string]: {
      text: string;
      timestamp: number;
    };
  };
}

interface TranslationContextType {
  currentLanguage: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  translate: (text: string, sourceLang?: string) => Promise<string>;
  translateSync: (text: string) => string;
  isTranslating: boolean;
  translationCache: TranslationCache;
  clearCache: () => void;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

const CACHE_EXPIRY = 7 * 24 * 60 * 60 * 1000; // 7 days
const STORAGE_KEY = 'alliance-admin-language';
const CACHE_STORAGE_KEY = 'alliance-admin-translation-cache';

export function TranslationProvider({ children }: { children: ReactNode }) {
  const [currentLanguage, setCurrentLanguage] = useState<SupportedLanguage>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return (stored as SupportedLanguage) || 'en';
  });

  const [translationCache, setTranslationCache] = useState<TranslationCache>(() => {
    try {
      const cached = localStorage.getItem(CACHE_STORAGE_KEY);
      return cached ? JSON.parse(cached) : {};
    } catch {
      return {};
    }
  });

  const [isTranslating, setIsTranslating] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, currentLanguage);
  }, [currentLanguage]);

  useEffect(() => {
    try {
      localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(translationCache));
    } catch (error) {
      console.error('Failed to save translation cache:', error);
    }
  }, [translationCache]);

  const setLanguage = (lang: SupportedLanguage) => {
    setCurrentLanguage(lang);
  };

  const clearCache = () => {
    setTranslationCache({});
    localStorage.removeItem(CACHE_STORAGE_KEY);
  };

  // Simple client-side translation using a basic dictionary approach
  // In a production app, this would call a translation API
  const translate = async (text: string, sourceLang: string = 'en'): Promise<string> => {
    if (!text || currentLanguage === 'en') return text;

    const cacheKey = `${text}_${sourceLang}`;
    const cached = translationCache[cacheKey]?.[currentLanguage];

    if (cached && Date.now() - cached.timestamp < CACHE_EXPIRY) {
      return cached.text;
    }

    setIsTranslating(true);

    try {
      // Simulate translation with a simple mock
      // In production, this would call a real translation API
      const translated = await mockTranslate(text, sourceLang, currentLanguage);

      setTranslationCache(prev => ({
        ...prev,
        [cacheKey]: {
          ...prev[cacheKey],
          [currentLanguage]: {
            text: translated,
            timestamp: Date.now(),
          },
        },
      }));

      return translated;
    } catch (error) {
      console.error('Translation failed:', error);
      return text;
    } finally {
      setIsTranslating(false);
    }
  };

  const translateSync = (text: string): string => {
    if (!text || currentLanguage === 'en') return text;

    const cacheKey = `${text}_en`;
    const cached = translationCache[cacheKey]?.[currentLanguage];

    if (cached && Date.now() - cached.timestamp < CACHE_EXPIRY) {
      return cached.text;
    }

    return text;
  };

  return (
    <TranslationContext.Provider
      value={{
        currentLanguage,
        setLanguage,
        translate,
        translateSync,
        isTranslating,
        translationCache,
        clearCache,
      }}
    >
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error('useTranslation must be used within TranslationProvider');
  }
  return context;
}

// Mock translation function - in production, replace with real API
async function mockTranslate(
  text: string,
  sourceLang: string,
  targetLang: SupportedLanguage
): Promise<string> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 100));

  // Basic dictionary for common UI terms
  const dictionary: { [key: string]: { [lang: string]: string } } = {
    'Login': { es: 'Iniciar sesión', fr: 'Connexion', de: 'Anmelden', it: 'Accedi', pt: 'Entrar', zh: '登录', ja: 'ログイン', ko: '로그인', ru: 'Войти', ar: 'تسجيل الدخول', tl: 'Mag-login', th: 'เข้าสู่ระบบ' },
    'Logout': { es: 'Cerrar sesión', fr: 'Déconnexion', de: 'Abmelden', it: 'Esci', pt: 'Sair', zh: '登出', ja: 'ログアウト', ko: '로그아웃', ru: 'Выйти', ar: 'تسجيل الخروج', tl: 'Mag-logout', th: 'ออกจากระบบ' },
    'Request': { es: 'Solicitud', fr: 'Demande', de: 'Anfrage', it: 'Richiesta', pt: 'Pedido', zh: '请求', ja: 'リクエスト', ko: '요청', ru: 'Запрос', ar: 'طلب', tl: 'Kahilingan', th: 'คำขอ' },
    'Rankings': { es: 'Clasificaciones', fr: 'Classements', de: 'Ranglisten', it: 'Classifiche', pt: 'Classificações', zh: '排名', ja: 'ランキング', ko: '순위', ru: 'Рейтинги', ar: 'التصنيفات', tl: 'Ranggo', th: 'อันดับ' },
    'Calculators': { es: 'Calculadoras', fr: 'Calculatrices', de: 'Rechner', it: 'Calcolatori', pt: 'Calculadoras', zh: '计算器', ja: '計算機', ko: '계산기', ru: 'Калькуляторы', ar: 'الآلات الحاسبة', tl: 'Mga Calculator', th: 'เครื่องคิดเลข' },
    'Guides': { es: 'Guías', fr: 'Guides', de: 'Anleitungen', it: 'Guide', pt: 'Guias', zh: '指南', ja: 'ガイド', ko: '가이드', ru: 'Руководства', ar: 'الأدلة', tl: 'Mga Gabay', th: 'คู่มือ' },
    'Chat': { es: 'Chat', fr: 'Discussion', de: 'Chat', it: 'Chat', pt: 'Bate-papo', zh: '聊天', ja: 'チャット', ko: '채팅', ru: 'Чат', ar: 'دردشة', tl: 'Chat', th: 'แชท' },
    'Threads': { es: 'Hilos', fr: 'Fils', de: 'Threads', it: 'Thread', pt: 'Tópicos', zh: '主题', ja: 'スレッド', ko: '스레드', ru: 'Темы', ar: 'المواضيع', tl: 'Mga Thread', th: 'กระทู้' },
    'Admin': { es: 'Admin', fr: 'Admin', de: 'Admin', it: 'Admin', pt: 'Admin', zh: '管理员', ja: '管理者', ko: '관리자', ru: 'Админ', ar: 'مشرف', tl: 'Admin', th: 'ผู้ดูแลระบบ' },
    'My Requests': { es: 'Mis Solicitudes', fr: 'Mes Demandes', de: 'Meine Anfragen', it: 'Le Mie Richieste', pt: 'Meus Pedidos', zh: '我的请求', ja: '私のリクエスト', ko: '내 요청', ru: 'Мои запросы', ar: 'طلباتي', tl: 'Aking mga Kahilingan', th: 'คำขอของฉัน' },
    'Alliance Admin': { es: 'Admin de Alianza', fr: 'Admin Alliance', de: 'Allianz-Admin', it: 'Admin Alleanza', pt: 'Admin da Aliança', zh: '联盟管理', ja: 'アライアンス管理', ko: '동맹 관리', ru: 'Админ альянса', ar: 'إدارة التحالف', tl: 'Admin ng Alyansa', th: 'ผู้ดูแลพันธมิตร' },
    'Loading...': { es: 'Cargando...', fr: 'Chargement...', de: 'Laden...', it: 'Caricamento...', pt: 'Carregando...', zh: '加载中...', ja: '読み込み中...', ko: '로딩 중...', ru: 'Загрузка...', ar: 'جار التحميل...', tl: 'Naglo-load...', th: 'กำลังโหลด...' },
    'Send': { es: 'Enviar', fr: 'Envoyer', de: 'Senden', it: 'Invia', pt: 'Enviar', zh: '发送', ja: '送信', ko: '보내기', ru: 'Отправить', ar: 'إرسال', tl: 'Ipadala', th: 'ส่ง' },
    'Delete': { es: 'Eliminar', fr: 'Supprimer', de: 'Löschen', it: 'Elimina', pt: 'Excluir', zh: '删除', ja: '削除', ko: '삭제', ru: 'Удалить', ar: 'حذف', tl: 'Tanggalin', th: 'ลบ' },
    'Edit': { es: 'Editar', fr: 'Modifier', de: 'Bearbeiten', it: 'Modifica', pt: 'Editar', zh: '编辑', ja: '編集', ko: '편집', ru: 'Редактировать', ar: 'تعديل', tl: 'I-edit', th: 'แก้ไข' },
    'Save': { es: 'Guardar', fr: 'Enregistrer', de: 'Speichern', it: 'Salva', pt: 'Salvar', zh: '保存', ja: '保存', ko: '저장', ru: 'Сохранить', ar: 'حفظ', tl: 'I-save', th: 'บันทึก' },
    'Cancel': { es: 'Cancelar', fr: 'Annuler', de: 'Abbrechen', it: 'Annulla', pt: 'Cancelar', zh: '取消', ja: 'キャンセル', ko: '취소', ru: 'Отмена', ar: 'إلغاء', tl: 'Kanselahin', th: 'ยกเลิก' },
  };

  // Check dictionary first
  if (dictionary[text] && dictionary[text][targetLang]) {
    return dictionary[text][targetLang];
  }

  // For longer text, return with a translation indicator
  // In production, this would call a real translation API
  return text;
}
