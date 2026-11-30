'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createSeedCustomers,
  createSeedProducts,
  createSeedStockAdjustments,
  createSeedTransactions,
  createSeedVoiceHistory,
  type Customer,
  type DemoUserAccount,
  type PaymentMethod,
  type Product,
  type StockAdjustmentLog,
  type StoreNotification,
  type Transaction,
  type TransactionItem,
  type UserRole,
  type VoiceLogEntry,
} from '../mock/seedData';
import { interpretVoiceCommand, type PendingCommand, type VoiceCommandOutcome } from './voiceProcessor';
import { useI18n, type Language } from '../../lib/i18n';
import { formatINR } from '../../lib/utils/format';
import { canAccessRole } from '../../lib/auth/accounts';
import {
  isRegistrationInFlight,
  logout as firebaseLogout,
  resolveAccount,
  watchAuthState,
} from '../../lib/firebase/auth';
import { isFirebaseConfigured } from '../../lib/firebase/client';
import type { AuthErrorKey, ResolvedAccount } from '../../lib/firebase/types';

const STORAGE_KEY = 'olivagai_workspace_state_v2';

/** The signed-in account, resolved from Firebase Auth + Firestore (never from localStorage). */
export type StoreAccount = DemoUserAccount & {
  role: UserRole;
  storeId?: string;
  registrationStatus?: 'active';
};

export type AuthSessionStatus = 'loading' | 'signedOut' | 'signedIn' | 'blocked';

export interface AuthSession {
  status: AuthSessionStatus;
  /** Why the signed-in Firebase user was not allowed into a workspace (pending, suspended, ...). */
  errorKey?: AuthErrorKey;
}

function toStoreAccount(a: ResolvedAccount): StoreAccount {
  return {
    id: a.uid,
    fullName: a.fullName,
    storeName: a.storeName,
    email: a.email,
    phone: a.phone,
    role: a.role,
    storeId: a.storeId,
    registrationStatus: 'active',
  };
}

export interface OnboardingState {
  owner: boolean;
  staff: boolean;
  customer: boolean;
}

interface PersistedState {
  role: UserRole;
  language: Language;
  sessionUser: StoreAccount | null;
  registeredUsers: StoreAccount[];
  onboardingCompleted: OnboardingState;
  activeOnboardingOpen: boolean;
  products: Product[];
  customers: Customer[];
  transactions: Transaction[];
  stockAdjustments: StockAdjustmentLog[];
  voiceHistory: VoiceLogEntry[];
  notifications: StoreNotification[];
}

export interface RecordSaleInput {
  items: { productId: string; quantity: number }[];
  customerId: string | null;
  paymentMethod: PaymentMethod;
  source?: 'Counter' | 'Voice';
  handledBy?: 'Sundararajan' | 'Kavitha' | 'Voice Co-Pilot';
}

interface StoreContextValue extends PersistedState {
  hydrated: boolean;
  setRole: (role: UserRole) => void;
  alignRoleSilently: (role: UserRole) => void;
  setLanguage: (lang: Language) => void;
  auth: AuthSession;
  logoutDemo: () => Promise<void>;
  completeOnboarding: (role: UserRole) => void;
  reopenOnboarding: () => void;
  closeOnboardingModal: () => void;
  recordSale: (input: RecordSaleInput) => Transaction | null;
  addProduct: (input: Omit<Product, 'id' | 'weeklySoldUnits' | 'aliases' | 'gstRate'> & { gstRate?: number }) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  adjustStock: (productId: string, delta: number, reason?: string, staffName?: string) => void;
  recordCreditPayment: (customerId: string, amount: number, method: 'Cash' | 'UPI', note?: string) => void;
  updateCustomerProfile: (
    customerId: string,
    patch: Partial<Pick<Customer, 'name' | 'phone' | 'email' | 'address'>>
  ) => void;
  redeemLoyaltyReward: (customerId: string, pointsCost: number, rewardTitle: string) => boolean;
  runVoiceCommand: (transcript: string, pending?: PendingCommand | null) => VoiceCommandOutcome;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  updateSessionAccount: (
    patch: Partial<Pick<StoreAccount, 'fullName' | 'storeName' | 'email' | 'phone'>>
  ) => void;
  resetDemoData: () => void;
}

function createInitialState(): PersistedState {
  return {
    role: 'owner',
    language: 'en',
    sessionUser: null,
    registeredUsers: [],
    onboardingCompleted: { owner: false, staff: false, customer: false },
    activeOnboardingOpen: false,
    products: createSeedProducts(),
    customers: createSeedCustomers(),
    transactions: createSeedTransactions(),
    stockAdjustments: createSeedStockAdjustments(),
    voiceHistory: createSeedVoiceHistory(),
    notifications: [
      {
        id: 'notif-1',
        title: 'Low Stock: Aavin Full Cream Milk (500ml)',
        titleTa: 'குறைந்த இருப்பு: ஆவின் பால் (500 மி.லி)',
        detail: 'Only 7 packets remaining against 15-packet threshold.',
        detailTa: 'குறைந்தபட்ச அளவு 15-க்கு எதிராக 7 பாக்கெட்டுகள் மட்டுமே உள்ளன.',
        timestamp: new Date().toISOString(),
        kind: 'stock',
        read: false,
      },
      {
        id: 'notif-2',
        title: 'Billing Completed · TXN-2409',
        titleTa: 'பில் நிறைவடைந்தது · TXN-2409',
        detail: '₹400 Credit bill recorded for Ravi Kumar by Kavitha.',
        detailTa: 'கவிதா மூலம் ரவி குமாருக்கு ₹400 கடன் பில் பதிவு செய்யப்பட்டது.',
        timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
        kind: 'sale',
        read: false,
      },
      {
        id: 'notif-3',
        title: 'Inventory Stock Adjustment · Aavin Milk',
        titleTa: 'சரக்கு இருப்பு மாற்றம் · ஆவின் பால்',
        detail: '+20 packets added (Morning dairy crate delivery) by Kavitha.',
        detailTa: '+20 பாக்கெட்டுகள் சேர்க்கப்பட்டது (காலை பால் கிரேட் வரவு) · கவிதா.',
        timestamp: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
        kind: 'stock',
        read: false,
      },
    ],
  };
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { language, setLanguage: setI18nLanguage, hydrated: i18nHydrated } = useI18n();
  const [state, setState] = useState<PersistedState>(createInitialState);
  const [hydrated, setHydrated] = useState(false);
  const [auth, setAuth] = useState<AuthSession>({
    status: isFirebaseConfigured() ? 'loading' : 'signedOut',
    errorKey: isFirebaseConfigured() ? undefined : 'errConfigMissing',
  });

  // Follow Firebase Authentication. The workspace opens only for a user whose
  // profile and store membership both validate; everyone else has no session.
  useEffect(() => {
    if (!isFirebaseConfigured()) return;
    let cancelled = false;
    const unsubscribe = watchAuthState(async (user) => {
      if (!user) {
        if (cancelled) return;
        setAuth({ status: 'signedOut' });
        setState((prev) => (prev.sessionUser ? { ...prev, sessionUser: null } : prev));
        return;
      }
      if (isRegistrationInFlight()) return; // profile is still being created
      const resolved = await resolveAccount(user.uid);
      if (cancelled || isRegistrationInFlight()) return;
      if (!resolved.ok) {
        setAuth({ status: 'blocked', errorKey: resolved.errorKey });
        setState((prev) => (prev.sessionUser ? { ...prev, sessionUser: null } : prev));
        return;
      }
      const account = toStoreAccount(resolved.value);
      setAuth({ status: 'signedIn' });
      setState((prev) => ({
        ...prev,
        sessionUser: account,
        role: account.role,
        activeOnboardingOpen: prev.role === account.role ? prev.activeOnboardingOpen : false,
      }));
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PersistedState>;
        if (parsed.products && parsed.customers && parsed.transactions) {
          const seedCustMap = new Map(createSeedCustomers().map((c) => [c.id, c]));
          const seedProdMap = new Map(createSeedProducts().map((p) => [p.id, p]));
          setState((prev) => ({
            ...prev,
            // Identity and role come from Firebase, never from localStorage.
            language: language,
            onboardingCompleted: parsed.onboardingCompleted ?? prev.onboardingCompleted,
            products: parsed.products ?? prev.products,
            customers: (parsed.customers ?? prev.customers).map((c) => {
              const seed = seedCustMap.get(c.id);
              return {
                ...c,
                creditDueNoteTa: c.creditDueNoteTa ?? seed?.creditDueNoteTa,
                paymentHistory: c.paymentHistory.map((ph) => ({
                  ...ph,
                  noteTa:
                    ph.noteTa ??
                    seed?.paymentHistory.find((sp) => sp.id === ph.id)?.noteTa,
                })),
              };
            }),
            transactions: (parsed.transactions ?? prev.transactions).map((tx) => ({
              ...tx,
              customerNameTa:
                tx.customerNameTa ??
                (tx.customerId ? seedCustMap.get(tx.customerId)?.tamilName ?? null : null),
            })),
            stockAdjustments: (parsed.stockAdjustments ?? prev.stockAdjustments).map((adj) => ({
              ...adj,
              productNameTa:
                adj.productNameTa ?? seedProdMap.get(adj.productId)?.tamilName,
            })),
            voiceHistory: parsed.voiceHistory ?? prev.voiceHistory,
            notifications: (parsed.notifications ?? prev.notifications).map((n) => ({
              ...n,
              read: n.read ?? false,
            })),
          }));
        }
      }
    } catch {
      // Keep clean seed state if localStorage is invalid
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || !i18nHydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...state, language, sessionUser: null, registeredUsers: [] })
      );
    } catch {
      // Ignore quota errors
    }
  }, [state, language, hydrated, i18nHydrated]);

  const setRole = useCallback((role: UserRole) => {
    setState((prev) => {
      if (!canAccessRole(prev.sessionUser, role)) return prev;
      return {
        ...prev,
        role,
        activeOnboardingOpen: !prev.onboardingCompleted[role],
      };
    });
  }, []);

  const alignRoleSilently = useCallback((role: UserRole) => {
    setState((prev) => {
      if (prev.role === role || !canAccessRole(prev.sessionUser, role)) return prev;
      return { ...prev, role };
    });
  }, []);

  const setLanguage = useCallback(
    (nextLanguage: Language) => {
      setI18nLanguage(nextLanguage);
      setState((prev) => ({ ...prev, language: nextLanguage }));
    },
    [setI18nLanguage]
  );

  const logoutDemo = useCallback(async () => {
    await firebaseLogout();
    setState((prev) => ({ ...prev, sessionUser: null }));
  }, []);

  const completeOnboarding = useCallback((role: UserRole) => {
    setState((prev) => ({
      ...prev,
      onboardingCompleted: { ...prev.onboardingCompleted, [role]: true },
      activeOnboardingOpen: false,
    }));
  }, []);

  const reopenOnboarding = useCallback(() => {
    setState((prev) => ({ ...prev, activeOnboardingOpen: true }));
  }, []);

  const closeOnboardingModal = useCallback(() => {
    setState((prev) => ({
      ...prev,
      onboardingCompleted: { ...prev.onboardingCompleted, [prev.role]: true },
      activeOnboardingOpen: false,
    }));
  }, []);

  const recordSale = useCallback((input: RecordSaleInput): Transaction | null => {
    let createdTxn: Transaction | null = null;

    setState((prev) => {
      const lineItems: TransactionItem[] = [];
      let gstTotal = 0;

      for (const req of input.items) {
        if (req.quantity <= 0) continue;
        const prod = prev.products.find((p) => p.id === req.productId);
        if (!prod) continue;
        const sub = prod.sellingPrice * req.quantity;
        gstTotal += Math.round((sub * prod.gstRate) / 100);
        lineItems.push({
          productId: prod.id,
          productName: prod.name,
          tamilName: prod.tamilName,
          quantity: req.quantity,
          unitPrice: prod.sellingPrice,
          subtotal: sub,
        });
      }

      if (lineItems.length === 0) return prev;

      const totalAmount = lineItems.reduce((sum, item) => sum + item.subtotal, 0);
      const customer = input.customerId
        ? prev.customers.find((c) => c.id === input.customerId) ?? null
        : null;

      const handler =
        input.handledBy ??
        (input.source === 'Voice'
          ? 'Voice Co-Pilot'
          : prev.role === 'staff'
            ? 'Kavitha'
            : 'Sundararajan');

      const nextNum = 2410 + prev.transactions.length;
      const txn: Transaction = {
        id: `TXN-${nextNum}`,
        timestamp: new Date().toISOString(),
        customerId: customer ? customer.id : null,
        customerName: customer ? customer.name : null,
        customerNameTa: customer ? customer.tamilName : null,
        items: lineItems,
        totalAmount,
        gstAmount: gstTotal,
        paymentMethod: input.paymentMethod,
        paymentStatus: input.paymentMethod === 'Credit' ? 'Pending' : 'Paid',
        source: input.source ?? 'Counter',
        handledBy: handler,
      };
      createdTxn = txn;

      const nextProducts = prev.products.map((prod) => {
        const sold = lineItems.find((li) => li.productId === prod.id);
        if (!sold) return prod;
        return {
          ...prod,
          quantity: Math.max(0, prod.quantity - sold.quantity),
          weeklySoldUnits: prod.weeklySoldUnits + sold.quantity,
        };
      });

      const earnedPoints = Math.max(1, Math.floor(totalAmount / 50));
      const nextCustomers = customer
        ? prev.customers.map((c) =>
            c.id === customer.id
              ? {
                  ...c,
                  visitCount: c.visitCount + 1,
                  totalSpent: c.totalSpent + totalAmount,
                  lastPurchaseDate: txn.timestamp,
                  loyaltyPoints: c.loyaltyPoints + earnedPoints,
                  outstandingCredit:
                    input.paymentMethod === 'Credit'
                      ? c.outstandingCredit + totalAmount
                      : c.outstandingCredit,
                }
              : c
          )
        : prev.customers;

      const methodTa =
        input.paymentMethod === 'Cash'
          ? 'ரொக்கம்'
          : input.paymentMethod === 'Credit'
            ? 'கடன்'
            : 'UPI';

      const newNotification: StoreNotification = {
        id: `notif-${Date.now()}`,
        title: `Sale Recorded · ${txn.id}`,
        titleTa: `விற்பனை பதிவு · ${txn.id}`,
        detail: `${formatINR(totalAmount)} via ${input.paymentMethod}${customer ? ` (${customer.name})` : ''}`,
        detailTa: `${formatINR(totalAmount)} (${methodTa})${customer ? ` · ${customer.tamilName}` : ''}`,
        timestamp: txn.timestamp,
        kind: 'sale',
        read: false,
      };

      return {
        ...prev,
        products: nextProducts,
        customers: nextCustomers,
        transactions: [txn, ...prev.transactions],
        notifications: [newNotification, ...prev.notifications].slice(0, 10),
      };
    });

    return createdTxn;
  }, []);

  const addProduct = useCallback(
    (input: Omit<Product, 'id' | 'weeklySoldUnits' | 'aliases' | 'gstRate'> & { gstRate?: number }) => {
      setState((prev) => {
        const newProduct: Product = {
          ...input,
          gstRate: input.gstRate ?? 5,
          id: `prod-${Date.now()}`,
          weeklySoldUnits: 0,
          aliases: [input.name.toLowerCase(), input.tamilName],
        };
        return {
          ...prev,
          products: [newProduct, ...prev.products],
        };
      });
    },
    []
  );

  const updateProduct = useCallback((id: string, patch: Partial<Product>) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const adjustStock = useCallback(
    (productId: string, delta: number, reason = 'Manual stock update', staffName?: string) => {
      setState((prev) => {
        const target = prev.products.find((p) => p.id === productId);
        if (!target) return prev;
        const actor = staffName ?? (prev.role === 'staff' ? 'Kavitha' : 'Sundararajan');
        const actorTa =
          actor === 'Kavitha'
            ? 'கவிதா'
            : actor === 'Voice Co-Pilot'
              ? 'குரல் உதவியாளர்'
              : 'சுந்தரராஜன்';
        const cleanReason = reason.trim() || 'Counter stock adjustment';
        const nowIso = new Date().toISOString();
        const deltaStr = delta > 0 ? `+${delta}` : String(delta);

        const log: StockAdjustmentLog = {
          id: `adj-${Date.now()}`,
          timestamp: nowIso,
          productId,
          productName: target.name,
          productNameTa: target.tamilName,
          delta,
          reason: cleanReason,
          reasonTa: cleanReason,
          staffName: actor,
        };

        const notif: StoreNotification = {
          id: `notif-${Date.now() + 1}`,
          title: `Stock Adjusted · ${target.name.split(' (')[0]}`,
          titleTa: `இருப்பு மாற்றம் · ${target.tamilName.split(' (')[0]}`,
          detail: `${deltaStr} units (${cleanReason}) by ${actor}.`,
          detailTa: `${deltaStr} அலகுகள் (${cleanReason}) · ${actorTa}.`,
          timestamp: nowIso,
          kind: 'stock',
          read: false,
        };

        return {
          ...prev,
          products: prev.products.map((p) =>
            p.id === productId ? { ...p, quantity: Math.max(0, p.quantity + delta) } : p
          ),
          stockAdjustments: [log, ...prev.stockAdjustments].slice(0, 20),
          notifications: [notif, ...prev.notifications].slice(0, 10),
        };
      });
    },
    []
  );

  const recordCreditPayment = useCallback(
    (customerId: string, amount: number, method: 'Cash' | 'UPI', note = 'Credit repayment') => {
      if (amount <= 0) return;
      setState((prev) => {
        const customer = prev.customers.find((c) => c.id === customerId);
        if (!customer) return prev;
        const applied = Math.min(amount, customer.outstandingCredit);
        if (applied <= 0) return prev;

        const nowIso = new Date().toISOString();
        const methodTa = method === 'Cash' ? 'ரொக்கம்' : 'UPI';
        const nextCustomers = prev.customers.map((c) =>
          c.id === customerId
            ? {
                ...c,
                outstandingCredit: Math.max(0, c.outstandingCredit - applied),
                paymentHistory: [
                  {
                    id: `pay-${Date.now()}`,
                    date: nowIso,
                    amount: applied,
                    method,
                    status: 'Settled' as const,
                    note,
                    noteTa: note === 'Credit repayment' ? 'கடன் வரவு பதிவு' : note,
                  },
                  ...c.paymentHistory,
                ],
              }
            : c
        );

        const notif: StoreNotification = {
          id: `notif-${Date.now()}`,
          title: `Credit Payment · ${customer.name}`,
          titleTa: `கடன் வரவு · ${customer.tamilName}`,
          detail: `Received ${formatINR(applied)} via ${method}.`,
          detailTa: `${methodTa} மூலம் ${formatINR(applied)} பெறப்பட்டது.`,
          timestamp: nowIso,
          kind: 'credit',
          read: false,
        };

        return {
          ...prev,
          customers: nextCustomers,
          notifications: [notif, ...prev.notifications].slice(0, 10),
        };
      });
    },
    []
  );

  const updateCustomerProfile = useCallback(
    (
      customerId: string,
      patch: Partial<Pick<Customer, 'name' | 'phone' | 'email' | 'address'>>
    ) => {
      setState((prev) => ({
        ...prev,
        customers: prev.customers.map((c) => (c.id === customerId ? { ...c, ...patch } : c)),
      }));
    },
    []
  );

  const redeemLoyaltyReward = useCallback(
    (customerId: string, pointsCost: number, rewardTitle: string): boolean => {
      let redeemed = false;
      setState((prev) => {
        const target = prev.customers.find((c) => c.id === customerId);
        if (!target || target.loyaltyPoints < pointsCost) return prev;
        redeemed = true;
        return {
          ...prev,
          customers: prev.customers.map((c) =>
            c.id === customerId ? { ...c, loyaltyPoints: c.loyaltyPoints - pointsCost } : c
          ),
          notifications: [
            {
              id: `notif-${Date.now()}`,
              title: `Reward Claimed · ${rewardTitle}`,
              titleTa: `வெகுமதி பெறப்பட்டது · ${rewardTitle}`,
              detail: `${pointsCost} loyalty points redeemed (Demo).`,
              detailTa: `${pointsCost} புள்ளிகள் பயன்படுத்தப்பட்டன (மாதிரி).`,
              timestamp: new Date().toISOString(),
              kind: 'sale' as const,
              read: false,
            },
            ...prev.notifications,
          ].slice(0, 10),
        };
      });
      return redeemed;
    },
    []
  );

  const runVoiceCommand = useCallback(
    (transcript: string, pending?: PendingCommand | null): VoiceCommandOutcome => {
      const outcome = interpretVoiceCommand(
        transcript,
        { products: state.products, customers: state.customers, transactions: state.transactions },
        pending
      );

      const fx = outcome.effect;
      if (fx?.type === 'sale') {
        recordSale({
          items: [{ productId: fx.productId, quantity: fx.quantity }],
          customerId: fx.customerId,
          paymentMethod: fx.paymentMethod,
          source: 'Voice',
          handledBy: 'Voice Co-Pilot',
        });
      } else if (fx?.type === 'restock') {
        adjustStock(fx.productId, fx.quantity, 'Restocked via Voice Co-Pilot', 'Voice Co-Pilot');
      } else if (fx?.type === 'reduce') {
        adjustStock(fx.productId, -fx.quantity, 'Reduced via Voice Co-Pilot', 'Voice Co-Pilot');
      } else if (fx?.type === 'credit-payment') {
        recordCreditPayment(fx.customerId, fx.amount, fx.method, 'Recorded via OliVagai Voice');
      }

      const logEntry: VoiceLogEntry = {
        id: `v-${Date.now()}`,
        timestamp: new Date().toISOString(),
        transcript: outcome.transcript,
        response: outcome.response,
        tamilResponse: outcome.tamilResponse,
        actionSummary: outcome.actionSummary,
        actionSummaryTa: outcome.actionSummaryTa,
        status: outcome.status,
        storage: 'demo', // local state only; nothing here is written to Firebase
      };

      setState((prev) => ({
        ...prev,
        voiceHistory: [logEntry, ...prev.voiceHistory].slice(0, 12),
      }));

      return outcome;
    },
    [state.products, state.customers, state.transactions, recordSale, adjustStock, recordCreditPayment]
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const clearNotifications = useCallback(() => {
    setState((prev) => ({ ...prev, notifications: [] }));
  }, []);

  const updateSessionAccount = useCallback(
    (patch: Partial<Pick<StoreAccount, 'fullName' | 'storeName' | 'email' | 'phone'>>) => {
      setState((prev) => {
        // Local display edit only; persisting profile changes to Firestore is a follow-up.
        if (!prev.sessionUser) return prev;
        return { ...prev, sessionUser: { ...prev.sessionUser, ...patch } };
      });
    },
    []
  );

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    setState((prev) => ({
      ...fresh,
      role: prev.role,
      language: prev.language,
      // Resetting store data must not change who is signed in or drop registered accounts.
      sessionUser: prev.sessionUser,
      registeredUsers: prev.registeredUsers,
    }));
  }, []);

  return (
    <StoreContext.Provider
      value={{
        ...state,
        language,
        hydrated: hydrated && i18nHydrated,
        setRole,
        alignRoleSilently,
        setLanguage,
        auth,
        logoutDemo,
        completeOnboarding,
        reopenOnboarding,
        closeOnboardingModal,
        recordSale,
        addProduct,
        updateProduct,
        adjustStock,
        recordCreditPayment,
        updateCustomerProfile,
        redeemLoyaltyReward,
        runVoiceCommand,
        markNotificationRead,
        markAllNotificationsRead,
        clearNotifications,
        updateSessionAccount,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}