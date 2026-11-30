export type Language = 'en' | 'ta';

export const TRANSLATIONS = {
  en: {
    brandName: 'OliVagai',
    brandTamil: 'ஒலிவகை',
    tagline: 'Your Business. Your Voice. Your Intelligence.',
    brandDirection: 'Timeless Indian Heritage, Spoken Clearly.',
    shopName: 'Kaveri Provision Store',
    shopLocation: 'Mylapore, Chennai',
    shopIdentityFull: 'Kaveri Provision Store · Mylapore, Chennai',
    demoFooterLine: 'Frontend Demo · Local State & localStorage Persistence',

    // Navigation & Common Controls
    navHome: 'Home',
    navFeatures: 'Features',
    navHowItWorks: 'How It Works',
    navAbout: 'About',
    navLogin: 'Login',
    navGetStarted: 'Get Started',
    navDashboard: 'Dashboard',
    navVoice: 'Voice Assistant',
    navInventory: 'Inventory',
    navCustomers: 'Customers',
    navTransactions: 'Transactions',
    navIntelligence: 'Business Insights',
    navCustomerOverview: 'My Dashboard',
    navCustomerBills: 'My Receipts',
    navCustomerCredit: 'Credit & Payments',
    navQuickBilling: 'Quick Billing',
    switchRole: 'Switch Role',
    guidedTour: 'Guided Tour',
    backBtn: 'Back',
    backToHome: 'Home',
    notifications: 'Alerts',
    clearAll: 'Clear',
    markRead: 'Mark read',
    markAllRead: 'Mark all read',
    unreadLabel: 'Unread',
    noAlerts: 'All caught up. No new store alerts.',
    resetDemo: 'Reset Demo Data',
    signOut: 'Logout',
    cancel: 'Cancel',
    save: 'Save',
    close: 'Close',
    printReceipt: 'Print Receipt',
    downloadReceipt: 'Save Receipt',
    walkInCustomer: 'Walk-in Customer',
    viewFullReceipt: 'Full Receipt',
    productDetailsTitle: 'Product Details',
    receiptDetailsTitle: 'Receipt Details',
    backToInventory: 'Back to Inventory',
    backToBilling: 'Back to Quick Billing',
    backToTransactions: 'Back to Transactions',
    stockHistoryTitle: 'Stock Adjustment History',
    adjustStockBtn: 'Update Stock',
    editProductBtn: 'Edit Product',

    // Profile & Account Settings
    profileSettings: 'Account Settings',
    accountSettingsSubtitle: 'Update your local demo workspace profile.',
    languagePreference: 'Language Preference',
    restartGuidedTour: 'Restart Guided Tour',
    switchWorkspace: 'Switch Workspace',
    currentWorkspace: 'Current Workspace',
    activeRoleLabel: 'Active Role',
    accountSavedNotice: 'Account settings saved locally.',

    // Guided Tour Controls
    tourPrevious: 'Previous',
    tourNext: 'Next',
    tourFinish: 'Finish',
    tourSkip: 'Skip Tour',
    tourClose: 'Close Tour',
    tourCompletedTitle: 'Tour Completed',
    tourCompletedDesc: 'You are ready to run daily operations smoothly in OliVagai. Reopen Guided Tour anytime from the header or profile menu.',
    tourDoneBtn: 'Explore Workspace',

    // Landing Page
    heroEyebrow: 'A VOICE-FIRST BUSINESS COMPANION',
    heroHeadline: 'Your Business. Your Voice. Your Intelligence.',
    heroSub:
      'OliVagai helps India’s kirana stores and neighbourhood shop owners manage daily sales, stock shelves, customer credit, and bills simply by speaking naturally.',
    heroPrimaryCta: 'Get Started',
    heroSecondaryCta: 'Explore Features',
    heroTrust: "Made for India's neighbourhood businesses.",

    problemEyebrow: 'THE EVERYDAY CHALLENGE',
    problemHeading: 'Running a shop is already a full-time job.',
    problem1Title: 'Busy shop owners',
    problem1Desc: 'Serving morning milk and evening rice rushes leaves no quiet time for software forms.',
    problem2Title: 'Manual record keeping',
    problem2Desc: 'Handwritten slips and scattered diaries make daily totals and GST summaries tedious.',
    problem3Title: 'Stock uncertainty',
    problem3Desc: 'Fast-moving staples run out unexpectedly before wholesale orders are placed.',
    problem4Title: 'Difficulty tracking customer credit',
    problem4Desc: 'Regular household khata balances and partial repayments are easy to misplace.',

    solutionEyebrow: 'THE OLIVAGAI SOLUTION',
    solutionHeading: 'Meet your new business companion.',
    solutionDesc:
      'Speak naturally at the counter in Tamil or English. OliVagai turns everyday store conversations into tidy sales records, updated stock counts, and clear customer ledgers.',
    tryLiveVoice: 'Open Voice Assistant',
    openFullDashboard: 'Open Dashboard',

    featuresEyebrow: 'CORE CAPABILITIES',
    featuresHeading: 'Thoughtful tools built for neighbourhood trade.',
    feat1Title: 'Voice-first interaction',
    feat1Desc: 'Speak items sold or stock deliveries naturally without slowing down the counter.',
    feat2Title: 'Smart inventory',
    feat2Desc: 'Track rice, oil, milk, and staples with low-stock warnings and restock suggestions.',
    feat3Title: 'Customer ledger',
    feat3Desc: 'Maintain trusted household credit accounts and record partial cash or UPI repayments.',
    feat4Title: 'Quick billing',
    feat4Desc: 'Ring up multi-item bills in seconds and print 58mm monochrome thermal receipts.',
    feat5Title: 'Business insights',
    feat5Desc: 'Review weekly revenue trends, top-selling staples, and GST billing summaries.',
    feat6Title: 'Festival demand suggestions',
    feat6Desc: 'Prepare ahead of Karthigai, Pongal, and local temple seasons with sample trends.',

    howEyebrow: 'HOW IT WORKS',
    howHeading: 'Four simple steps from counter speech to clarity.',
    how1Title: 'Speak',
    how1Desc: 'Say what happened at the shop in English or Tamil.',
    how2Title: 'Understand',
    how2Desc: 'OliVagai matches products, quantities, rupees, and regular customers.',
    how3Title: 'Organise',
    how3Desc: 'Bills, stock levels, and khata balances update together automatically.',
    how4Title: 'Act',
    how4Desc: 'Restock low shelves early and follow up calmly on pending credit.',

    finalCtaHeading: 'Your shop deserves a smarter way to grow.',
    finalCtaPrimary: 'Get Started',
    finalCtaSecondary: 'Select Store Role',
    footerDesc:
      'A voice-first business companion crafted for India’s kirana stores and neighbourhood retailers.',
    copyrightText: '© 2026 OliVagai (ஒலிவகை). All rights reserved.',

    // Authentication (Login, Sign Up, Forgot Password)
    authDemoNotice:
      'Accounts are secured by Firebase Authentication. Dashboards still show clearly labelled sample data until your store’s records are connected.',
    loginTitle: 'Sign in to OliVagai',
    loginSubtitle: 'Log in with your email and password.',
    emailLabel: 'Email Address',
    emailPlaceholder: 'you@example.com',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter your password',
    showPassword: 'Show',
    hidePassword: 'Hide',
    rememberMe: 'Remember this device',
    forgotPasswordLink: 'Forgot password?',
    loginButton: 'Login',
    loggingIn: 'Signing in…',
    quickDemoAccess: 'Quick Demo Access',
    noAccountPrompt: 'New to OliVagai?',
    createAccountLink: 'Create a Store Account',
    errInvalidEmail: 'Please enter a valid email address.',
    errPasswordShort: 'Password must be at least 6 characters.',

    signupTitle: 'Create Your OliVagai Account',
    signupSubtitle: 'Choose how you will use OliVagai.',
    fullNameLabel: 'Full Name',
    fullNamePlaceholder: 'Sundararajan Iyer',
    storeNameLabel: 'Store Name',
    storeNamePlaceholder: 'Kaveri Provision Store',
    phoneLabel: 'Phone Number',
    phonePlaceholder: '+91 98400 11223',
    confirmPasswordLabel: 'Confirm Password',
    termsAccept: 'I understand this is a local frontend demo with localStorage persistence.',
    createAccountBtn: 'Create Account',
    creatingAccount: 'Creating workspace…',
    alreadyAccountPrompt: 'Already have a demo account?',
    backToLoginLink: 'Back to Login',
    errRequiredName: 'Please enter your full name and store name.',
    errPhoneInvalid: 'Please enter a valid 10-digit phone number.',
    errPasswordMismatch: 'Passwords do not match.',
    errAcceptTerms: 'Please accept the terms checkbox to continue.',
    errEmailTaken: 'An account with this email already exists. Please log in instead.',
    errAccountNotFound: 'No account found for this email. Create an account first.',
    errRoleNotAllowed: 'This account type cannot be created from public signup.',
    errChooseAccountType: 'Please choose an account type to continue.',
    errInvalidCredentials: 'Incorrect email or password.',
    errWeakPassword: 'Use at least 8 characters, including a letter and a number.',
    errNetwork: 'Network problem. Check your connection and try again.',
    errTooManyRequests: 'Too many attempts. Please wait a few minutes and try again.',
    errPermissionDenied: 'You do not have permission to do that.',
    errInvalidInvitation: 'This invitation code is not valid. Ask your store owner for a new one.',
    errStoreRequired: 'Please choose your store.',
    errStoreMismatch: 'The store name does not match the store this invitation belongs to.',
    errConfigMissing: 'The app is not connected to its backend yet. Please contact the administrator.',
    errSessionExpired: 'Your session expired. Please log in again.',
    errAccountPending: 'Your account is waiting for the store owner to approve it. You can log in once it is approved.',
    errAccountSuspended: 'This account is not active. Please contact your store owner.',
    errProfileMissing: 'We could not find a profile for this account. Please contact your store owner.',
    errRegistrationFailed: 'We could not create your account. Nothing was saved. Please try again.',
    errUnknownAuth: 'Something went wrong. Please try again.',
    errInviteRequired: 'Enter the store invitation code your owner gave you.',
    selectStoreLabel: 'Store',
    selectStorePlaceholder: 'Choose your store',
    storesLoading: 'Loading stores…',
    storesUnavailable: 'No stores are available to join yet.',
    authLoading: 'Checking your session…',
    resetSentNotice: 'If an account exists for this email, a reset link has been sent.',
    sampleDataBanner: 'Sample data: these figures are not from your store’s live records yet.',

    // Signup flow
    signupStaffDesc: 'Join a store team and manage everyday shop operations.',
    signupCustomerDesc: 'Access your personal shopping and store account.',
    signupStaffFeat1: 'Quick Billing',
    signupStaffFeat2: 'Voice Sales Entry',
    signupStaffFeat3: 'Inventory Lookup',
    signupStaffFeat4: 'Stock Adjustments',
    signupStaffFeat5: 'Customer Credit Lookup',
    signupCustomerFeat1: 'Purchase History',
    signupCustomerFeat2: 'Outstanding Credit',
    signupCustomerFeat3: 'Repayment History',
    signupCustomerFeat4: 'Digital Receipts',
    signupCustomerFeat5: 'Loyalty Points and Rewards',
    signupSelected: 'Selected',
    signupContinue: 'Continue',
    signupBackToType: 'Back to account type',
    signupStaffFormTitle: 'Shop Staff Registration',
    signupCustomerFormTitle: 'Customer Registration',
    signupOwnerNote: 'Shop Owner accounts are set up by the store administrator and sign in from the login page.',
    optionalTag: '(optional)',
    storeInviteCodeLabel: 'Store Invitation Code',
    storeNameCheckHint: 'Must match the store that issued your invitation.',
    storeInviteCodePlaceholder: 'e.g. KAVERI-2026',
    customerIdPlaceholder: 'e.g. CUST-1042',
    signupSuccessTitle: 'Account created',
    signupSuccessStaff: 'Your request was sent. The store owner must approve your account before you can log in to the Staff Dashboard.',
    signupSuccessCustomer: 'Your account is ready. Log in with your email and password to open your Customer Dashboard.',
    signupGoToLogin: 'Go to Login',
    signupRedirecting: 'Taking you to login…',
    loginRegisteredNotice: 'Account created. Log in to continue.',

    forgotTitle: 'Reset your password',
    forgotSubtitle: 'Enter your store email to simulate a password reset request.',
    sendResetBtn: 'Send Reset Instructions',
    sendingReset: 'Processing…',
    resetConfirmedTitle: 'Demo Reset Recorded',
    resetConfirmedBody:
      'In a live deployment, reset instructions would be sent to your email. Since this is a frontend-only demo, no real email was dispatched—you may return to Login and use any 6+ character password or Quick Demo Access.',

    // Role Selection
    chooseWorkspace: 'Select Your Store Workspace',
    chooseSubtitle:
      'Choose a role inside Kaveri Provision Store to experience its tailored workspace, navigation, and guided walkthrough.',
    enterWorkspace: 'Enter Workspace',
    roleOwnerTitle: 'Shop Owner',
    roleOwnerBadge: 'Full Access',
    roleOwnerDesc:
      'Full command across revenue, sales charts, low-stock alerts, GST billing summary, staff activity, and business intelligence.',
    roleStaffTitle: 'Shop Staff',
    roleStaffBadge: 'Counter Operations',
    roleStaffDesc:
      'Prioritises counter speed with quick billing, voice sales entry, inventory lookup, stock adjustments, and customer credit lookup.',
    roleCustomerTitle: 'Customer',
    roleCustomerBadge: 'Personal Ledger',
    roleCustomerDesc:
      'Personal portal for Ravi Kumar (Mylapore) showing purchases, outstanding credit, repayment history, receipts, loyalty points, and offers.',

    // Guided Onboarding
    onboardingSkip: 'Skip Tour',
    onboardingContinue: 'Continue',
    onboardingFinish: 'Finish',
    onboardingStepOf: 'Step',
    onboardingOf: 'of',

    // Dashboards & Screens
    greetingOwner: 'Vanakkam, Sundararajan',
    greetingStaff: 'Vanakkam, Kavitha (Counter 1)',
    greetingCustomer: 'Vanakkam, Ravi Kumar',
    todayRevenue: "Today's Revenue",
    weeklyRevenue: 'Weekly Revenue',
    monthlyRevenue: 'Monthly Revenue (Est.)',
    revenueComparison: 'vs. prior week (Sample)',
    salesCharts: 'Sales Charts',
    weeklyFilter: 'Weekly',
    monthlyFilter: 'Monthly',
    lowStockAlerts: 'Low Stock Alerts',
    recentTransactions: 'Recent Transactions',
    topSellingProducts: 'Top-Selling Products',
    businessInsights: 'Business Insights',
    gstBillingSummary: 'GST & Billing Summary',
    staffActivity: 'Staff Activity',
    demoPredictionTag: 'Demo Predictions',

    // Staff Dashboard Specific
    quickBillingTitle: 'Quick Billing Counter',
    voiceSalesEntryTitle: 'Voice Sales Entry',
    inventoryLookupTitle: 'Inventory Lookup',
    stockAdjustmentTitle: 'Stock Adjustment',
    customerCreditLookupTitle: 'Customer Credit Lookup',
    personalStaffActivityTitle: 'Your Counter Activity (Kavitha)',
    completeSaleBtn: 'Complete Demo Sale & Receipt',
    adjustmentReasonPlaceholder: 'Reason (e.g., Morning delivery, Damaged pack)',
    applyAdjustmentBtn: 'Update Stock',

    // Customer Dashboard Specific
    customerIdLabel: 'Customer ID',
    purchaseHistoryTitle: 'Purchase History',
    outstandingCreditTitle: 'Outstanding Credit',
    repaymentHistoryTitle: 'Repayment History',
    receiptsTitle: 'Receipts',
    customerProfileTitle: 'Customer Profile',
    loyaltyPointsTitle: 'Loyalty Points & Rewards',
    personalisedOffersTitle: 'Personalised Offers',
    demoSuggestionsLabel: 'Demo Suggestions',
    editProfileBtn: 'Edit Profile',
    saveProfileBtn: 'Save Profile',
    redeemBtn: 'Redeem',

    // Voice Assistant
    voiceTitle: 'Your shop. Just a conversation away.',
    voiceSubtitle:
      'Speak naturally in English or Tamil to record sales, adjust rice stock, check today’s sales, or inspect low-stock items.',
    tapToSpeak: 'Tap to Speak',
    listening: 'Listening… Speak now',
    processing: 'Understanding command…',
    readyState: 'Ready for simulated voice or text command',
    voicePlaceholder: 'Type a command (e.g., "Add 5 packets of rice to stock.")…',
    sendCommand: 'Run Command',
    suggestedCommands: 'Suggested Commands',
    recentHistory: 'Conversation History',
    micUnsupported:
      'Browser speech recognition unavailable — simulated voice presets and text input work fully below.',
    voiceDemoNotice:
      'Frontend Demo Voice: Simulated command matching updates local store data without any external AI backend.',

    // Inventory
    inventoryTitle: 'Inventory',
    addProduct: 'Add Product',
    searchProducts: 'Search rice, milk, oil, soap…',
    allCategories: 'All Categories',
    lowStockTab: 'Low Stock',
    outOfStockTab: 'Out of Stock',
    inStock: 'In Stock',
    lowStock: 'Low Stock',
    outOfStock: 'Out of Stock',
    restockSuggestions: 'Restock Suggestions',

    // Customers
    customersTitle: 'Customers',
    searchCustomers: 'Search customer name or phone…',
    recordPayment: 'Record Payment',
    frequent: 'Frequent',
    highValue: 'High-Value',
    inactive: 'Recently Inactive',
    creditPendingLabel: 'Pending Credit',

    // Transactions
    transactionsTitle: 'Transactions',
    viewReceipt: 'Receipt',
    recordSaleBtn: 'Record Sale',

    // Intelligence
    intelligenceTitle: 'Business Insights & Intelligence',
    demoNotice:
      'Demo Intelligence Notice: Insights combine live local store data with clearly labelled sample historical patterns. No external forecasting model is connected.',
  },
  ta: {
    brandName: 'OliVagai',
    brandTamil: 'ஒலிவகை',
    tagline: 'உங்கள் வணிகம். உங்கள் குரல். உங்கள் நுண்ணறிவு.',
    brandDirection: 'காலம் கடந்த பாரம்பரியம், தெளிவான குரலில்.',
    shopName: 'காவேரி மளிகை கடை',
    shopLocation: 'மயிலாப்பூர், சென்னை',
    shopIdentityFull: 'காவேரி மளிகை கடை · மயிலாப்பூர், சென்னை',
    demoFooterLine: 'முன்னோட்ட டெமோ · உலாவியில் சேமிக்கப்படும் தரவு (localStorage)',

    // Navigation & Common Controls
    navHome: 'முகப்பு',
    navFeatures: 'அம்சங்கள்',
    navHowItWorks: 'செயல்முறை',
    navAbout: 'விவரம்',
    navLogin: 'உள்நுழைக',
    navGetStarted: 'தொடங்கவும்',
    navDashboard: 'வணிகப் பலகை',
    navVoice: 'குரல் உதவியாளர்',
    navInventory: 'சரக்கு இருப்பு',
    navCustomers: 'வாடிக்கையாளர்கள்',
    navTransactions: 'பரிவர்த்தனைகள்',
    navIntelligence: 'வணிக நுண்ணறிவு',
    navCustomerOverview: 'என் கணக்கு',
    navCustomerBills: 'என் ரசீதுகள்',
    navCustomerCredit: 'கடன் & வரவு',
    navQuickBilling: 'விரைவு பில்லிங்',
    switchRole: 'பணிச்சூழல் மாற்று',
    guidedTour: 'வழிகாட்டி',
    backBtn: 'பின்செல்',
    backToHome: 'முகப்பு',
    notifications: 'அறிவிப்புகள்',
    clearAll: 'அழி',
    markRead: 'படித்ததாகக் குறி',
    markAllRead: 'அனைத்தையும் படி',
    unreadLabel: 'படிக்காதது',
    noAlerts: 'புதிய அறிவிப்புகள் எதுவுமில்லை.',
    resetDemo: 'மாதிரி தரவை மீட்டமை',
    signOut: 'வெளியேறு',
    cancel: 'ரத்து',
    save: 'சேமி',
    close: 'மூடு',
    printReceipt: 'ரசீது அச்சிடு',
    downloadReceipt: 'ரசீதைச் சேமி',
    walkInCustomer: 'நேரடி வாடிக்கையாளர்',
    viewFullReceipt: 'முழு ரசீது',
    productDetailsTitle: 'பொருள் விவரம்',
    receiptDetailsTitle: 'ரசீது விவரம்',
    backToInventory: 'சரக்கு இருப்பிற்குத் திரும்பு',
    backToBilling: 'விரைவு பில்லிங்கிற்குத் திரும்பு',
    backToTransactions: 'பரிவர்த்தனைகளுக்குத் திரும்பு',
    stockHistoryTitle: 'சரக்கு மாற்ற வரலாறு',
    adjustStockBtn: 'இருப்பைப் புதுப்பி',
    editProductBtn: 'பொருளைத் திருத்து',

    // Profile & Account Settings
    profileSettings: 'கணக்கு அமைப்புகள்',
    accountSettingsSubtitle: 'உங்கள் உள்ளூர் டெமோ கணக்கு விவரங்களைப் புதுப்பிக்கவும்.',
    languagePreference: 'மொழி விருப்பம்',
    restartGuidedTour: 'வழிகாட்டியை மீண்டும் தொடங்கு',
    switchWorkspace: 'பணிச்சூழல் மாற்று',
    currentWorkspace: 'தற்போதைய கடை',
    activeRoleLabel: 'தற்போதைய பாத்திரம்',
    accountSavedNotice: 'கணக்கு அமைப்புகள் சேமிக்கப்பட்டன.',

    // Guided Tour Controls
    tourPrevious: 'முந்தையது',
    tourNext: 'அடுத்து',
    tourFinish: 'நிறைவு',
    tourSkip: 'தவிர்',
    tourClose: 'மூடு',
    tourCompletedTitle: 'வழிகாட்டி நிறைவடைந்தது',
    tourCompletedDesc: 'ஒலிவகையில் உங்கள் அன்றாட கடை செயல்பாடுகளைத் தொடங்கத் தயாராகிவிட்டீர்கள். மேல் பட்டியில் உள்ள வழிகாட்டி மூலம் எப்போதும் மீண்டும் பார்க்கலாம்.',
    tourDoneBtn: 'பணிச்சூழலைப் பார்',

    // Landing Page
    heroEyebrow: 'குரல் வழி வணிகத் துணைவன்',
    heroHeadline: 'உங்கள் வணிகம். உங்கள் குரல். உங்கள் நுண்ணறிவு.',
    heroSub:
      'கடைக்காரர்கள் இயல்பாகப் பேசியே தினசரி விற்பனை, சரக்கு இருப்பு, வாடிக்கையாளர் கடன் மற்றும் ரசீதுகளை எளிதாக நிர்வகிக்க ஒலிவகை உதவுகிறது.',
    heroPrimaryCta: 'தொடங்கவும்',
    heroSecondaryCta: 'அம்சங்களைப் பார்க்க',
    heroTrust: 'இந்தியாவின் அண்டை மளிகை மற்றும் சிறு கடைகளுக்காக உருவாக்கப்பட்டது.',

    problemEyebrow: 'அன்றாடக் கடைச் சவால்கள்',
    problemHeading: 'கடை நடத்துவதே ஒரு முழு நேரப் பணி.',
    problem1Title: 'நேரமில்லாத கடை உரிமையாளர்கள்',
    problem1Desc: 'காலை பால் விற்பனையும் மாலை கூட்டமும் இருக்கும்போது கணக்கு எழுத நேரம் கிடைப்பதில்லை.',
    problem2Title: 'கையால் கணக்கு எழுதும் சிரமம்',
    problem2Desc: 'சிறு சீட்டுகளிலும் நோட்டுகளிலும் எழுதுவதால் தினசரி மொத்த விற்பனை கணக்கிடுவது கடினம்.',
    problem3Title: 'சரக்கு இருப்பு நிச்சயமின்மை',
    problem3Desc: 'அதிகம் விற்பனையாகும் பொருட்கள் எப்போது தீர்கின்றன என்பதை முன்கூட்டியே அறிவது கடினம்.',
    problem4Title: 'வாடிக்கையாளர் கடன் கணக்கு',
    problem4Desc: 'நம்பிக்கையான வாடிக்கையாளர்களின் கடன் மற்றும் பகுதி வரவுகளைத் தவறவிடாமல் கண்காணிப்பது சவால்.',

    solutionEyebrow: 'ஒலிவகை தீர்வு',
    solutionHeading: 'உங்கள் புதிய வணிகத் துணைவனைச் சந்தியுங்கள்.',
    solutionDesc:
      'தமிழ் அல்லது ஆங்கிலத்தில் கவுண்டரில் பேசுவது போலவே பேசுங்கள். ஒலிவகை உங்கள் பேச்சை உடனே விற்பனை ரசீதாகவும் சரக்கு இருப்பாகவும் வாடிக்கையாளர் கணக்காகவும் மாற்றும்.',
    tryLiveVoice: 'குரல் உதவியாளரைத் திற',
    openFullDashboard: 'வணிகப் பலகைக்குச் செல்',

    featuresEyebrow: 'முக்கிய அம்சங்கள்',
    featuresHeading: 'அண்டைக் கடை வியாபாரத்திற்கு ஏற்ற எளிய கருவிகள்.',
    feat1Title: 'குரல் வழி செயல்பாடு',
    feat1Desc: 'விற்ற பொருட்களையும் புதிய சரக்குகளையும் பேசினாலே போதும், கணக்கு உடனே பதிவாகும்.',
    feat2Title: 'சரக்கு இருப்பு மேலாண்மை',
    feat2Desc: 'பொன்னி அரிசி, பால், எண்ணெய் ஆகியவற்றின் இருப்பையும் குறைந்த பொருட்களையும் எளிதில் அறியலாம்.',
    feat3Title: 'வாடிக்கையாளர் கடன் கணக்கு',
    feat3Desc: 'வழக்கமான வாடிக்கையாளர்களின் கடன் நிலுவையையும் ரொக்க/UPI வரவுகளையும் பதிவு செய்யலாம்.',
    feat4Title: 'விரைவு பில்லிங் & ரசீது',
    feat4Desc: 'சில நொடிகளில் பில் போட்டு 58மிமீ தெர்மல் ரசீதை அச்சிடலாம்.',
    feat5Title: 'வணிக நுண்ணறிவு',
    feat5Desc: 'தினசரி, வாராந்திர விற்பனைப் போக்குகளையும் அதிகம் விற்கும் பொருட்களையும் காணலாம்.',
    feat6Title: 'பண்டிகை தேவை ஆலோசனைகள்',
    feat6Desc: 'கார்த்திகை, பொங்கல் போன்ற பண்டிகைகளுக்கு முன்கூட்டியே சரக்கு தயார் செய்ய வழிகாட்டுதல்.',

    howEyebrow: 'செயல்முறை',
    howHeading: 'பேச்சிலிருந்து தெளிவான கணக்கிற்கு நான்கு எளிய படிகள்.',
    how1Title: 'பேசுங்கள்',
    how1Desc: 'கடையில் நடந்த விற்பனை அல்லது வரவை தமிழ் அல்லது ஆங்கிலத்தில் சொல்லுங்கள்.',
    how2Title: 'புரிந்துகொள்ளும்',
    how2Desc: 'பொருள், அளவு, தொகை மற்றும் வாடிக்கையாளரை ஒலிவகை அடையாளம் காணும்.',
    how3Title: 'ஒருங்கிணைக்கும்',
    how3Desc: 'பில், சரக்கு இருப்பு, மற்றும் கடன் கணக்குகள் ஒரே நேரத்தில் புதுப்பிக்கப்படும்.',
    how4Title: 'செயல்படுங்கள்',
    how4Desc: 'குறைந்த பொருட்களை உடனே நிரப்பி, கடன் நினைவூட்டல்களை எளிதாகக் கையாளுங்கள்.',

    finalCtaHeading: 'உங்கள் கடை வளர சிறந்த வழி இதுவே.',
    finalCtaPrimary: 'தொடங்கவும்',
    finalCtaSecondary: 'பணிச்சூழலைத் தேர்வு செய்',
    footerDesc: 'இந்தியாவின் மளிகை கடைகள் மற்றும் சிறு வணிகர்களுக்கான குரல் வழி வணிகத் துணைவன்.',
    copyrightText: '© 2026 OliVagai (ஒலிவகை). அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.',

    // Authentication
    authDemoNotice:
      'கணக்குகள் Firebase Authentication மூலம் பாதுகாக்கப்படுகின்றன. உங்கள் கடை பதிவுகள் இணைக்கப்படும் வரை பலகைகளில் மாதிரி தரவு காட்டப்படும்.',
    loginTitle: 'ஒலிவகையில் உள்நுழையவும்',
    loginSubtitle: 'உங்கள் மின்னஞ்சல் மற்றும் கடவுச்சொல்லுடன் உள்நுழையவும்.',
    emailLabel: 'மின்னஞ்சல் முகவரி',
    emailPlaceholder: 'you@example.com',
    passwordLabel: 'கடவுச்சொல்',
    passwordPlaceholder: 'கடவுச்சொல்லை உள்ளிடவும்',
    showPassword: 'காட்டு',
    hidePassword: 'மறை',
    rememberMe: 'இந்தச் சாதனத்தை நினைவில் வை',
    forgotPasswordLink: 'கடவுச்சொல் மறந்துவிட்டதா?',
    loginButton: 'உள்நுழைக',
    loggingIn: 'உள்நுழைகிறது…',
    quickDemoAccess: 'விரைவு டெமோ அணுகல்',
    noAccountPrompt: 'புதிய பயனரா?',
    createAccountLink: 'புதிய கடை கணக்கு தொடங்கு',
    errInvalidEmail: 'சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.',
    errPasswordShort: 'கடவுச்சொல் குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்.',

    signupTitle: 'உங்கள் ஒலிவகை கணக்கை உருவாக்குங்கள்',
    signupSubtitle: 'ஒலிவகையை எவ்வாறு பயன்படுத்தப் போகிறீர்கள் என்பதைத் தேர்ந்தெடுக்கவும்.',
    fullNameLabel: 'முழுப் பெயர்',
    fullNamePlaceholder: 'சுந்தரராஜன் ஐயர்',
    storeNameLabel: 'கடை பெயர்',
    storeNamePlaceholder: 'காவேரி மளிகை கடை',
    phoneLabel: 'தொலைபேசி எண்',
    phonePlaceholder: '+91 98400 11223',
    confirmPasswordLabel: 'கடவுச்சொல்லை உறுதிப்படுத்துக',
    termsAccept: 'இது localStorage அடிப்படையிலான உள்ளூர் டெமோ என்பதை புரிந்துகொள்கிறேன்.',
    createAccountBtn: 'கணக்கை உருவாக்கு',
    creatingAccount: 'கணக்கு உருவாகிறது…',
    alreadyAccountPrompt: 'ஏற்கனவே கணக்கு உள்ளதா?',
    backToLoginLink: 'உள்நுழைவுக்குத் திரும்பு',
    errRequiredName: 'உங்கள் பெயர் மற்றும் கடை பெயரை உள்ளிடவும்.',
    errPhoneInvalid: 'சரியான 10 இலக்க தொலைபேசி எண்ணை உள்ளிடவும்.',
    errPasswordMismatch: 'கடவுச்சொற்கள் பொருந்தவில்லை.',
    errAcceptTerms: 'தொடர விதிமுறை பெட்டியைத் தேர்வு செய்யவும்.',
    errEmailTaken: 'இந்த மின்னஞ்சலில் ஏற்கனவே கணக்கு உள்ளது. உள்நுழையவும்.',
    errAccountNotFound: 'இந்த மின்னஞ்சலுக்குக் கணக்கு இல்லை. முதலில் கணக்கை உருவாக்கவும்.',
    errRoleNotAllowed: 'இந்தக் கணக்கு வகையைப் பொது பதிவு மூலம் உருவாக்க முடியாது.',
    errChooseAccountType: 'தொடர கணக்கு வகையைத் தேர்ந்தெடுக்கவும்.',
    errInvalidCredentials: 'மின்னஞ்சல் அல்லது கடவுச்சொல் தவறானது.',
    errWeakPassword: 'குறைந்தது 8 எழுத்துகள், ஒரு எழுத்தும் ஒரு எண்ணும் இருக்க வேண்டும்.',
    errNetwork: 'இணைய இணைப்புச் சிக்கல். இணைப்பைச் சரிபார்த்து மீண்டும் முயலவும்.',
    errTooManyRequests: 'பல முறை முயன்றுவிட்டீர்கள். சில நிமிடங்கள் கழித்து மீண்டும் முயலவும்.',
    errPermissionDenied: 'இதைச் செய்ய உங்களுக்கு அனுமதி இல்லை.',
    errInvalidInvitation: 'இந்த அழைப்புக் குறியீடு செல்லாது. கடை உரிமையாளரிடம் புதியது கேளுங்கள்.',
    errStoreRequired: 'உங்கள் கடையைத் தேர்ந்தெடுக்கவும்.',
    errStoreMismatch: 'கடை பெயர், இந்த அழைப்பு வழங்கிய கடையுடன் பொருந்தவில்லை.',
    errConfigMissing: 'செயலி இன்னும் பின்னணி சேவையுடன் இணைக்கப்படவில்லை. நிர்வாகியைத் தொடர்புகொள்ளவும்.',
    errSessionExpired: 'உங்கள் அமர்வு முடிந்துவிட்டது. மீண்டும் உள்நுழையவும்.',
    errAccountPending: 'உங்கள் கணக்கைக் கடை உரிமையாளர் ஒப்புதல் அளிக்கக் காத்திருக்கிறது. ஒப்புதலுக்குப் பிறகு உள்நுழையலாம்.',
    errAccountSuspended: 'இந்தக் கணக்கு செயலில் இல்லை. கடை உரிமையாளரைத் தொடர்புகொள்ளவும்.',
    errProfileMissing: 'இந்தக் கணக்கிற்கான சுயவிவரம் கிடைக்கவில்லை. கடை உரிமையாளரைத் தொடர்புகொள்ளவும்.',
    errRegistrationFailed: 'உங்கள் கணக்கை உருவாக்க முடியவில்லை. எதுவும் சேமிக்கப்படவில்லை. மீண்டும் முயலவும்.',
    errUnknownAuth: 'ஏதோ தவறு நடந்தது. மீண்டும் முயலவும்.',
    errInviteRequired: 'உங்கள் உரிமையாளர் வழங்கிய கடை அழைப்புக் குறியீட்டை உள்ளிடவும்.',
    selectStoreLabel: 'கடை',
    selectStorePlaceholder: 'உங்கள் கடையைத் தேர்ந்தெடுக்கவும்',
    storesLoading: 'கடைகள் ஏற்றப்படுகின்றன…',
    storesUnavailable: 'சேர்வதற்கு இன்னும் கடைகள் இல்லை.',
    authLoading: 'உங்கள் அமர்வைச் சரிபார்க்கிறது…',
    resetSentNotice: 'இந்த மின்னஞ்சலுக்குக் கணக்கு இருந்தால், மீட்டமைப்பு இணைப்பு அனுப்பப்பட்டுள்ளது.',
    sampleDataBanner: 'மாதிரி தரவு: இந்த எண்கள் உங்கள் கடையின் நேரடிப் பதிவுகள் அல்ல.',

    // Signup flow
    signupStaffDesc: 'கடைக் குழுவில் சேர்ந்து அன்றாடக் கடைச் செயல்பாடுகளை நிர்வகிக்கவும்.',
    signupCustomerDesc: 'உங்கள் தனிப்பட்ட கொள்முதல் மற்றும் கடைக் கணக்கைப் பார்க்கவும்.',
    signupStaffFeat1: 'விரைவு பில்லிங்',
    signupStaffFeat2: 'குரல் விற்பனைப் பதிவு',
    signupStaffFeat3: 'சரக்கு இருப்புத் தேடல்',
    signupStaffFeat4: 'சரக்கு இருப்பு மாற்றங்கள்',
    signupStaffFeat5: 'வாடிக்கையாளர் கடன் சரிபார்ப்பு',
    signupCustomerFeat1: 'கொள்முதல் வரலாறு',
    signupCustomerFeat2: 'நிலுவை கடன்',
    signupCustomerFeat3: 'திருப்பிச் செலுத்திய வரலாறு',
    signupCustomerFeat4: 'டிஜிட்டல் ரசீதுகள்',
    signupCustomerFeat5: 'விசுவாசப் புள்ளிகள் மற்றும் வெகுமதிகள்',
    signupSelected: 'தேர்ந்தெடுக்கப்பட்டது',
    signupContinue: 'தொடர்க',
    signupBackToType: 'கணக்கு வகைக்குத் திரும்பு',
    signupStaffFormTitle: 'கடைப் பணியாளர் பதிவு',
    signupCustomerFormTitle: 'வாடிக்கையாளர் பதிவு',
    signupOwnerNote: 'கடை உரிமையாளர் கணக்குகளைக் கடை நிர்வாகி அமைப்பார்; அவர்கள் உள்நுழைவுப் பக்கத்திலிருந்து உள்நுழைவார்கள்.',
    optionalTag: '(விருப்பம்)',
    storeInviteCodeLabel: 'கடை அழைப்புக் குறியீடு',
    storeNameCheckHint: 'உங்கள் அழைப்பை வழங்கிய கடையின் பெயருடன் பொருந்த வேண்டும்.',
    storeInviteCodePlaceholder: 'எ.கா. KAVERI-2026',
    customerIdPlaceholder: 'எ.கா. CUST-1042',
    signupSuccessTitle: 'கணக்கு உருவாக்கப்பட்டது',
    signupSuccessStaff: 'உங்கள் கோரிக்கை அனுப்பப்பட்டது. பணியாளர் பலகையில் உள்நுழைய, கடை உரிமையாளர் உங்கள் கணக்கிற்கு ஒப்புதல் அளிக்க வேண்டும்.',
    signupSuccessCustomer: 'உங்கள் கணக்கு தயார். வாடிக்கையாளர் பலகையைத் திறக்க மின்னஞ்சல் மற்றும் கடவுச்சொல்லுடன் உள்நுழையவும்.',
    signupGoToLogin: 'உள்நுழைவுக்குச் செல்',
    signupRedirecting: 'உள்நுழைவுப் பக்கத்திற்கு அழைத்துச் செல்கிறது…',
    loginRegisteredNotice: 'கணக்கு உருவாக்கப்பட்டது. தொடர உள்நுழையவும்.',

    forgotTitle: 'கடவுச்சொல்லை மீட்டமைக்கவும்',
    forgotSubtitle: 'மாதிரி மீட்டமைப்புக்கு உங்கள் கடை மின்னஞ்சலை உள்ளிடவும்.',
    sendResetBtn: 'மீட்டமைப்பு அனுப்பு',
    sendingReset: 'செயல்படுகிறது…',
    resetConfirmedTitle: 'மாதிரி மீட்டமைப்பு பதிவு செய்யப்பட்டது',
    resetConfirmedBody:
      'உண்மையான அமைப்பில் உங்கள் மின்னஞ்சலுக்கு இணைப்பு அனுப்பப்படும். இது முன்பக்க டெமோ என்பதால் மின்னஞ்சல் அனுப்பப்படவில்லை; நீங்கள் உள்நுழைவுப் பக்கத்திற்குத் திரும்பி விரைவு டெமோவைப் பயன்படுத்தலாம்.',

    // Role Selection
    chooseWorkspace: 'உங்கள் கடைப் பணிச்சூழலைத் தேர்ந்தெடுக்கவும்',
    chooseSubtitle:
      'காவேரி மளிகை கடைக்கான உங்கள் பாத்திரத்தைத் தேர்ந்தெடுத்து, அதற்கான வணிகப் பலகை மற்றும் வழிகாட்டியைப் பாருங்கள்.',
    enterWorkspace: 'உள்ளே செல்லவும்',
    roleOwnerTitle: 'கடை உரிமையாளர்',
    roleOwnerBadge: 'முழு அணுகல்',
    roleOwnerDesc:
      'வருமானம், விற்பனை வரைபடங்கள், குறைந்த சரக்கு எச்சரிக்கைகள், GST சுருக்கம், பணியாளர் செயல்பாடு மற்றும் வணிக நுண்ணறிவு.',
    roleStaffTitle: 'கடைப் பணியாளர்',
    roleStaffBadge: 'கவுண்டர் செயல்பாடு',
    roleStaffDesc:
      'விரைவு பில்லிங், குரல் விற்பனைப் பதிவு, சரக்கு இருப்புப் பார்வை, இருப்பு மாற்றம் மற்றும் வாடிக்கையாளர் கடன் சரிபார்ப்பு.',
    roleCustomerTitle: 'வாடிக்கையாளர்',
    roleCustomerBadge: 'தனிப்பட்ட கணக்கு',
    roleCustomerDesc:
      'ரவி குமார் (மயிலாப்பூர்) கணக்கில் கொள்முதல் வரலாறு, நிலுவை கடன், திருப்பிச் செலுத்திய விவரம், ரசீதுகள் மற்றும் புள்ளிகள்.',

    // Guided Onboarding
    onboardingSkip: 'தவிர்',
    onboardingContinue: 'தொடர்க',
    onboardingFinish: 'முடி',
    onboardingStepOf: 'படி',
    onboardingOf: '/',

    // Dashboards
    greetingOwner: 'வணக்கம், சுந்தரராஜன்',
    greetingStaff: 'வணக்கம், கவிதா (கவுண்டர் 1)',
    greetingCustomer: 'வணக்கம், ரவி குமார்',
    todayRevenue: 'இன்றைய வருமானம்',
    weeklyRevenue: 'வாராந்திர வருமானம்',
    monthlyRevenue: 'மாதாந்திர வருமானம் (மதிப்பீடு)',
    revenueComparison: 'கடந்த வாரத்துடன் ஒப்பீடு (மாதிரி)',
    salesCharts: 'விற்பனை வரைபடம்',
    weeklyFilter: 'வாரம்',
    monthlyFilter: 'மாதம்',
    lowStockAlerts: 'குறைந்த சரக்கு இருப்பு',
    recentTransactions: 'சமீபத்திய பரிவர்த்தனைகள்',
    topSellingProducts: 'அதிகம் விற்கும் பொருட்கள்',
    businessInsights: 'வணிக நுண்ணறிவு',
    gstBillingSummary: 'GST & பில்லிங் சுருக்கம்',
    staffActivity: 'பணியாளர் செயல்பாடு',
    demoPredictionTag: 'மாதிரி கணிப்பு',

    // Staff Dashboard
    quickBillingTitle: 'விரைவு பில்லிங் கவுண்டர்',
    voiceSalesEntryTitle: 'குரல் விற்பனைப் பதிவு',
    inventoryLookupTitle: 'சரக்கு இருப்புத் தேடல்',
    stockAdjustmentTitle: 'சரக்கு இருப்பு மாற்றம்',
    customerCreditLookupTitle: 'வாடிக்கையாளர் கடன் சரிபார்ப்பு',
    personalStaffActivityTitle: 'உங்கள் கவுண்டர் செயல்பாடு (கவிதா)',
    completeSaleBtn: 'பில் முடித்து ரசீது காட்டு',
    adjustmentReasonPlaceholder: 'காரணம் (எ.கா. காலை சரக்கு வரவு, சேதம்)',
    applyAdjustmentBtn: 'இருப்பைப் புதுப்பி',

    // Customer Dashboard
    customerIdLabel: 'வாடிக்கையாளர் எண்',
    purchaseHistoryTitle: 'கொள்முதல் வரலாறு',
    outstandingCreditTitle: 'நிலுவை கடன்',
    repaymentHistoryTitle: 'திருப்பிச் செலுத்திய வரலாறு',
    receiptsTitle: 'ரசீதுகள்',
    customerProfileTitle: 'வாடிக்கையாளர் சுயவிவரம்',
    loyaltyPointsTitle: 'விசுவாசப் புள்ளிகள் & வெகுமதிகள்',
    personalisedOffersTitle: 'தனிப்பட்ட சலுகைகள்',
    demoSuggestionsLabel: 'மாதிரி பரிந்துரைகள்',
    editProfileBtn: 'விவரம் திருத்து',
    saveProfileBtn: 'சேமி',
    redeemBtn: 'பெறுக',

    // Voice Assistant
    voiceTitle: 'உங்கள் கடை. ஒரு உரையாடல் தூரத்தில்.',
    voiceSubtitle:
      'தமிழ் அல்லது ஆங்கிலத்தில் இயல்பாகப் பேசி விற்பனை பதிவு, அரிசி சரக்கு சேர்ப்பு மற்றும் குறைந்த இருப்பு விவரங்களைப் பெறுங்கள்.',
    tapToSpeak: 'பேச தட்டவும்',
    listening: 'கேட்கிறேன்… இப்போது பேசுங்கள்',
    processing: 'கட்டளையைப் புரிந்துகொள்கிறது…',
    readyState: 'மாதிரி குரல் அல்லது உரை கட்டளைக்கு தயார்',
    voicePlaceholder: 'கட்டளையை உள்ளிடவும் (எ.கா. "அரிசி ஸ்டாக்கில் 5 பாக்கெட் சேர்க்கவும்.")…',
    sendCommand: 'இயக்கு',
    suggestedCommands: 'மாதிரி கட்டளைகள்',
    recentHistory: 'உரையாடல் வரலாறு',
    micUnsupported:
      'உலாவி குரல் உணரி கிடைக்கவில்லை — கீழே உள்ள மாதிரி கட்டளைகள் மற்றும் உரைப் பெட்டி முழுமையாக இயங்கும்.',
    voiceDemoNotice:
      'மாதிரி குரல் செயல்பாடு: வெளிப்புற AI சர்வர் இல்லாமல் உள்ளூர் கடைத் தரவை நேரடியாகப் புதுப்பிக்கிறது.',

    // Inventory
    inventoryTitle: 'சரக்கு இருப்பு',
    addProduct: 'புதிய பொருள்',
    searchProducts: 'அரிசி, பால், எண்ணெய், சோப்பு தேடு…',
    allCategories: 'அனைத்து வகைகள்',
    lowStockTab: 'குறைந்த சரக்கு இருப்பு',
    outOfStockTab: 'இருப்பு இல்லை',
    inStock: 'கையிருப்பு உள்ளது',
    lowStock: 'குறைந்த சரக்கு இருப்பு',
    outOfStock: 'இருப்பு இல்லை',
    restockSuggestions: 'மறுநிரப்பு பரிந்துரைகள்',

    // Customers
    customersTitle: 'வாடிக்கையாளர்கள்',
    searchCustomers: 'பெயர் அல்லது தொலைபேசி எண் தேடு…',
    recordPayment: 'வரவு பதிவு செய்',
    frequent: 'வழக்கமானவர்',
    highValue: 'உயர் மதிப்பு',
    inactive: 'சமீபத்தில் வரவில்லை',
    creditPendingLabel: 'கடன் நிலுவை',

    // Transactions
    transactionsTitle: 'பரிவர்த்தனைகள்',
    viewReceipt: 'ரசீது',
    recordSaleBtn: 'விற்பனை பதிவு',

    // Intelligence
    intelligenceTitle: 'வணிக நுண்ணறிவு',
    demoNotice:
      'மாதிரி நுண்ணறிவு அறிவிப்பு: இவை நேரடி கடைத் தரவையும் மாதிரி வரலாற்றுப் போக்குகளையும் இணைத்து உருவாக்கப்பட்ட கணிப்புகள்.',
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.en;

export function t(lang: Language, key: TranslationKey): string {
  return TRANSLATIONS[lang][key] ?? TRANSLATIONS.en[key];
}

export function tPaymentMethod(lang: Language, method: string): string {
  if (lang !== 'ta') return method;
  if (method === 'Cash') return 'ரொக்கம்';
  if (method === 'Credit') return 'கடன்';
  if (method === 'UPI') return 'UPI';
  return method;
}

export function tPaymentStatus(lang: Language, status: string): string {
  if (lang !== 'ta') return status;
  if (status === 'Paid') return 'செலுத்தப்பட்டது';
  if (status === 'Pending') return 'நிலுவை';
  if (status === 'Partial') return 'பகுதி';
  if (status === 'Settled') return 'தீர்க்கப்பட்டது';
  return status;
}

export function tUnit(lang: Language, unit: string): string {
  if (lang !== 'ta') return unit;
  const u = unit.toLowerCase();
  if (u === 'packet' || u === 'packets') return 'பாக்கெட்';
  if (u === 'bottle' || u === 'bottles') return 'பாட்டில்';
  if (u === 'pack' || u === 'packs') return 'பேக்';
  if (u === 'bar' || u === 'bars') return 'சோப்பு';
  if (u === 'bag' || u === 'bags') return 'பை';
  if (u === 'kg') return 'கிலோ';
  if (u === 'unit' || u === 'units') return 'அலகு';
  return unit;
}

export function tCategory(lang: Language, category: string): string {
  if (lang !== 'ta') return category;
  switch (category) {
    case 'Grains & Staples':
      return 'தானியங்கள் & அரிசி';
    case 'Dairy & Beverages':
      return 'பால் & பானங்கள்';
    case 'Oils & Cooking':
      return 'எண்ணெய் & மசாலா';
    case 'Snacks & Biscuits':
      return 'சிற்றுண்டி & பிஸ்கட்';
    case 'Personal Care':
      return 'தனிப்பட்ட பராமரிப்பு';
    default:
      return category;
  }
}

export function tActor(lang: Language, actor: string): string {
  if (lang !== 'ta') return actor;
  if (actor === 'Sundararajan') return 'சுந்தரராஜன்';
  if (actor === 'Kavitha') return 'கவிதா';
  if (actor === 'Voice Co-Pilot') return 'குரல் உதவியாளர்';
  return actor;
}