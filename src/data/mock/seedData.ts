export type UserRole = 'owner' | 'staff' | 'customer';

export type PaymentMethod = 'Cash' | 'UPI' | 'Credit';
export type PaymentStatus = 'Paid' | 'Pending' | 'Partial';

export interface DemoUserAccount {
  id: string;
  fullName: string;
  storeName: string;
  email: string;
  phone: string;
  password?: string;
}

export interface Product {
  id: string;
  name: string;
  tamilName: string;
  category:
    | 'Grains & Staples'
    | 'Dairy & Beverages'
    | 'Oils & Cooking'
    | 'Snacks & Biscuits'
    | 'Personal Care';
  unit: string;
  sellingPrice: number;
  gstRate: number;
  quantity: number;
  reorderLevel: number;
  suggestedRestock: number;
  weeklySoldUnits: number;
  aliases: string[];
}

export interface CreditPaymentRecord {
  id: string;
  date: string;
  amount: number;
  method: 'Cash' | 'UPI';
  status: 'Settled';
  note: string;
  noteTa?: string;
}

export interface Customer {
  id: string;
  customerCode: string;
  name: string;
  tamilName: string;
  phone: string;
  email: string;
  address: string;
  visitCount: number;
  totalSpent: number;
  lastPurchaseDate: string;
  outstandingCredit: number;
  creditDueNote: string;
  creditDueNoteTa?: string;
  loyaltyPoints: number;
  paymentHistory: CreditPaymentRecord[];
}

export interface TransactionItem {
  productId: string;
  productName: string;
  tamilName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Transaction {
  id: string;
  timestamp: string;
  customerId: string | null;
  customerName: string | null;
  customerNameTa?: string | null;
  items: TransactionItem[];
  totalAmount: number;
  gstAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  source: 'Counter' | 'Voice';
  handledBy: 'Sundararajan' | 'Kavitha' | 'Voice Co-Pilot';
}

export interface StockAdjustmentLog {
  id: string;
  timestamp: string;
  productId: string;
  productName: string;
  productNameTa?: string;
  delta: number;
  reason: string;
  reasonTa?: string;
  staffName: string;
}

export interface VoiceLogEntry {
  id: string;
  timestamp: string;
  transcript: string;
  response: string;
  tamilResponse: string;
  actionSummary: string;
  actionSummaryTa?: string;
  status: 'executed' | 'answered' | 'unrecognized' | 'clarify';
  /** Where the effect was saved. Everything today is local demo state. */
  storage?: 'demo' | 'firebase';
}

export interface StoreNotification {
  id: string;
  title: string;
  titleTa: string;
  detail: string;
  detailTa: string;
  timestamp: string;
  kind: 'sale' | 'stock' | 'credit';
  read: boolean;
}

export interface FestivalTrend {
  id: string;
  festivalName: string;
  tamilName: string;
  upcomingWindow: string;
  upcomingWindowTa: string;
  categories: string[];
  projectedUplift: string;
  projectedUpliftTa: string;
  sampleBasis: string;
  sampleBasisTa: string;
  recommendation: string;
  recommendationTa: string;
}

export interface LoyaltyReward {
  id: string;
  title: string;
  titleTa: string;
  pointsRequired: number;
  description: string;
  descriptionTa: string;
}

export interface PersonalOffer {
  id: string;
  title: string;
  titleTa: string;
  category: string;
  detail: string;
  detailTa: string;
  tag: string;
  tagTa: string;
}

function daysAgoIso(daysAgo: number, hour = 10, minute = 30): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function createSeedProducts(): Product[] {
  return [
    {
      id: 'prod-rice',
      name: 'Ponni Boiled Rice (5kg)',
      tamilName: 'பொன்னி அரிசி (5 கிலோ)',
      category: 'Grains & Staples',
      unit: 'packet',
      sellingPrice: 340,
      gstRate: 0,
      quantity: 28,
      reorderLevel: 10,
      suggestedRestock: 25,
      weeklySoldUnits: 34,
      aliases: ['rice', 'ponni', 'ponni rice', 'அரிசி', 'பொன்னி'],
    },
    {
      id: 'prod-milk',
      name: 'Aavin Full Cream Milk (500ml)',
      tamilName: 'ஆவின் பால் (500 மி.லி)',
      category: 'Dairy & Beverages',
      unit: 'packet',
      sellingPrice: 30,
      gstRate: 0,
      quantity: 7,
      reorderLevel: 15,
      suggestedRestock: 40,
      weeklySoldUnits: 92,
      aliases: ['milk', 'aavin', 'பால்'],
    },
    {
      id: 'prod-oil',
      name: 'Idhayam Gingelly Oil (1L)',
      tamilName: 'இதயம் நல்லெண்ணெய் (1 லிட்டர்)',
      category: 'Oils & Cooking',
      unit: 'bottle',
      sellingPrice: 365,
      gstRate: 5,
      quantity: 14,
      reorderLevel: 8,
      suggestedRestock: 15,
      weeklySoldUnits: 19,
      aliases: ['oil', 'cooking oil', 'gingelly oil', 'எண்ணெய்', 'நல்லெண்ணெய்'],
    },
    {
      id: 'prod-tea',
      name: 'Chakra Gold Tea Powder (250g)',
      tamilName: 'சக்ரா டீ தூள் (250 கிராம்)',
      category: 'Dairy & Beverages',
      unit: 'pack',
      sellingPrice: 145,
      gstRate: 5,
      quantity: 5,
      reorderLevel: 8,
      suggestedRestock: 20,
      weeklySoldUnits: 22,
      aliases: ['tea', 'tea powder', 'chakra', 'டீ', 'தேயிலை'],
    },
    {
      id: 'prod-biscuits',
      name: 'Britannia Marie Gold Biscuits',
      tamilName: 'மேரி கோல்ட் பிஸ்கட்',
      category: 'Snacks & Biscuits',
      unit: 'pack',
      sellingPrice: 25,
      gstRate: 12,
      quantity: 42,
      reorderLevel: 12,
      suggestedRestock: 30,
      weeklySoldUnits: 56,
      aliases: ['biscuit', 'biscuits', 'marie', 'பிஸ்கட்'],
    },
    {
      id: 'prod-soap',
      name: 'Mysore Sandal Soap (150g)',
      tamilName: 'மைசூர் சாண்டல் சோப்பு',
      category: 'Personal Care',
      unit: 'bar',
      sellingPrice: 78,
      gstRate: 18,
      quantity: 4,
      reorderLevel: 10,
      suggestedRestock: 24,
      weeklySoldUnits: 27,
      aliases: ['soap', 'sandal soap', 'சோப்பு'],
    },
    {
      id: 'prod-sugar',
      name: 'Sakthi Refined Sugar (1kg)',
      tamilName: 'சர்க்கரை (1 கிலோ)',
      category: 'Grains & Staples',
      unit: 'packet',
      sellingPrice: 48,
      gstRate: 5,
      quantity: 0,
      reorderLevel: 12,
      suggestedRestock: 30,
      weeklySoldUnits: 38,
      aliases: ['sugar', 'சர்க்கரை'],
    },
    {
      id: 'prod-flour',
      name: 'Aashirvaad Whole Wheat Flour (5kg)',
      tamilName: 'கோதுமை மாவு (5 கிலோ)',
      category: 'Grains & Staples',
      unit: 'bag',
      sellingPrice: 295,
      gstRate: 0,
      quantity: 16,
      reorderLevel: 6,
      suggestedRestock: 15,
      weeklySoldUnits: 14,
      aliases: ['flour', 'wheat flour', 'atta', 'மாவு', 'கோதுமை'],
    },
    {
      id: 'prod-dal',
      name: 'Toor Dal Premium (1kg)',
      tamilName: 'துவரம் பருப்பு (1 கிலோ)',
      category: 'Grains & Staples',
      unit: 'packet',
      sellingPrice: 175,
      gstRate: 0,
      quantity: 22,
      reorderLevel: 8,
      suggestedRestock: 20,
      weeklySoldUnits: 24,
      aliases: ['dal', 'toor dal', 'பருப்பு'],
    },
    {
      id: 'prod-coffee',
      name: 'Mylapore Filter Coffee (200g)',
      tamilName: 'பில்டர் காபி தூள் (200 கிராம்)',
      category: 'Dairy & Beverages',
      unit: 'pack',
      sellingPrice: 160,
      gstRate: 5,
      quantity: 19,
      reorderLevel: 6,
      suggestedRestock: 15,
      weeklySoldUnits: 16,
      aliases: ['coffee', 'filter coffee', 'காபி'],
    },
    {
      id: 'prod-turmeric',
      name: 'Erode Turmeric Powder (100g)',
      tamilName: 'ஈரோடு மஞ்சள் தூள் (100 கிராம்)',
      category: 'Oils & Cooking',
      unit: 'pack',
      sellingPrice: 42,
      gstRate: 5,
      quantity: 9,
      reorderLevel: 5,
      suggestedRestock: 15,
      weeklySoldUnits: 6,
      aliases: ['turmeric', 'manjal', 'மஞ்சள்'],
    },
  ];
}

export function createSeedCustomers(): Customer[] {
  return [
    {
      id: 'cust-ravi',
      customerCode: 'CUST-1042',
      name: 'Ravi Kumar',
      tamilName: 'ரவி குமார்',
      phone: '+91 98401 22410',
      email: 'ravi.kumar@example.in',
      address: '14 South Mada Street, Mylapore, Chennai',
      visitCount: 24,
      totalSpent: 14850,
      lastPurchaseDate: daysAgoIso(0, 9, 15),
      outstandingCredit: 650,
      creditDueNote: 'Monthly settlement cycle · Due by 5th of month',
      creditDueNoteTa: 'மாதாந்திர கணக்கு · மாதத்தின் 5-ஆம் தேதிக்குள் நிலுவை',
      loyaltyPoints: 340,
      paymentHistory: [
        {
          id: 'pay-ravi-1',
          date: daysAgoIso(5, 18, 20),
          amount: 500,
          method: 'UPI',
          status: 'Settled',
          note: 'Monthly ledger partial settlement',
          noteTa: 'மாதாந்திர கடன் பகுதி வரவு',
        },
        {
          id: 'pay-ravi-2',
          date: daysAgoIso(14, 11, 10),
          amount: 800,
          method: 'Cash',
          status: 'Settled',
          note: 'Cleared November bill',
          noteTa: 'நவம்பர் மாத பில் முழு வரவு',
        },
      ],
    },
    {
      id: 'cust-meenakshi',
      customerCode: 'CUST-1018',
      name: 'Meenakshi Sundaram',
      tamilName: 'மீனாட்சி சுந்தரம்',
      phone: '+91 98412 77890',
      email: 'meenakshi.s@example.in',
      address: '8 Luz Church Road, Mylapore, Chennai',
      visitCount: 31,
      totalSpent: 22400,
      lastPurchaseDate: daysAgoIso(0, 8, 40),
      outstandingCredit: 0,
      creditDueNote: 'All dues settled',
      creditDueNoteTa: 'கடன் நிலுவை எதுவுமில்லை',
      loyaltyPoints: 520,
      paymentHistory: [
        {
          id: 'pay-meen-1',
          date: daysAgoIso(7, 17, 45),
          amount: 1200,
          method: 'UPI',
          status: 'Settled',
          note: 'Full weekly account settled',
          noteTa: 'வாராந்திர கணக்கு முழு வரவு',
        },
      ],
    },
    {
      id: 'cust-karthik',
      customerCode: 'CUST-1025',
      name: 'Karthik Subramanian',
      tamilName: 'கார்த்திக் சுப்பிரமணியன்',
      phone: '+91 94440 55123',
      email: 'karthik.sub@example.in',
      address: '29 Kapaleeshwarar Sannidhi, Mylapore',
      visitCount: 18,
      totalSpent: 11240,
      lastPurchaseDate: daysAgoIso(1, 19, 10),
      outstandingCredit: 1450,
      creditDueNote: 'Weekly household account · Due this Sunday',
      creditDueNoteTa: 'வாராந்திர குடும்ப கணக்கு · இந்த ஞாயிறு நிலுவை',
      loyaltyPoints: 210,
      paymentHistory: [
        {
          id: 'pay-kar-1',
          date: daysAgoIso(10, 20, 0),
          amount: 600,
          method: 'Cash',
          status: 'Settled',
          note: 'Evening counter repayment',
          noteTa: 'மாலை கவுண்டர் வரவு',
        },
      ],
    },
    {
      id: 'cust-lakshmi',
      customerCode: 'CUST-1031',
      name: 'Lakshmi Narayanan',
      tamilName: 'லட்சுமி நாராயணன்',
      phone: '+91 98842 19034',
      email: 'lakshmi.n@example.in',
      address: '3 East Mada Street, Mylapore',
      visitCount: 27,
      totalSpent: 19620,
      lastPurchaseDate: daysAgoIso(2, 11, 25),
      outstandingCredit: 420,
      creditDueNote: 'Monthly ledger · Due in 6 days',
      creditDueNoteTa: 'மாதாந்திர கணக்கு · 6 நாட்களில் நிலுவை',
      loyaltyPoints: 410,
      paymentHistory: [
        {
          id: 'pay-lak-1',
          date: daysAgoIso(9, 10, 30),
          amount: 950,
          method: 'UPI',
          status: 'Settled',
          note: 'Settled weekly staples balance',
          noteTa: 'வாராந்திர மளிகை நிலுவை வரவு',
        },
      ],
    },
    {
      id: 'cust-senthil',
      customerCode: 'CUST-1054',
      name: 'Senthil Nathan',
      tamilName: 'செந்தில் நாதன்',
      phone: '+91 97909 44812',
      email: 'senthil.n@example.in',
      address: '42 Mandaveli Lane, Chennai',
      visitCount: 11,
      totalSpent: 6420,
      lastPurchaseDate: daysAgoIso(21, 16, 50),
      outstandingCredit: 0,
      creditDueNote: 'No pending dues',
      creditDueNoteTa: 'கடன் நிலுவை இல்லை',
      loyaltyPoints: 120,
      paymentHistory: [],
    },
    {
      id: 'cust-anitha',
      customerCode: 'CUST-1060',
      name: 'Anitha Balasubramanian',
      tamilName: 'அனிதா பாலசுப்பிரமணியன்',
      phone: '+91 98407 61329',
      email: 'anitha.b@example.in',
      address: '19 Kutchery Road, Mylapore',
      visitCount: 14,
      totalSpent: 8790,
      lastPurchaseDate: daysAgoIso(16, 10, 5),
      outstandingCredit: 380,
      creditDueNote: 'Due within 4 days',
      creditDueNoteTa: '4 நாட்களில் நிலுவை',
      loyaltyPoints: 175,
      paymentHistory: [
        {
          id: 'pay-ani-1',
          date: daysAgoIso(20, 12, 15),
          amount: 450,
          method: 'Cash',
          status: 'Settled',
          note: 'Partial payment on account',
          noteTa: 'கணக்கில் பகுதி வரவு',
        },
      ],
    },
  ];
}

export function createSeedTransactions(): Transaction[] {
  return [
    {
      id: 'TXN-2409',
      timestamp: daysAgoIso(0, 9, 15),
      customerId: 'cust-ravi',
      customerName: 'Ravi Kumar',
      customerNameTa: 'ரவி குமார்',
      items: [
        {
          productId: 'prod-rice',
          productName: 'Ponni Boiled Rice (5kg)',
          tamilName: 'பொன்னி அரிசி (5 கிலோ)',
          quantity: 1,
          unitPrice: 340,
          subtotal: 340,
        },
        {
          productId: 'prod-milk',
          productName: 'Aavin Full Cream Milk (500ml)',
          tamilName: 'ஆவின் பால் (500 மி.லி)',
          quantity: 2,
          unitPrice: 30,
          subtotal: 60,
        },
      ],
      totalAmount: 400,
      gstAmount: 0,
      paymentMethod: 'Credit',
      paymentStatus: 'Pending',
      source: 'Counter',
      handledBy: 'Kavitha',
    },
    {
      id: 'TXN-2408',
      timestamp: daysAgoIso(0, 8, 40),
      customerId: 'cust-meenakshi',
      customerName: 'Meenakshi Sundaram',
      customerNameTa: 'மீனாட்சி சுந்தரம்',
      items: [
        {
          productId: 'prod-oil',
          productName: 'Idhayam Gingelly Oil (1L)',
          tamilName: 'இதயம் நல்லெண்ணெய் (1 லிட்டர்)',
          quantity: 2,
          unitPrice: 365,
          subtotal: 730,
        },
        {
          productId: 'prod-coffee',
          productName: 'Mylapore Filter Coffee (200g)',
          tamilName: 'பில்டர் காபி தூள் (200 கிராம்)',
          quantity: 1,
          unitPrice: 160,
          subtotal: 160,
        },
      ],
      totalAmount: 890,
      gstAmount: 45,
      paymentMethod: 'UPI',
      paymentStatus: 'Paid',
      source: 'Counter',
      handledBy: 'Sundararajan',
    },
    {
      id: 'TXN-2407',
      timestamp: daysAgoIso(0, 7, 50),
      customerId: null,
      customerName: null,
      customerNameTa: null,
      items: [
        {
          productId: 'prod-milk',
          productName: 'Aavin Full Cream Milk (500ml)',
          tamilName: 'ஆவின் பால் (500 மி.லி)',
          quantity: 4,
          unitPrice: 30,
          subtotal: 120,
        },
        {
          productId: 'prod-biscuits',
          productName: 'Britannia Marie Gold Biscuits',
          tamilName: 'மேரி கோல்ட் பிஸ்கட்',
          quantity: 2,
          unitPrice: 25,
          subtotal: 50,
        },
      ],
      totalAmount: 170,
      gstAmount: 6,
      paymentMethod: 'Cash',
      paymentStatus: 'Paid',
      source: 'Voice',
      handledBy: 'Voice Co-Pilot',
    },
    {
      id: 'TXN-2406',
      timestamp: daysAgoIso(1, 19, 10),
      customerId: 'cust-karthik',
      customerName: 'Karthik Subramanian',
      customerNameTa: 'கார்த்திக் சுப்பிரமணியன்',
      items: [
        {
          productId: 'prod-flour',
          productName: 'Aashirvaad Whole Wheat Flour (5kg)',
          tamilName: 'கோதுமை மாவு (5 கிலோ)',
          quantity: 2,
          unitPrice: 295,
          subtotal: 590,
        },
        {
          productId: 'prod-dal',
          productName: 'Toor Dal Premium (1kg)',
          tamilName: 'துவரம் பருப்பு (1 கிலோ)',
          quantity: 2,
          unitPrice: 175,
          subtotal: 350,
        },
      ],
      totalAmount: 940,
      gstAmount: 0,
      paymentMethod: 'Credit',
      paymentStatus: 'Pending',
      source: 'Counter',
      handledBy: 'Kavitha',
    },
    {
      id: 'TXN-2405',
      timestamp: daysAgoIso(1, 11, 30),
      customerId: null,
      customerName: null,
      customerNameTa: null,
      items: [
        {
          productId: 'prod-tea',
          productName: 'Chakra Gold Tea Powder (250g)',
          tamilName: 'சக்ரா டீ தூள் (250 கிராம்)',
          quantity: 3,
          unitPrice: 145,
          subtotal: 435,
        },
        {
          productId: 'prod-soap',
          productName: 'Mysore Sandal Soap (150g)',
          tamilName: 'மைசூர் சாண்டல் சோப்பு',
          quantity: 4,
          unitPrice: 78,
          subtotal: 312,
        },
      ],
      totalAmount: 747,
      gstAmount: 78,
      paymentMethod: 'UPI',
      paymentStatus: 'Paid',
      source: 'Counter',
      handledBy: 'Kavitha',
    },
    {
      id: 'TXN-2404',
      timestamp: daysAgoIso(2, 11, 25),
      customerId: 'cust-lakshmi',
      customerName: 'Lakshmi Narayanan',
      customerNameTa: 'லட்சுமி நாராயணன்',
      items: [
        {
          productId: 'prod-rice',
          productName: 'Ponni Boiled Rice (5kg)',
          tamilName: 'பொன்னி அரிசி (5 கிலோ)',
          quantity: 3,
          unitPrice: 340,
          subtotal: 1020,
        },
        {
          productId: 'prod-turmeric',
          productName: 'Erode Turmeric Powder (100g)',
          tamilName: 'ஈரோடு மஞ்சள் தூள் (100 கிராம்)',
          quantity: 2,
          unitPrice: 42,
          subtotal: 84,
        },
      ],
      totalAmount: 1104,
      gstAmount: 4,
      paymentMethod: 'UPI',
      paymentStatus: 'Paid',
      source: 'Counter',
      handledBy: 'Sundararajan',
    },
    {
      id: 'TXN-2403',
      timestamp: daysAgoIso(3, 17, 45),
      customerId: null,
      customerName: null,
      customerNameTa: null,
      items: [
        {
          productId: 'prod-oil',
          productName: 'Idhayam Gingelly Oil (1L)',
          tamilName: 'இதயம் நல்லெண்ணெய் (1 லிட்டர்)',
          quantity: 3,
          unitPrice: 365,
          subtotal: 1095,
        },
      ],
      totalAmount: 1095,
      gstAmount: 55,
      paymentMethod: 'Cash',
      paymentStatus: 'Paid',
      source: 'Counter',
      handledBy: 'Kavitha',
    },
    {
      id: 'TXN-2402',
      timestamp: daysAgoIso(4, 10, 20),
      customerId: 'cust-ravi',
      customerName: 'Ravi Kumar',
      customerNameTa: 'ரவி குமார்',
      items: [
        {
          productId: 'prod-dal',
          productName: 'Toor Dal Premium (1kg)',
          tamilName: 'துவரம் பருப்பு (1 கிலோ)',
          quantity: 2,
          unitPrice: 175,
          subtotal: 350,
        },
        {
          productId: 'prod-biscuits',
          productName: 'Britannia Marie Gold Biscuits',
          tamilName: 'மேரி கோல்ட் பிஸ்கட்',
          quantity: 4,
          unitPrice: 25,
          subtotal: 100,
        },
      ],
      totalAmount: 450,
      gstAmount: 12,
      paymentMethod: 'UPI',
      paymentStatus: 'Paid',
      source: 'Counter',
      handledBy: 'Kavitha',
    },
    {
      id: 'TXN-2401',
      timestamp: daysAgoIso(5, 18, 5),
      customerId: 'cust-meenakshi',
      customerName: 'Meenakshi Sundaram',
      customerNameTa: 'மீனாட்சி சுந்தரம்',
      items: [
        {
          productId: 'prod-rice',
          productName: 'Ponni Boiled Rice (5kg)',
          tamilName: 'பொன்னி அரிசி (5 கிலோ)',
          quantity: 4,
          unitPrice: 340,
          subtotal: 1360,
        },
      ],
      totalAmount: 1360,
      gstAmount: 0,
      paymentMethod: 'Cash',
      paymentStatus: 'Paid',
      source: 'Counter',
      handledBy: 'Sundararajan',
    },
    {
      id: 'TXN-2400',
      timestamp: daysAgoIso(6, 9, 45),
      customerId: null,
      customerName: null,
      customerNameTa: null,
      items: [
        {
          productId: 'prod-coffee',
          productName: 'Mylapore Filter Coffee (200g)',
          tamilName: 'பில்டர் காபி தூள் (200 கிராம்)',
          quantity: 3,
          unitPrice: 160,
          subtotal: 480,
        },
        {
          productId: 'prod-tea',
          productName: 'Chakra Gold Tea Powder (250g)',
          tamilName: 'சக்ரா டீ தூள் (250 கிராம்)',
          quantity: 3,
          unitPrice: 145,
          subtotal: 435,
        },
      ],
      totalAmount: 915,
      gstAmount: 46,
      paymentMethod: 'UPI',
      paymentStatus: 'Paid',
      source: 'Counter',
      handledBy: 'Kavitha',
    },
  ];
}

export function createSeedStockAdjustments(): StockAdjustmentLog[] {
  return [
    {
      id: 'adj-1',
      timestamp: daysAgoIso(0, 6, 45),
      productId: 'prod-milk',
      productName: 'Aavin Full Cream Milk (500ml)',
      productNameTa: 'ஆவின் பால் (500 மி.லி)',
      delta: 20,
      reason: 'Morning dairy crate delivery',
      reasonTa: 'காலை பால் கிரேட் வரவு',
      staffName: 'Kavitha',
    },
    {
      id: 'adj-2',
      timestamp: daysAgoIso(1, 15, 20),
      productId: 'prod-biscuits',
      productName: 'Britannia Marie Gold Biscuits',
      productNameTa: 'மேரி கோல்ட் பிஸ்கட்',
      delta: -2,
      reason: 'Damaged outer packs removed',
      reasonTa: 'சேதமடைந்த பாக்கெட்டுகள் நீக்கம்',
      staffName: 'Kavitha',
    },
  ];
}

export function createSeedVoiceHistory(): VoiceLogEntry[] {
  return [
    {
      id: 'v-1',
      timestamp: daysAgoIso(0, 7, 50),
      transcript: 'Sold four packets of milk and two biscuits for cash',
      response: 'Recorded ₹170 cash walk-in sale (TXN-2407) and updated Milk & Biscuits inventory.',
      tamilResponse: '₹170 ரொக்க விற்பனை (TXN-2407) பதிவு செய்யப்பட்டு பால் மற்றும் பிஸ்கட் இருப்பு புதுப்பிக்கப்பட்டது.',
      actionSummary: 'Sale TXN-2407 · ₹170',
      actionSummaryTa: 'விற்பனை TXN-2407 · ₹170',
      status: 'executed',
      storage: 'demo',
    },
    {
      id: 'v-2',
      timestamp: daysAgoIso(1, 16, 15),
      transcript: 'Which products are running low?',
      response:
        '3 items need attention: Sakthi Refined Sugar (out of stock), Mysore Sandal Soap (4 left), and Chakra Gold Tea Powder (5 left).',
      tamilResponse:
        '3 பொருட்கள் குறைவாக உள்ளன: சர்க்கரை (0), மைசூர் சாண்டல் சோப்பு (4), சக்ரா டீ தூள் (5).',
      actionSummary: 'Inventory Check',
      actionSummaryTa: 'சரக்கு சரிபார்ப்பு',
      status: 'answered',
      storage: 'demo',
    },
  ];
}

export const FESTIVAL_TRENDS: FestivalTrend[] = [
  {
    id: 'fest-karthigai',
    festivalName: 'Karthigai Deepam',
    tamilName: 'கார்த்திகை தீபம்',
    upcomingWindow: 'In 8 days (Sample Calendar)',
    upcomingWindowTa: '8 நாட்களில் (மாதிரி அட்டவணை)',
    categories: ['Oils & Cooking', 'Grains & Staples'],
    projectedUplift: '+42% Gingelly Oil & Jaggery demand (Sample Estimate)',
    projectedUpliftTa: '+42% நல்லெண்ணெய் மற்றும் வெல்லம் தேவை (மாதிரி கணிப்பு)',
    sampleBasis: 'Based on sample neighbourhood festival billing patterns',
    sampleBasisTa: 'மாதிரி பண்டிகை கால கடை விற்பனை போக்கு அடிப்படையில்',
    recommendation:
      'Stock +15 extra bottles of Idhayam Gingelly Oil (1L) and bundle with deepam cotton wicks.',
    recommendationTa:
      'இதயம் நல்லெண்ணெய் கூடுதலாக 15 பாட்டில்கள் இருப்பு வைத்து விளக்குத் திரியுடன் வழங்கவும்.',
  },
  {
    id: 'fest-margazhi',
    festivalName: 'Margazhi Dawn & Pongal Prep',
    tamilName: 'மார்கழி & பொங்கல்',
    upcomingWindow: 'Next 4–6 weeks (Sample Calendar)',
    upcomingWindowTa: 'அடுத்த 4–6 வாரங்களில் (மாதிரி அட்டவணை)',
    categories: ['Grains & Staples', 'Dairy & Beverages'],
    projectedUplift: '+55% Ponni Rice, Toor Dal & Filter Coffee demand (Sample Estimate)',
    projectedUpliftTa: '+55% பொன்னி அரிசி, துவரம் பருப்பு & காபி தேவை (மாதிரி கணிப்பு)',
    sampleBasis: 'Based on sample prior-year December–January provision ledger',
    sampleBasisTa: 'கடந்த ஆண்டு மார்கழி–தை மாத மாதிரி கணக்குகளின் அடிப்படையில்',
    recommendation:
      'Pre-order 30 bags of Ponni Rice (5kg) and keep early-morning Aavin Milk stock at 40+ packets.',
    recommendationTa:
      'பொன்னி அரிசி 30 பைகள் முன்பதிவு செய்து அதிகாலை ஆவின் பால் 40+ பாக்கெட்டுகள் வைத்திருக்கவும்.',
  },
  {
    id: 'fest-thaipoosam',
    festivalName: 'Thai Poosam',
    tamilName: 'தைப்பூசம்',
    upcomingWindow: 'Late January (Sample Calendar)',
    upcomingWindowTa: 'ஜனவரி இறுதியில் (மாதிரி அட்டவணை)',
    categories: ['Dairy & Beverages', 'Personal Care'],
    projectedUplift: '+28% Milk, Turmeric & Sandal Soap demand (Sample Estimate)',
    projectedUpliftTa: '+28% பால், மஞ்சள் மற்றும் சாண்டல் சோப்பு தேவை (மாதிரி கணிப்பு)',
    sampleBasis: 'Based on sample Mylapore temple-precinct footfall pattern',
    sampleBasisTa: 'மயிலாப்பூர் கோவில் சுற்றுவட்டார மாதிரி வருகை அடிப்படையில்',
    recommendation:
      'Ensure Mysore Sandal Soap and Erode Turmeric remain above 20 units prior to festival week.',
    recommendationTa:
      'திருவிழா வாரத்திற்கு முன் சாண்டல் சோப்பு மற்றும் ஈரோடு மஞ்சள் 20+ இருப்பில் வைக்கவும்.',
  },
];

export const LOYALTY_REWARDS: LoyaltyReward[] = [
  {
    id: 'rew-50',
    title: '₹50 Staple Basket Voucher',
    titleTa: '₹50 மளிகை தள்ளுபடி வவுச்சர்',
    pointsRequired: 200,
    description: 'Applicable on Ponni Rice, Toor Dal, or Wheat Flour (Demo Reward)',
    descriptionTa: 'பொன்னி அரிசி, துவரம் பருப்பு அல்லது கோதுமை மாவுக்குப் பயன்படுத்தலாம் (மாதிரி சலுகை)',
  },
  {
    id: 'rew-coffee',
    title: 'Complimentary Filter Coffee Pack (200g)',
    titleTa: 'இலவச பில்டர் காபி தூள் (200 கிராம்)',
    pointsRequired: 350,
    description: 'Redeem at counter on your next store visit (Demo Reward)',
    descriptionTa: 'அடுத்த கடை வருகையில் கவுண்டரில் பெறலாம் (மாதிரி சலுகை)',
  },
  {
    id: 'rew-oil',
    title: '₹120 Festival Oil Bundle Discount',
    titleTa: '₹120 பண்டிகை எண்ணெய் தள்ளுபடி',
    pointsRequired: 500,
    description: 'Valid on 2L Gingelly Oil purchases (Demo Reward)',
    descriptionTa: '2 லிட்டர் நல்லெண்ணெய் வாங்கும் போது செல்லுபடியாகும் (மாதிரி சலுகை)',
  },
];

export const PERSONAL_OFFERS: PersonalOffer[] = [
  {
    id: 'off-1',
    title: 'Morning Coffee + Marie Combo',
    titleTa: 'காலை காபி + மேரி பிஸ்கட் காம்போ',
    category: 'Dairy & Beverages',
    detail: 'Save ₹15 when pairing Mylapore Filter Coffee (200g) with 2 packs of Marie Gold.',
    detailTa: 'மயிலாப்பூர் பில்டர் காபியுடன் 2 மேரி கோல்ட் பிஸ்கட் வாங்கும்போது ₹15 சேமிப்பு.',
    tag: 'Demo Suggestion',
    tagTa: 'மாதிரி பரிந்துரை',
  },
  {
    id: 'off-2',
    title: 'Monthly Ponni Rice Refill Reminder',
    titleTa: 'மாதாந்திர பொன்னி அரிசி நினைவூட்டல்',
    category: 'Grains & Staples',
    detail: 'Based on your sample purchase cadence, consider reserving your 5kg Ponni Rice bag early.',
    detailTa: 'உங்கள் மாதிரி வாங்கும் சுழற்சிப்படி 5 கிலோ பொன்னி அரிசியை முன்பதிவு செய்யலாம்.',
    tag: 'Demo Suggestion',
    tagTa: 'மாதிரி பரிந்துரை',
  },
  {
    id: 'off-3',
    title: 'Karthigai Deepam Gingelly Oil Pack',
    titleTa: 'கார்த்திகை தீபம் நல்லெண்ணெய் தொகுப்பு',
    category: 'Oils & Cooking',
    detail: 'Complimentary cotton deepam wicks with every 1L Idhayam Gingelly Oil bottle.',
    detailTa: 'ஒவ்வொரு 1 லிட்டர் இதயம் நல்லெண்ணெய்யுடன் விளக்குத் திரி இலவசம்.',
    tag: 'Demo Offer',
    tagTa: 'மாதிரி சலுகை',
  },
];