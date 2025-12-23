# Game Alliance Admin Website

## Overview
An admin website for managing weekly Mightiest Empire Event Rank requests and rank positions for KNY and DXR alliance members. The system handles user requests with desired hero selections, admin approval workflows, automatic weekly resets, and comprehensive content management with rich media support including direct HTML editing capabilities and Markdown/markup language rendering. Additionally, the system includes a comprehensive calculators section with various game-related calculation tools and a fully editable navigation management system. The system features advanced content synchronization to preserve user modifications during deployments and a three-tier role-based access control system with direct Super User management capabilities. The system now includes real-time communication features with a public chat system and threaded discussions for guides and FAQ content. The application features a comprehensive global translation system with automatic text translation, language persistence, and admin-controlled translation settings. Users can now edit and update their own display names through a dedicated profile management interface. The system now supports comprehensive JavaScript execution within custom pages and calculators through a secure sandboxed environment with guaranteed execution reliability, seamless re-execution across navigation and page updates, and support for both inline and external scripts with proper isolation and cleanup mechanisms. The system now includes a comprehensive source code download feature that allows users to generate and download complete project packages containing all backend code, frontend code, assets, and configuration files through a secure download system.

## Critical System Stability Requirements
- **Guaranteed non-blocking startup initialization** with immediate dashboard access regardless of role resolution status or backend response delays
- **Complete elimination of infinite "Loading Data" states** through immediate UI rendering with robust fallback mechanisms and timeout handling
- **Automatic Super User initialization** on first load if no Super User exists in the system, without requiring manual approval or blocking UI
- **Mandatory temporary role assignment fallback** that assigns #user role to new or unapproved accounts to ensure UI always loads within 2 seconds maximum
- **Fail-safe backend call handling** for `getCallerUserRole`, `isCallerApproved`, and `getCallerCustomRole` with 5-second maximum timeout and guaranteed fallback responses
- **Immediate dashboard rendering** after sign-in for all user types without waiting for role resolution, with progressive enhancement as data loads
- **Non-blocking role detection with timeout enforcement** that allows UI components to load while role queries execute in background with maximum 5-second wait
- **Graceful degradation with guaranteed UI access** when backend calls fail or timeout, ensuring users can still access basic functionality with default permissions
- **Asynchronous role updates with immediate UI availability** that enhance UI capabilities once role data is resolved without blocking initial load
- **Stable navigation synchronization** between all system components without loading loops or hanging states
- **Functional component guarantee** ensuring HTML editors, calculators, and user management pages load correctly after initialization without blocking
- **Robust frontend initialization** with immediate UI display and progressive enhancement, never hanging on backend dependencies
- **API call race condition elimination** through proper request sequencing, timeout handling, and non-blocking patterns with guaranteed fallback responses
- **Authentication flow optimization** with dashboard access granted immediately before role verification completes, using safe default permissions
- **Loading sequence optimization** to show content immediately with role-based features enabled progressively as backend data becomes available
- **Smooth state transitions** without blocking UI rendering on backend dependencies, with maximum 2-second loading states
- **Comprehensive error boundaries and fallback states** implemented to handle system failures gracefully with user-friendly messaging
- **Internet Identity authentication flow reliability** with immediate post-login dashboard access using temporary permissions until role verification
- **Profile creation and role selection functionality** with non-blocking UI patterns and guaranteed form submission capability
- **Universal UI component rendering guarantee** ensuring all interface components render immediately without hanging on role or approval status checks
- **Backend timeout enforcement** with maximum 5-second wait times for all role-related queries before falling back to default user permissions
- **Progressive permission enhancement** that starts with basic user permissions and upgrades capabilities as role verification completes
- **Fail-safe initialization sequence** that never blocks UI rendering regardless of backend response status or network conditions
- **Fault-tolerant profile and role loading checks** with comprehensive timeout handling to prevent indefinite loading screens
- **Guaranteed immediate dashboard access** for all user types including Super Users with automatic initialization when no Super User exists
- **Enhanced sign-in stability with guaranteed non-reversion** ensuring the authentication process never reverts to "Loading Data" state after successful login, with immediate dashboard access using fallback permissions
- **Bulletproof login initialization logic** that prevents hanging states during sign-in by implementing comprehensive timeout handling and guaranteed fallback role assignment within 2 seconds
- **Deployment readiness optimization** ensuring new application builds are immediately accessible after deployment completion without navigation delays or accessibility issues
- **Immediate default role and profile initialization** that provides safe default values for all user data including role, profile information, and permissions without waiting for backend responses
- **Automatic system fallback mechanisms** that initialize users with appropriate default permissions and profile data when backend services are delayed or unavailable
- **Guaranteed UI responsiveness** ensuring the interface remains interactive and functional even during backend initialization delays or failures
- **Asynchronous data enhancement** that updates user interface with actual backend data once available while maintaining full functionality with defaults
- **Comprehensive loading state elimination** removing all blocking loading spinners and replacing with immediate UI rendering using safe defaults
- **Backend response independence** ensuring the frontend operates fully with default data and progressively enhances as backend responses arrive

## Enhanced Profile Page Stability Requirements
- **Bulletproof fallback mechanism in ProfileSetupDialog** that prevents infinite loading states by implementing comprehensive default placeholders when user data is unavailable
- **Asynchronous user data loading with guaranteed UI rendering** - profile page must display immediately with loading indicators for specific data sections, never blocking overall page access
- **Strictly capped retry attempts** in useActor and profile-related query hooks with maximum 3 retry attempts and 5-second timeout limits to prevent endless loading loops
- **Mandatory default empty object returns** from all profile-related queries to ensure UI components can render regardless of backend response delays or failures
- **Non-blocking profile initialization with immediate interaction** that allows users to interact with available interface elements while profile data loads in background
- **Graceful profile data degradation with placeholder content** displaying meaningful placeholder content when profile information is temporarily unavailable
- **Profile page immediate rendering guarantee** without waiting for complete user data resolution, using safe defaults for all profile fields
- **Dashboard profile integration with non-blocking patterns** ensuring profile-related components load without blocking dashboard functionality
- **Sign-in sequence profile handling optimization** that completes authentication flow even when profile data is delayed or unavailable
- **Profile query timeout handling with reasonable limits** implementing 5-second timeout limits and fallback to default user state
- **Profile error boundary protection with recovery** preventing profile loading failures from breaking entire application with automatic recovery mechanisms
- **Progressive profile enhancement with seamless updates** that updates UI components as profile data becomes available without requiring page refresh
- **Profile state consistency across components** with proper state synchronization and conflict resolution
- **Profile loading state management with clear feedback** providing clear indicators and timeout handling for better user experience
- **Profile data validation with comprehensive fallback** handling corrupted or incomplete profile information with fallback to safe defaults
- **Immediate profile default initialization** providing safe default profile values including username, alliance, and role information without waiting for backend responses
- **Profile form accessibility guarantee** ensuring all profile-related forms and dialogs are immediately accessible with default values and progressive data enhancement

## Navigation and Routing System Requirements
- **Robust custom HTML page routing with guaranteed functionality** ensuring all navigation links properly open their corresponding content pages using `CustomPageView` component with dynamic route handling via `'/page/$title'`
- **Enhanced TanStack Router integration with comprehensive error handling** including proper route parameter handling for dynamic page URLs and reliable content fetching based on page identifiers
- **Comprehensive error handling for missing pages with user-friendly messaging** displaying clear "Page Not Found" message with navigation options for missing, deleted, or invalid pages instead of silent failures or blank screens
- **Fallback and retry logic with timeout enforcement** in page loader to prevent stuck states when content loading fails, with automatic retry mechanisms and 5-second timeout handling
- **Robust backend content synchronization with enhanced error recovery** including enhanced `getContentPage` API calls for dynamic content loading with comprehensive error handling and structured fallback responses
- **Intelligent local state caching with smart invalidation** for already loaded pages to improve performance and reduce API calls with smart cache invalidation when content is updated
- **Real-time navigation-editor synchronization with immediate availability** ensuring newly created or updated pages through HTML editor immediately become functional navigation links without manual refresh or delays
- **Instant page availability guarantee** so pages added or modified via HTML editor are immediately accessible through navigation without requiring app restart or cache clearing
- **Enhanced route parameter validation with comprehensive sanitization** for dynamic page URLs with proper sanitization and error handling for malformed or corrupted page identifiers
- **Improved content loading states with clear feedback** including proper loading indicators, progress feedback, and timeout handling while fetching page content from backend
- **Comprehensive error boundary protection with graceful recovery** preventing navigation failures from breaking the entire application with graceful recovery and user-friendly error messages
- **Consistent routing behavior across all pages** with proper URL structure, browser history support, and reliable back/forward navigation via TanStack Router
- **Enhanced page content validation with fallback rendering** ensuring malformed or corrupted content doesn't break page rendering with content sanitization and fallback display
- **Persistent navigation state management with proper cleanup** maintaining active page state during navigation between custom HTML pages with proper state cleanup
- **Performance optimization with intelligent prefetching and caching** for linked pages and smart caching strategies for smoother transitions and reduced loading times
- **Verified TanStack Router integration with comprehensive error handling** in `App.tsx` and `Header.tsx` for reliable navigation between static and dynamic routes with proper error handling
- **Enhanced translation and rendering support with fallback mechanisms** maintaining markdown/HTML rendering and translation capabilities when pages are dynamically loaded with fallback mechanisms
- **Immediate editor synchronization with intelligent cache invalidation** ensuring HTML editor changes reflect instantly in navigation and routing with proper cache management and content refresh
- **Resilient routing with comprehensive retry mechanisms** that handle temporary backend failures and network issues with automatic retry logic and user feedback
- **Enhanced cache invalidation system with intelligent refresh** ensuring navigation updates correctly reflect current content and menu structure with intelligent cache refresh strategies

## Mobile Navigation Requirements
- **Responsive navigation header with proper spacing** ensuring adequate spacing and wrapping on mobile screens without overlapping elements
- **Touch-friendly navigation buttons with adequate padding** providing sufficient touch targets for mobile interaction with minimum 44px touch areas
- **No overlapping navigation elements guarantee** on small screens with proper layout management and responsive breakpoints
- **Mobile-optimized navigation menu with full functionality** that displays all available links without UI conflicts or hidden elements
- **Consistent navigation visibility for all pages** ensuring Chat Page and Threads Page are accessible across all screen sizes with proper mobile layout
- **Proper mobile breakpoint handling with responsive design** for navigation layout adjustments at all screen sizes
- **Touch-accessible navigation controls with appropriate sizing** ensuring all navigation elements are properly sized for mobile devices

## UI Readability and Transparency Requirements
- **Complete elimination of all transparency** in every modal dialog, popup, wizard, and editor interface throughout the entire application without exception
- **Fully opaque backgrounds for all editor interfaces** including New Guide Editor and New HTML Editor popups with solid, non-transparent backgrounds using proper CSS opacity: 1.0
- **Solid backgrounds for every modal dialog** including thread creation forms, chat message inputs, calculator forms, and any other modal interfaces with complete transparency removal
- **Clear input field visibility guarantee** with opaque, non-transparent backgrounds for all text fields, textareas, and dropdowns across the entire application
- **Visible input borders and enhanced contrast** ensuring all form elements are clearly distinguishable from background content with proper contrast ratios
- **Consistent opaque styling for all interfaces** including wizard interfaces, form dialogs, and editor components with unified visual treatment
- **Enhanced readability across all modes** including light mode, dark mode, mobile, and desktop interfaces with proper contrast ratios meeting WCAG standards
- **Complete transparency removal from all components** including overlay components, action menus, dropdowns, and modal backgrounds
- **Solid background enforcement for all editors** including AdminHtmlEditor, AdminGuideEditor, and any content editing components with CSS background-color enforcement
- **Opaque modal background implementation with sufficient contrast** providing clear text visibility in both light and dark themes with proper color schemes
- **Unified visual treatment for all input elements** ensuring all input elements, modal dialogs, and editor interfaces have consistent solid backgrounds
- **Light and dark mode compatibility with proper contrast** for all interface elements with appropriate contrast ratios and readability standards
- **Global input field readability guarantee** with non-transparent backgrounds ensuring users can easily distinguish and interact with all editable fields
- **Consistent styling application across all components** including form elements, editor interfaces, and modal components with proper background opacity enforcement
- **Enhanced UI state consistency with readability verification** ensuring readability improvements apply uniformly across all interface modes and components
- **Language selector opacity fix with complete transparency removal** ensuring the language dropdown and all its elements use fully opaque backgrounds with proper contrast
- **Complete transparency elimination from all UI components** including inputs, dropdowns, modals, language selector, editors (Guide, HTML, Markdown), and wizards
- **Accessible input background styles with consistent application** applied across all pages including New Guide Editor, New HTML Editor, chat, thread creation, and all menus
- **Readable text contrast maintenance** in both light and dark themes for all interface elements with WCAG AA compliance
- **Profile form and change name dialog opacity guarantee** ensuring all profile-related forms and dialogs have solid, non-transparent backgrounds
- **Hover and focus state opacity preservation** maintaining full opacity and color accessibility in both light and dark modes for all interactive elements
- **CSS enforcement of solid backgrounds** with specific CSS rules to override any transparency settings across all components
- **Visual consistency verification** ensuring all interface elements maintain proper opacity and contrast across different browsers and devices
- **Global styling consistency enforcement** with comprehensive UI pass to confirm every visual element has solid backgrounds and readable text
- **Button and overlay opacity elimination** ensuring all buttons, overlays, and interactive elements have fully opaque backgrounds with clear borders
- **100% opacity enforcement for all UI elements** with complete removal of any semi-transparent or translucent styling across the entire application
- **High-contrast border implementation** for all form elements, modals, and interactive components to ensure perfect visibility and readability
- **Solid background guarantee for all interface components** including but not limited to: guide editor, HTML editor, thread creation dialog, chat input, profile setup dialog, change name dialog, language selector dropdown, calculator forms, admin panels, user management interfaces, navigation menus, and all popup overlays
- **Comprehensive opacity testing verification** ensuring all key interface areas maintain 100% opacity and perfect readability in both light and dark modes
- **CSS style enforcement with transparency override** implementing specific CSS rules to force solid backgrounds and eliminate any remaining transparent or semi-transparent elements
- **Visual consistency maintenance** preserving existing layout, colors, and functionality while only modifying opacity-related styling for improved readability
- **Global theme and CSS variable updates** to enforce 100% opacity on all background and surface elements and remove any `bg-opacity-*`, `backdrop-filter`, or semi-transparent rgba values
- **Theme toggling readability guarantee** ensuring light/dark mode transitions retain full readability and contrast without any transparency in either mode
- **Comprehensive validation pass** to ensure new styles apply consistently across all pages, modals, and editors, including mobile views and navigation headers
- **Header transparency elimination** ensuring the navigation header uses fully opaque backgrounds with clear borders and readable text in both light and dark themes
- **Global transparency fix implementation** applying solid, high-contrast backgrounds site-wide using the latest CSS updates to eliminate all remaining transparency issues
- **Background opacity and blur filter removal** ensuring no component throughout the application uses background opacity, backdrop filters, or any form of transparency effects
- **Site-wide UI consistency preservation** maintaining existing layout and functionality while applying comprehensive solid styling updates across all interface components

## Enhanced JavaScript Execution System

### Comprehensive JavaScript Execution with Full Script Support and React Lifecycle Integration
- **Complete JavaScript execution guarantee** ensuring all embedded JavaScript in custom pages executes automatically without user interaction, including inline scripts, external linked scripts, and re-execution when switching between pages, refreshing, or updating content through navigation
- **Full script type support with security validation** including inline `<script>` tags, external script references with safety checks, and embedded JavaScript within HTML content with comprehensive validation and sanitization
- **Automatic external script loading with security enforcement** supporting external JavaScript files with proper domain validation, content security policy enforcement, and malicious code detection
- **Enhanced script re-execution on navigation** ensuring JavaScript runs consistently when users navigate between custom pages, return to previously visited pages, switch between editing modes, or change languages without requiring full app reload
- **Secure JavaScript sandbox implementation with enhanced isolation** that prevents interference with global scope or application runtime while ensuring reliable execution and proper cleanup between page transitions
- **Advanced `executeJS` wrapper function with comprehensive script support** for running inline scripts, external scripts, and embedded JavaScript within custom content pages and calculators with guaranteed execution and seamless re-execution across navigation events
- **Isolated execution context with comprehensive cleanup** ensuring JavaScript code runs in a controlled environment without access to sensitive application data and properly cleans up timers, intervals, and event listeners when switching pages or languages
- **Enhanced script validation and sanitization** to prevent malicious code execution while allowing legitimate calculator and interactive logic with improved parsing for inline, external, and embedded scripts
- **Comprehensive error handling and containment** for JavaScript execution failures without breaking the parent application, with visible user feedback and recovery mechanisms
- **Performance monitoring with timeout enforcement** for JavaScript execution with timeout limits to prevent infinite loops or resource exhaustion while maintaining execution reliability
- **Automatic script execution on page load with re-execution guarantee** ensuring embedded JavaScript runs immediately when custom pages are opened, refreshed, navigated to from other pages, or when language changes occur
- **Seamless script re-execution across page transitions and language changes** ensuring JavaScript functionality remains active when users navigate between custom pages, return to previously visited pages, or switch languages
- **Enhanced error recovery with graceful fallback** providing user-friendly error messages when JavaScript execution fails and automatic retry mechanisms for transient failures
- **Script state management across navigation and translation** ensuring JavaScript-based interactive elements maintain proper state when users navigate between pages, return, or change languages
- **Cross-page script isolation guarantee** preventing script conflicts or pollution between different custom pages with proper namespace isolation and cleanup
- **Timer and interval cleanup enforcement** automatically clearing all timers, intervals, and event listeners when switching pages or languages to prevent memory leaks and conflicts
- **Event listener management with automatic cleanup** ensuring all event listeners are properly removed during page transitions and language changes to prevent conflicts and memory issues
- **Post-render execution hook with DOM readiness detection** that waits for the dynamic DOM to finish loading before injecting and executing all inline and external scripts, using MutationObserver or similar mechanism to detect when React has completed rendering
- **React lifecycle integration with script re-initialization** ensuring JavaScript execution works correctly with React's rendering lifecycle by detecting React re-renders and reinitializing scripts after DOM updates
- **DOM manipulation isolation with full custom page access** allowing complete DOM manipulation within the custom page container while preventing access to application internals and maintaining sandbox security
- **Event listener binding correction with React compatibility** fixing interference from React's rendering lifecycle that prevents event listeners from binding correctly by using MutationObserver to reinitialize scripts after React re-renders
- **Button and interactive element functionality guarantee** ensuring clickable buttons, form inputs, and dynamic content updates work correctly in custom pages with proper event listener attachment and DOM manipulation
- **Dynamic content update support with React awareness** allowing JavaScript to modify DOM elements, update text content, and manipulate page elements while respecting React's virtual DOM and preventing conflicts
- **Script execution timing optimization with DOM readiness** implementing proper timing mechanisms to ensure scripts execute only after the custom page DOM is fully rendered and ready for manipulation
- **Interactive calculator validation with full functionality testing** ensuring example HTML like Button Addition calculator works correctly with button clicks, input reading, and dynamic result display
- **MutationObserver-based script reinitialization** implementing DOM change detection to automatically reinitialize JavaScript when React updates the custom page content
- **Comprehensive script isolation with controlled DOM access** maintaining security by preventing access to application internals while allowing full manipulation of the custom page's DOM elements

### Enhanced JavaScript Integration in Content Management with Full Script Support and React Integration
- **JavaScript support in AdminHtmlEditor with live re-execution** allowing Super Users to embed JavaScript code within custom HTML pages including inline scripts and external references with guaranteed execution and seamless re-execution during navigation and language changes
- **Reliable JavaScript execution in CustomPageView with comprehensive script support** component for rendering interactive content and calculators with automatic execution of all script types and proper re-execution when pages are accessed via navigation or language switching
- **Markdown-to-HTML JavaScript conversion with full script support** supporting embedded JavaScript within Markdown content including inline and external scripts with guaranteed execution and seamless re-execution across page transitions and language changes
- **Live preview JavaScript execution with enhanced testing** in AdminHtmlEditor preview window for testing interactive content before publishing with reliable execution of all script types and proper isolation from editor interface
- **JavaScript-enabled calculator creation with navigation and translation persistence** through the HTML editor interface for custom calculation tools with guaranteed functionality and seamless operation across page transitions and language changes
- **Enhanced script tag processing with comprehensive support** with proper parsing and automatic execution of inline JavaScript, external script references, and embedded scripts within custom content, including re-execution when pages are accessed via navigation or language switching
- **Strengthened script execution reliability with comprehensive re-execution** ensuring all JavaScript embedded in custom pages runs consistently across page loads, refreshes, navigation events, editor mode switches, and language changes
- **React-aware script execution with DOM readiness detection** ensuring JavaScript executes properly after React has finished rendering the custom page content with proper timing and DOM availability
- **Interactive element functionality guarantee with React compatibility** ensuring all buttons, forms, and interactive elements work correctly with proper event listener binding and DOM manipulation within React's rendering context

### Security and Trust Model with Enhanced Validation
- **Admin-only JavaScript creation with enhanced validation** restricting JavaScript embedding to trusted Super User accounts only with improved content validation for all script types
- **Controlled external script execution with security enforcement** allowing external JavaScript from trusted domains with comprehensive validation, content security policy enforcement, and malicious code detection
- **Content source validation with comprehensive verification** ensuring JavaScript only executes from admin-created content stored in the backend or approved external sources with enhanced origin verification
- **Script origin verification with enhanced security** to prevent execution of untrusted JavaScript code with improved validation mechanisms for both inline and external scripts
- **Secure content rendering with maintained isolation** maintaining existing security policies while enabling trusted JavaScript execution with enhanced sandbox isolation for all script types
- **JavaScript execution logging with comprehensive audit** for audit trails and security monitoring of embedded script usage with enhanced tracking across navigation events and language changes
- **External script domain validation** with whitelist-based approach for approved external JavaScript sources with comprehensive security checks

### Interactive Calculator Enhancement with Full Script Support and React Integration
- **Custom calculator development with comprehensive script support** through JavaScript embedding in HTML editor for specialized calculation tools including inline and external scripts with guaranteed execution and seamless operation across page transitions and language changes
- **Real-time calculation updates with persistent functionality** using JavaScript for dynamic user interactions within custom pages with reliable execution of all script types and maintained state across navigation and language switching
- **Form validation and processing with enhanced reliability** through embedded JavaScript for enhanced user input handling with guaranteed functionality and proper re-execution for all script types
- **Interactive UI elements with navigation and translation awareness** creation through JavaScript for improved user experience in custom content with reliable execution of all script types and seamless operation across page transitions and language changes
- **Calculator state management with navigation and translation persistence** using JavaScript for complex calculation workflows and data persistence with guaranteed functionality across page transitions and language changes
- **Dynamic content updates with enhanced reliability** through JavaScript for responsive calculator interfaces and result displays with reliable execution and proper re-execution support for all script types
- **Button calculator functionality validation** ensuring examples like Button Addition calculator work correctly with clickable buttons, input field reading, and dynamic result display updates
- **Event-driven calculator interactions with React compatibility** supporting user interactions through buttons, forms, and dynamic content updates with proper event handling and DOM manipulation

### Enhanced Live Preview and Testing with Comprehensive Script Support and React Integration
- **JavaScript preview execution with enhanced isolation** in AdminHtmlEditor preview window for immediate testing of interactive content including all script types with guaranteed execution and proper sandbox isolation
- **Real-time script validation with comprehensive error reporting** during content editing to identify syntax errors and execution issues for all script types with enhanced feedback and recovery mechanisms
- **Preview sandbox isolation with enhanced security** ensuring preview JavaScript execution doesn't affect the editor interface while maintaining reliable execution and proper cleanup for all script types
- **Interactive testing environment with comprehensive validation** for Super Users to validate JavaScript-based calculators before publishing with guaranteed functionality and enhanced error handling for all script types
- **Error display in preview with detailed feedback** showing JavaScript execution errors and debugging information in the preview window with clear feedback and recovery suggestions for all script types
- **Preview refresh functionality with enhanced reliability** for testing updated JavaScript code without saving content changes with reliable execution and proper state management for all script types
- **Comprehensive execution testing with navigation and translation simulation** ensuring all JavaScript code executes properly in both preview and live environments, including simulation of navigation events, page transitions, and language changes
- **React-aware preview execution with DOM readiness** ensuring preview JavaScript executes correctly after React has rendered the preview content with proper timing and DOM availability
- **Interactive element testing with full functionality validation** allowing Super Users to test button clicks, form interactions, and dynamic content updates in the preview environment before publishing

## Source Code Download System

### Comprehensive Project Package Generation
- **Complete source code compilation** generating downloadable packages containing all backend Motoko code, frontend React/TypeScript code, configuration files, and project assets
- **Secure package generation** with proper file organization, dependency management, and build configuration preservation
- **Asset inclusion guarantee** ensuring all images, icons, and media files are included in the downloadable package with proper directory structure
- **Configuration file preservation** including all deployment configurations, environment settings, and build scripts
- **Documentation generation** with comprehensive README files, setup instructions, and development guidelines
- **Version control integration** with proper Git repository structure and commit history preservation when applicable

### Download Management System
- **Secure download link generation** creating time-limited, authenticated download URLs for project packages
- **Download authentication** ensuring only authorized users can access source code packages based on role permissions
- **Package integrity verification** with checksums and validation to ensure complete and uncorrupted downloads
- **Download tracking and logging** for audit trails and usage monitoring of source code access
- **Automatic cleanup** of temporary package files and expired download links
- **Download progress indication** with proper file size reporting and transfer status

### Role-Based Source Access Control
- **Super User exclusive access** restricting source code download functionality to Super Users only
- **Admin download permissions** allowing Admins to download source packages with proper authorization
- **User access restrictions** preventing regular users from accessing source code downloads
- **Download request validation** ensuring proper role verification before package generation
- **Audit logging** for all source code download requests and completions

### Package Content Organization
- **Backend code structure** with organized Motoko source files, actor definitions, and type declarations
- **Frontend code organization** with React components, TypeScript definitions, styling files, and build configurations
- **Asset directory structure** with properly organized images, icons, and media files in correct folder hierarchy
- **Configuration preservation** including package.json, deployment configs, and environment variables
- **Build script inclusion** with all necessary build tools, dependencies, and compilation instructions
- **Documentation completeness** with setup guides, API documentation, and development workflows

### Technical Implementation Requirements
- **Efficient package compression** using standard archive formats (ZIP/TAR) with optimal compression ratios
- **Memory-efficient generation** handling large codebases without excessive memory usage during package creation
- **Concurrent download support** allowing multiple users to generate and download packages simultaneously
- **Error handling and recovery** with proper error messages and retry mechanisms for failed package generation
- **Temporary file management** with automatic cleanup and storage optimization
- **Cross-platform compatibility** ensuring downloaded packages work on Windows, macOS, and Linux development environments

## Global Translation System

### Language Selection and Persistence
- **Global language dropdown in header** accessible to all users with flag icons and language names
- **Supported languages**: English (default), Spanish, French, German, Italian, Portuguese, Chinese (Simplified), Japanese, Korean, Russian, Arabic, Tagalog, Thai
- **Session persistence** of selected language across browser sessions using local storage
- **Immediate language switching** without page reload for all visible content
- **Language preference synchronization** across all pages and components

### Comprehensive Automatic Translation Features
- **Universal text translation guarantee** ensuring all visible text across the entire application is automatically translated through the global translation context
- **Complete interface translation coverage** including chat messages, thread discussions, user-generated content, admin interfaces, calculator interfaces, guides, FAQs, navigation labels, and all UI components
- **Dynamic translation updates with immediate effect** that immediately reflect language changes across all visible text elements without delay
- **Built-in translation system with intelligent caching** to minimize repeated API calls for the same text with performance optimization
- **Static UI translation for all elements** including buttons, labels, section titles, navigation items, form fields, and system messages
- **Calculator interface translation with comprehensive coverage** including input labels, result displays, and calculation descriptions
- **Admin dashboard translation for all interfaces** including management interfaces, user tables, and control panels
- **Real-time translation of communication content** including new chat messages and thread replies as they appear
- **Translation caching system with performance optimization** to store frequently translated text and improve performance
- **Global translation context integration with consistency** ensuring consistent translation behavior across all components
- **Custom HTML and Markdown page translation with guaranteed functionality** ensuring proper translation propagation when main page language is switched using global TranslationContext
- **Automatic content re-rendering with immediate updates** when user changes language to force language synchronization on all custom page views
- **Dynamic translation updates for custom content with real-time synchronization** ensuring all custom HTML and Markdown pages translate properly with language changes
- **Enhanced custom page translation integration with TranslationContext** providing live updates to all translatable content including dynamically loaded custom pages
- **Fallback handling for untranslated content with graceful degradation** displaying original language version gracefully with translation indicators when translation is unavailable
- **Translation verification and testing** ensuring all text elements are properly wrapped in translation functions and respond to language changes
- **Custom page translation synchronization** with immediate updates when language is changed, ensuring all custom HTML and Markdown content reflects the selected language
- **Comprehensive translation system verification** ensuring CustomPageView, GuidesSection, CustomNavBar, CalculatorsSection, ChatPage, ThreadsPage, and Admin panels all translate properly
- **Dynamic re-rendering enforcement** for every page and component when language is switched with guaranteed translation propagation
- **Automatic page type translation** ensuring all page types including custom HTML and Markdown pages automatically translate to the globally selected language without requiring manual language selection during creation

### Content Respect and Indicators
- **Multilingual content respect** - manually created content with specific language fields in the backend displays in the intended language without auto-translation
- **Translation indicators** showing users which text is automatically translated vs. native content
- **Visual distinction** between original content and translated content using subtle UI indicators
- **Language source display** showing the original language of translated content when hovering over translation indicators

### Admin Translation Controls
- **Translation settings page** accessible to Admins and Super Users for managing auto-translation features
- **Per-language translation toggle** allowing admins to disable/enable auto-translation for specific languages
- **Translation quality settings** with options for translation accuracy vs. speed preferences
- **Translation cache management** tools for clearing cached translations and forcing re-translation
- **Translation usage analytics** showing most frequently translated content and language usage statistics

### Technical Translation Requirements
- **Non-blocking translation with immediate display** that displays original text immediately while translation loads in background
- **Fallback to original language** when translation fails or is unavailable
- **Translation error handling** with graceful degradation to untranslated content
- **Efficient translation batching** for multiple text elements to optimize API usage
- **Translation memory system** to reuse previously translated phrases and maintain consistency

## Role-Based Access Control System

### User Roles
- **User**: Basic alliance members who can submit Mightiest Empire Event Rank requests, view public content, post chat messages with GIF uploads, create/reply to discussion threads with GIF uploads, edit their own display name, and view the All Users page
- **Admin**: Can approve/deny Mightiest Empire Event Rank requests, manage weekly assignments, view all users, approve role change requests, add or remove entries from approved rankings at will, modify user tracking counters, moderate chat messages and discussion threads (delete/close), manage translation settings, edit their own display name, view the All Users page, and download source code packages
- **Super User**: Has all admin privileges plus exclusive access to content editing (HTML pages, guides, FAQ, calculators, navigation management), direct user management capabilities, full moderation powers, complete translation system control, comprehensive JavaScript embedding capabilities for custom pages and calculators with full script support and seamless re-execution, edit their own display name, view the All Users page, exclusive role modification privileges (changing user roles, approvals, or assigning privileges), and full source code download access

### Enhanced Role Assignment Process
- Users can specify desired role during registration (#user, #admin, #superUser)
- Role requests require approval from existing Super Users or Admins
- **Super Users can directly modify any user's profile, role, and approval status** without requiring role requests or approval workflows
- **Admins can approve role change requests** but cannot directly modify user roles
- **Critical First Load Logic with guaranteed fallback**: If no Super User exists in the system, the currently logged-in user is automatically assigned as Super User with immediate approval status, bypassing all approval workflows
- **Automatic fallback role assignment with timeout enforcement**: New or unapproved users receive temporary #user role within 2 seconds to ensure UI functionality
- **Non-blocking role resolution with guaranteed UI access** that allows dashboard access while role verification happens in background with maximum 5-second timeout
- **Immediate default role initialization** providing safe default role assignments without waiting for backend verification, with progressive enhancement as actual role data becomes available
- **System fallback mechanisms** that automatically assign appropriate default roles and permissions when backend role services are delayed or unavailable
- **Progressive role enhancement** that starts with safe default permissions and upgrades capabilities as backend role verification completes

### Permission Matrix
- **Mightiest Empire Event Rank Management**: Users (submit requests), Admins and Super Users (approve/deny, add/remove approved entries)
- **Content Editing**: Super Users only (HTML editor, nav editor, guides, FAQ, calculators)
- **Comprehensive JavaScript Embedding with Full Script Support**: Super Users only (embed inline and external JavaScript in custom pages and calculators with guaranteed execution and seamless re-execution across navigation and language changes)
- **User Management**: All authenticated users (view All Users page), Admins and Super Users (approve role requests)
- **Direct User Modification**: Super Users only (instant role changes, approval status updates, profile modifications)
- **Role Request Approval**: Admins and Super Users (approve pending role change requests)
- **User Tracking Counter Management**: Admins and Super Users (modify Missed BOD, Missed Wonder, Got Zeroed During Event counters)
- **Chat and Thread Participation**: All authenticated users (post messages with GIF uploads, create threads, reply to threads with GIF uploads)
- **Moderation**: Admins and Super Users (delete chat messages, close/delete threads)
- **Translation Settings Management**: Admins and Super Users (enable/disable auto-translation per language, manage translation cache)
- **Display Name Management**: All authenticated users (edit their own display name)
- **All Users Page Access**: All authenticated users (view user list)
- **Role Modification Actions**: Super Users only (changing user roles, approvals, or assigning privileges)
- **Source Code Download**: Admins and Super Users (generate and download complete project packages)
- **Public Access**: All roles (calculators, guides, Mightiest Empire Event Rankings)

## Core Features

### User Registration & Authentication
- **Internet Identity integration** for secure authentication with guaranteed immediate dashboard access within 2 seconds
- User registration system for alliance members with role preference selection (#user, #admin, #superUser)
- **Profile creation with alliance selection** (KNY/DXR) and username specification
- **Role request submission** with proper tracking and approval workflow
- **Non-blocking sign-in functionality with guaranteed access** that grants immediate dashboard access before role verification with safe default permissions
- **Automatic fallback role assignment with timeout enforcement** for new users to prevent UI blocking with maximum 2-second assignment
- **Progressive role enhancement with seamless upgrades** that unlocks additional features once role verification completes without blocking initial access
- **Immediate default profile initialization** providing safe default profile values including username, alliance, and role information without waiting for backend responses
- **System fallback mechanisms** that initialize users with appropriate default permissions and profile data when backend services are delayed or unavailable
- **Guaranteed UI responsiveness** ensuring the interface remains interactive and functional even during backend initialization delays or failures

### User Profile Management
- **Display name editing functionality** allowing all authenticated users to update their own display name
- **Change Name interface** accessible from user profile/settings area with dialog or inline form
- **Name validation** with 50-character limit and proper input sanitization
- **Real-time name updates** across all interface components including chat, threads, and rankings
- **Success and error messaging** for name change operations
- **Immediate UI refresh** of affected components after successful name change
- **Authentication validation** preventing anonymous users from updating names
- **Profile ownership verification** ensuring users can only modify their own display name

### Weekly Mightiest Empire Event Rank Request System
- Weekly Mightiest Empire Event Rank request submission with full CRUD operations
- **Create new Mightiest Empire Event Rank requests** with rank position preference selection (1-10) and desired hero specification
- **Edit existing pending requests** before admin approval
- **Delete own requests** with confirmation dialog
- Rank position preference selection (1-10)
- Desired hero text field for specifying preferred character/hero
- View personal request status and history

### User Dashboard Interface
- **Guaranteed immediate dashboard rendering** after sign-in without waiting for role resolution, using safe default permissions
- **Create Request button** to submit new weekly Mightiest Empire Event Rank requests
- **Edit Request functionality** for modifying pending requests including desired hero
- **Delete Request functionality** with confirmation dialog for user's own requests
- **Profile settings access** with Change Name functionality
- Form validation and success/error feedback messages
- Real-time status updates after request operations
- **Calculators section** with immediate access to all available calculation tools including JavaScript-enabled custom calculators with comprehensive script support and guaranteed execution with seamless re-execution
- **Chat Page access** for posting public messages with GIF upload support
- **Threads Page access** for participating in guide/FAQ discussions with GIF upload support
- **All Users page access** for viewing all registered users
- **Progressive feature enhancement with seamless upgrades** as role data becomes available without requiring page refresh
- **Immediate default data display** showing safe default values for all dashboard components while actual data loads asynchronously in the background
- **Non-blocking dashboard initialization** ensuring all dashboard components render immediately with default values and progressively enhance as backend data becomes available

### Admin Dashboard
- **Non-blocking admin interface with guaranteed loading** that loads immediately with progressive feature enablement within 2 seconds
- View all pending and processed requests with **user-friendly usernames displayed instead of Principal IDs** (with fallback to Principal ID when profile doesn't exist)
- **Approve or deny user requests** with reasons (Admin and Super User access)
- **Approve or deny role change requests** from users (Admin and Super User access)
- **Manage weekly Mightiest Empire Event Rank assignments (1-10)** with ability to add or remove entries from approved rankings at will (Admin and Super User access)
- **Add or remove entries from approved rankings** including replacing or overriding previously approved users (Admin and Super User access)
- **Three-dot actions menu for rank requests** allowing Admins and Super Users to directly add or remove users from approved ranking list, even if those users did not explicitly request a rank
- User management capabilities (Admin and Super User access)
- Request history and analytics (Admin and Super User access)
- **Admin Mightiest Empire Event Rank request submission** - admins can submit their own rank requests with rank preferences and desired hero
- **All Users page** - sortable table displaying all users with name, role, alliance, approval status, pending role requests, and tracking counters (accessible to all authenticated users, but role modification actions restricted to Super Users only)
- **Delete any user request** capability for admins and super users
- **Calculators section** with immediate access to all available calculation tools including JavaScript-enabled custom calculators with comprehensive script support and guaranteed execution with seamless re-execution
- **Chat moderation tools** - delete inappropriate chat messages including those with GIFs (Admin and Super User access)
- **Thread moderation tools** - close or delete discussion threads including those with GIF content (Admin and Super User access)
- **Translation settings management** - enable/disable auto-translation per language and manage translation cache (Admin and Super User access)
- **Profile settings access** with Change Name functionality for admin's own display name
- **Source code download access** - generate and download complete project packages (Admin and Super User access)
- **Guaranteed immediate loading after authentication** without blocking on role verification, using safe default permissions
- **Immediate default admin interface** displaying safe default values for all admin components while actual data loads asynchronously in the background
- **Progressive admin feature enhancement** that unlocks additional admin capabilities as role verification and data loading completes

### Super User Exclusive Features
- **Non-blocking Super User interface with guaranteed access** providing immediate access to enhanced features within 2 seconds
- **Enhanced HTML Editor tab** for direct HTML content editing with live preview, supporting all content types including calculators and WYSIWYG-compatible pages with comprehensive JavaScript embedding capabilities including inline and external scripts with guaranteed execution and seamless re-execution (Super User only)
- **Comprehensive JavaScript-enabled content creation with full script support** allowing embedding of interactive JavaScript code including inline scripts and external references within custom HTML pages and calculators with guaranteed execution reliability and seamless re-execution across page transitions and language changes (Super User only)
- **Live JavaScript preview with enhanced isolation and full script testing** in AdminHtmlEditor for testing embedded scripts and interactive content before publishing with guaranteed execution of all script types and proper sandbox isolation (Super User only)
- **Advanced sandboxed JavaScript execution with comprehensive script support** ensuring embedded scripts run safely without interfering with application runtime while maintaining execution reliability and seamless re-execution across navigation events and language changes for all script types
- **Markdown/markup language support** in guides and custom page editors with toggle between WYSIWYG (HTML) and Markdown modes with proper live preview
- **Nav Editor tab** for comprehensive navigation management with drag-and-drop reordering, visibility toggling, and page publishing (Super User only)
- **Content Management System** access for guides, FAQ, and rich media (Super User only)
- **Direct User Management Controls** - instantly modify any user's role, approval status, and profile without approval workflows (Super User only)
- **Full moderation powers** - delete chat messages and close/delete threads including GIF content (Super User only)
- **Complete translation system control** - advanced translation settings, cache management, and translation quality controls (Super User only)
- **Profile settings access** with Change Name functionality for super user's own display name
- **Full source code download access** - generate and download complete project packages with all backend code, frontend code, assets, and configurations (Super User only)
- **Progressive feature revelation with immediate base access** as Super User status is confirmed without blocking initial interface access
- **Immediate default Super User interface** providing safe default values for all Super User components while actual permissions and data load asynchronously in the background

### Chat Page with GIF Support
- **Public chat interface** accessible to all authenticated users with proper navigation visibility
- **Mobile-responsive chat interface** with touch-friendly message input and display
- **Post messages with GIF upload support** - users can upload .gif files via message input component
- **Animated GIF display** - uploaded GIFs display inline within chat messages using `<img>` tags with autoplay enabled
- **File preview thumbnails** - GIF preview appears before sending message
- **Message history** displaying all previous chat messages in chronological order including GIF content
- **Username display** showing user profiles instead of Principal IDs with updated display names
- **Moderation controls** for Admins and Super Users to delete inappropriate messages including those with GIFs
- **Real-time message updates** for active chat participation
- **Message validation** and character limits for appropriate content
- **Timestamp formatting** for clear message chronology
- **Responsive chat interface** for mobile and desktop usage with proper GIF display scaling
- **Consistent navigation access** from main navigation menu for all authenticated users
- **Automatic message translation** based on user's selected language with translation indicators
- **GIF translation compatibility** - translation interface respects GIF content without breaking display
- **Real-time display name updates** in chat messages when users change their names

### Threads Page with GIF Support
- **Discussion threads interface** for FAQ and Guide-related conversations with proper navigation visibility
- **Mobile-responsive thread interface** with touch-friendly interaction controls
- **Create new threads** with title and content for questions or discussions
- **Thread listing** showing all active threads with titles, creators, and reply counts
- **Reply functionality with GIF upload support** - users can upload .gif files via reply input component
- **Animated GIF display in replies** - uploaded GIFs display inline within thread replies using `<img>` tags with autoplay enabled
- **File preview thumbnails for replies** - GIF preview appears before posting reply
- **Username display** in threads and replies instead of Principal IDs with updated display names
- **Timestamp display** for threads and replies
- **Thread moderation** - Admins and Super Users can close or delete threads including those with GIF content
- **Reply moderation** - Admins and Super Users can delete individual replies including those with GIFs
- **Thread status indicators** showing open/closed status
- **Search and filtering** capabilities for finding relevant threads
- **Thread categorization** related to guides and FAQ topics
- **Consistent navigation access** from main navigation menu for all authenticated users
- **Automatic thread and reply translation** based on user's selected language with translation indicators
- **GIF moderation compatibility** - moderation tools work properly with GIF content without breaking mobile layouts
- **Real-time display name updates** in thread discussions when users change their names

### All Users Management Page
- **Non-blocking user management interface with guaranteed loading** providing immediate table rendering within 2 seconds
- **Sortable table interface** displaying all registered users
- **User information columns**: Username, Role, Alliance (KNY/DXR), Approval Status, Pending Role Requests, Missed BOD (90-day counter), Missed Wonder (90-day counter), Got Zeroed During Event (90-day counter)
- **Universal access** - accessible to all authenticated users (guest, user, admin, super user) for viewing user information
- **Role modification restrictions** - role modification actions (changing user roles, approvals, or assigning privileges) exclusively restricted to Super Users only
- **User tracking counter management** - Admins and Super Users can increment/decrement the three tracking counters (Missed BOD, Missed Wonder, Got Zeroed During Event) using input fields or increment/decrement buttons
- **Filtering and search capabilities** for user management
- **Role request approval interface** for Admins and Super Users to approve pending role change requests
- **Direct user modification controls** for Super Users including instant role promotion/demotion, approval status changes, and profile updates (Super User only)
- **Real-time updates** when user data changes including display name changes
- **Instant user status control** - Super Users can promote, demote, approve, or reject any user directly from the management interface
- **Guaranteed immediate loading** without blocking on role verification, using safe default permissions
- **Immediate default user table** displaying safe default values for all user management components while actual user data loads asynchronously in the background

### Navigation Management System (Super User Only)
- **Non-blocking Nav Editor with guaranteed access** providing immediate interface availability within 2 seconds
- **Nav Editor tab** in admin dashboard for complete navigation control
- **Drag-and-drop reordering** of existing navigation links with position controls
- **Rename navigation links** with custom text labels
- **Group links into dropdown menus** with nested organization
- **Toggle visibility** for individual navigation items (show/hide)
- **Add Page to Nav feature** - directly add any HTML Editor created page to navigation
- **Chat and Threads navigation integration** - add Chat Page and Threads Page to navigation menu with proper mobile responsiveness
- **Real-time navigation updates** - changes immediately reflect in app header with mobile-friendly layout
- **Save and reset options** for navigation configuration management
- **Sortable list interface** with clear visual feedback for navigation structure
- **Persistent navigation storage** - configuration survives sessions and redeploys
- **Guaranteed immediate functionality** without blocking on role verification, using safe default permissions
- **Mobile navigation optimization** ensuring Chat and Threads pages are accessible on all screen sizes
- **Navigation item translation** - automatically translate custom navigation labels based on user's selected language
- **Enhanced navigation-page synchronization** ensuring all navigation links properly connect to their associated content pages with functional routing and immediate availability
- **Instant editor synchronization with cache invalidation** - navigation changes from HTML editor immediately reflect in navigation menu without delays and with proper cache refresh

### Enhanced Content Management System (Super User Only)
- **Non-blocking content management with guaranteed access** providing immediate editor access within 2 seconds
- Create, edit, and delete guide entries with rich text WYSIWYG editor
- **Comprehensive JavaScript embedding capabilities with full script support** allowing Super Users to embed interactive JavaScript code including inline scripts and external references within custom HTML pages and calculators with guaranteed execution reliability and seamless re-execution across page transitions, navigation events, and language changes (Super User only)
- **Live JavaScript preview with enhanced isolation and comprehensive script testing** in AdminHtmlEditor for testing embedded scripts before publishing with guaranteed execution of all script types, proper sandbox isolation, and simulation of navigation and language change events (Super User only)
- **Advanced sandboxed JavaScript execution with full script support** ensuring embedded scripts run safely without interfering with application runtime while maintaining execution reliability and seamless re-execution across navigation events, language changes, and page transitions for all script types
- **Automatic JavaScript execution with comprehensive navigation and translation awareness** ensuring all embedded JavaScript runs immediately when custom pages are opened, refreshed, accessed via navigation, or when language changes occur without user interaction, with proper re-execution support for all script types
- **Comprehensive JavaScript error handling with full script support** with visible user feedback when script execution fails, automatic recovery mechanisms, and proper cleanup during page transitions and language changes for all script types
- **Markdown/markup language rendering support** with toggle between WYSIWYG (HTML) and Markdown modes
- **Live preview functionality** for both HTML and Markdown content with real-time rendering including JavaScript execution and comprehensive re-execution testing for all script types
- **Mode switching capability** allowing users to toggle between HTML and Markdown editing modes seamlessly
- Upload and manage images for guide content using blob storage
- Categorize entries (FAQ, Guide, etc.)
- Language selection for multilingual content
- Preview functionality for guide entries with JavaScript execution support and comprehensive re-execution testing for all script types
- **Extended HTML editing mode** supporting all page types including calculators, guides, FAQ, and custom content pages with comprehensive JavaScript embedding including inline and external scripts with guaranteed execution and seamless re-execution
- **Universal page editing** - super users can modify any WYSIWYG-compatible page content through the HTML editor interface
- **Calculator page editing** - modify calculator page layouts, descriptions, and styling while preserving calculation functionality, with comprehensive JavaScript enhancement capabilities including inline and external scripts with guaranteed execution and seamless re-execution
- **Enhanced content synchronization system** to detect and preserve user-modified content during deployments with improved change tracking
- **Advanced version control integration** to prevent overwriting of super user customizations with conflict resolution
- **Page creation with immediate navigation integration and cache invalidation** - newly created pages automatically become available for navigation linking without manual refresh and with proper cache management
- **Real-time page availability with enhanced routing** ensuring created pages are instantly accessible through proper routing with comprehensive error handling
- **Instant synchronization with robust cache management** - HTML editor changes immediately reflect in navigation and page routing without delays and with intelligent cache invalidation

### Content Synchronization System
- **Pre-deployment content scanning** to identify user-modified pages and content
- **Automatic backup creation** of existing customized content before updates
- **Merge conflict detection** for content that has been modified both by users and system updates
- **Selective content preservation** during deployment processes
- **Change tracking** for all HTML editor modifications with timestamps and super user identification
- **Rollback capabilities** for content changes when needed

### Calculators Section
- **Guaranteed immediate calculator access** without blocking on role verification, available to all users within 2 seconds
- **Damage Calculator** - calculate attack damage based on various game parameters including troop types, equipment bonuses, and combat modifiers
- **Experience Calculator** - determine experience points needed for level progression and time estimates
- **Gear Calculator** - calculate equipment upgrade costs, materials needed, and stat improvements
- **Troop Calculator** - estimate troop training costs, time requirements, and resource consumption
- **Resource Calculator** - calculate resource production rates, storage capacity, and upgrade requirements
- **Battle Calculator** - simulate battle outcomes based on troop compositions and equipment
- **Construction Calculator** - estimate building upgrade costs and time requirements
- **Research Calculator** - calculate technology research costs and prerequisites
- **Comprehensive JavaScript-enabled custom calculators with full script support** created by Super Users through HTML editor with embedded interactive logic including inline and external scripts, guaranteed execution reliability, and seamless re-execution across page transitions, navigation events, and language changes
- **Interactive calculator interfaces with comprehensive navigation and translation persistence** with JavaScript-powered dynamic updates and real-time calculations with guaranteed execution and seamless re-execution support for all script types
- **Automatic JavaScript execution with comprehensive navigation and translation awareness** ensuring all calculator JavaScript runs immediately when pages are opened, refreshed, accessed via navigation, or when language changes occur with proper re-execution support for all script types
- All calculators feature input validation, real-time calculations, and formatted result displays
- **Public Calculators Overview** - accessible from main navigation showing all available calculators with descriptions
- **Super user-editable calculator pages** - modify calculator page content, styling, and descriptions through HTML editor with comprehensive JavaScript embedding capabilities including inline and external scripts with guaranteed execution and seamless re-execution
- Calculators integrated into both user and admin dashboards with consistent UI theme
- All calculations performed client-side with no external dependencies
- **Guaranteed immediate functionality** without UI blocking or loading issues
- **Calculator interface translation** - all labels, descriptions, and result displays automatically translate based on user's selected language

### Weekly Management System
- Automatic weekly reset of all requests every Monday
- Clear separation between current week and previous weeks
- Archive system for historical data

### Public Display
- Final approved weekly Mightiest Empire Event Ranks (1-10) with assigned users
- **Public Weekly Mightiest Empire Event Rankings page** - accessible to all users showing current week's approved rankings with user names, selected heroes, and rank positions
- Dynamic guides section displaying formatted content with embedded images and JavaScript-powered interactive elements with comprehensive script support, guaranteed execution, and seamless re-execution
- Real-time updates of approved assignments
- **Proper rendering of HTML content** in Guides and FAQ sections with comprehensive JavaScript execution support including inline and external scripts, guaranteed execution reliability, and seamless re-execution across navigation and language changes
- **Public Calculators page** - accessible to all users with overview of available calculation tools including JavaScript-enabled custom calculators with comprehensive script support, guaranteed execution, and seamless re-execution
- **Enhanced dynamic navigation menu** reflecting super user-configured structure and visibility settings including Chat and Threads pages with mobile-responsive layout and robust routing
- **Username display consistency** - all public displays show usernames from user profiles instead of Principal IDs with updated display names
- **Automatic content translation** - all public content automatically translates based on user's selected language while respecting manually created multilingual content
- **Real-time display name updates** across all public displays when users change their names
- **Robust custom HTML page display** with enhanced content loading, comprehensive error handling, fallback mechanisms, comprehensive JavaScript execution support including inline and external scripts with guaranteed execution reliability and seamless re-execution, and clear "Page Not Found" messaging for public access
- **Enhanced CustomPageView integration** - all custom navigation links properly load their corresponding content pages using the CustomPageView component with improved error handling, retry logic, comprehensive JavaScript execution capabilities including inline and external scripts with guaranteed execution reliability and seamless re-execution across navigation events and language changes

### Performance Requirements
- Support for 300+ concurrent users
- Efficient data handling and caching
- Responsive design for mobile and desktop with proper navigation spacing and touch-friendly controls
- Fast client-side calculations for all calculator tools including JavaScript-enabled custom calculators with comprehensive script support, guaranteed execution, and seamless re-execution
- **Efficient JavaScript execution with comprehensive script support** with performance monitoring and timeout limits to prevent resource exhaustion while ensuring execution reliability and seamless re-execution across navigation events and language changes for all script types
- **Guaranteed JavaScript execution reliability with comprehensive script support** ensuring all embedded scripts including inline and external references run consistently across page loads, refreshes, navigation events, page transitions, and language changes
- **Efficient content synchronization** with minimal deployment impact
- **Guaranteed non-blocking frontend initialization** with immediate UI rendering within 2 seconds maximum
- **Complete elimination of API blocking patterns** through asynchronous role resolution with timeout enforcement
- **Automatic Super User initialization** when no Super User exists in system
- **Mandatory fallback role assignment** for seamless user experience with 2-second maximum assignment time
- **Progressive enhancement with immediate base functionality** of UI features as backend data becomes available without blocking initial access
- **Guaranteed immediate dashboard access** after authentication without role verification delays, using safe default permissions
- **Smooth user experience guarantee** with instant UI responsiveness and maximum 2-second loading states
- **Real-time chat message loading** with efficient message retrieval including GIF content
- **Thread discussion performance** with optimized reply loading including GIF content
- **Mobile-optimized navigation performance** with proper responsive layout handling
- **Efficient translation caching** to minimize API calls and improve response times
- **Non-blocking translation loading** that displays content immediately while translations load in background
- **Efficient GIF handling** with proper file size validation and mobile-optimized display scaling
- **Fast display name updates** across all interface components without performance degradation
- **Enhanced custom page routing performance** with intelligent content loading, advanced prefetching, smart caching, and optimized navigation-linked pages
- **Robust page content retrieval with retry mechanisms** including proper loading states, comprehensive timeout handling, fallback logic, and enhanced error handling for custom HTML pages
- **Advanced performance optimization** with intelligent page content prefetching for linked pages, smart cache invalidation, and seamless transitions between custom content pages
- **Optimized TanStack Router performance** ensuring reliable, fast navigation between static and dynamic routes with enhanced error recovery and cache management
- **Immediate default data rendering** ensuring all interface components display safe default values instantly while actual data loads asynchronously in the background
- **Non-blocking initialization performance** guaranteeing all UI components render within 2 seconds using default values with progressive enhancement as backend data becomes available
- **Efficient source code package generation** with optimized compression and memory usage for large codebases
- **Concurrent download support** allowing multiple users to generate and download source packages simultaneously without performance degradation

## Deployment Configuration
- Production base URL: https://aoem-server35-dd0.caffeine.xyz/
- All internal links, API base paths, metadata, and footer references must use the correct domain
- Application content language: English
- **Content preservation protocols** during deployment processes
- **Automatic Super User initialization** for deployments with no existing Super User
- **Guaranteed non-blocking initialization sequence** that ensures immediate UI availability within 2 seconds
- **Enhanced deployment readiness optimization** ensuring new application builds are immediately accessible after deployment completion without navigation delays or accessibility issues

## Backend Data Storage
- User profiles with alliance membership (KNY/DXR), usernames, **role assignments** (User/Admin/Super User), **language preferences**, and **tracking counters** (Missed BOD 90-day counter, Missed Wonder 90-day counter, Got Zeroed During Event 90-day counter)
- **Role change requests** with approval status tracking and pending request management
- Weekly Mightiest Empire Event Rank requests with status tracking and **desired hero field** (from users, admins, and super users)
- Approved Mightiest Empire Event Rank assignments and schedules with hero selections
- Content pages and translations with rich media support and **language field** for multilingual content
- **Enhanced HTML content pages** with proper formatting and structure, including calculator pages and comprehensive JavaScript-enabled interactive content with execution metadata and re-execution support for all script types
- **Navigation configuration data** including link order, labels, groupings, visibility settings, and custom page associations
- **Content modification tracking** with timestamps, super user identification, and change history
- **Content synchronization metadata** for deployment preservation
- Image and GIF blob storage for guide content and chat/thread messages
- **Role-based permissions and access control data**
- Historical request data
- **All users data** for management interface with role request tracking and user tracking counters
- **Super User existence tracking** for automatic initialization logic
- **Chat messages** with sender information, message content, timestamps, moderation status, and GIF blob references
- **Discussion threads** with titles, content, creator information, timestamps, and status (open/closed)
- **Thread replies** with content, sender information, timestamps, moderation status, and GIF blob references
- **Translation cache data** storing frequently translated text with source and target languages
- **Translation settings** including per-language auto-translation toggles and admin preferences
- **Language usage analytics** tracking translation frequency and user language preferences
- **Enhanced custom HTML page content** with proper page identifiers, robust routing information, content synchronization metadata, page availability tracking, cache invalidation data, and comprehensive JavaScript execution metadata with re-execution support for all script types
- **Default system data** including safe default values for roles, profiles, and permissions to support immediate UI rendering without backend dependencies
- **Source code package metadata** including package generation timestamps, download tracking, and access logs
- **Download authentication tokens** with expiration times and user access permissions

## Backend Operations
- **Guaranteed non-blocking app initialization** with immediate response capabilities regardless of role resolution status, with maximum 2-second response time
- **Automatic Super User detection and assignment with immediate activation** when no Super User exists in system, without approval workflows and with instant role activation
- **Mandatory fallback role assignment operations with timeout enforcement** that provide temporary #user role for new or unapproved accounts within 2 seconds maximum
- **Synchronized backend call handling with timeout enforcement** for `getCallerUserRole`, `isCallerApproved`, and `getCallerCustomRole` with 5-second maximum timeout and guaranteed fallback mechanisms
- **Enhanced user authentication and authorization with immediate access** including Internet Identity integration and immediate dashboard access using safe default permissions
- **Non-blocking role detection with guaranteed timeout** that allows UI rendering while role queries execute asynchronously with maximum 5-second timeout
- **Graceful backend call degradation with guaranteed fallback** when role verification fails or times out, providing safe default permissions
- **Progressive role enhancement operations with seamless upgrades** that unlock additional features once role data is resolved without blocking initial UI access
- **Stable role assignment and approval workflows** for user role change requests without blocking UI
- **Role request approval operations** - Admins and Super Users can approve/deny pending role change requests
- **Direct user modification operations** - Super Users can instantly update any user's role, approval status, and profile without approval workflows
- **User tracking counter operations** - Admins and Super Users can increment/decrement user tracking counters (Missed BOD, Missed Wonder, Got Zeroed During Event)
- **Automatic Super User assignment with immediate activation** when system has no existing Super User, with immediate approval status and admin role activation
- **Username resolution operations** for displaying user names instead of Principal IDs across all interfaces with fallback to Principal ID
- **Display name update operations** - authenticated users can update their own display name with proper validation and real-time UI updates
- **Name change validation** - prevent anonymous updates, restrict to caller's own profile, and enforce 50-character limit
- **Real-time name synchronization** across all interface components including chat, threads, and rankings
- **Enhanced profile data operations with bulletproof fallback handling** - all profile-related queries return default empty objects when data is unavailable, with maximum 3 retry attempts and 5-second timeout handling
- **Profile initialization with comprehensive graceful degradation** - profile setup operations continue even when user data is temporarily unavailable, using meaningful placeholder values
- **Non-blocking profile query operations with strict timeout enforcement** - profile-related backend calls implement maximum 3 retry attempts and 5-second timeout with guaranteed fallback data to prevent infinite loading states
- **Profile data validation with comprehensive fallback mechanisms** - corrupted or incomplete profile data triggers fallback to safe default user state rather than blocking UI
- **Asynchronous profile enhancement operations with seamless updates** - profile data loads progressively without blocking initial UI rendering or user interaction
- **Fault-tolerant profile and role loading operations** with comprehensive timeout handling and guaranteed fallback responses to prevent indefinite loading screens
- **Enhanced sign-in stability operations with guaranteed non-reversion** - backend authentication operations prevent reversion to "Loading Data" state after successful login by implementing comprehensive timeout handling and guaranteed fallback role assignment
- **Bulletproof login initialization operations** - backend operations prevent hanging states during sign-in through comprehensive timeout handling and guaranteed fallback role assignment within 2 seconds
- **Deployment readiness backend optimization** - backend operations ensure new application builds are immediately accessible after deployment completion without navigation delays or accessibility issues
- **Immediate Mightiest Empire Event Rank request operations** for all user roles with desired hero field
- **Request deletion functionality** - users can delete their own requests, admins and super users can delete any request
- **Non-blocking admin approval/denial workflows** for Mightiest Empire Event Rank requests
- **Add/remove approved ranking entries** - Admins and Super Users can add or remove entries from approved rankings at will, including replacing or overriding previously approved users, with direct user addition/removal from three-dot actions menu
- **Universal all users data retrieval** for management interface accessible to all authenticated users with role-based access control for modification actions, role request tracking, and user tracking counters within 2 seconds
- **Role request management operations** - track, approve, and deny user role change requests
- **Restricted user status updates** - Super Users only can promote, demote, approve, or reject users directly through backend operations
- Automatic weekly reset scheduling with proper state management
- **Non-blocking content management with guaranteed access** providing Super User-only access for all page types including calculators within 2 seconds
- **Universal page content updates** via extended createContentPage and updateContentPage endpoints (Super User only)
- **Enhanced content synchronization operations** including change detection, backup creation, and merge conflict resolution with improved tracking
- **Pre-deployment content scanning** and preservation workflows
- **Navigation configuration management** - save, retrieve, and update navigation structure and settings (Super User only)
- **Dynamic navigation data serving** for real-time header updates
- Translation handling for multilingual content (Super User managed)
- **GIF blob storage operations** for chat messages and thread replies with proper file validation and size limits
- **Real-time data updates** for displays with proper state synchronization
- **Safe HTML content rendering** and validation for all page types with comprehensive JavaScript execution support for all script types
- **Secure request deletion** with proper authorization checks (request owner, admin, or super user only)
- **Public Mightiest Empire Event Rankings data retrieval** with user names and hero selections for current week approved requests
- **Role-based permission enforcement** across all backend operations with Super User override capabilities for content editing, navigation management, and comprehensive JavaScript embedding with full script support and seamless re-execution
- **Comprehensive error handling with guaranteed fallback responses** providing safe defaults when operations fail
- **Guaranteed immediate initialization data delivery** without blocking on role verification, using safe default permissions
- **Super User existence detection with immediate assignment** and automatic assignment for first deployment scenarios
- **Chat message operations with GIF support** - create, retrieve, and delete chat messages with GIF blob handling and proper authentication and moderation controls
- **Thread management operations** - create, retrieve, close, and delete discussion threads with role-based permissions
- **Reply management operations with GIF support** - create, retrieve, and delete thread replies with GIF blob handling and proper user authentication
- **Moderation operations for GIF content** - Admins and Super Users can delete chat messages and manage thread status including GIF content (open/close/delete)
- **Real-time message retrieval with GIF support** for chat and thread interfaces with efficient data loading including GIF blob references
- **Username resolution for chat and threads** - display user profiles instead of Principal IDs in all communication features with updated display names
- **Translation cache operations** - store, retrieve, and manage cached translations with expiration handling
- **Translation settings management** - save and retrieve per-language auto-translation preferences and admin controls
- **Automatic text translation with guaranteed functionality** using built-in translation services with caching and error handling
- **Language preference storage** - save and retrieve user language preferences with session persistence
- **Translation analytics operations** - track translation usage, popular languages, and system performance metrics
- **Multilingual content respect** - serve manually created content in specified languages without auto-translation
- **Translation batch processing** for efficient handling of multiple text elements
- **Translation fallback operations** when translation services are unavailable or fail
- **Robust custom HTML page content operations with guaranteed functionality** - create, retrieve, update, and delete custom HTML pages with enhanced routing integration, immediate availability, and comprehensive error handling
- **Enhanced page content retrieval with comprehensive error handling** - `getContentPage` operations with comprehensive fallback handling, retry mechanisms, timeout management, and structured error responses for missing, deleted, or corrupted pages
- **Advanced navigation-page synchronization operations** ensuring navigation links properly connect to their associated content pages with TanStack Router compatibility and immediate cache invalidation
- **Comprehensive page availability validation and error handling** - verify page existence, content integrity, and routing compatibility before serving to frontend with detailed error messaging and fallback content
- **Intelligent content loading optimization with advanced caching** - efficient retrieval for frequently accessed custom pages with smart prefetching capabilities, cache invalidation strategies, and performance monitoring
- **Enhanced page routing data management with TanStack Router integration** - maintain proper URL-to-content mapping for all custom HTML pages with dynamic route handling, parameter validation, and error recovery
- **Advanced error page content serving** - provide structured "Page Not Found" content with navigation options, suggested alternatives, and recovery mechanisms for missing pages
- **Real-time page creation integration with instant availability and cache management** - immediately make newly created pages available for navigation and routing without delays and with intelligent cache invalidation
- **Enhanced editor synchronization operations with cache invalidation** - ensure HTML editor changes immediately reflect in navigation and routing systems with proper cache management and content refresh
- **Advanced page content prefetching operations** - intelligent prefetching of linked pages with performance optimization, cache warming, and improved user experience for smoother transitions
- **Comprehensive cache invalidation and management** - proper cache handling for updated content pages with intelligent refresh strategies, performance monitoring, and automatic cache cleanup
- **Automatic page type translation operations** - ensure all page types including custom HTML and Markdown pages automatically translate to the globally selected language without requiring manual language selection during creation
- **Default data provision operations** - provide safe default values for all data types including roles, profiles, permissions, and content to support immediate UI rendering without backend dependencies
- **Immediate fallback response operations** - guarantee immediate responses with safe default data when backend services are delayed, unavailable, or experiencing issues
- **System initialization operations with default data** - initialize system with appropriate default values for all components to ensure immediate UI functionality regardless of backend status
- **Progressive data enhancement operations** - update frontend with actual backend data once available while maintaining full functionality with defaults
- **Comprehensive timeout and fallback handling** - implement strict timeout limits and guaranteed fallback responses for all backend operations to prevent UI blocking
- **Source code package generation operations** - compile complete project packages containing all backend Motoko code, frontend React/TypeScript code, configuration files, and assets with proper organization and compression
- **Secure download link generation operations** - create time-limited, authenticated download URLs for project packages with proper access control and expiration handling
- **Package integrity verification operations** - generate checksums and validation data to ensure complete and uncorrupted downloads
- **Download tracking and logging operations** - maintain audit trails and usage monitoring of source code access with comprehensive logging
- **Automatic cleanup operations** - remove temporary package files and expired download links with scheduled cleanup processes
- **Role-based download authorization operations** - verify user permissions before allowing source code package generation and download access
- **Package content validation operations** - ensure all necessary files, dependencies, and configurations are included in downloadable packages
- **Download progress tracking operations** - provide file size reporting and transfer status for download operations
- **Concurrent package generation support** - handle multiple simultaneous package generation requests without performance degradation
- **Memory-efficient package creation operations** - optimize package generation for large codebases without excessive memory usage
