'use client';

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Sparkles,
  X,
} from 'lucide-react';
import type { UserRole } from '../../data/mock/seedData';
import { useStore } from '../../data/services/storeContext';
import { t } from '../../lib/i18n/translations';
import { Button } from '../../components/ui/Primitives';

interface TourStep {
  target: string;
  titleEn: string;
  titleTa: string;
  bodyEn: string;
  bodyTa: string;
  tipEn: string;
  tipTa: string;
}

const ROLE_TOURS: Record<UserRole, TourStep[]> = {
  owner: [
    {
      target: 'owner-welcome',
      titleEn: 'Welcome to Your Store Command Centre',
      titleTa: 'உங்கள் கடை கட்டுப்பாட்டு மையத்திற்கு வரவேற்கிறோம்',
      bodyEn:
        'Start right here to record a quick sale, open the bilingual Voice Assistant, manage stock, or review Intelligence for Kaveri Provision Store.',
      bodyTa:
        'காவேரி மளிகை கடைக்கான விரைவு விற்பனை, தமிழ்/ஆங்கில குரல் உதவியாளர், சரக்கு இருப்பு மற்றும் நுண்ணறிவுகளை இங்கிருந்து உடனே இயக்கலாம்.',
      tipEn: 'Shortcuts above keep daily owner tasks one tap away.',
      tipTa: 'மேலே உள்ள பொத்தான்கள் அன்றாட பணிகளை ஒரு தட்டில் திறக்கும்.',
    },
    {
      target: 'owner-revenue',
      titleEn: 'Revenue Overview',
      titleTa: 'வருமானச் சுருக்கம்',
      bodyEn:
        'Track Today’s Revenue, Weekly Revenue, and Monthly Estimate side-by-side with live updates whenever a counter or voice bill is completed.',
      bodyTa:
        'இன்றைய, வாராந்திர மற்றும் மாதாந்திர வருமான மதிப்பீட்டை நேரடியாகக் காணுங்கள்; ஒவ்வொரு பில்லும் உடனே இங்கே சேரும்.',
      tipEn: 'Live sales sync automatically from Counter Billing and Voice.',
      tipTa: 'கவுண்டர் மற்றும் குரல் விற்பனைகள் உடனடியாகப் புதுப்பிக்கப்படும்.',
    },
    {
      target: 'owner-charts',
      titleEn: 'Sales Charts (Weekly & Monthly)',
      titleTa: 'விற்பனை வரைபடங்கள் (வாரம் & மாதம்)',
      bodyEn:
        'Compare daily or 4-week store turnover against prior-period sample baselines using the Weekly / Monthly switcher.',
      bodyTa:
        'வாரம் / மாதம் பொத்தானை மாற்றி தினசரி அல்லது 4-வார விற்பனைப் போக்கை கடந்த கால மாதிரியுடன் ஒப்பிடலாம்.',
      tipEn: 'Hover over any point on the chart to inspect exact ₹ totals.',
      tipTa: 'வரைபடப் புள்ளிகளின் மீது நகர்த்தி துல்லியமான ₹ மதிப்பைக் காணலாம்.',
    },
    {
      target: 'owner-low-stock',
      titleEn: 'Low-Stock Alerts & Quick Restock',
      titleTa: 'குறைந்த சரக்கு எச்சரிக்கை & விரைவு நிரப்பு',
      bodyEn:
        'Spot staples running low before they run out on the shelf, and tap the suggested + restock button for instant inventory replenishment.',
      bodyTa:
        'தீரும் நிலையிலுள்ள அரிசி, பால் போன்ற பொருட்களை முன்கூட்டியே அறிந்து, பரிந்துரைக்கப்பட்ட அளவை ஒரே தட்டில் சேர்க்கலாம்.',
      tipEn: 'Click any item or open Inventory for full product history.',
      tipTa: 'முழு வரலாற்றுக்குப் பொருளின் பெயரைத் தட்டி விவரம் காணலாம்.',
    },
    {
      target: 'owner-transactions',
      titleEn: 'Recent Transactions & Receipts',
      titleTa: 'சமீபத்திய பரிவர்த்தனைகள் & ரசீதுகள்',
      bodyEn:
        'Inspect recent Cash, UPI, Credit, and Voice-logged bills, preview 58mm thermal receipts, or jump into full receipt details.',
      bodyTa:
        'ரொக்கம், UPI, கடன் மற்றும் குரல் மூலம் பதிவான பில்களைப் பார்த்து 58மிமீ ரசீதை அச்சிடலாம்.',
      tipEn: 'Click "Receipt" for a printable 58mm thermal slip.',
      tipTa: '58மிமீ தெர்மல் ரசீதுக்கு "ரசீது" பொத்தானைத் தட்டவும்.',
    },
    {
      target: 'owner-top-products',
      titleEn: 'Top-Selling Products',
      titleTa: 'அதிகம் விற்கும் பொருட்கள்',
      bodyEn:
        'See which everyday staples—such as Ponni Boiled Rice and Aavin Milk—move fastest and contribute the largest share of weekly revenue.',
      bodyTa:
        'பொன்னி அரிசி, ஆவின் பால் போன்ற எந்தப் பொருட்கள் வாரத்தில் அதிகம் விற்று வருமானத்தில் முன்னணியில் உள்ளன என்பதை அறியலாம்.',
      tipEn: 'Helps prioritise wholesale reorders with confidence.',
      tipTa: 'மொத்த கொள்முதல் திட்டமிட இது மிகவும் உதவும்.',
    },
    {
      target: 'owner-insights',
      titleEn: 'Festival & Business Insights',
      titleTa: 'பண்டிகை & வணிக நுண்ணறிவு',
      bodyEn:
        'Review clearly labelled sample demand projections for Karthigai Deepam, Pongal, and neighbourhood temple seasons.',
      bodyTa:
        'கார்த்திகை தீபம், பொங்கல் மற்றும் உள்ளூர் திருவிழா காலத் தேவைகளுக்கான மாதிரி கணிப்புகளை இங்கே காணலாம்.',
      tipEn: 'Open Business Insights for customer and velocity patterns.',
      tipTa: 'முழு வாடிக்கையாளர் & சரக்கு நுண்ணறிவுக்குப் பக்கத்தைத் திறக்கவும்.',
    },
    {
      target: 'owner-gst',
      titleEn: 'GST & Billing Summary',
      titleTa: 'GST & பில்லிங் சுருக்கம்',
      bodyEn:
        'Monitor taxable subtotals, estimated item-slab GST collected, and the live split across UPI, Cash, and Credit invoices.',
      bodyTa:
        'வரிக்கு முந்தைய மதிப்பு, மதிப்பீட்டு GST தொகை மற்றும் UPI, ரொக்கம், கடன் பில்களின் பகிர்வை உடனே பார்க்கலாம்.',
      tipEn: 'Calculated automatically from 0%, 5%, and 12–18% item slabs.',
      tipTa: 'பொருள் வரி விகிதங்களின் அடிப்படையில் தானாகக் கணக்கிடப்படுகிறது.',
    },
    {
      target: 'owner-staff-activity',
      titleEn: 'Staff & Counter Activity',
      titleTa: 'பணியாளர் & கவுண்டர் செயல்பாடு',
      bodyEn:
        'Stay informed on counter bills handled by Kavitha, stock adjustments with reasons, and Voice Co-Pilot entries.',
      bodyTa:
        'கவிதா போட்ட பில்கள், காரணத்துடன் கூடிய சரக்கு மாற்றங்கள் மற்றும் குரல் பதிவுகளை ஒரே பட்டியலில் கண்காணிக்கலாம்.',
      tipEn: 'Every stock change includes the actor and timestamp.',
      tipTa: 'ஒவ்வொரு மாற்றத்திலும் பெயரும் நேரமும் பதிவாகும்.',
    },
    {
      target: 'header-controls',
      titleEn: 'Navigation, Language & Profile Controls',
      titleTa: 'வழிகாட்டி, மொழி & சுயவிவரக் கட்டுப்பாடுகள்',
      bodyEn:
        'Switch seamlessly between English and தமிழ் anywhere, review unread store Alerts, restart this Guided Tour, or switch store roles.',
      bodyTa:
        'எப்போது வேண்டுமானாலும் English / தமிழ் மொழியை மாற்றலாம், புதிய அறிவிப்புகளைப் பார்க்கலாம் அல்லது பணிச்சூழலை மாற்றலாம்.',
      tipEn: 'Language and local store updates persist across refreshes.',
      tipTa: 'மொழித் தேர்வும் கடை மாற்றங்களும் உலாவியில் சேமிக்கப்படும்.',
    },
  ],
  staff: [
    {
      target: 'staff-welcome',
      titleEn: 'Welcome to Counter 1 Workspace',
      titleTa: 'கவுண்டர் 1 பணிச்சூழலுக்கு வரவேற்கிறோம்',
      bodyEn:
        'Designed for Kavitha’s counter speed—without owner-only profit analytics—so billing, voice entry, and shelf lookups stay clutter-free.',
      bodyTa:
        'கவிதாவின் விரைவான கவுண்டர் பணிகளுக்காக வடிவமைக்கப்பட்டது—உரிமையாளர் இலாபக் கணக்குகள் இங்கே மறைக்கப்பட்டுள்ளன.',
      tipEn: 'Jump to full-screen Voice or Inventory anytime from the header.',
      tipTa: 'மேலிருந்து முழு குரல் அல்லது சரக்குப் பக்கத்திற்குச் செல்லலாம்.',
    },
    {
      target: 'staff-quick-billing',
      titleEn: 'Quick Billing Counter (POS)',
      titleTa: 'விரைவு பில்லிங் கவுண்டர்',
      bodyEn:
        'Search staples, tap chips to add items, adjust +/- quantities, choose Cash, UPI, or Credit, and complete a demo bill with instant receipt.',
      bodyTa:
        'பொருட்களைத் தேடி +/- மூலம் அளவை மாற்றி, Cash / UPI / Credit தேர்வு செய்து நொடிகளில் பில் மற்றும் ரசீது உருவாக்குங்கள்.',
      tipEn: 'Completing a sale deducts stock and updates store alerts live.',
      tipTa: 'பில் முடிந்ததும் சரக்கு இருப்பும் அறிவிப்புகளும் உடனே புதுப்பிக்கப்படும்.',
    },
    {
      target: 'staff-voice-entry',
      titleEn: 'Voice Sales Entry',
      titleTa: 'குரல் விற்பனைப் பதிவு',
      bodyEn:
        'During busy evening rushes, tap a Tamil or English preset or type a spoken command to log quick sales and restocks hands-free.',
      bodyTa:
        'மாலை நேரக் கூட்டத்தில் தமிழ் அல்லது ஆங்கில குரல் கட்டளைகளைப் பயன்படுத்தி உடனே விற்பனை அல்லது சரக்கு பதிவு செய்யுங்கள்.',
      tipEn: 'Try “Sold 2 packets of milk for cash” or the Tamil preset.',
      tipTa: '“அரிசி ஸ்டாக்கில் 5 பாக்கெட் சேர்க்கவும்” என்பதை முயற்சிக்கவும்.',
    },
    {
      target: 'staff-inventory-lookup',
      titleEn: 'Inventory Lookup',
      titleTa: 'சரக்கு இருப்புத் தேடல்',
      bodyEn:
        'Check shelf counts and prices in seconds when customers ask at the counter, or click any product to inspect full stock history.',
      bodyTa:
        'வாடிக்கையாளர் கேட்கும்போது உடனே இருப்பையும் விலையையும் சரிபார்த்து, பொருள் விவரப் பக்கத்தையும் திறக்கலாம்.',
      tipEn: 'Low and Out of Stock labels highlight items needing attention.',
      tipTa: 'குறைந்த இருப்பு நிலைகள் வண்ணக் குறிப்புகளுடன் தெரியும்.',
    },
    {
      target: 'staff-stock-adjustment',
      titleEn: 'Stock Adjustment with Reason',
      titleTa: 'காரணத்துடன் சரக்கு மாற்றம்',
      bodyEn:
        'Log morning crate deliveries or damaged packets with a clear reason so Sundararajan sees an accurate audit trail.',
      bodyTa:
        'காலை சரக்கு வரவு அல்லது சேதமடைந்த பாக்கெட்டுகளைக் காரணத்துடன் பதிவு செய்து துல்லியமான கணக்கைப் பராமரிக்கவும்.',
      tipEn: 'Every adjustment automatically creates an owner alert.',
      tipTa: 'ஒவ்வொரு மாற்றமும் கடை அறிவிப்புகளில் உடனே பதிவாகும்.',
    },
    {
      target: 'staff-credit-lookup',
      titleEn: 'Customer Credit Lookup',
      titleTa: 'வாடிக்கையாளர் கடன் சரிபார்ப்பு',
      bodyEn:
        'Verify pending household khata balances before issuing a new Credit bill at the counter.',
      bodyTa:
        'கடனில் பில் போடுவதற்கு முன் வாடிக்கையாளரின் நிலுவைக் கடன் தொகையை உடனே சரிபாருங்கள்.',
      tipEn: 'Open Ledger to record cash or UPI credit repayments.',
      tipTa: 'வரவுகளைப் பதிவு செய்ய கடன் பக்கத்தைத் திறக்கலாம்.',
    },
    {
      target: 'staff-transactions',
      titleEn: 'Recent Transactions',
      titleTa: 'சமீபத்திய பரிவர்த்தனைகள்',
      bodyEn:
        'Review recent counter bills and reopen 58mm thermal receipts if a customer requests a reprint.',
      bodyTa:
        'சமீபத்தில் போட்ட பில்களைப் பார்த்து வாடிக்கையாளர் கேட்டால் ரசீதை மீண்டும் அச்சிடலாம்.',
      tipEn: 'Click any receipt button or open the full receipt page.',
      tipTa: 'ரசீது பொத்தானை அழுத்தி 58மிமீ நகலைப் பார்க்கலாம்.',
    },
    {
      target: 'staff-activity',
      titleEn: 'Personal Staff Activity',
      titleTa: 'உங்கள் கவுண்டர் செயல்பாடு',
      bodyEn:
        'Track all bills and stock adjustments you have logged on Counter 1 during your shift.',
      bodyTa:
        'உங்கள் பணியின்போது கவுண்டர் 1-ல் நீங்களே பதிவு செய்த பில்களும் சரக்கு மாற்றங்களும் இங்கே தெரியும்.',
      tipEn: 'Updates live as you work at the counter.',
      tipTa: 'நீங்கள் செயல்படும்போதே நேரடியாகப் புதுப்பிக்கப்படும்.',
    },
    {
      target: 'header-controls',
      titleEn: 'Navigation & Profile Controls',
      titleTa: 'வழிகாட்டி & மொழி கட்டுப்பாடுகள்',
      bodyEn:
        'Switch between English and தமிழ் immediately, check Alerts, reopen this tour, or switch workspaces from the top bar.',
      bodyTa:
        'மேல் பட்டியிலிருந்து உடனடியாக மொழியை மாற்றலாம், அறிவிப்புகளைப் பார்க்கலாம் அல்லது பணிச்சூழலை மாற்றலாம்.',
      tipEn: 'Note: Quick Billing also has a dedicated sidebar link.',
      tipTa: 'இடது பட்டியலில் விரைவு பில்லிங் தனிப் பக்கமும் உள்ளது.',
    },
  ],
  customer: [
    {
      target: 'customer-welcome',
      titleEn: 'Welcome, Ravi Kumar (CUST-1042)',
      titleTa: 'வரவேற்கிறோம், ரவி குமார் (CUST-1042)',
      bodyEn:
        'Your personal Kaveri Provision Store ledger keeps your Mylapore household purchases, open credit, and rewards clear and private.',
      bodyTa:
        'காவேரி மளிகை கடையில் உங்கள் குடும்ப கொள்முதல், நிலுவை கடன் மற்றும் புள்ளிகள் அனைத்தும் தனிப்பட்ட முறையில் இங்கே உள்ளன.',
      tipEn: 'Only your own household records appear in Customer mode.',
      tipTa: 'வாடிக்கையாளர் கணக்கில் உங்கள் விவரங்கள் மட்டுமே தெரியும்.',
    },
    {
      target: 'customer-purchase-history',
      titleEn: 'Purchase History',
      titleTa: 'கொள்முதல் வரலாறு',
      bodyEn:
        'Browse every grocery visit with itemised English and தமிழ் line items, timestamps, and Cash, UPI, or Credit payment status.',
      bodyTa:
        'ஒவ்வொரு கடை வருகையிலும் வாங்கிய பொருட்கள், நேரம் மற்றும் கட்டண நிலையைத் தமிழ் மற்றும் ஆங்கிலத்தில் பாருங்கள்.',
      tipEn: 'Tap "Receipt" on any row to view or save a copy.',
      tipTa: 'எந்தப் பில்லிலும் "ரசீது" தட்டி நகலைப் பார்க்கலாம்.',
    },
    {
      target: 'customer-outstanding-credit',
      titleEn: 'Outstanding Credit',
      titleTa: 'நிலுவை கடன்',
      bodyEn:
        'Check your current shop khata balance, monthly due note, and test a simulated UPI repayment that updates your ledger right away.',
      bodyTa:
        'உங்கள் தற்போதைய கடன் தொகை மற்றும் நிலுவைக் குறிப்பைப் பார்த்து, மாதிரி UPI வரவை உடனே சோதிக்கலாம்.',
      tipEn: 'Demo UPI updates your balance and adds a repayment entry.',
      tipTa: 'மாதிரி UPI செலுத்தியவுடன் கடன் தொகை உடனே குறையும்.',
    },
    {
      target: 'customer-repayment-history',
      titleEn: 'Repayment History',
      titleTa: 'திருப்பிச் செலுத்திய வரலாறு',
      bodyEn:
        'Verify every prior Cash and UPI credit settlement recorded at the store, complete with dates and notes.',
      bodyTa:
        'நீங்கள் முன்பு ரொக்கம் அல்லது UPI மூலம் திருப்பிச் செலுத்திய அனைத்து வரவுகளையும் தேதியுடன் பார்க்கலாம்.',
      tipEn: 'Keeps monthly family grocery reconciliation transparent.',
      tipTa: 'மாதாந்திர குடும்பக் கணக்கு சரிபார்ப்பிற்கு உதவும்.',
    },
    {
      target: 'customer-receipts',
      titleEn: 'Receipts & Thermal Copies',
      titleTa: 'ரசீதுகள் & நகல் சேமிப்பு',
      bodyEn:
        'Open 58mm thermal receipts, print clean monochrome bills, or download a text receipt copy for your personal records.',
      bodyTa:
        '58மிமீ தெர்மல் ரசீதுகளைத் திறந்து அச்சிடலாம் அல்லது உரைக் கோப்பாக உங்கள் சாதனத்தில் சேமிக்கலாம்.',
      tipEn: 'Also accessible anytime from My Receipts in the sidebar.',
      tipTa: 'இடது பட்டியலில் உள்ள என் ரசீதுகள் பக்கத்திலும் காணலாம்.',
    },
    {
      target: 'customer-profile',
      titleEn: 'Customer Profile',
      titleTa: 'வாடிக்கையாளர் சுயவிவரம்',
      bodyEn:
        'Review your Mylapore household contact details and edit your name, phone, email, or delivery address locally.',
      bodyTa:
        'உங்கள் மயிலாப்பூர் முகவரி, தொலைபேசி எண் மற்றும் மின்னஞ்சல் விவரங்களைத் தேவைப்படும்போது திருத்திச் சேமிக்கலாம்.',
      tipEn: 'Updates reflect across your receipts and account menu.',
      tipTa: 'மாற்றங்கள் உங்கள் கணக்கு விவரங்களில் உடனே பிரதிபலிக்கும்.',
    },
    {
      target: 'customer-loyalty',
      titleEn: 'Loyalty Points & Rewards',
      titleTa: 'விசுவாசப் புள்ளிகள் & வெகுமதிகள்',
      bodyEn:
        'Track points earned from store purchases and redeem available demo vouchers such as Ponni Rice savings or Aavin Milk credits.',
      bodyTa:
        'கொள்முதல் மூலம் சேமித்த புள்ளிகளை பொன்னி அரிசி அல்லது ஆவின் பால் வவுச்சர்களாகப் பயன்படுத்திப் பாருங்கள்.',
      tipEn: 'Points update live whenever you redeem a reward.',
      tipTa: 'வெகுமதி பெற்றவுடன் புள்ளிகள் உடனே புதுப்பிக்கப்படும்.',
    },
    {
      target: 'customer-offers',
      titleEn: 'Personalised Offers',
      titleTa: 'தனிப்பட்ட சலுகைகள்',
      bodyEn:
        'Discover neighbourhood demo suggestions tailored around your regular Mylapore staples and weekend basket.',
      bodyTa:
        'நீங்கள் வழக்கமாக வாங்கும் பொருட்களுக்கு ஏற்ப உருவாக்கப்பட்ட மாதிரி கடைச் சலுகைகளைப் பாருங்கள்.',
      tipEn: 'You can replay this Guided Tour anytime from the header.',
      tipTa: 'மேல் பட்டியில் உள்ள வழிகாட்டி மூலம் எப்போதும் மீண்டும் பார்க்கலாம்.',
    },
  ],
};

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

function findVisibleTarget(targetId: string): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  const matches = document.querySelectorAll<HTMLElement>(`[data-tour="${targetId}"]`);
  for (let i = 0; i < matches.length; i += 1) {
    const el = matches[i];
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return el;
    }
  }
  return null;
}

export const GuidedOnboardingModal: React.FC = () => {
  const { role, language, activeOnboardingOpen, completeOnboarding, closeOnboardingModal } =
    useStore();
  const [stepIndex, setStepIndex] = useState(0);
  const [completedView, setCompletedView] = useState(false);
  const [spotlightRect, setSpotlightRect] = useState<SpotlightRect | null>(null);
  const [viewport, setViewport] = useState({ width: 1200, height: 800 });

  const activeRole: UserRole = role ?? 'owner';
  const steps = ROLE_TOURS[activeRole];
  const current = steps[stepIndex] ?? steps[0];
  const isLast = stepIndex === steps.length - 1;
  const isTa = language === 'ta';

  const roleTitle =
    activeRole === 'owner'
      ? t(language, 'roleOwnerTitle')
      : activeRole === 'staff'
        ? t(language, 'roleStaffTitle')
        : t(language, 'roleCustomerTitle');

  // Reset step state when opened or role changes
  useEffect(() => {
    if (activeOnboardingOpen) {
      setStepIndex(0);
      setCompletedView(false);
    }
  }, [activeOnboardingOpen, activeRole]);

  // Measure target rect and keep aligned on scroll/resize
  const measureTarget = useCallback(() => {
    if (typeof window === 'undefined') return;
    setViewport({ width: window.innerWidth, height: window.innerHeight });

    if (!activeOnboardingOpen || completedView || !current) {
      setSpotlightRect(null);
      return;
    }

    const el = findVisibleTarget(current.target);
    if (!el) {
      setSpotlightRect(null);
      return;
    }

    const r = el.getBoundingClientRect();
    const pad = 8;
    setSpotlightRect({
      top: Math.max(4, r.top - pad),
      left: Math.max(4, r.left - pad),
      width: Math.min(window.innerWidth - 8, r.width + pad * 2),
      height: r.height + pad * 2,
    });
  }, [activeOnboardingOpen, completedView, current]);

  // Scroll target into view when step changes (with retry while route mounts)
  useEffect(() => {
    if (!activeOnboardingOpen || completedView || !current) return;

    let cancelled = false;
    let attempts = 0;

    const tryAttach = () => {
      if (cancelled) return;
      const el = findVisibleTarget(current.target);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
        // Measure immediately and again after smooth scroll settles
        measureTarget();
        window.setTimeout(() => !cancelled && measureTarget(), 180);
        window.setTimeout(() => !cancelled && measureTarget(), 420);
      } else if (attempts < 12) {
        attempts += 1;
        window.setTimeout(tryAttach, 80);
      } else {
        setSpotlightRect(null);
      }
    };

    tryAttach();

    return () => {
      cancelled = true;
    };
  }, [activeOnboardingOpen, completedView, current, measureTarget]);

  useLayoutEffect(() => {
    if (!activeOnboardingOpen) return;
    const onResizeOrScroll = () => measureTarget();
    window.addEventListener('resize', onResizeOrScroll);
    window.addEventListener('scroll', onResizeOrScroll, true);
    return () => {
      window.removeEventListener('resize', onResizeOrScroll);
      window.removeEventListener('scroll', onResizeOrScroll, true);
    };
  }, [activeOnboardingOpen, measureTarget]);

  useEffect(() => {
    if (!activeOnboardingOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeOnboardingModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeOnboardingOpen, closeOnboardingModal]);

  const cardPosition = useMemo(() => {
    const cardWidth = Math.min(390, viewport.width - 24);
    const estimatedHeight = 305;

    if (!spotlightRect || completedView) {
      return {
        top: Math.max(16, Math.round((viewport.height - estimatedHeight) / 2)),
        left: Math.max(12, Math.round((viewport.width - cardWidth) / 2)),
        width: cardWidth,
      };
    }

    const spaceBelow = viewport.height - (spotlightRect.top + spotlightRect.height);
    const spaceAbove = spotlightRect.top;

    let top: number;
    if (spaceBelow >= estimatedHeight + 18) {
      top = spotlightRect.top + spotlightRect.height + 14;
    } else if (spaceAbove >= estimatedHeight + 18) {
      top = Math.max(12, spotlightRect.top - estimatedHeight - 14);
    } else {
      // Fallback: place near bottom or top edge inside viewport without covering everything
      top = Math.max(14, Math.min(viewport.height - estimatedHeight - 14, spotlightRect.top + 24));
    }

    const preferredLeft = spotlightRect.left + spotlightRect.width / 2 - cardWidth / 2;
    const left = Math.max(12, Math.min(viewport.width - cardWidth - 12, Math.round(preferredLeft)));

    return { top: Math.round(top), left, width: cardWidth };
  }, [spotlightRect, completedView, viewport]);

  if (!activeOnboardingOpen) return null;

  const progressPct = Math.round(((stepIndex + 1) / steps.length) * 100);

  return (
    <div
      className={`fixed inset-0 z-50 pointer-events-none ${isTa ? 'font-tamil-ui' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${t(language, 'guidedTour')} · ${roleTitle}`}
    >
      {/* Dimmed Backdrop or Spotlight Cutout */}
      {spotlightRect && !completedView ? (
        <>
          {/* Clickable transparent shield to block stray clicks outside card */}
          <div
            className="fixed inset-0 pointer-events-auto bg-transparent"
            onClick={closeOnboardingModal}
            aria-hidden="true"
          />
          <div
            className="fixed rounded-xl border-2 border-[#FCCF7B] transition-all duration-300 ease-out pointer-events-none z-[60]"
            style={{
              top: spotlightRect.top,
              left: spotlightRect.left,
              width: spotlightRect.width,
              height: spotlightRect.height,
              boxShadow: '0 0 0 9999px rgba(38, 59, 53, 0.62)',
            }}
            aria-hidden="true"
          />
        </>
      ) : (
        <div
          className="fixed inset-0 bg-[#263B35]/60 backdrop-blur-[1px] pointer-events-auto z-[60]"
          onClick={closeOnboardingModal}
          aria-hidden="true"
        />
      )}

      {/* Floating Tour Card */}
      <div
        className="fixed z-[65] pointer-events-auto bg-[#FAF7F0] border border-[#263B35]/24 rounded-xl shadow-2xl overflow-hidden transition-all duration-300 ease-out"
        style={{
          top: cardPosition.top,
          left: cardPosition.left,
          width: cardPosition.width,
        }}
      >
        {/* Top Heritage Header Strip */}
        <div className="px-4 py-3 bg-[#F5EFE3] border-b border-[#263B35]/12 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-7 h-7 rounded-md bg-[#263B35] text-[#FCCF7B] flex items-center justify-center shrink-0">
              {completedView ? (
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#2AAA8A] truncate">
                {t(language, 'guidedTour')} · {roleTitle}
              </p>
              {!completedView && (
                <p className="text-[11px] font-mono text-[#343A36]/75 tabular-nums">
                  {t(language, 'onboardingStepOf')} {stepIndex + 1} {t(language, 'onboardingOf')}{' '}
                  {steps.length}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={closeOnboardingModal}
            className="p-1.5 rounded-md text-[#343A36]/75 hover:text-[#263B35] hover:bg-[#263B35]/8 cursor-pointer shrink-0"
            aria-label={t(language, 'tourClose')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {completedView ? (
          <div className="p-5 space-y-4">
            <div className="w-11 h-11 rounded-lg bg-[#2AAA8A]/15 text-[#1E7E66] flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-serif text-2xl font-semibold text-[#263B35]">
                {t(language, 'tourCompletedTitle')}
              </h3>
              <p className="text-xs text-[#343A36]/85 leading-relaxed">
                {t(language, 'tourCompletedDesc')}
              </p>
            </div>
            <div className="pt-2 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setCompletedView(false);
                  setStepIndex(0);
                }}
              >
                {t(language, 'restartGuidedTour')}
              </Button>
              <Button
                type="button"
                variant="emerald"
                size="sm"
                onClick={() => completeOnboarding(activeRole)}
              >
                {t(language, 'tourDoneBtn')}
              </Button>
            </div>
          </div>
        ) : (
          <div className="p-4 sm:p-5 space-y-4">
            {/* Progress Bar & Dots */}
            <div className="space-y-2">
              <div className="h-1.5 w-full bg-[#263B35]/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#2AAA8A] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex items-center gap-1 flex-wrap" aria-hidden="true">
                {steps.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setStepIndex(idx)}
                    className={`h-1.5 rounded-sm transition-all cursor-pointer ${
                      idx === stepIndex
                        ? 'w-5 bg-[#263B35]'
                        : idx < stepIndex
                          ? 'w-2.5 bg-[#2AAA8A]'
                          : 'w-2 bg-[#263B35]/20'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Step Content */}
            <div className="space-y-2">
              <h3 className="font-serif text-xl font-semibold text-[#263B35] leading-snug">
                {isTa ? current.titleTa : current.titleEn}
              </h3>
              <p className="text-xs text-[#343A36]/90 leading-relaxed">
                {isTa ? current.bodyTa : current.bodyEn}
              </p>
              <p className="text-[11px] text-[#1E7E66] font-medium pt-2 border-t border-[#263B35]/10">
                {isTa ? current.tipTa : current.tipEn}
              </p>
            </div>

            {/* Footer Controls */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#263B35]/12">
              <button
                type="button"
                onClick={closeOnboardingModal}
                className="text-xs font-medium text-[#343A36]/75 hover:text-[#263B35] px-2 py-1.5 rounded cursor-pointer whitespace-nowrap"
              >
                {t(language, 'tourSkip')}
              </button>

              <div className="flex items-center gap-2">
                {stepIndex > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t(language, 'tourPrevious')}</span>
                  </Button>
                )}

                {isLast ? (
                  <Button
                    type="button"
                    variant="emerald"
                    size="sm"
                    onClick={() => setCompletedView(true)}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t(language, 'tourFinish')}</span>
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))}
                  >
                    <span>{t(language, 'tourNext')}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
