import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Globe } from 'lucide-react';

interface TranslationIndicatorProps {
  originalLanguage?: string;
  isTranslated: boolean;
}

export default function TranslationIndicator({ originalLanguage = 'en', isTranslated }: TranslationIndicatorProps) {
  if (!isTranslated) return null;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="inline-flex items-center ml-1">
            <Globe className="h-3 w-3 text-muted-foreground opacity-60" />
          </span>
        </TooltipTrigger>
        <TooltipContent>
          <p className="text-xs">Auto-translated from {originalLanguage.toUpperCase()}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
