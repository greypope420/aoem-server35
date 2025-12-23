import { useState, useEffect } from 'react';
import { useGetContentPagesByLanguage } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BookOpen, HelpCircle, Globe, Loader2 } from 'lucide-react';
import { ContentCategory } from '../backend';
import TranslatedText from './TranslatedText';
import { parseMarkdown } from '../lib/markdown';
import { useTranslation } from '../contexts/TranslationContext';

export default function GuidesSection() {
  const [language, setLanguage] = useState('en');
  const { data: pages, isLoading } = useGetContentPagesByLanguage(language);
  const [imageUrls, setImageUrls] = useState<Map<string, string[]>>(new Map());
  const { currentLanguage, translate } = useTranslation();
  const [contentKey, setContentKey] = useState(0);
  const [translatedContents, setTranslatedContents] = useState<Map<string, string>>(new Map());
  const [translatingPages, setTranslatingPages] = useState<Set<string>>(new Set());

  // Force re-render when global language changes
  useEffect(() => {
    setContentKey(prev => prev + 1);
    setTranslatedContents(new Map());
  }, [currentLanguage]);

  useEffect(() => {
    if (!pages) return;

    const loadImages = async () => {
      const urlMap = new Map<string, string[]>();
      
      for (const page of pages) {
        const urls: string[] = [];
        for (const blob of page.images) {
          try {
            const bytes = await blob.getBytes();
            const imageBlob = new Blob([bytes], { type: 'image/jpeg' });
            const url = URL.createObjectURL(imageBlob);
            urls.push(url);
          } catch (error) {
            console.error('Failed to load image:', error);
          }
        }
        urlMap.set(page.title, urls);
      }
      
      setImageUrls(urlMap);
    };

    loadImages();

    return () => {
      imageUrls.forEach(urls => urls.forEach(url => URL.revokeObjectURL(url)));
    };
  }, [pages]);

  // Translate page content when language changes
  useEffect(() => {
    if (!pages || currentLanguage === 'en' || language === currentLanguage) {
      setTranslatedContents(new Map());
      return;
    }

    const translatePages = async () => {
      const newTranslations = new Map<string, string>();
      const translating = new Set<string>();

      for (const page of pages) {
        if (page.language === currentLanguage) {
          continue; // No translation needed
        }

        translating.add(page.title);
        setTranslatingPages(new Set(translating));

        try {
          const translated = await translate(page.content, page.language);
          newTranslations.set(page.title, translated);
        } catch (error) {
          console.error(`Failed to translate ${page.title}:`, error);
          newTranslations.set(page.title, page.content); // Fallback to original
        }

        translating.delete(page.title);
        setTranslatingPages(new Set(translating));
      }

      setTranslatedContents(newTranslations);
    };

    translatePages();
  }, [pages, currentLanguage, language, translate]);

  const faqPages = pages?.filter(p => p.category === ContentCategory.faq) || [];
  const guidePages = pages?.filter(p => p.category === ContentCategory.guide) || [];

  const renderContent = (page: any) => {
    const urls = imageUrls.get(page.title) || [];
    const isTranslating = translatingPages.has(page.title);
    const translatedContent = translatedContents.get(page.title);
    const contentToRender = translatedContent || page.content;
    const showTranslationIndicator = currentLanguage !== 'en' && page.language !== currentLanguage;
    
    let processedContent = contentToRender;
    
    // Replace image placeholders
    processedContent = processedContent.replace(/\{\{IMAGE_(\d+)\}\}/g, (match: string, index: string) => {
      const idx = parseInt(index);
      if (idx >= 0 && idx < urls.length) {
        return urls[idx];
      }
      return match;
    });

    if (isTranslating) {
      return (
        <div className="flex items-center justify-center py-4" key={contentKey}>
          <Loader2 className="h-5 w-5 animate-spin text-primary mr-2" />
          <span className="text-sm text-muted-foreground">
            <TranslatedText text="Translating..." showIndicator={false} />
          </span>
        </div>
      );
    }

    if (page.isHtmlContent) {
      return (
        <div className="space-y-4" key={contentKey}>
          {showTranslationIndicator && (
            <div className="flex items-center gap-2 text-xs bg-blue-100 dark:bg-blue-900 px-3 py-2 rounded">
              <Globe className="h-3 w-3" />
              <span>
                <TranslatedText 
                  text={`Translated from ${page.language.toUpperCase()}`} 
                  showIndicator={false} 
                />
              </span>
            </div>
          )}
          <div 
            className="prose prose-sm dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: processedContent }}
          />
        </div>
      );
    }

    try {
      const htmlContent = parseMarkdown(processedContent);
      return (
        <div className="space-y-4" key={contentKey}>
          {showTranslationIndicator && (
            <div className="flex items-center gap-2 text-xs bg-blue-100 dark:bg-blue-900 px-3 py-2 rounded">
              <Globe className="h-3 w-3" />
              <span>
                <TranslatedText 
                  text={`Translated from ${page.language.toUpperCase()}`} 
                  showIndicator={false} 
                />
              </span>
            </div>
          )}
          <div 
            className="prose prose-sm dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />
          {urls.length > 0 && (
            <div className="grid grid-cols-2 gap-3 mt-4">
              {urls.map((url, idx) => (
                <img
                  key={idx}
                  src={url}
                  alt={`${page.title} image ${idx + 1}`}
                  className="w-full rounded-md border"
                />
              ))}
            </div>
          )}
        </div>
      );
    } catch (error) {
      console.error('Failed to parse markdown:', error);
      return (
        <div className="text-destructive">
          <TranslatedText text="Failed to render content" showIndicator={false} />
        </div>
      );
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                <TranslatedText text="Guides & Information" showIndicator={false} />
              </CardTitle>
              <CardDescription>
                <TranslatedText text="Game guides, FAQs, and helpful information" showIndicator={false} />
              </CardDescription>
            </div>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="w-32 bg-background opacity-100">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover opacity-100">
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="es">Español</SelectItem>
                <SelectItem value="fr">Français</SelectItem>
                <SelectItem value="de">Deutsch</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              <TranslatedText text="Loading..." showIndicator={false} />
            </div>
          ) : !pages || pages.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <TranslatedText text="No guides available in this language yet" showIndicator={false} />
            </div>
          ) : (
            <Tabs defaultValue="all" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="all">
                  <TranslatedText text="All" showIndicator={false} />
                </TabsTrigger>
                <TabsTrigger value="faq">
                  <HelpCircle className="h-4 w-4 mr-2" />
                  <TranslatedText text="FAQ" showIndicator={false} />
                </TabsTrigger>
                <TabsTrigger value="guides">
                  <BookOpen className="h-4 w-4 mr-2" />
                  <TranslatedText text="Guides" showIndicator={false} />
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="all" className="mt-4">
                <Accordion type="single" collapsible className="w-full">
                  {pages.map((page, idx) => (
                    <AccordionItem key={idx} value={`item-${idx}`}>
                      <AccordionTrigger className="text-left">
                        <div className="flex items-center gap-2">
                          {page.category === ContentCategory.faq ? (
                            <HelpCircle className="h-4 w-4 text-primary" />
                          ) : (
                            <BookOpen className="h-4 w-4 text-secondary" />
                          )}
                          {page.title}
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        {renderContent(page)}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </TabsContent>

              <TabsContent value="faq" className="mt-4">
                {faqPages.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <TranslatedText text="No FAQs available" showIndicator={false} />
                  </div>
                ) : (
                  <Accordion type="single" collapsible className="w-full">
                    {faqPages.map((page, idx) => (
                      <AccordionItem key={idx} value={`faq-${idx}`}>
                        <AccordionTrigger className="text-left">
                          {page.title}
                        </AccordionTrigger>
                        <AccordionContent>
                          {renderContent(page)}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                )}
              </TabsContent>

              <TabsContent value="guides" className="mt-4">
                {guidePages.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <TranslatedText text="No guides available" showIndicator={false} />
                  </div>
                ) : (
                  <Accordion type="single" collapsible className="w-full">
                    {guidePages.map((page, idx) => (
                      <AccordionItem key={idx} value={`guide-${idx}`}>
                        <AccordionTrigger className="text-left">
                          {page.title}
                        </AccordionTrigger>
                        <AccordionContent>
                          {renderContent(page)}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                )}
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
