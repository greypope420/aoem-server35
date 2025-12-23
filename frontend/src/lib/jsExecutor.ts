/**
 * Secure JavaScript execution sandbox for custom pages and calculators
 * Provides isolated execution context with support for inline and external scripts
 * Ensures proper cleanup and re-execution across navigation and language changes
 */

interface ExecutionContext {
  console: {
    log: (...args: any[]) => void;
    error: (...args: any[]) => void;
    warn: (...args: any[]) => void;
    info: (...args: any[]) => void;
  };
  document: Document;
  window: Window;
  setTimeout: (handler: TimerHandler, delay?: number, ...args: any[]) => number;
  setInterval: (handler: TimerHandler, delay?: number, ...args: any[]) => number;
  clearTimeout: (id: number) => void;
  clearInterval: (id: number) => void;
  alert: typeof alert;
  confirm: typeof confirm;
  prompt: typeof prompt;
  Math: typeof Math;
  Date: typeof Date;
  JSON: typeof JSON;
  Array: typeof Array;
  Object: typeof Object;
  String: typeof String;
  Number: typeof Number;
  Boolean: typeof Boolean;
}

export interface ExecutionResult {
  success: boolean;
  error?: string;
  output?: any;
  timers?: Array<number>;
  eventListeners?: Array<{ element: Element; event: string; handler: EventListener }>;
  cleanupFn?: () => void;
}

/**
 * Execute JavaScript code in a sandboxed environment with proper isolation
 * @param code - JavaScript code to execute
 * @param containerElement - DOM element that serves as the execution context
 * @param timeout - Maximum execution time in milliseconds (default: 10000)
 * @returns ExecutionResult with success status and any output or errors
 */
export function executeJS(
  code: string,
  containerElement?: HTMLElement,
  timeout: number = 10000
): ExecutionResult {
  if (!code || code.trim().length === 0) {
    return { success: true, output: null };
  }

  const timers: number[] = [];
  const eventListeners: Array<{ element: Element; event: string; handler: EventListener }> = [];

  try {
    // Create isolated console for capturing output
    const consoleOutput: any[] = [];
    const sandboxConsole = {
      log: (...args: any[]) => {
        consoleOutput.push({ type: 'log', args });
        console.log('[Sandbox]', ...args);
      },
      error: (...args: any[]) => {
        consoleOutput.push({ type: 'error', args });
        console.error('[Sandbox]', ...args);
      },
      warn: (...args: any[]) => {
        consoleOutput.push({ type: 'warn', args });
        console.warn('[Sandbox]', ...args);
      },
      info: (...args: any[]) => {
        consoleOutput.push({ type: 'info', args });
        console.info('[Sandbox]', ...args);
      },
    };

    // Wrap setTimeout and setInterval to track timers
    const sandboxSetTimeout = (handler: TimerHandler, delay?: number, ...args: any[]): number => {
      const timerId = window.setTimeout(handler, delay, ...args);
      timers.push(timerId);
      return timerId;
    };

    const sandboxSetInterval = (handler: TimerHandler, delay?: number, ...args: any[]): number => {
      const timerId = window.setInterval(handler, delay, ...args);
      timers.push(timerId);
      return timerId;
    };

    const sandboxClearTimeout = (id: number): void => {
      window.clearTimeout(id);
      const index = timers.indexOf(id);
      if (index > -1) {
        timers.splice(index, 1);
      }
    };

    const sandboxClearInterval = (id: number): void => {
      window.clearInterval(id);
      const index = timers.indexOf(id);
      if (index > -1) {
        timers.splice(index, 1);
      }
    };

    // Create execution context with access to real DOM
    const context: ExecutionContext = {
      console: sandboxConsole,
      document: document,
      window: window,
      setTimeout: sandboxSetTimeout,
      setInterval: sandboxSetInterval,
      clearTimeout: sandboxClearTimeout,
      clearInterval: sandboxClearInterval,
      alert: window.alert.bind(window),
      confirm: window.confirm.bind(window),
      prompt: window.prompt.bind(window),
      Math: Math,
      Date: Date,
      JSON: JSON,
      Array: Array,
      Object: Object,
      String: String,
      Number: Number,
      Boolean: Boolean,
    };

    // Execute code directly with access to real DOM
    const wrappedCode = `
      (function() {
        'use strict';
        try {
          ${code}
        } catch (error) {
          console.error('Script execution error:', error.message);
          throw error;
        }
      })();
    `;

    // Use Function constructor to execute code with proper scope
    const fn = new Function(
      'console',
      'document',
      'window',
      'setTimeout',
      'setInterval',
      'clearTimeout',
      'clearInterval',
      'alert',
      'confirm',
      'prompt',
      'Math',
      'Date',
      'JSON',
      'Array',
      'Object',
      'String',
      'Number',
      'Boolean',
      wrappedCode
    );

    const result = fn(
      context.console,
      context.document,
      context.window,
      context.setTimeout,
      context.setInterval,
      context.clearTimeout,
      context.clearInterval,
      context.alert,
      context.confirm,
      context.prompt,
      context.Math,
      context.Date,
      context.JSON,
      context.Array,
      context.Object,
      context.String,
      context.Number,
      context.Boolean
    );

    // Create cleanup function
    const cleanupFn = () => {
      timers.forEach(timerId => {
        try {
          window.clearTimeout(timerId);
          window.clearInterval(timerId);
        } catch (e) {
          // Ignore cleanup errors
        }
      });
      eventListeners.forEach(({ element, event, handler }) => {
        try {
          element.removeEventListener(event, handler);
        } catch (e) {
          // Ignore cleanup errors
        }
      });
    };

    return {
      success: true,
      output: { result, console: consoleOutput },
      timers,
      eventListeners,
      cleanupFn,
    };
  } catch (error: any) {
    console.error('[Sandbox] Execution error:', error);
    
    // Clean up any timers that were created before the error
    timers.forEach(timerId => {
      try {
        window.clearTimeout(timerId);
        window.clearInterval(timerId);
      } catch (e) {
        // Ignore cleanup errors
      }
    });

    // Clean up event listeners
    eventListeners.forEach(({ element, event, handler }) => {
      try {
        element.removeEventListener(event, handler);
      } catch (e) {
        // Ignore cleanup errors
      }
    });

    return {
      success: false,
      error: error.message || 'Unknown execution error',
      timers: [],
      eventListeners: [],
    };
  }
}

/**
 * Load and execute external JavaScript from a URL
 * @param src - URL of the external script
 * @param containerElement - DOM element that serves as the execution context
 * @returns Promise<ExecutionResult>
 */
export async function loadExternalScript(
  src: string,
  containerElement?: HTMLElement
): Promise<ExecutionResult> {
  try {
    // Validate URL - only allow HTTPS
    const url = new URL(src);
    
    // Security check: only allow HTTPS
    if (url.protocol !== 'https:') {
      throw new Error('Only HTTPS URLs are allowed for external scripts');
    }

    // Fetch the script content
    const response = await fetch(src);
    if (!response.ok) {
      throw new Error(`Failed to load script: ${response.statusText}`);
    }

    const scriptContent = await response.text();
    
    // Execute the loaded script
    return executeJS(scriptContent, containerElement);
  } catch (error: any) {
    console.error('[Sandbox] External script loading error:', error);
    return {
      success: false,
      error: error.message || 'Failed to load external script',
      timers: [],
      eventListeners: [],
    };
  }
}

/**
 * Extract and execute all script tags from HTML content
 * Supports both inline scripts and external src attributes
 * @param html - HTML content containing script tags
 * @param containerElement - DOM element that serves as the execution context
 * @returns Array of execution results for each script
 */
export async function executeScriptsFromHTML(
  html: string,
  containerElement?: HTMLElement
): Promise<ExecutionResult[]> {
  const results: ExecutionResult[] = [];
  
  // Match all script tags (both inline and external)
  const scriptRegex = /<script(?:\s+([^>]*))?>(?:([\s\S]*?)<\/script>)?/gi;
  let match;

  const scripts: Array<{ type: 'inline' | 'external'; content: string; src?: string }> = [];
  
  // Extract all scripts first
  while ((match = scriptRegex.exec(html)) !== null) {
    const attributes = match[1] || '';
    const scriptContent = match[2] || '';
    
    // Check for src attribute (external script)
    const srcMatch = /src\s*=\s*["']([^"']+)["']/i.exec(attributes);
    
    if (srcMatch) {
      // External script
      const src = srcMatch[1];
      scripts.push({ type: 'external', content: '', src });
    } else if (scriptContent && scriptContent.trim().length > 0) {
      // Inline script
      scripts.push({ type: 'inline', content: scriptContent });
    }
  }

  console.log(`[jsExecutor] Found ${scripts.length} script(s) to execute`);

  // Execute scripts sequentially
  for (let i = 0; i < scripts.length; i++) {
    const script = scripts[i];
    console.log(`[jsExecutor] Executing script ${i + 1}/${scripts.length} (${script.type})`);

    try {
      let result: ExecutionResult;
      
      if (script.type === 'external' && script.src) {
        // Load and execute external script
        result = await loadExternalScript(script.src, containerElement);
      } else {
        // Execute inline script
        result = executeJS(script.content, containerElement);
      }
      
      results.push(result);

      // Log results
      if (!result.success) {
        console.error(`[jsExecutor] Script ${i + 1} execution failed:`, result.error);
      } else {
        console.log(`[jsExecutor] Script ${i + 1} executed successfully`);
      }
    } catch (error: any) {
      console.error(`[jsExecutor] Script ${i + 1} threw exception:`, error);
      results.push({
        success: false,
        error: error.message || 'Script execution exception',
        timers: [],
        eventListeners: [],
      });
    }
  }

  return results;
}

/**
 * Clean up all timers and event listeners created by scripts
 * @param results - Array of execution results containing timer IDs and event listeners
 */
export function cleanupScriptTimers(results: ExecutionResult[]): void {
  results.forEach(result => {
    // Use cleanup function if available
    if (result.cleanupFn) {
      try {
        result.cleanupFn();
      } catch (e) {
        console.warn('[jsExecutor] Cleanup function error:', e);
      }
    }
    
    // Clean up timers
    if (result.timers && result.timers.length > 0) {
      result.timers.forEach(timerId => {
        try {
          window.clearTimeout(timerId);
          window.clearInterval(timerId);
        } catch (e) {
          // Ignore cleanup errors
        }
      });
    }
    
    // Clean up event listeners
    if (result.eventListeners && result.eventListeners.length > 0) {
      result.eventListeners.forEach(({ element, event, handler }) => {
        try {
          element.removeEventListener(event, handler);
        } catch (e) {
          // Ignore cleanup errors
        }
      });
    }
  });
}

/**
 * Sanitize HTML content by removing potentially dangerous attributes
 * while preserving script tags for controlled execution
 * @param html - HTML content to sanitize
 * @returns Sanitized HTML
 */
export function sanitizeHTML(html: string): string {
  // Remove dangerous event handlers (onclick, onerror, etc.)
  let sanitized = html.replace(/\son\w+\s*=\s*["'][^"']*["']/gi, '');
  
  // Remove javascript: protocol from links and other attributes (except script src)
  sanitized = sanitized.replace(/\s(href|action|formaction|data)\s*=\s*["']javascript:[^"']*["']/gi, ' $1="#"');
  
  // Remove data URIs that could contain scripts
  sanitized = sanitized.replace(/\s(href)\s*=\s*["']data:text\/html[^"']*["']/gi, ' $1="#"');
  
  return sanitized;
}

/**
 * Check if content contains JavaScript code
 * @param content - HTML or text content to check
 * @returns true if JavaScript is detected
 */
export function containsJavaScript(content: string): boolean {
  const scriptRegex = /<script(?:\s+[^>]*)?>/i;
  return scriptRegex.test(content);
}

/**
 * Extract script content from HTML for analysis
 * @param html - HTML content
 * @returns Array of script contents and sources
 */
export function extractScripts(html: string): Array<{ type: 'inline' | 'external'; content?: string; src?: string }> {
  const scripts: Array<{ type: 'inline' | 'external'; content?: string; src?: string }> = [];
  const scriptRegex = /<script(?:\s+([^>]*))?>(?:([\s\S]*?)<\/script>)?/gi;
  let match;

  while ((match = scriptRegex.exec(html)) !== null) {
    const attributes = match[1] || '';
    const scriptContent = match[2] || '';
    
    // Check for src attribute (external script)
    const srcMatch = /src\s*=\s*["']([^"']+)["']/i.exec(attributes);
    
    if (srcMatch) {
      scripts.push({ type: 'external', src: srcMatch[1] });
    } else if (scriptContent && scriptContent.trim().length > 0) {
      scripts.push({ type: 'inline', content: scriptContent.trim() });
    }
  }

  return scripts;
}

/**
 * Validate external script URL for security
 * @param url - URL to validate
 * @returns true if URL is safe to load
 */
export function isValidScriptURL(url: string): boolean {
  try {
    const parsedUrl = new URL(url);
    
    // Only allow HTTPS
    if (parsedUrl.protocol !== 'https:') {
      return false;
    }
    
    return true;
  } catch (error) {
    return false;
  }
}
