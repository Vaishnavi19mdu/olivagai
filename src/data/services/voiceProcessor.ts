import type { Customer, PaymentMethod, Product, Transaction } from '../mock/seedData';
import { formatINR } from '../../lib/utils/format';

/** A command that is waiting for one more answer from the user (e.g. payment method). */
export type PendingCommand =
  | { kind: 'sale'; productId: string; quantity: number; paymentMethod?: PaymentMethod; customerId?: string }
  | { kind: 'repayment'; customerId: string; amount: number };

export type VoiceEffect =
  | { type: 'sale'; productId: string; quantity: number; paymentMethod: PaymentMethod; customerId: string | null }
  | { type: 'restock'; productId: string; quantity: number }
  | { type: 'reduce'; productId: string; quantity: number }
  | { type: 'credit-payment'; customerId: string; amount: number; method: 'Cash' | 'UPI' };

export interface VoiceCommandOutcome {
  transcript: string;
  response: string;
  tamilResponse: string;
  actionSummary: string;
  actionSummaryTa: string;
  /** 'clarify' = nothing was executed; the assistant needs more information. */
  status: 'executed' | 'answered' | 'unrecognized' | 'clarify';
  effect?: VoiceEffect;
  pending?: PendingCommand | null;
}

export interface VoiceContext {
  products: Product[];
  customers: Customer[];
  transactions: Transaction[];
}

/* ------------------------------ text helpers ------------------------------ */

const TA_DIGITS = '௦௧௨௩௪௫௬௭௮௯';

function normalize(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[௦-௯]/g, (d) => String(TA_DIGITS.indexOf(d)))
    .replace(/(\d),(?=\d{3})/g, '$1')
    .replace(/['’]s\b/g, '')
    .replace(/[^\p{L}\p{M}\p{N}₹\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isAscii = (s: string) => /^[\x00-\x7f]+$/.test(s);

const NUM_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, hundred: 100,
  ஒன்று: 1, ஒரு: 1, இரண்டு: 2, மூன்று: 3, நான்கு: 4, ஐந்து: 5, ஆறு: 6, ஏழு: 7, எட்டு: 8,
  ஒன்பது: 9, பத்து: 10, பதினைந்து: 15, இருபது: 20, முப்பது: 30, நாற்பது: 40, ஐம்பது: 50, நூறு: 100,
};

const UNIT_WORDS = new Set([
  'packet', 'packets', 'pack', 'packs', 'bottle', 'bottles', 'bag', 'bags', 'bar', 'bars',
  'unit', 'units', 'piece', 'pieces', 'pcs',
  'பாக்கெட்', 'பாக்கெட்டுகள்', 'பாக்கெட்டு', 'பாட்டில்', 'பாட்டில்கள்', 'பை', 'பைகள்', 'கட்டி', 'பேக்',
]);

interface Num { value: number; i: number }

function findNumbers(tokens: string[]): Num[] {
  const out: Num[] = [];
  tokens.forEach((tok, i) => {
    const m = tok.match(/^₹?(\d+)/);
    if (m) out.push({ value: parseInt(m[1], 10), i });
    else if (NUM_WORDS[tok] !== undefined) out.push({ value: NUM_WORDS[tok], i });
  });
  return out;
}

/** Returns a quantity only when it is unambiguous. */
function pickNumber(tokens: string[], preferUnits: boolean): { value?: number; ambiguous: boolean } {
  const nums = findNumbers(tokens);
  if (nums.length === 0) return { ambiguous: false };
  if (nums.length === 1) return { value: nums[0].value, ambiguous: false };
  if (preferUnits) {
    const adj = nums.filter((x) => UNIT_WORDS.has(tokens[x.i + 1]) || UNIT_WORDS.has(tokens[x.i - 1]));
    if (adj.length === 1) return { value: adj[0].value, ambiguous: false };
  }
  return { ambiguous: true };
}

const UNIT_TA: Record<string, string> = {
  packet: 'பாக்கெட்', bottle: 'பாட்டில்', pack: 'பேக்', bar: 'கட்டி', bag: 'பை',
};
const unitEn = (p: Product, q: number) => (q === 1 ? p.unit : `${p.unit}s`);
const unitTa = (p: Product) => UNIT_TA[p.unit] ?? p.unit;
const shortEn = (p: Product) => p.name.split(' (')[0];
const shortTa = (p: Product) => p.tamilName.split(' (')[0];

/* -------------------------------- matching -------------------------------- */

function findProducts(n: string, products: Product[]): Product[] {
  const hits: Product[] = [];
  for (const p of products) {
    const candidates = [
      ...p.aliases.map((a) => a.toLowerCase()),
      p.name.split(' (')[0].toLowerCase(),
      p.tamilName.split(' (')[0].toLowerCase(),
    ].filter((a) => a.length >= 2);
    const matched = candidates.some((a) =>
      isAscii(a) ? new RegExp(`\\b${esc(a)}s?\\b`).test(n) : n.includes(a)
    );
    if (matched) hits.push(p);
  }
  return hits;
}

/** Tiered matching: full name, then first name, then any other name part. */
function findCustomers(n: string, customers: Customer[]): Customer[] {
  const wordIn = (t: string) => new RegExp(`\\b${esc(t)}\\b`).test(n);
  const tier1 = customers.filter(
    (c) => wordIn(c.name.toLowerCase()) || n.includes(c.tamilName.toLowerCase())
  );
  if (tier1.length) return tier1;

  const tier2 = customers.filter((c) => {
    const en = c.name.toLowerCase().split(' ')[0];
    const ta = c.tamilName.split(' ')[0];
    return (en.length >= 3 && wordIn(en)) || (ta.length >= 3 && n.includes(ta));
  });
  if (tier2.length) return tier2;

  return customers.filter((c) => {
    const en = c.name.toLowerCase().split(' ').slice(1).filter((t) => t.length >= 3);
    const ta = c.tamilName.split(' ').slice(1).filter((t) => t.length >= 3);
    return en.some(wordIn) || ta.some((t) => n.includes(t));
  });
}

function parseMethod(n: string): PaymentMethod | null {
  if (/\bupi\b|\bgpay\b|google pay|phonepe|paytm|யூபிஐ|யுபிஐ|ஜிபே/.test(n)) return 'UPI';
  if (/\bcash\b|ரொக்க|பணமாக|கேஷ்/.test(n)) return 'Cash';
  if (/\bcredit\b|on account|\budhaar\b|கடன்|கிரெடிட்/.test(n)) return 'Credit';
  return null;
}

const METHOD_TA: Record<PaymentMethod, string> = { Cash: 'ரொக்கம்', UPI: 'UPI', Credit: 'கடன்' };

/* ------------------------------- intent regex ------------------------------ */

const RE = {
  cancel: /\b(cancel|stop|never ?mind|no)\b|வேண்டாம்|ரத்து/,
  lowStock: /\b(low|out of stock|reorder|shortage|running out)\b|குறைவ|தீர்ந்|இல்லாத/,
  repay: /\b(paid|repaid|repayment|settled|received|cleared)\b|செலுத்த|செலுத்தி|கட்டினா|திருப்பி|பெற்றே|பெற்றோ/,
  customerWord: /\bcustomers?\b|வாடிக்கையாளர்/,
  creditWord: /\b(credit|pending|due|outstanding|owe|owes|balance|unpaid)\b|கடன்|பாக்கி|நிலுவை/,
  add: /\b(add|restock|increase)\b|சேர்|கூட்டு|அதிகரி/,
  reduce: /\b(reduce|remove|deduct|subtract|decrease|minus)\b|குறை(?!வ)|கழி|நீக்கு/,
  strongSale: /\b(sold|sell|selling|billed)\b|விற்றே|விற்றோ|விற்று|விற்க/,
  weakSale: /\bsale of\b|\brecord (a )?sale\b/,
  recent: /\b(transactions?|recent|latest|last|bills)\b|பரிவர்த்தனை|சமீபத்திய|கடைசி/,
  salesWord: /\b(sales?|revenue|collection|earned)\b|விற்பனை|வசூல்/,
  stockCue: /\b(stock|available|left|how many|how much)\b|இருப்பு|இருக்க|எத்தனை|எவ்வளவு|ஸ்டாக்/,
};

/* --------------------------------- outcomes -------------------------------- */

function make(
  transcript: string,
  status: VoiceCommandOutcome['status'],
  en: string,
  ta: string,
  sumEn: string,
  sumTa: string,
  extra: { effect?: VoiceEffect; pending?: PendingCommand | null } = {}
): VoiceCommandOutcome {
  return {
    transcript, status, response: en, tamilResponse: ta,
    actionSummary: sumEn, actionSummaryTa: sumTa, ...extra,
  };
}

const clarify = (t: string, en: string, ta: string, pending: PendingCommand | null = null) =>
  make(t, 'clarify', en, ta, 'Needs clarification', 'தெளிவு தேவை', { pending });

const isToday = (iso: string) => {
  const d = new Date(iso);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
};

/* ----------------------------- shared executors ---------------------------- */

function sellOrAsk(
  t: string,
  product: Product,
  quantity: number,
  method: PaymentMethod | undefined,
  customerId: string | undefined,
  ctx: VoiceContext
): VoiceCommandOutcome {
  const nameEn = shortEn(product);
  const nameTa = shortTa(product);

  if (product.quantity <= 0) {
    return clarify(t, `${nameEn} is out of stock, so I can't record this sale.`, `${nameTa} இருப்பில் இல்லை, விற்பனையைப் பதிவு செய்ய முடியாது.`);
  }
  if (quantity > product.quantity) {
    return clarify(
      t,
      `Only ${product.quantity} ${unitEn(product, product.quantity)} of ${nameEn} in stock, so I can't sell ${quantity}. Nothing was recorded.`,
      `${nameTa} இருப்பில் ${product.quantity} மட்டுமே உள்ளது; ${quantity} விற்க முடியாது. எதுவும் பதிவு செய்யப்படவில்லை.`
    );
  }

  const total = product.sellingPrice * quantity;
  const descEn = `${quantity} ${unitEn(product, quantity)} of ${nameEn} (${formatINR(total)})`;
  const descTa = `${nameTa} ${quantity} ${unitTa(product)} (${formatINR(total)})`;
  const pending: PendingCommand = { kind: 'sale', productId: product.id, quantity, paymentMethod: method, customerId };

  if (!method) {
    return clarify(t, `Sale: ${descEn}. Was it Cash, UPI or Credit?`, `விற்பனை: ${descTa}. ரொக்கம், UPI அல்லது கடன்?`, pending);
  }
  if (method === 'Credit' && !customerId) {
    return clarify(t, `Credit sale: ${descEn}. Which customer should it be billed to?`, `கடன் விற்பனை: ${descTa}. எந்த வாடிக்கையாளர் கணக்கில் பதிவு செய்ய வேண்டும்?`, pending);
  }

  const customer = customerId ? ctx.customers.find((c) => c.id === customerId) : undefined;
  const left = product.quantity - quantity;
  return make(
    t,
    'executed',
    `Recorded ${formatINR(total)} ${method} sale: ${quantity} ${unitEn(product, quantity)} of ${nameEn}${customer ? ` to ${customer.name}` : ''}. ${left} left in stock.`,
    `${formatINR(total)} ${METHOD_TA[method]} விற்பனை பதிவு: ${nameTa} ${quantity} ${unitTa(product)}${customer ? ` · ${customer.tamilName}` : ''}. இருப்பு: ${left}.`,
    `Sale · ${formatINR(total)} · ${method}`,
    `விற்பனை · ${formatINR(total)} · ${METHOD_TA[method]}`,
    { effect: { type: 'sale', productId: product.id, quantity, paymentMethod: method, customerId: customerId ?? null } }
  );
}

function repayOrAsk(
  t: string,
  customer: Customer,
  amount: number,
  method: PaymentMethod | undefined,
  ctx: VoiceContext
): VoiceCommandOutcome {
  void ctx;
  if (customer.outstandingCredit <= 0) {
    return make(t, 'answered', `${customer.name} has no pending credit. Nothing was recorded.`, `${customer.tamilName} அவர்களுக்கு கடன் நிலுவை இல்லை. எதுவும் பதிவு செய்யப்படவில்லை.`, 'No credit due', 'நிலுவை இல்லை');
  }
  if (amount > customer.outstandingCredit) {
    return clarify(
      t,
      `${customer.name} owes only ${formatINR(customer.outstandingCredit)}, but you said ${formatINR(amount)}. Nothing was recorded. Please say the exact amount.`,
      `${customer.tamilName} நிலுவை ${formatINR(customer.outstandingCredit)} மட்டுமே; நீங்கள் ${formatINR(amount)} என்றீர்கள். எதுவும் பதிவு செய்யப்படவில்லை. சரியான தொகையைச் சொல்லவும்.`
    );
  }
  if (method !== 'Cash' && method !== 'UPI') {
    return clarify(
      t,
      `Record ${formatINR(amount)} from ${customer.name}. Was it Cash or UPI?`,
      `${customer.tamilName} அவர்களிடமிருந்து ${formatINR(amount)} வரவு. ரொக்கமா அல்லது UPI-ஆ?`,
      { kind: 'repayment', customerId: customer.id, amount }
    );
  }
  const remaining = customer.outstandingCredit - amount;
  return make(
    t,
    'executed',
    `Recorded ${formatINR(amount)} ${method} repayment from ${customer.name}. Remaining credit: ${formatINR(remaining)}.`,
    `${customer.tamilName} அவர்களிடமிருந்து ${formatINR(amount)} (${METHOD_TA[method]}) வரவு பதிவு. மீதி நிலுவை: ${formatINR(remaining)}.`,
    `Repayment · ${formatINR(amount)}`,
    `கடன் வரவு · ${formatINR(amount)}`,
    { effect: { type: 'credit-payment', customerId: customer.id, amount, method } }
  );
}

/* ------------------------------ product + qty ------------------------------ */

type PQ =
  | { ok: true; product: Product; quantity: number }
  | { ok: false; outcome: VoiceCommandOutcome };

function resolveProductQty(t: string, n: string, tokens: string[], ctx: VoiceContext): PQ {
  const prods = findProducts(n, ctx.products);
  if (prods.length === 0) {
    return { ok: false, outcome: clarify(t, 'Which product do you mean? Please say the product name.', 'எந்தப் பொருள் என்று சொல்லவும்.') };
  }
  if (prods.length > 1) {
    const en = prods.map(shortEn).join(' or ');
    const ta = prods.map(shortTa).join(' அல்லது ');
    return { ok: false, outcome: clarify(t, `I found more than one product (${en}). Please say one at a time.`, `ஒன்றுக்கு மேற்பட்ட பொருட்கள் (${ta}). ஒரு நேரத்தில் ஒன்றை மட்டும் சொல்லவும்.`) };
  }
  const q = pickNumber(tokens, true);
  if (q.value === undefined || q.ambiguous) {
    return { ok: false, outcome: clarify(t, `How many ${prods[0].unit}s of ${shortEn(prods[0])}? Please say the quantity.`, `${shortTa(prods[0])} எத்தனை ${unitTa(prods[0])}? அளவைச் சொல்லவும்.`) };
  }
  if (!Number.isInteger(q.value) || q.value <= 0) {
    return { ok: false, outcome: clarify(t, 'The quantity must be a whole number greater than zero.', 'அளவு பூஜ்ஜியத்தை விட அதிகமான முழு எண்ணாக இருக்க வேண்டும்.') };
  }
  return { ok: true, product: prods[0], quantity: q.value };
}

/* -------------------------------- follow-up -------------------------------- */

function followUp(t: string, n: string, tokens: string[], ctx: VoiceContext, p: PendingCommand): VoiceCommandOutcome | null {
  if (tokens.length > 5 || /\b(show|list|customers?|pending|what|add|sold|sales?)\b/.test(n)) return null;
  const method = parseMethod(n);
  const custs = findCustomers(n, ctx.customers);

  if (p.kind === 'sale') {
    if (!method && custs.length === 0) return null;
    if (custs.length > 1) {
      return clarify(t, `Which customer: ${custs.map((c) => c.name).join(' or ')}?`, `எந்த வாடிக்கையாளர்: ${custs.map((c) => c.tamilName).join(' அல்லது ')}?`, p);
    }
    const product = ctx.products.find((x) => x.id === p.productId);
    if (!product) return null;
    return sellOrAsk(t, product, p.quantity, method ?? p.paymentMethod, custs[0]?.id ?? p.customerId, ctx);
  }

  if (!method) return null;
  const customer = ctx.customers.find((c) => c.id === p.customerId);
  if (!customer) return null;
  return repayOrAsk(t, customer, p.amount, method, ctx);
}

/* ---------------------------------- main ----------------------------------- */

export function interpretVoiceCommand(
  transcript: string,
  ctx: VoiceContext,
  pending?: PendingCommand | null
): VoiceCommandOutcome {
  const t = transcript.trim();
  const n = normalize(t);
  const tokens = n.split(' ').filter(Boolean);

  const unrecognized = () =>
    make(
      t,
      'unrecognized',
      "I couldn't understand that. Try “Add 5 packets of rice to stock”, “What were today's sales?” or “Show customers with pending credit”.",
      'புரியவில்லை. “அரிசி ஸ்டாக்கில் 5 பாக்கெட் சேர்க்கவும்”, “இன்று எவ்வளவு விற்பனை ஆனது?” போன்று சொல்லிப் பாருங்கள்.',
      'Not recognised',
      'புரியவில்லை'
    );

  if (!n) return unrecognized();

  if (pending) {
    if (RE.cancel.test(n) && tokens.length <= 3) {
      return make(t, 'answered', 'Okay, cancelled. Nothing was recorded.', 'சரி, ரத்து செய்யப்பட்டது. எதுவும் பதிவு செய்யப்படவில்லை.', 'Cancelled', 'ரத்து');
    }
    const f = followUp(t, n, tokens, ctx, pending);
    if (f) return f;
  }

  const prods = findProducts(n, ctx.products);
  const custs = findCustomers(n, ctx.customers);
  const addV = RE.add.test(n);
  const redV = RE.reduce.test(n);
  const sellV = RE.strongSale.test(n) || RE.weakSale.test(n);

  // 1. Low stock
  if (RE.lowStock.test(n) && !addV && !sellV) {
    const low = ctx.products.filter((p) => p.quantity <= p.reorderLevel).sort((a, b) => a.quantity - b.quantity);
    if (low.length === 0) {
      return make(t, 'answered', 'All products are above their reorder level.', 'அனைத்துப் பொருட்களும் குறைந்தபட்ச அளவுக்கு மேல் உள்ளன.', 'Inventory Check', 'சரக்கு சரிபார்ப்பு');
    }
    const en = low.map((p) => `${shortEn(p)} (${p.quantity === 0 ? 'out of stock' : `${p.quantity} left`})`).join(', ');
    const ta = low.map((p) => `${shortTa(p)} (${p.quantity})`).join(', ');
    return make(t, 'answered', `${low.length} items need attention: ${en}.`, `${low.length} பொருட்கள் குறைவாக உள்ளன: ${ta}.`, 'Inventory Check', 'சரக்கு சரிபார்ப்பு');
  }

  // 2. Repayment
  if (RE.repay.test(n) && !sellV && !addV && !redV) {
    if (custs.length > 1) {
      return clarify(t, `Which customer: ${custs.map((c) => c.name).join(' or ')}?`, `எந்த வாடிக்கையாளர்: ${custs.map((c) => c.tamilName).join(' அல்லது ')}?`);
    }
    if (custs.length === 1) {
      const amt = pickNumber(tokens, false);
      if (amt.value === undefined || amt.ambiguous || amt.value <= 0) {
        return clarify(t, `How much did ${custs[0].name} pay? Please say the amount.`, `${custs[0].tamilName} எவ்வளவு செலுத்தினார்? தொகையைச் சொல்லவும்.`);
      }
      return repayOrAsk(t, custs[0], amt.value, parseMethod(n) ?? undefined, ctx);
    }
    if (prods.length === 0) {
      return clarify(t, 'Which customer made the payment?', 'எந்த வாடிக்கையாளர் பணம் செலுத்தினார்?');
    }
  }

  // 3. Pending credit list / customer balance
  if (RE.creditWord.test(n) && !sellV && !addV && !redV) {
    if (custs.length === 1) {
      const c = custs[0];
      return c.outstandingCredit > 0
        ? make(t, 'answered', `${c.name} owes ${formatINR(c.outstandingCredit)}. ${c.creditDueNote}.`, `${c.tamilName} நிலுவை ${formatINR(c.outstandingCredit)}. ${c.creditDueNoteTa ?? ''}`.trim(), 'Customer Balance', 'வாடிக்கையாளர் இருப்பு')
        : make(t, 'answered', `${c.name} has no pending credit.`, `${c.tamilName} அவர்களுக்கு கடன் நிலுவை இல்லை.`, 'Customer Balance', 'வாடிக்கையாளர் இருப்பு');
    }
    if (custs.length === 0 && RE.customerWord.test(n)) {
      const owing = ctx.customers.filter((c) => c.outstandingCredit > 0).sort((a, b) => b.outstandingCredit - a.outstandingCredit);
      if (owing.length === 0) {
        return make(t, 'answered', 'No customer has pending credit.', 'எந்த வாடிக்கையாளருக்கும் கடன் நிலுவை இல்லை.', 'Credit Overview', 'கடன் கண்ணோட்டம்');
      }
      const total = owing.reduce((s, c) => s + c.outstandingCredit, 0);
      return make(
        t, 'answered',
        `${owing.length} customers owe ${formatINR(total)} in total: ${owing.map((c) => `${c.name} ${formatINR(c.outstandingCredit)}`).join(', ')}.`,
        `${owing.length} வாடிக்கையாளர்களிடம் மொத்தம் ${formatINR(total)} நிலுவை: ${owing.map((c) => `${c.tamilName} ${formatINR(c.outstandingCredit)}`).join(', ')}.`,
        'Credit Overview', 'கடன் கண்ணோட்டம்'
      );
    }
  }

  // 4. Add stock / 5. Reduce stock
  if (addV || redV) {
    const r = resolveProductQty(t, n, tokens, ctx);
    if (!r.ok) return r.outcome;
    const { product, quantity } = r;
    if (addV && !redV) {
      const newQty = product.quantity + quantity;
      return make(
        t, 'executed',
        `Added ${quantity} ${unitEn(product, quantity)} of ${shortEn(product)} to stock. New stock: ${newQty}.`,
        `${shortTa(product)} இருப்பில் ${quantity} ${unitTa(product)} சேர்க்கப்பட்டது. புதிய இருப்பு: ${newQty}.`,
        `Stock +${quantity} · ${shortEn(product)}`, `இருப்பு +${quantity} · ${shortTa(product)}`,
        { effect: { type: 'restock', productId: product.id, quantity } }
      );
    }
    if (quantity > product.quantity) {
      return clarify(
        t,
        `Only ${product.quantity} ${unitEn(product, product.quantity)} of ${shortEn(product)} in stock, so I can't reduce by ${quantity}. Nothing was changed.`,
        `${shortTa(product)} இருப்பில் ${product.quantity} மட்டுமே; ${quantity} குறைக்க முடியாது. எதுவும் மாற்றப்படவில்லை.`
      );
    }
    const newQty = product.quantity - quantity;
    return make(
      t, 'executed',
      `Reduced ${shortEn(product)} stock by ${quantity}. New stock: ${newQty}.`,
      `${shortTa(product)} இருப்பு ${quantity} குறைக்கப்பட்டது. புதிய இருப்பு: ${newQty}.`,
      `Stock -${quantity} · ${shortEn(product)}`, `இருப்பு -${quantity} · ${shortTa(product)}`,
      { effect: { type: 'reduce', productId: product.id, quantity } }
    );
  }

  // 6. Record a sale
  if (sellV) {
    if (prods.length === 0) {
      return clarify(t, 'Which product did you sell?', 'எந்தப் பொருளை விற்றீர்கள்?');
    }
    const r = resolveProductQty(t, n, tokens, ctx);
    if (!r.ok) return r.outcome;
    if (custs.length > 1) {
      return clarify(t, `Which customer: ${custs.map((c) => c.name).join(' or ')}?`, `எந்த வாடிக்கையாளர்: ${custs.map((c) => c.tamilName).join(' அல்லது ')}?`);
    }
    return sellOrAsk(t, r.product, r.quantity, parseMethod(n) ?? undefined, custs[0]?.id, ctx);
  }

  // 7. Recent transactions
  if (RE.recent.test(n) && prods.length === 0) {
    const recent = [...ctx.transactions].sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, 3);
    if (recent.length === 0) {
      return make(t, 'answered', 'No transactions yet.', 'இன்னும் பரிவர்த்தனைகள் இல்லை.', 'Recent Transactions', 'சமீபத்திய பரிவர்த்தனைகள்');
    }
    const line = (x: Transaction, ta: boolean) =>
      `${x.id} ${formatINR(x.totalAmount)} ${ta ? METHOD_TA[x.paymentMethod] : x.paymentMethod}${x.customerName ? ` (${ta ? x.customerNameTa ?? x.customerName : x.customerName})` : ''}`;
    return make(t, 'answered', `Latest ${recent.length}: ${recent.map((x) => line(x, false)).join('; ')}.`, `சமீபத்திய ${recent.length}: ${recent.map((x) => line(x, true)).join('; ')}.`, 'Recent Transactions', 'சமீபத்திய பரிவர்த்தனைகள்');
  }

  // 8. Today's sales
  if (RE.salesWord.test(n) && prods.length === 0) {
    const today = ctx.transactions.filter((x) => isToday(x.timestamp));
    if (today.length === 0) {
      return make(t, 'answered', 'No sales recorded today yet.', 'இன்று இன்னும் விற்பனை பதிவாகவில்லை.', "Today's Sales", 'இன்றைய விற்பனை');
    }
    const total = today.reduce((s, x) => s + x.totalAmount, 0);
    const by = (m: PaymentMethod) => today.filter((x) => x.paymentMethod === m).reduce((s, x) => s + x.totalAmount, 0);
    const methods = (['Cash', 'UPI', 'Credit'] as PaymentMethod[]).filter((m) => by(m) > 0);
    return make(
      t, 'answered',
      `Today's sales: ${formatINR(total)} from ${today.length} bills (${methods.map((m) => `${m} ${formatINR(by(m))}`).join(' · ')}).`,
      `இன்றைய விற்பனை: ${formatINR(total)}, ${today.length} பில்கள் (${methods.map((m) => `${METHOD_TA[m]} ${formatINR(by(m))}`).join(' · ')}).`,
      "Today's Sales", 'இன்றைய விற்பனை'
    );
  }

  // 9. Stock check
  if (RE.stockCue.test(n)) {
    if (prods.length === 1) {
      const p = prods[0];
      return make(
        t, 'answered',
        p.quantity === 0
          ? `${shortEn(p)} is out of stock (reorder level ${p.reorderLevel}).`
          : `${shortEn(p)}: ${p.quantity} ${unitEn(p, p.quantity)} in stock (reorder level ${p.reorderLevel}).`,
        p.quantity === 0
          ? `${shortTa(p)} இருப்பில் இல்லை (குறைந்தபட்சம் ${p.reorderLevel}).`
          : `${shortTa(p)}: ${p.quantity} ${unitTa(p)} இருப்பில் உள்ளது (குறைந்தபட்சம் ${p.reorderLevel}).`,
        'Stock Check', 'இருப்பு சரிபார்ப்பு'
      );
    }
    if (prods.length === 0) {
      return clarify(t, "Which product's stock do you want to check?", 'எந்தப் பொருளின் இருப்பைச் சரிபார்க்க வேண்டும்?');
    }
    return clarify(t, 'I found more than one product. Please ask about one at a time.', 'ஒன்றுக்கு மேற்பட்ட பொருட்கள். ஒரு நேரத்தில் ஒன்றைக் கேளுங்கள்.');
  }

  return unrecognized();
}