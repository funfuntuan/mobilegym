import { createAppStoreWithActions } from '../../os/createAppStore';
import { ALIPAY_CONFIG } from './data';
import * as TimeService from '../../os/TimeService';
import type {
  AlipayFinanceState,
  AlipayBankCard,
  AlipaySubscription,
  AlipayRechargeCard,
  ConversationItem,
  ChatMessage,
  NotificationCard,
  AlipayBillCategoryId,
  AlipayTransferKind,
  AlipayTransferRecord,
} from './types';
import { enrichTransferRecord } from './utils/bills';

// ── Types ──────────────────────────────────────────────────────────

type DarkMode = 'light' | 'dark';

type NotificationToggleKey =
  | 'tradeSecurity'
  | 'service'
  | 'activity'
  | 'avCall'
  | 'avCallPopup'
  | 'friendReminder'
  | 'friendDetail'
  | 'sound'
  | 'vibration'
  | 'avCallRing';

type NotificationSettings = Record<NotificationToggleKey, boolean>;

type PayOrderMode = 'system' | 'custom';

type MyManageToggleKey =
  | 'documents'
  | 'yuebao'
  | 'huabei'
  | 'antInsure'
  | 'sesame'
  | 'yulibao'
  | 'mybankLoan'
  | 'mybank'
  | 'civic'
  | 'orders'
  | 'moreServices';

type MyManageSettings = Record<MyManageToggleKey, boolean>;

export interface AlipayPaymentSettings {
  payOrder: { mode: PayOrderMode; customOrderIds: string[] };
  fastPay: { enabled: boolean; noPwdEnabled: boolean; easterEggEnabled: boolean };
}

export interface AlipayGeneralSettings {
  refreshSoundEnabled: boolean;
  fontSizeLevel: number; // 0..4
  darkMode: { followSystem: boolean; mode: DarkMode };
  speedModeEnabled: boolean;
  clipboardAllowRead: boolean;
  homeManage: {
    searchBoxRecommendEnabled: boolean;
    searchBoxAmbienceEnabled: boolean;
    searchPreEnabled: boolean;
    voiceFloatEnabled: boolean;
    activityAmbienceEnabled: boolean;
    appDynamicEnabled: boolean;
    featureColumnEnabled: boolean;
    smartSceneEnabled: boolean;
  };
  myManage: MyManageSettings;
}

export interface AlipaySettings {
  visualRefreshEnabled: boolean;
  payment: AlipayPaymentSettings;
  notifications: NotificationSettings;
  general: AlipayGeneralSettings;
}

const defaultSettings = ALIPAY_CONFIG.settings as AlipaySettings;

// ── Derived unread helper ───────────────────────────────────────────

export function computeUnread(conv: ConversationItem, chatHistory: Record<string, ChatMessage[]>): number {
  const msgs = chatHistory[conv.id] || [];
  return msgs.filter(m => m.senderId !== 'self' && m.timestamp > conv.lastReadAt).length;
}

// ── State interface ─────────────────────────────────────────────────

export interface AlipayStoreState {
  userInfo: typeof ALIPAY_CONFIG.userInfo;
  language: typeof ALIPAY_CONFIG.language | null;
  balance: typeof ALIPAY_CONFIG.balance;
  transferRecords: typeof ALIPAY_CONFIG.transferRecords;
  notifications: NotificationCard[];
  quickActions: typeof ALIPAY_CONFIG.quickActions;
  mainServices: typeof ALIPAY_CONFIG.mainServices;
  commonServices: typeof ALIPAY_CONFIG.commonServices;
  flashSale: typeof ALIPAY_CONFIG.flashSale;
  financeServices: typeof ALIPAY_CONFIG.financeServices;
  finance: AlipayFinanceState;
  myServicesList: typeof ALIPAY_CONFIG.myServicesList;
  myServicesGrid: typeof ALIPAY_CONFIG.myServicesGrid;
  myCivicServices: typeof ALIPAY_CONFIG.myCivicServices;
  conversations: ConversationItem[];
  chatHistory: Record<string, ChatMessage[]>;
  contacts: typeof ALIPAY_CONFIG.contacts;
  settings: AlipaySettings;
  // Payment extensions
  bankCards: AlipayBankCard[];
  subscriptions: AlipaySubscription[];
  lastPaymentHint: string | null;
  rechargeCards: AlipayRechargeCard[];
  billSearchHistory: string[];
  // Ephemeral (excluded from persistence)
  transferDraft: { contact?: any; inputValue?: string } | null;
  transferReceipt: { amount: string; contact?: any; paymentMethod?: string } | null;
}

// ── Actions interface ───────────────────────────────────────────────

export interface AlipayActions {
  setLanguage: (lang: typeof ALIPAY_CONFIG.language | null) => void;
  deductBalance: (amount: number) => void;
  recordTransfer: (params: {
    counterpartyName: string;
    counterpartyAvatar?: string;
    delta: number;
    timestamp?: number;
    note?: string;
    methodId?: string;
    orderId?: string;
    subject?: string;
    description?: string;
    kind?: AlipayTransferKind;
    category?: AlipayBillCategoryId;
    displayTitle?: string;
    detailTimeLabel?: '创建时间' | '支付时间';
    paymentMethod?: string;
    transferNote?: string;
    targetAccount?: string;
    rechargeDescription?: string;
    productDescription?: string;
    phoneNumber?: string;
    transactionTarget?: string;
    acquiringInstitution?: string;
    clearingInstitution?: string;
    payeeFullName?: string;
    serviceDetail?: string;
    transactionDetail?: string;
    merchantOrderId?: string;
    rewardPoints?: number;
    includeInBudget?: boolean;
  }) => void;
  updateTransferRecord: (id: string, patch: Partial<Pick<AlipayTransferRecord, 'note' | 'category' | 'includeInBudget'>>) => void;
  setSettings: (updater: AlipaySettings | ((prev: AlipaySettings) => AlipaySettings)) => void;
  setTransferDraft: (draft: { contact?: any; inputValue?: string } | null) => void;
  setTransferReceipt: (receipt: { amount: string; contact?: any; paymentMethod?: string } | null) => void;
  setLastPaymentHint: (hint: string | null) => void;
  // Payment extensions
  bindBankCard: (card: Omit<AlipayBankCard, 'bound'>) => void;
  unbindBankCard: (cardId: string) => void;
  addBankCard: (params: { bankName: string; cardNumber?: string; available?: number; bound?: boolean }) => AlipayBankCard;
  upsertSubscription: (sub: AlipaySubscription) => void;
  redeemRechargeCard: (code: string) => { ok: boolean; value?: number; reason?: string };
  setPaymentPassword: (oldPwd: string | null, newPwd: string) => { ok: boolean; reason?: string };
  sendChatMessage: (conversationId: string, text: string) => void;
  markConversationRead: (conversationId: string) => void;
  markAllConversationsRead: () => void;
  addBillSearchHistory: (keyword: string) => void;
  clearBillSearchHistory: () => void;
  // Finance modules
  buyDeposit: (productId: string, amount: number) => boolean;
  redeemDeposit: (holdingId: string) => boolean;
  redeemDepositAmount: (holdingId: string, amount: number) => boolean;
  buyGold: (productId: string, amount: number) => boolean;
  sellGold: (productId: string, amount: number) => boolean;
  createGoldAutoInvest: (productId: string, amount: number, frequency: 'daily' | 'weekly' | 'monthly') => boolean;
  toggleGoldAutoInvest: (planId: string) => void;
  executeGoldAutoInvest: (planId: string) => boolean;
  buyFund: (productId: string, amount: number) => boolean;
  sellFund: (productId: string, shares: number) => boolean;
  createFundAutoInvest: (
    productId: string,
    amount: number,
    frequency: 'daily' | 'weekly' | 'biweekly' | 'monthly',
    dayLabel: string,
    options?: {
      smartMode?: 'none' | 'deviation' | 'ma';
      paymentMethod?: string;
    },
  ) => boolean;
  toggleFundAutoInvest: (planId: string) => void;
  executeFundAutoInvest: (planId: string) => boolean;
  createFundTrendBuyPlan: (params: {
    productId: string;
    targetKind: 'fund' | 'index';
    direction: 'fall' | 'rise';
    targetPct: number;
    indexName?: string;
    amount: number;
    validDays: 90 | 180 | 365 | 730;
    paymentMethod?: string;
  }) => boolean;
  createFundArrivalBuyPlan: (params: {
    sellTransactionId: string;
    targetProductId: string;
    amountMode: 'arrival' | 'fixed';
    amount?: number;
    arrivalMethod?: string;
  }) => boolean;
  createFundSellPlan: (params: {
    type: 'target_profit' | 'batch_profit' | 'drawdown_profit';
    productId: string;
    shares: number;
    targetProfitPct?: number;
    batchStepPct?: number;
    batchCount?: number;
    drawdownStartPct?: number;
    drawdownPct?: number;
    arrivalMethod?: string;
    validDays: 90 | 180 | 365 | 0;
  }) => boolean;
  convertFund: (fromProductId: string, toProductId: string, shares: number) => boolean;
  toggleFundWatchlist: (productId: string) => void;
  openStockAccountMock: () => void;
  toggleStockWatchlist: (stockId: string) => void;
  placeStockOrder: (params: { stockId: string; side: 'buy' | 'sell'; price: number; quantity: number }) => boolean;
  cancelStockOrder: (orderId: string) => void;
  fillStockOrder: (orderId: string) => void;
  buyInsurancePolicy: (productId: string) => boolean;
  renewInsurancePolicy: (
    policyId: string,
    paymentMode?: 'annual' | 'installment',
    autoRenew?: boolean,
  ) => boolean;
  surrenderInsurancePolicy: (policyId: string) => boolean;
  submitInsuranceClaim: (
    policyId: string,
    amount: number,
    details?: {
      reason: string;
      insuredName: string;
      contactPhone: string;
      documents: string[];
    },
  ) => boolean;
  advanceInsuranceClaim: (claimId: string) => void;
  contributePension: (productId: string, amount: number) => boolean;
  withdrawPension: (amount: number) => boolean;
  activateCreditLoanMock: () => void;
  borrowCreditLoan: (
    amount: number,
    termMonths: number,
    repaymentMethod?: 'equal' | 'interest_first',
    receivingAccount?: string,
  ) => boolean;
  repayCreditLoan: (loanId: string, amount: number) => boolean;
  repayCreditLoanTotal: (loanId: string, amount: number) => boolean;
}

// ── Initial state ───────────────────────────────────────────────────

const initialState: AlipayStoreState = {
  userInfo: ALIPAY_CONFIG.userInfo,
  language: ALIPAY_CONFIG.language,
  balance: ALIPAY_CONFIG.balance,
  transferRecords: ALIPAY_CONFIG.transferRecords,
  notifications: ALIPAY_CONFIG.notifications as NotificationCard[],
  quickActions: ALIPAY_CONFIG.quickActions,
  mainServices: ALIPAY_CONFIG.mainServices,
  commonServices: ALIPAY_CONFIG.commonServices,
  flashSale: ALIPAY_CONFIG.flashSale,
  financeServices: ALIPAY_CONFIG.financeServices,
  finance: ALIPAY_CONFIG.finance as AlipayFinanceState,
  myServicesList: ALIPAY_CONFIG.myServicesList,
  myServicesGrid: ALIPAY_CONFIG.myServicesGrid,
  myCivicServices: ALIPAY_CONFIG.myCivicServices,
  conversations: ALIPAY_CONFIG.conversations as ConversationItem[],
  chatHistory: ALIPAY_CONFIG.chatHistory as Record<string, ChatMessage[]>,
  contacts: ALIPAY_CONFIG.contacts,
  settings: defaultSettings,
  // Payment extensions
  bankCards: ALIPAY_CONFIG.bankCards as AlipayBankCard[],
  subscriptions: [],
  lastPaymentHint: null,
  rechargeCards: ALIPAY_CONFIG.rechargeCards as AlipayRechargeCard[],
  billSearchHistory: [],
  transferDraft: null,
  transferReceipt: null,
};

// ── Store ──────────────────────────────────────────────────────────

export const useAlipayStore = createAppStoreWithActions<AlipayStoreState, AlipayActions>(
  'alipay',
  initialState,
  (set, get) => ({

    // ── Language ────────────────────────────────────────────────
    setLanguage: (lang) => {
      set({ language: lang });
    },

    // ── Balance ─────────────────────────────────────────────────
    deductBalance: (amount) => {
      const amt = isFinite(amount) && amount > 0 ? amount : 0;
      const s = get();
      set({
        balance: {
          ...s.balance,
          total: Math.max(0, s.balance.total - amt),
        },
      });
    },

    // ── Transfer ────────────────────────────────────────────────
    recordTransfer: (params) => {
      const delta = isFinite(params.delta) ? params.delta : 0;
      const timestamp = typeof params.timestamp === 'number' ? params.timestamp : TimeService.now();
      const methodId = params.methodId;
      const s = get();
      const kind = params.kind;
      let nextBalanceTotal = s.balance.total;
      let nextBankCards = s.bankCards;

      if (kind === 'recharge' && methodId && methodId !== 'balance') {
        // Recharge flow: Alipay balance increases, selected bank card decreases.
        const amt = Math.abs(delta);
        nextBalanceTotal = Math.max(0, s.balance.total + amt);
        nextBankCards = s.bankCards.map(c => (
          c.id === methodId ? { ...c, available: Math.max(0, c.available - amt) } : c
        ));
      } else if (!methodId || methodId === 'balance') {
        // Balance payment/transfer directly affects balance total.
        nextBalanceTotal = Math.max(0, s.balance.total + delta);
      } else {
        // Non-balance method (bank card): update selected card available amount.
        nextBankCards = s.bankCards.map(c => (
          c.id === methodId ? { ...c, available: Math.max(0, c.available + delta) } : c
        ));
      }

      const nextRecord = enrichTransferRecord({
        id: `tr_${timestamp}_${Math.random().toString(16).slice(2)}`,
        counterpartyName: params.counterpartyName,
        counterpartyAvatar: params.counterpartyAvatar ?? '',
        delta,
        timestamp,
        ...(params.note ? { note: params.note } : {}),
        ...(params.methodId ? { methodId: params.methodId } : {}),
        ...(params.orderId ? { orderId: params.orderId } : {}),
        ...(params.subject ? { subject: params.subject } : {}),
        ...(params.description ? { description: params.description } : {}),
        ...(params.kind ? { kind: params.kind } : {}),
        ...(params.category ? { category: params.category } : {}),
        ...(params.displayTitle ? { displayTitle: params.displayTitle } : {}),
        ...(params.detailTimeLabel ? { detailTimeLabel: params.detailTimeLabel } : {}),
        ...(params.paymentMethod ? { paymentMethod: params.paymentMethod } : {}),
        ...(params.transferNote ? { transferNote: params.transferNote } : {}),
        ...(params.targetAccount ? { targetAccount: params.targetAccount } : {}),
        ...(params.rechargeDescription ? { rechargeDescription: params.rechargeDescription } : {}),
        ...(params.productDescription ? { productDescription: params.productDescription } : {}),
        ...(params.phoneNumber ? { phoneNumber: params.phoneNumber } : {}),
        ...(params.transactionTarget ? { transactionTarget: params.transactionTarget } : {}),
        ...(params.acquiringInstitution ? { acquiringInstitution: params.acquiringInstitution } : {}),
        ...(params.clearingInstitution ? { clearingInstitution: params.clearingInstitution } : {}),
        ...(params.payeeFullName ? { payeeFullName: params.payeeFullName } : {}),
        ...(params.serviceDetail ? { serviceDetail: params.serviceDetail } : {}),
        ...(params.transactionDetail ? { transactionDetail: params.transactionDetail } : {}),
        ...(params.merchantOrderId ? { merchantOrderId: params.merchantOrderId } : {}),
        ...(typeof params.rewardPoints === 'number' ? { rewardPoints: params.rewardPoints } : {}),
        ...(typeof params.includeInBudget === 'boolean' ? { includeInBudget: params.includeInBudget } : {}),
      }, nextBankCards);

      set({
        balance: {
          ...s.balance,
          total: nextBalanceTotal,
        },
        bankCards: nextBankCards,
        transferRecords: [
          nextRecord,
          ...s.transferRecords,
        ],
      });
    },

    updateTransferRecord: (id, patch) => {
      const s = get();
      set({
        transferRecords: s.transferRecords.map(record => (
          record.id === id ? { ...record, ...patch } : record
        )),
      });
    },

    // ── Settings ──────────────────────────────────────────────
    setSettings: (updater) => {
      const s = get();
      const cur = s.settings ?? defaultSettings;
      const merged: AlipaySettings = {
        ...defaultSettings,
        ...cur,
        payment: {
          ...defaultSettings.payment,
          ...(cur.payment || {}),
          payOrder: { ...defaultSettings.payment.payOrder, ...((cur.payment || {}).payOrder || {}) },
          fastPay: { ...defaultSettings.payment.fastPay, ...((cur.payment || {}).fastPay || {}) },
        },
        notifications: { ...defaultSettings.notifications, ...(cur.notifications || {}) },
        general: {
          ...defaultSettings.general,
          ...(cur.general || {}),
          darkMode: { ...defaultSettings.general.darkMode, ...((cur.general || {}).darkMode || {}) },
          homeManage: { ...defaultSettings.general.homeManage, ...((cur.general || {}).homeManage || {}) },
          myManage: { ...defaultSettings.general.myManage, ...((cur.general || {}).myManage || {}) },
        },
      };
      const next = typeof updater === 'function' ? updater(merged) : updater;
      set({ settings: next });
    },

    // ── Ephemeral navigation state ──────────────────────────────
    setTransferDraft: (draft) => {
      set({ transferDraft: draft });
    },

    setTransferReceipt: (receipt) => {
      set({ transferReceipt: receipt });
    },

    setLastPaymentHint: (hint) => {
      set({ lastPaymentHint: hint });
    },

    // ── Payment extensions ───────────────────────────────────────
    bindBankCard: (card) => {
      const s = get();
      const newCard: AlipayBankCard = { ...card, bound: true };
      const exists = s.bankCards.some(c => c.id === card.id);
      if (exists) {
        set({
          bankCards: s.bankCards.map(c => c.id === card.id ? newCard : c),
        });
      } else {
        set({
          bankCards: [...s.bankCards, newCard],
        });
      }
    },

    unbindBankCard: (cardId) => {
      const s = get();
      set({
        bankCards: s.bankCards.map(c => c.id === cardId ? { ...c, bound: false } : c),
      });
    },

    addBankCard: (params) => {
      const bankName = String(params.bankName || '').trim() || '银行卡';
      const digits = String(params.cardNumber || '').replace(/\D/g, '');
      const last4 = digits.slice(-4) || String(Math.floor(Math.random() * 10000)).padStart(4, '0');
      const bankCodeMap: Record<string, string> = {
        建设银行: 'ccb', 工商银行: 'icbc', 农业银行: 'abc', 中国银行: 'boc',
        邮储银行: 'psbc', 邮政储蓄银行: 'psbc', 招商银行: 'cmb', 交通银行: 'bcm',
        中信银行: 'citic', 民生银行: 'cmbc', 光大银行: 'ceb', 兴业银行: 'cib', 浦发银行: 'spdb',
      };
      const baseCode = Object.entries(bankCodeMap).find(([k]) => bankName.includes(k))?.[1] || 'card';
      const bound = typeof params.bound === 'boolean' ? params.bound : true;
      const explicitAvailable = Number.isFinite(params.available) ? Number(params.available) : null;
      const s = get();

      // Inherit available from existing unbound card: last4 → explicit bankCode → legacy id prefix
      let donor = s.bankCards.find(c => c.last4 === last4 && !c.bound);
      if (!donor) {
        donor = s.bankCards.find(c => !c.bound && String((c as any).bankCode || '') === baseCode);
      }
      if (!donor) {
        donor = s.bankCards.find(c => c.id.startsWith(baseCode) && !c.bound && c.available !== 1000);
      }
      const available = (explicitAvailable === null || explicitAvailable === 1000) && donor
        ? donor.available
        : explicitAvailable ?? 1000;

      let newId = `${baseCode}_${last4}`;
      const used = new Set(s.bankCards.map(c => c.id));
      let suffix = 1;
      while (used.has(newId)) {
        suffix += 1;
        newId = `${baseCode}_${last4}_${suffix}`;
      }
      const next: AlipayBankCard = { id: newId, bankName, last4, bound, available };
      const remainingCards = donor
        ? s.bankCards.filter(c => c !== donor)
        : s.bankCards;
      set({ bankCards: [next, ...remainingCards] });
      return next;
    },

    upsertSubscription: (sub) => {
      const s = get();
      const exists = s.subscriptions.some(x => x.id === sub.id);
      if (exists) {
        set({
          subscriptions: s.subscriptions.map(x => x.id === sub.id ? sub : x),
        });
      } else {
        set({
          subscriptions: [...s.subscriptions, sub],
        });
      }
    },

    redeemRechargeCard: (code) => {
      const s = get();
      const card = s.rechargeCards.find(c => c.code === code);
      if (!card) {
        set({ lastPaymentHint: 'invalid_code' });
        return { ok: false, reason: 'invalid_code' };
      }
      if (card.redeemed) {
        set({ lastPaymentHint: 'already_redeemed' });
        return { ok: false, reason: 'already_redeemed' };
      }
      const now = TimeService.now();
      set({
        rechargeCards: s.rechargeCards.map(c => c.id === card.id ? { ...c, redeemed: true, redeemedAt: now } : c),
        balance: { ...s.balance, total: s.balance.total + card.value },
        lastPaymentHint: 'redeemed',
      });
      return { ok: true, value: card.value };
    },

    setPaymentPassword: (oldPwd, newPwd) => {
      const s = get();
      if (oldPwd !== null && s.userInfo.paymentPassword !== oldPwd) {
        set({ lastPaymentHint: 'wrong_password' });
        return { ok: false, reason: 'wrong_password' };
      }
      set({
        userInfo: {
          ...s.userInfo,
          paymentPassword: newPwd,
        },
        lastPaymentHint: 'password_changed',
      });
      return { ok: true };
    },

    sendChatMessage: (conversationId, text) => {
      const s = get();
      const now = TimeService.now();
      const newMsg: ChatMessage = {
        id: `cm_${now}_${Math.random().toString(16).slice(2, 8)}`,
        senderId: 'self',
        type: 'text',
        content: text,
        timestamp: now,
      };
      const history = { ...s.chatHistory };
      history[conversationId] = [...(history[conversationId] || []), newMsg];

      const idx = s.conversations.findIndex(c => c.id === conversationId);
      let nextConversations: ConversationItem[];
      if (idx >= 0) {
        const existing = s.conversations[idx];
        const updated: ConversationItem = { ...existing, lastContent: text, lastTimestamp: now, lastReadAt: now };
        const rest = s.conversations.filter((_, i) => i !== idx);
        nextConversations = [updated, ...rest];
      } else {
        const contactId = conversationId.replace('conv_p_', '');
        const contact = s.contacts.find(c => String(c.id) === contactId);
        nextConversations = [{
          id: conversationId,
          kind: 'person' as const,
          contactId,
          name: contact?.name ?? 'Unknown',
          avatar: contact?.avatar ?? '',
          lastContent: text,
          lastTimestamp: now,
          lastReadAt: now,
        }, ...s.conversations];
      }
      set({ conversations: nextConversations, chatHistory: history });
    },

    markConversationRead: (conversationId) => {
      const s = get();
      const idx = s.conversations.findIndex(c => c.id === conversationId);
      if (idx < 0) return;
      const conv = s.conversations[idx];
      const history = s.chatHistory[conversationId] || [];
      const latestTs = history.length > 0 ? history[history.length - 1].timestamp : TimeService.now();
      const updated: ConversationItem = {
        ...conv,
        lastReadAt: Math.max(latestTs, TimeService.now()),
      };
      set({
        conversations: s.conversations.map((c, i) => i === idx ? updated : c),
      });
    },
    markAllConversationsRead: () => {
      const s = get();
      const now = TimeService.now();
      set({
        conversations: s.conversations.map(conv => {
          const history = s.chatHistory[conv.id] || [];
          const latestTs = history.length > 0 ? history[history.length - 1].timestamp : now;
          return { ...conv, lastReadAt: Math.max(latestTs, now) };
        }),
      });
    },

    addBillSearchHistory: (keyword) => {
      const trimmed = keyword.trim();
      if (!trimmed) return;
      const prev = get().billSearchHistory.filter(k => k !== trimmed);
      set({ billSearchHistory: [trimmed, ...prev].slice(0, 10) });
    },
    clearBillSearchHistory: () => {
      set({ billSearchHistory: [] });
    },

    // ── Finance modules ─────────────────────────────────────────
    buyDeposit: (productId, amount) => {
      const product = ALIPAY_CONFIG.depositProducts.find(item => item.id === productId);
      const s = get();
      if (!product || !Number.isFinite(amount) || amount < product.minAmount || amount > s.finance.cashBalance) {
        return false;
      }
      const now = TimeService.now();
      set({
        finance: {
          ...s.finance,
          cashBalance: s.finance.cashBalance - amount,
          depositHoldings: [
            ...s.finance.depositHoldings,
            {
              id: `dep_hold_${now}_${Math.random().toString(16).slice(2, 7)}`,
              productId,
              principal: amount,
              purchasedAt: now,
            },
          ],
          depositRecords: [
            {
              id: `dep_rec_${now}_${Math.random().toString(16).slice(2, 7)}`,
              productId,
              side: 'buy',
              amount,
              timestamp: now,
            },
            ...s.finance.depositRecords,
          ],
        },
      });
      return true;
    },

    redeemDeposit: (holdingId) => {
      const s = get();
      const holding = s.finance.depositHoldings.find(item => item.id === holdingId);
      if (!holding) return false;
      return get().redeemDepositAmount(holdingId, holding.principal);
    },

    redeemDepositAmount: (holdingId, amount) => {
      const s = get();
      const holding = s.finance.depositHoldings.find(item => item.id === holdingId);
      if (
        !holding || !Number.isFinite(amount) ||
        amount <= 0 || amount > holding.principal + 1e-6
      ) {
        return false;
      }
      const remaining = Math.max(0, holding.principal - amount);
      const now = TimeService.now();
      set({
        finance: {
          ...s.finance,
          cashBalance: s.finance.cashBalance + amount,
          depositHoldings: remaining < 0.005
            ? s.finance.depositHoldings.filter(item => item.id !== holdingId)
            : s.finance.depositHoldings.map(item => item.id === holdingId
              ? { ...item, principal: remaining }
              : item),
          depositRecords: [
            {
              id: `dep_rec_${now}_${Math.random().toString(16).slice(2, 7)}`,
              productId: holding.productId,
              side: 'redeem',
              amount,
              timestamp: now,
            },
            ...s.finance.depositRecords,
          ],
        },
      });
      return true;
    },

    buyGold: (productId, amount) => {
      const product = ALIPAY_CONFIG.goldProducts.find(item => item.id === productId);
      const s = get();
      if (!product || !Number.isFinite(amount) || amount <= 0 || amount > s.finance.cashBalance) {
        return false;
      }
      const grams = amount / product.price;
      const existing = s.finance.goldHoldings.find(item => item.productId === productId);
      const goldHoldings = existing
        ? s.finance.goldHoldings.map(item => item.productId === productId
          ? { ...item, grams: item.grams + grams, costAmount: item.costAmount + amount }
          : item)
        : [...s.finance.goldHoldings, { productId, grams, costAmount: amount }];
      const now = TimeService.now();
      set({
        finance: {
          ...s.finance,
          cashBalance: s.finance.cashBalance - amount,
          goldHoldings,
          goldRecords: [
            {
              id: `gold_rec_${now}_${Math.random().toString(16).slice(2, 7)}`,
              productId,
              side: 'buy',
              amount,
              grams,
              price: product.price,
              timestamp: now,
            },
            ...s.finance.goldRecords,
          ],
        },
      });
      return true;
    },

    sellGold: (productId, amount) => {
      const product = ALIPAY_CONFIG.goldProducts.find(item => item.id === productId);
      const s = get();
      const holding = s.finance.goldHoldings.find(item => item.productId === productId);
      if (!product || !holding || !Number.isFinite(amount) || amount <= 0) return false;
      const grams = amount / product.price;
      if (grams > holding.grams + 1e-6) return false;
      const remainingGrams = Math.max(0, holding.grams - grams);
      const remainingCost = holding.costAmount * (remainingGrams / holding.grams);
      const goldHoldings = remainingGrams < 1e-6
        ? s.finance.goldHoldings.filter(item => item.productId !== productId)
        : s.finance.goldHoldings.map(item => item.productId === productId
          ? { ...item, grams: remainingGrams, costAmount: remainingCost }
          : item);
      const now = TimeService.now();
      set({
        finance: {
          ...s.finance,
          cashBalance: s.finance.cashBalance + amount,
          goldHoldings,
          goldRecords: [
            {
              id: `gold_rec_${now}_${Math.random().toString(16).slice(2, 7)}`,
              productId,
              side: 'sell',
              amount,
              grams,
              price: product.price,
              timestamp: now,
            },
            ...s.finance.goldRecords,
          ],
        },
      });
      return true;
    },

    createGoldAutoInvest: (productId, amount, frequency) => {
      const product = ALIPAY_CONFIG.goldProducts.find(item => item.id === productId);
      const s = get();
      if (!product || !Number.isFinite(amount) || amount <= 0) return false;
      const now = TimeService.now();
      set({
        finance: {
          ...s.finance,
          goldAutoInvestPlans: [
            {
              id: `gold_auto_${now}_${Math.random().toString(16).slice(2, 7)}`,
              productId,
              amount,
              frequency,
              enabled: true,
              nextDate: '下一交易日',
              lastExecutedAt: now,
            },
            ...s.finance.goldAutoInvestPlans,
          ],
        },
      });
      return true;
    },

    toggleGoldAutoInvest: (planId) => {
      const s = get();
      if (!s.finance.goldAutoInvestPlans.some(plan => plan.id === planId)) return;
      set({
        finance: {
          ...s.finance,
          goldAutoInvestPlans: s.finance.goldAutoInvestPlans.map(plan => plan.id === planId
            ? { ...plan, enabled: !plan.enabled }
            : plan),
        },
      });
    },

    executeGoldAutoInvest: (planId) => {
      const s = get();
      const plan = s.finance.goldAutoInvestPlans.find(item => item.id === planId);
      const product = plan
        ? ALIPAY_CONFIG.goldProducts.find(item => item.id === plan.productId)
        : undefined;
      if (!plan || !product || !plan.enabled || plan.amount > s.finance.cashBalance) return false;
      const grams = plan.amount / product.price;
      const existing = s.finance.goldHoldings.find(item => item.productId === product.id);
      const now = TimeService.now();
      set({
        finance: {
          ...s.finance,
          cashBalance: s.finance.cashBalance - plan.amount,
          goldHoldings: existing
            ? s.finance.goldHoldings.map(item => item.productId === product.id
              ? {
                  ...item,
                  grams: item.grams + grams,
                  costAmount: item.costAmount + plan.amount,
                }
              : item)
            : [
                ...s.finance.goldHoldings,
                { productId: product.id, grams, costAmount: plan.amount },
              ],
          goldRecords: [
            {
              id: `gold_rec_${now}_${Math.random().toString(16).slice(2, 7)}`,
              productId: product.id,
              side: 'buy',
              amount: plan.amount,
              grams,
              price: product.price,
              timestamp: now,
            },
            ...s.finance.goldRecords,
          ],
          goldAutoInvestPlans: s.finance.goldAutoInvestPlans.map(item => item.id === planId
            ? { ...item, lastExecutedAt: now }
            : item),
        },
      });
      return true;
    },

    buyFund: (productId, amount) => {
      const product = ALIPAY_CONFIG.fundProducts.find(item => item.id === productId);
      const s = get();
      if (
        !product || !Number.isFinite(amount) ||
        amount < product.minBuy || amount > s.finance.cashBalance
      ) {
        return false;
      }
      const shares = amount / product.nav;
      const existing = s.finance.fundHoldings.find(item => item.productId === productId);
      const fundHoldings = existing
        ? s.finance.fundHoldings.map(item => item.productId === productId
          ? {
              ...item,
              shares: item.shares + shares,
              costAmount: item.costAmount + amount,
              holdingIncome: item.holdingIncome,
            }
          : item)
        : [
            ...s.finance.fundHoldings,
            {
              productId,
              shares,
              costAmount: amount,
              yesterdayIncome: 0,
              holdingIncome: 0,
            },
          ];
      const now = TimeService.now();
      set({
        finance: {
          ...s.finance,
          cashBalance: s.finance.cashBalance - amount,
          fundHoldings,
          fundTransactions: [
            {
              id: `fund_tx_${now}_${Math.random().toString(16).slice(2, 7)}`,
              productId,
              side: 'buy',
              amount,
              shares,
              timestamp: now,
              status: 'confirmed',
            },
            ...s.finance.fundTransactions,
          ],
        },
      });
      return true;
    },

    sellFund: (productId, shares) => {
      const product = ALIPAY_CONFIG.fundProducts.find(item => item.id === productId);
      const s = get();
      const holding = s.finance.fundHoldings.find(item => item.productId === productId);
      if (
        !product || !holding || !Number.isFinite(shares) ||
        shares <= 0 || shares > holding.shares + 1e-6
      ) {
        return false;
      }
      const amount = shares * product.nav;
      const remainingShares = Math.max(0, holding.shares - shares);
      const remainingCost = holding.costAmount * (remainingShares / holding.shares);
      const fundHoldings = remainingShares < 1e-6
        ? s.finance.fundHoldings.filter(item => item.productId !== productId)
        : s.finance.fundHoldings.map(item => item.productId === productId
          ? {
              ...item,
              shares: remainingShares,
              costAmount: remainingCost,
              yesterdayIncome: item.yesterdayIncome * (remainingShares / item.shares),
            }
          : item);
      const now = TimeService.now();
      set({
        finance: {
          ...s.finance,
          cashBalance: s.finance.cashBalance + amount,
          fundHoldings,
          fundTransactions: [
            {
              id: `fund_tx_${now}_${Math.random().toString(16).slice(2, 7)}`,
              productId,
              side: 'sell',
              amount,
              shares,
              timestamp: now,
              status: 'pending',
            },
            ...s.finance.fundTransactions,
          ],
        },
      });
      return true;
    },

    createFundAutoInvest: (productId, amount, frequency, dayLabel, options) => {
      const product = ALIPAY_CONFIG.fundProducts.find(item => item.id === productId);
      const s = get();
      if (!product || !Number.isFinite(amount) || amount <= 0) return false;
      if (!['daily', 'weekly', 'biweekly', 'monthly'].includes(frequency)) return false;
      const now = TimeService.now();
      set({
        finance: {
          ...s.finance,
          fundAutoInvestPlans: [
            {
              id: `fund_auto_${now}_${Math.random().toString(16).slice(2, 7)}`,
              productId,
              amount,
              frequency,
              dayLabel,
              enabled: true,
              nextDate: '下一交易日',
              lastExecutedAt: now,
              smartMode: options?.smartMode ?? 'none',
              paymentMethod: options?.paymentMethod ?? '模拟可用资金',
              feeRate: product.feeRate,
              createdAt: now,
            },
            ...s.finance.fundAutoInvestPlans,
          ],
        },
      });
      return true;
    },

    toggleFundAutoInvest: (planId) => {
      const s = get();
      if (!s.finance.fundAutoInvestPlans.some(plan => plan.id === planId)) return;
      set({
        finance: {
          ...s.finance,
          fundAutoInvestPlans: s.finance.fundAutoInvestPlans.map(plan => plan.id === planId
            ? { ...plan, enabled: !plan.enabled }
            : plan),
        },
      });
    },

    executeFundAutoInvest: (planId) => {
      const s = get();
      const plan = s.finance.fundAutoInvestPlans.find(item => item.id === planId);
      const product = plan
        ? ALIPAY_CONFIG.fundProducts.find(item => item.id === plan.productId)
        : undefined;
      if (!plan || !product || !plan.enabled || plan.amount > s.finance.cashBalance) return false;
      const shares = plan.amount / product.nav;
      const existing = s.finance.fundHoldings.find(item => item.productId === product.id);
      const now = TimeService.now();
      set({
        finance: {
          ...s.finance,
          cashBalance: s.finance.cashBalance - plan.amount,
          fundHoldings: existing
            ? s.finance.fundHoldings.map(item => item.productId === product.id
              ? {
                  ...item,
                  shares: item.shares + shares,
                  costAmount: item.costAmount + plan.amount,
                }
              : item)
            : [
                ...s.finance.fundHoldings,
                {
                  productId: product.id,
                  shares,
                  costAmount: plan.amount,
                  yesterdayIncome: 0,
                  holdingIncome: 0,
                },
              ],
          fundTransactions: [
            {
              id: `fund_tx_${now}_${Math.random().toString(16).slice(2, 7)}`,
              productId: product.id,
              side: 'auto_buy',
              amount: plan.amount,
              shares,
              timestamp: now,
              status: 'confirmed',
            },
            ...s.finance.fundTransactions,
          ],
          fundAutoInvestPlans: s.finance.fundAutoInvestPlans.map(item => item.id === planId
            ? { ...item, lastExecutedAt: now }
            : item),
        },
      });
      return true;
    },

    createFundTrendBuyPlan: (params) => {
      const product = ALIPAY_CONFIG.fundProducts.find(item => item.id === params.productId);
      const s = get();
      if (
        !product ||
        !['fund', 'index'].includes(params.targetKind) ||
        !['fall', 'rise'].includes(params.direction) ||
        !Number.isFinite(params.targetPct) || params.targetPct <= 0 ||
        !Number.isFinite(params.amount) || params.amount < product.minBuy ||
        ![90, 180, 365, 730].includes(params.validDays) ||
        (params.targetKind === 'index' && !params.indexName)
      ) {
        return false;
      }
      const now = TimeService.now();
      set({
        finance: {
          ...s.finance,
          fundTrendBuyPlans: [
            {
              id: `fund_trend_${now}_${Math.random().toString(16).slice(2, 7)}`,
              productId: product.id,
              targetKind: params.targetKind,
              direction: params.direction,
              targetPct: params.targetPct,
              ...(params.indexName ? { indexName: params.indexName } : {}),
              amount: params.amount,
              validDays: params.validDays,
              paymentMethod: params.paymentMethod ?? '模拟可用资金',
              enabled: true,
              createdAt: now,
            },
            ...s.finance.fundTrendBuyPlans,
          ],
        },
      });
      return true;
    },

    createFundArrivalBuyPlan: (params) => {
      const s = get();
      const sourceTx = s.finance.fundTransactions.find(
        item => item.id === params.sellTransactionId && item.side === 'sell' && item.status === 'pending',
      );
      const targetProduct = ALIPAY_CONFIG.fundProducts.find(item => item.id === params.targetProductId);
      if (!sourceTx || !targetProduct) return false;
      if (s.finance.fundArrivalBuyPlans.some(plan => plan.sellTransactionId === sourceTx.id && plan.enabled)) {
        return false;
      }
      if (
        params.amountMode === 'fixed' &&
        (!Number.isFinite(params.amount) || (params.amount ?? 0) < targetProduct.minBuy)
      ) {
        return false;
      }
      const now = TimeService.now();
      set({
        finance: {
          ...s.finance,
          fundArrivalBuyPlans: [
            {
              id: `fund_arrival_${now}_${Math.random().toString(16).slice(2, 7)}`,
              sellTransactionId: sourceTx.id,
              sourceProductId: sourceTx.productId,
              targetProductId: targetProduct.id,
              amountMode: params.amountMode,
              ...(params.amountMode === 'fixed' ? { amount: params.amount } : {}),
              arrivalMethod: params.arrivalMethod ?? '余额宝',
              enabled: true,
              createdAt: now,
            },
            ...s.finance.fundArrivalBuyPlans,
          ],
        },
      });
      return true;
    },

    createFundSellPlan: (params) => {
      const s = get();
      const product = ALIPAY_CONFIG.fundProducts.find(item => item.id === params.productId);
      const holding = s.finance.fundHoldings.find(item => item.productId === params.productId);
      if (
        !product || !holding ||
        !Number.isFinite(params.shares) || params.shares <= 0 ||
        params.shares > holding.shares + 1e-6 ||
        ![90, 180, 365, 0].includes(params.validDays)
      ) {
        return false;
      }
      if (params.type === 'target_profit' && (!Number.isFinite(params.targetProfitPct) || (params.targetProfitPct ?? 0) <= 0)) {
        return false;
      }
      if (
        params.type === 'batch_profit' &&
        (!Number.isFinite(params.batchStepPct) || (params.batchStepPct ?? 0) <= 0 ||
          !Number.isFinite(params.batchCount) || (params.batchCount ?? 0) <= 0)
      ) {
        return false;
      }
      if (
        params.type === 'drawdown_profit' &&
        (!Number.isFinite(params.drawdownStartPct) || (params.drawdownStartPct ?? 0) <= 0 ||
          !Number.isFinite(params.drawdownPct) || (params.drawdownPct ?? 0) <= 0)
      ) {
        return false;
      }
      const now = TimeService.now();
      set({
        finance: {
          ...s.finance,
          fundSellPlans: [
            {
              id: `fund_sell_plan_${now}_${Math.random().toString(16).slice(2, 7)}`,
              type: params.type,
              productId: product.id,
              shares: Math.round(params.shares * 100) / 100,
              ...(params.type === 'target_profit' ? { targetProfitPct: params.targetProfitPct } : {}),
              ...(params.type === 'batch_profit'
                ? { batchStepPct: params.batchStepPct, batchCount: params.batchCount }
                : {}),
              ...(params.type === 'drawdown_profit'
                ? { drawdownStartPct: params.drawdownStartPct, drawdownPct: params.drawdownPct }
                : {}),
              arrivalMethod: params.arrivalMethod ?? '余额宝',
              validDays: params.validDays,
              enabled: true,
              createdAt: now,
            },
            ...s.finance.fundSellPlans,
          ],
        },
      });
      return true;
    },

    convertFund: (fromProductId, toProductId, shares) => {
      const fromProduct = ALIPAY_CONFIG.fundProducts.find(item => item.id === fromProductId);
      const toProduct = ALIPAY_CONFIG.fundProducts.find(item => item.id === toProductId);
      const s = get();
      const holding = s.finance.fundHoldings.find(item => item.productId === fromProductId);
      if (
        !fromProduct || !toProduct || fromProductId === toProductId || !holding ||
        !Number.isFinite(shares) || shares <= 0 || shares > holding.shares + 1e-6
      ) {
        return false;
      }
      const amount = shares * fromProduct.nav;
      const remainingShares = Math.max(0, holding.shares - shares);
      const remainingCost = holding.costAmount * (remainingShares / holding.shares);
      const withoutSource = remainingShares < 1e-6
        ? s.finance.fundHoldings.filter(item => item.productId !== fromProductId)
        : s.finance.fundHoldings.map(item => item.productId === fromProductId
          ? { ...item, shares: remainingShares, costAmount: remainingCost }
          : item);
      const existingTarget = withoutSource.find(item => item.productId === toProductId);
      const targetShares = amount / toProduct.nav;
      const fundHoldings = existingTarget
        ? withoutSource.map(item => item.productId === toProductId
          ? {
              ...item,
              shares: item.shares + targetShares,
              costAmount: item.costAmount + amount,
            }
          : item)
        : [
            ...withoutSource,
            {
              productId: toProductId,
              shares: targetShares,
              costAmount: amount,
              yesterdayIncome: 0,
              holdingIncome: 0,
            },
          ];
      const now = TimeService.now();
      set({
        finance: {
          ...s.finance,
          fundHoldings,
          fundTransactions: [
            {
              id: `fund_convert_out_${now}_${Math.random().toString(16).slice(2, 7)}`,
              productId: fromProductId,
              side: 'convert_out',
              amount,
              shares,
              timestamp: now,
              status: 'confirmed',
            },
            {
              id: `fund_convert_in_${now}_${Math.random().toString(16).slice(2, 7)}`,
              productId: toProductId,
              side: 'convert_in',
              amount,
              shares: targetShares,
              timestamp: now,
              status: 'confirmed',
            },
            ...s.finance.fundTransactions,
          ],
        },
      });
      return true;
    },

    toggleFundWatchlist: (productId) => {
      if (!ALIPAY_CONFIG.fundProducts.some(item => item.id === productId)) return;
      const s = get();
      const exists = s.finance.fundWatchlist.includes(productId);
      set({
        finance: {
          ...s.finance,
          fundWatchlist: exists
            ? s.finance.fundWatchlist.filter(id => id !== productId)
            : [productId, ...s.finance.fundWatchlist],
        },
      });
    },

    openStockAccountMock: () => {
      const s = get();
      if (s.finance.stockAccount.opened) return;
      set({
        finance: {
          ...s.finance,
          stockAccount: { ...s.finance.stockAccount, opened: true },
        },
      });
    },

    toggleStockWatchlist: (stockId) => {
      if (!ALIPAY_CONFIG.stockInstruments.some(item => item.id === stockId)) return;
      const s = get();
      const exists = s.finance.stockWatchlist.includes(stockId);
      set({
        finance: {
          ...s.finance,
          stockWatchlist: exists
            ? s.finance.stockWatchlist.filter(id => id !== stockId)
            : [stockId, ...s.finance.stockWatchlist],
        },
      });
    },

    placeStockOrder: ({ stockId, side, price, quantity }) => {
      const instrument = ALIPAY_CONFIG.stockInstruments.find(item => item.id === stockId);
      const s = get();
      const account = s.finance.stockAccount;
      if (
        !instrument || instrument.isIndex || !account.opened ||
        !Number.isFinite(price) || price <= 0 ||
        !Number.isInteger(quantity) || quantity <= 0 || quantity % 100 !== 0
      ) {
        return false;
      }
      const total = price * quantity;
      if (side === 'buy' && total > account.availableCash) return false;
      const position = account.positions.find(item => item.stockId === stockId);
      if (side === 'sell' && (!position || position.availableQuantity < quantity)) return false;
      const now = TimeService.now();
      const stockAccount = side === 'buy'
        ? {
            ...account,
            availableCash: account.availableCash - total,
            frozenCash: account.frozenCash + total,
          }
        : {
            ...account,
            positions: account.positions.map(item => item.stockId === stockId
              ? { ...item, availableQuantity: item.availableQuantity - quantity }
              : item),
          };
      set({
        finance: {
          ...s.finance,
          stockAccount,
          stockOrders: [
            {
              id: `stock_order_${now}_${Math.random().toString(16).slice(2, 7)}`,
              stockId,
              side,
              price,
              quantity,
              status: 'pending',
              createdAt: now,
            },
            ...s.finance.stockOrders,
          ],
        },
      });
      return true;
    },

    cancelStockOrder: (orderId) => {
      const s = get();
      const order = s.finance.stockOrders.find(item => item.id === orderId);
      if (!order || order.status !== 'pending') return;
      const total = order.price * order.quantity;
      const account = s.finance.stockAccount;
      const stockAccount = order.side === 'buy'
        ? {
            ...account,
            frozenCash: Math.max(0, account.frozenCash - total),
            availableCash: account.availableCash + total,
          }
        : {
            ...account,
            positions: account.positions.map(item => item.stockId === order.stockId
              ? { ...item, availableQuantity: item.availableQuantity + order.quantity }
              : item),
          };
      set({
        finance: {
          ...s.finance,
          stockAccount,
          stockOrders: s.finance.stockOrders.map(item => item.id === orderId
            ? { ...item, status: 'cancelled' }
            : item),
        },
      });
    },

    fillStockOrder: (orderId) => {
      const s = get();
      const order = s.finance.stockOrders.find(item => item.id === orderId);
      if (!order || order.status !== 'pending') return;
      const total = order.price * order.quantity;
      const account = s.finance.stockAccount;
      let stockAccount = { ...account };
      if (order.side === 'buy') {
        const existing = account.positions.find(item => item.stockId === order.stockId);
        const nextPositions = existing
          ? account.positions.map(item => item.stockId === order.stockId
            ? {
                ...item,
                quantity: item.quantity + order.quantity,
                availableQuantity: item.availableQuantity + order.quantity,
                averageCost: (item.averageCost * item.quantity + total) / (item.quantity + order.quantity),
              }
            : item)
          : [
              ...account.positions,
              {
                stockId: order.stockId,
                quantity: order.quantity,
                availableQuantity: order.quantity,
                averageCost: order.price,
              },
            ];
        stockAccount = {
          ...account,
          frozenCash: Math.max(0, account.frozenCash - total),
          positions: nextPositions,
        };
      } else {
        const nextPositions = account.positions
          .map(item => item.stockId === order.stockId
            ? { ...item, quantity: item.quantity - order.quantity }
            : item)
          .filter(item => item.quantity > 0);
        stockAccount = {
          ...account,
          availableCash: account.availableCash + total,
          positions: nextPositions,
        };
      }
      set({
        finance: {
          ...s.finance,
          stockAccount,
          stockOrders: s.finance.stockOrders.map(item => item.id === orderId
            ? { ...item, status: 'filled', filledAt: TimeService.now() }
            : item),
        },
      });
    },

    buyInsurancePolicy: (productId) => {
      const product = ALIPAY_CONFIG.insuranceProducts.find(item => item.id === productId);
      const s = get();
      if (!product || product.premium > s.finance.cashBalance) return false;
      const now = TimeService.now();
      set({
        finance: {
          ...s.finance,
          cashBalance: s.finance.cashBalance - product.premium,
          insurancePolicies: [
            {
              id: `policy_${now}_${Math.random().toString(16).slice(2, 7)}`,
              policyNo: `ALI${now}`,
              productId,
              insuredName: s.userInfo.name || '本人',
              premium: product.premium,
              coverage: product.coverage,
              status: 'active',
              startedAt: now,
              expiresAt: now + 365 * 24 * 60 * 60 * 1000,
              renewable: true,
              renewalCount: 0,
              autoRenew: false,
            },
            ...s.finance.insurancePolicies,
          ],
        },
      });
      return true;
    },

    renewInsurancePolicy: (policyId, paymentMode = 'annual', autoRenew = true) => {
      const s = get();
      const policy = s.finance.insurancePolicies.find(item => item.id === policyId);
      if (!policy || !policy.renewable || policy.status === 'cancelled') return false;
      const product = ALIPAY_CONFIG.insuranceProducts.find(item => item.id === policy.productId);
      const annualPremium = product?.renewalPremium ?? (product?.premium || policy.premium);
      const premium = paymentMode === 'installment'
        ? Math.round((annualPremium / 12) * 100) / 100
        : annualPremium;
      if (premium > s.finance.cashBalance) return false;
      const now = TimeService.now();
      const year = 365 * 24 * 60 * 60 * 1000;
      set({
        finance: {
          ...s.finance,
          cashBalance: s.finance.cashBalance - premium,
          insurancePolicies: s.finance.insurancePolicies.map(item => item.id === policyId
            ? {
                ...item,
                status: 'active',
                expiresAt: Math.max(now, item.expiresAt) + year,
                renewable: true,
                renewalCount: item.renewalCount + 1,
                autoRenew,
              }
            : item),
        },
      });
      return true;
    },

    surrenderInsurancePolicy: (policyId) => {
      const s = get();
      const policy = s.finance.insurancePolicies.find(item => item.id === policyId);
      if (!policy || policy.status !== 'active') return false;
      const refund = policy.premium > 0
        ? Math.round(policy.premium * 0.8 * 100) / 100
        : 0;
      set({
        finance: {
          ...s.finance,
          cashBalance: s.finance.cashBalance + refund,
          insurancePolicies: s.finance.insurancePolicies.map(item => item.id === policyId
            ? { ...item, status: 'cancelled', autoRenew: false }
            : item),
        },
      });
      return true;
    },

    submitInsuranceClaim: (policyId, amount, details) => {
      const s = get();
      const policy = s.finance.insurancePolicies.find(item => item.id === policyId);
      if (
        !policy || policy.status !== 'active' ||
        !Number.isFinite(amount) || amount <= 0 || amount > policy.coverage
      ) {
        return false;
      }
      const now = TimeService.now();
      set({
        finance: {
          ...s.finance,
          insuranceClaims: [
            {
              id: `claim_${now}_${Math.random().toString(16).slice(2, 7)}`,
              policyId,
              insuredName: details?.insuredName?.trim() || s.userInfo.name || '本人',
              contactPhone: details?.contactPhone?.trim() || s.userInfo.phone || '',
              reason: details?.reason?.trim() || '模拟医疗费用理赔',
              amount,
              documents: details?.documents ?? [],
              status: 'reviewing',
              submittedAt: now,
              updatedAt: now,
            },
            ...s.finance.insuranceClaims,
          ],
        },
      });
      return true;
    },

    advanceInsuranceClaim: (claimId) => {
      const s = get();
      const claim = s.finance.insuranceClaims.find(item => item.id === claimId);
      if (!claim || !['submitted', 'reviewing', 'approved'].includes(claim.status)) return;
      const nextStatus = claim.status === 'submitted'
        ? 'reviewing'
        : claim.status === 'reviewing'
          ? 'approved'
          : 'paid';
      const now = TimeService.now();
      const shouldCredit = nextStatus === 'paid';
      set({
        finance: {
          ...s.finance,
          cashBalance: shouldCredit && claim.status !== 'paid'
            ? s.finance.cashBalance + claim.amount
            : s.finance.cashBalance,
          insuranceClaims: s.finance.insuranceClaims.map(item => item.id === claimId
            ? { ...item, status: nextStatus, updatedAt: now }
            : item),
        },
      });
    },

    contributePension: (productId, amount) => {
      const product = ALIPAY_CONFIG.pensionProducts.find(item => item.id === productId);
      const s = get();
      if (!product || !Number.isFinite(amount) || amount < product.minAmount || amount > s.finance.cashBalance) {
        return false;
      }
      const existing = s.finance.pensionAccount.holdings.find(item => item.productId === productId);
      const now = TimeService.now();
      set({
        finance: {
          ...s.finance,
          cashBalance: s.finance.cashBalance - amount,
          pensionAccount: {
            personalOpened: true,
            totalAmount: s.finance.pensionAccount.totalAmount + amount,
            holdings: existing
              ? s.finance.pensionAccount.holdings.map(item => item.productId === productId
                ? { ...item, amount: item.amount + amount }
                : item)
              : [...s.finance.pensionAccount.holdings, { productId, amount }],
            contributions: [
              {
                id: `pension_${now}_${Math.random().toString(16).slice(2, 7)}`,
                productId,
                amount,
                timestamp: now,
              },
              ...s.finance.pensionAccount.contributions,
            ],
            withdrawals: s.finance.pensionAccount.withdrawals,
          },
        },
      });
      return true;
    },

    withdrawPension: (amount) => {
      const s = get();
      const account = s.finance.pensionAccount;
      if (!Number.isFinite(amount) || amount <= 0 || amount > account.totalAmount) return false;
      const ratio = (account.totalAmount - amount) / account.totalAmount;
      const now = TimeService.now();
      set({
        finance: {
          ...s.finance,
          cashBalance: s.finance.cashBalance + amount,
          pensionAccount: {
            ...account,
            totalAmount: Math.max(0, account.totalAmount - amount),
            holdings: account.totalAmount - amount < 1e-6
              ? []
              : account.holdings
                  .map(item => ({ ...item, amount: item.amount * ratio }))
                  .filter(item => item.amount > 0.005),
            withdrawals: [
              {
                id: `pension_out_${now}_${Math.random().toString(16).slice(2, 7)}`,
                amount,
                reason: '模拟领取',
                timestamp: now,
              },
              ...account.withdrawals,
            ],
          },
        },
      });
      return true;
    },

    activateCreditLoanMock: () => {
      const s = get();
      if (s.finance.creditLoan.activated) return;
      set({
        finance: {
          ...s.finance,
          creditLoan: { ...s.finance.creditLoan, activated: true },
        },
      });
    },

    borrowCreditLoan: (amount, termMonths, repaymentMethod = 'interest_first', receivingAccount = '中国工商银行(6653)') => {
      const s = get();
      const credit = s.finance.creditLoan;
      if (!credit.activated || !Number.isFinite(amount) || amount <= 0 || amount > credit.availableLimit) {
        return false;
      }
      const now = TimeService.now();
      const annualRate = termMonths <= 3 ? 7.2 : termMonths <= 6 ? 8.4 : 10.8;
      set({
        finance: {
          ...s.finance,
          cashBalance: s.finance.cashBalance + amount,
          creditLoan: {
            ...credit,
            availableLimit: credit.availableLimit - amount,
            loans: [
              {
                id: `loan_${now}_${Math.random().toString(16).slice(2, 7)}`,
                principal: amount,
                outstanding: amount,
                termMonths,
                annualRate,
                status: 'active',
                createdAt: now,
                repaymentMethod,
                receivingAccount,
              },
              ...credit.loans,
            ],
          },
        },
      });
      return true;
    },

    repayCreditLoan: (loanId, amount) => {
      const s = get();
      const loan = s.finance.creditLoan.loans.find(item => item.id === loanId);
      if (!loan || loan.status !== 'active' || !Number.isFinite(amount) || amount <= 0) return false;
      const repayAmount = Math.min(amount, loan.outstanding, s.finance.cashBalance);
      if (repayAmount <= 0) return false;
      const nextOutstanding = Math.max(0, loan.outstanding - repayAmount);
      const now = TimeService.now();
      set({
        finance: {
          ...s.finance,
          cashBalance: s.finance.cashBalance - repayAmount,
          creditLoan: {
            ...s.finance.creditLoan,
            availableLimit: Math.min(
              s.finance.creditLoan.totalLimit,
              s.finance.creditLoan.availableLimit + repayAmount,
            ),
            loans: s.finance.creditLoan.loans.map(item => item.id === loanId
              ? { ...item, outstanding: nextOutstanding, status: nextOutstanding === 0 ? 'paid' : 'active' }
              : item),
            repayments: [
              {
                id: `repay_${now}_${Math.random().toString(16).slice(2, 7)}`,
                loanId,
                amount: repayAmount,
                timestamp: now,
              },
              ...s.finance.creditLoan.repayments,
            ],
          },
        },
      });
      return true;
    },

    repayCreditLoanTotal: (loanId, amount) => {
      const s = get();
      const loan = s.finance.creditLoan.loans.find(item => item.id === loanId);
      if (!loan || loan.status !== 'active' || !Number.isFinite(amount) || amount <= 0) return false;
      const interestDue = Math.round(loan.outstanding * (loan.annualRate / 100) / 12 * 100) / 100;
      const totalDue = loan.outstanding + interestDue;
      const actualPayment = Math.min(amount, totalDue);
      if (actualPayment > s.finance.cashBalance) return false;
      const interestPaid = Math.min(actualPayment, interestDue);
      const principalPaid = Math.min(loan.outstanding, Math.max(0, actualPayment - interestPaid));
      const nextOutstanding = Math.max(0, loan.outstanding - principalPaid);
      const now = TimeService.now();
      set({
        finance: {
          ...s.finance,
          cashBalance: s.finance.cashBalance - actualPayment,
          creditLoan: {
            ...s.finance.creditLoan,
            availableLimit: Math.min(
              s.finance.creditLoan.totalLimit,
              s.finance.creditLoan.availableLimit + principalPaid,
            ),
            loans: s.finance.creditLoan.loans.map(item => item.id === loanId
              ? { ...item, outstanding: nextOutstanding, status: nextOutstanding < 0.005 ? 'paid' : 'active' }
              : item),
            repayments: [
              {
                id: `repay_${now}_${Math.random().toString(16).slice(2, 7)}`,
                loanId,
                amount: actualPayment,
                timestamp: now,
              },
              ...s.finance.creditLoan.repayments,
            ],
          },
        },
      });
      return true;
    },
  }),
  {
    partialize: (state) => {
      const result: Record<string, any> = {};
      for (const [k, v] of Object.entries(state)) {
        if (typeof v === 'function') continue;
        // Exclude ephemeral state from persistence
        if (k === 'transferDraft' || k === 'transferReceipt') continue;
        result[k] = v;
      }
      return result as Partial<AlipayStoreState>;
    },
  },
);

const DEFAULT_FINANCE_STATE = ALIPAY_CONFIG.finance as AlipayFinanceState;

function normalizeFinanceState(current?: Partial<AlipayFinanceState>): AlipayFinanceState {
  const base = DEFAULT_FINANCE_STATE;
  return {
    ...base,
    ...current,
    depositHoldings: Array.isArray(current?.depositHoldings) ? current.depositHoldings : base.depositHoldings,
    depositRecords: Array.isArray(current?.depositRecords) ? current.depositRecords : base.depositRecords,
    goldHoldings: Array.isArray(current?.goldHoldings) ? current.goldHoldings : base.goldHoldings,
    goldRecords: Array.isArray(current?.goldRecords) ? current.goldRecords : base.goldRecords,
    goldAutoInvestPlans: Array.isArray(current?.goldAutoInvestPlans) ? current.goldAutoInvestPlans : base.goldAutoInvestPlans,
    fundHoldings: Array.isArray(current?.fundHoldings) ? current.fundHoldings : base.fundHoldings,
    fundTransactions: Array.isArray(current?.fundTransactions) ? current.fundTransactions : base.fundTransactions,
    fundAutoInvestPlans: Array.isArray(current?.fundAutoInvestPlans) ? current.fundAutoInvestPlans : base.fundAutoInvestPlans,
    fundTrendBuyPlans: Array.isArray(current?.fundTrendBuyPlans) ? current.fundTrendBuyPlans : base.fundTrendBuyPlans,
    fundArrivalBuyPlans: Array.isArray(current?.fundArrivalBuyPlans) ? current.fundArrivalBuyPlans : base.fundArrivalBuyPlans,
    fundSellPlans: Array.isArray(current?.fundSellPlans) ? current.fundSellPlans : base.fundSellPlans,
    fundWatchlist: Array.isArray(current?.fundWatchlist) ? current.fundWatchlist : base.fundWatchlist,
    stockAccount: {
      ...base.stockAccount,
      ...(current?.stockAccount ?? {}),
      positions: Array.isArray(current?.stockAccount?.positions)
        ? current.stockAccount.positions
        : base.stockAccount.positions,
    },
    stockOrders: Array.isArray(current?.stockOrders) ? current.stockOrders : base.stockOrders,
    stockWatchlist: Array.isArray(current?.stockWatchlist) ? current.stockWatchlist : base.stockWatchlist,
    insurancePolicies: Array.isArray(current?.insurancePolicies) ? current.insurancePolicies : base.insurancePolicies,
    insuranceClaims: Array.isArray(current?.insuranceClaims) ? current.insuranceClaims : base.insuranceClaims,
    pensionAccount: {
      ...base.pensionAccount,
      ...(current?.pensionAccount ?? {}),
      holdings: Array.isArray(current?.pensionAccount?.holdings)
        ? current.pensionAccount.holdings
        : base.pensionAccount.holdings,
      contributions: Array.isArray(current?.pensionAccount?.contributions)
        ? current.pensionAccount.contributions
        : base.pensionAccount.contributions,
      withdrawals: Array.isArray(current?.pensionAccount?.withdrawals)
        ? current.pensionAccount.withdrawals
        : base.pensionAccount.withdrawals,
    },
    creditLoan: {
      ...base.creditLoan,
      ...(current?.creditLoan ?? {}),
      loans: Array.isArray(current?.creditLoan?.loans) ? current.creditLoan.loans : base.creditLoan.loans,
      repayments: Array.isArray(current?.creditLoan?.repayments)
        ? current.creditLoan.repayments
        : base.creditLoan.repayments,
    },
  };
}

function ensureFinanceStateCompatibility() {
  const current = useAlipayStore.getState().finance as Partial<AlipayFinanceState> | undefined;
  const normalized = normalizeFinanceState(current);
  if (!current || JSON.stringify(current) !== JSON.stringify(normalized)) {
    useAlipayStore.setState({ finance: normalized });
  }
}

ensureFinanceStateCompatibility();
(useAlipayStore as any).persist?.onFinishHydration?.(ensureFinanceStateCompatibility);
