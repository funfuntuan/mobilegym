export type AlipayTheme = {
  primary: string;
  secondary: string;
  background: string;
  text: string;
  textSecondary: string;
};

export type AlipayUserInfo = {
  name: string;
  phone: string;
  avatar: string;
  paymentPassword: string;
};

export type AlipayBalance = {
  total: number;
  dailyIncome: number;
};

// ── Finance modules ────────────────────────────────────────────────

export type FinanceTone = 'blue' | 'gold' | 'red' | 'green' | 'orange';

export type DepositProduct = {
  id: string;
  name: string;
  nameEn: string;
  provider: string;
  providerEn: string;
  annualRate: number;
  termLabel: string;
  termLabelEn: string;
  minAmount: number;
  riskLabel: string;
  riskLabelEn: string;
  description: string;
  descriptionEn: string;
};

export type DepositHolding = {
  id: string;
  productId: string;
  principal: number;
  purchasedAt: number;
};

export type DepositRecord = {
  id: string;
  productId: string;
  side: 'buy' | 'redeem';
  amount: number;
  timestamp: number;
};

export type GoldProduct = {
  id: string;
  name: string;
  nameEn: string;
  provider: string;
  providerEn: string;
  kind: 'bank' | 'fund';
  price: number;
  changePct: number;
  unit: string;
  riskLabel: string;
  riskLabelEn: string;
  description: string;
  descriptionEn: string;
};

export type GoldHolding = {
  productId: string;
  grams: number;
  costAmount: number;
};

export type GoldRecord = {
  id: string;
  productId: string;
  side: 'buy' | 'sell';
  amount: number;
  grams: number;
  price: number;
  timestamp: number;
};

export type GoldAutoInvestPlan = {
  id: string;
  productId: string;
  amount: number;
  frequency: 'daily' | 'weekly' | 'monthly';
  enabled: boolean;
  nextDate: string;
  lastExecutedAt: number;
};

export type FundProduct = {
  id: string;
  code: string;
  name: string;
  nameEn: string;
  company: string;
  companyEn: string;
  category: string;
  categoryEn: string;
  riskLabel: string;
  riskLabelEn: string;
  nav: number;
  changePct: number;
  oneYearReturn: number;
  minBuy: number;
  feeRate: number;
  description: string;
  descriptionEn: string;
};

export type FundHolding = {
  productId: string;
  shares: number;
  costAmount: number;
  yesterdayIncome: number;
  holdingIncome: number;
};

export type FundTransaction = {
  id: string;
  productId: string;
  side: 'buy' | 'sell' | 'auto_buy' | 'convert_in' | 'convert_out';
  amount: number;
  shares: number;
  timestamp: number;
  status: 'confirmed' | 'pending';
};

export type FundAutoInvestPlan = {
  id: string;
  productId: string;
  amount: number;
  frequency: 'daily' | 'weekly' | 'biweekly' | 'monthly';
  dayLabel: string;
  enabled: boolean;
  nextDate: string;
  lastExecutedAt: number;
  smartMode?: 'none' | 'deviation' | 'ma';
  paymentMethod?: string;
  feeRate?: number;
  createdAt?: number;
};

export type FundTrendBuyPlan = {
  id: string;
  productId: string;
  targetKind: 'fund' | 'index';
  direction: 'fall' | 'rise';
  targetPct: number;
  indexName?: string;
  amount: number;
  validDays: 90 | 180 | 365 | 730;
  paymentMethod?: string;
  enabled: boolean;
  createdAt: number;
};

export type FundArrivalBuyPlan = {
  id: string;
  sellTransactionId: string;
  sourceProductId: string;
  targetProductId: string;
  amountMode: 'arrival' | 'fixed';
  amount?: number;
  arrivalMethod: string;
  enabled: boolean;
  createdAt: number;
};

export type FundSellPlanType = 'target_profit' | 'batch_profit' | 'drawdown_profit';

export type FundSellPlan = {
  id: string;
  type: FundSellPlanType;
  productId: string;
  shares: number;
  targetProfitPct?: number;
  batchStepPct?: number;
  batchCount?: number;
  drawdownStartPct?: number;
  drawdownPct?: number;
  arrivalMethod: string;
  validDays: 90 | 180 | 365 | 0;
  enabled: boolean;
  createdAt: number;
};

export type StockInstrument = {
  id: string;
  symbol: string;
  name: string;
  nameEn: string;
  market: 'SH' | 'SZ' | 'BJ';
  sector: string;
  sectorEn: string;
  price: number;
  previousClose: number;
  isIndex?: boolean;
};

export type StockPosition = {
  stockId: string;
  quantity: number;
  availableQuantity: number;
  averageCost: number;
};

export type StockOrder = {
  id: string;
  stockId: string;
  side: 'buy' | 'sell';
  price: number;
  quantity: number;
  status: 'pending' | 'filled' | 'cancelled';
  createdAt: number;
  filledAt?: number;
};

export type StockAccount = {
  opened: boolean;
  availableCash: number;
  frozenCash: number;
  positions: StockPosition[];
};

export type InsuranceProduct = {
  id: string;
  name: string;
  nameEn: string;
  carrier: string;
  carrierEn: string;
  category: 'health' | 'accident' | 'pension' | 'travel';
  categoryLabel: string;
  categoryLabelEn: string;
  premium: number;
  /** Premium charged when an initially free policy is renewed. */
  renewalPremium?: number;
  coverage: number;
  coverageLabel: string;
  coverageLabelEn: string;
  tags: string[];
  tagsEn: string[];
  description: string;
  descriptionEn: string;
};

export type InsurancePolicy = {
  id: string;
  policyNo: string;
  productId: string;
  insuredName: string;
  premium: number;
  coverage: number;
  status: 'active' | 'expired' | 'cancelled';
  startedAt: number;
  expiresAt: number;
  renewable: boolean;
  renewalCount: number;
  autoRenew: boolean;
};

export type InsuranceClaim = {
  id: string;
  policyId: string;
  insuredName?: string;
  contactPhone?: string;
  reason: string;
  amount: number;
  documents?: string[];
  status: 'submitted' | 'reviewing' | 'approved' | 'paid' | 'rejected';
  submittedAt: number;
  updatedAt: number;
};

export type PensionProduct = {
  id: string;
  name: string;
  nameEn: string;
  carrier: string;
  carrierEn: string;
  annualReturn: number;
  termLabel: string;
  termLabelEn: string;
  minAmount: number;
  category: 'retire' | 'early';
  description: string;
  descriptionEn: string;
};

export type PensionHolding = {
  productId: string;
  amount: number;
};

export type PensionContribution = {
  id: string;
  productId: string;
  amount: number;
  timestamp: number;
};

export type PensionWithdrawal = {
  id: string;
  amount: number;
  reason: string;
  timestamp: number;
};

export type PensionAccount = {
  personalOpened: boolean;
  totalAmount: number;
  holdings: PensionHolding[];
  contributions: PensionContribution[];
  withdrawals: PensionWithdrawal[];
};

export type CreditLoan = {
  id: string;
  principal: number;
  outstanding: number;
  termMonths: number;
  annualRate: number;
  status: 'active' | 'paid';
  createdAt: number;
  repaymentMethod?: 'equal' | 'interest_first';
  receivingAccount?: string;
};

export type CreditLoanRepayment = {
  id: string;
  loanId: string;
  amount: number;
  timestamp: number;
};

export type CreditLoanState = {
  activated: boolean;
  totalLimit: number;
  availableLimit: number;
  loans: CreditLoan[];
  repayments: CreditLoanRepayment[];
};

export type AlipayFinanceState = {
  cashBalance: number;
  depositHoldings: DepositHolding[];
  depositRecords: DepositRecord[];
  goldHoldings: GoldHolding[];
  goldRecords: GoldRecord[];
  goldAutoInvestPlans: GoldAutoInvestPlan[];
  fundHoldings: FundHolding[];
  fundTransactions: FundTransaction[];
  fundAutoInvestPlans: FundAutoInvestPlan[];
  fundTrendBuyPlans: FundTrendBuyPlan[];
  fundArrivalBuyPlans: FundArrivalBuyPlan[];
  fundSellPlans: FundSellPlan[];
  fundWatchlist: string[];
  stockAccount: StockAccount;
  stockOrders: StockOrder[];
  stockWatchlist: string[];
  insurancePolicies: InsurancePolicy[];
  insuranceClaims: InsuranceClaim[];
  pensionAccount: PensionAccount;
  creditLoan: CreditLoanState;
};

export type AlipayBillCategoryId =
  | 'dining'
  | 'apparel'
  | 'department'
  | 'home'
  | 'digital'
  | 'sports'
  | 'beauty'
  | 'parentChild'
  | 'pets'
  | 'transport'
  | 'auto'
  | 'housing'
  | 'travel'
  | 'leisure'
  | 'education'
  | 'medical'
  | 'lifeService'
  | 'publicService'
  | 'businessService'
  | 'charity'
  | 'mutualAid'
  | 'investment'
  | 'insurance'
  | 'creditRepayment'
  | 'topUp'
  | 'income'
  | 'transferRedPacket'
  | 'friendPayment'
  | 'accountDepositWithdraw'
  | 'refund'
  | 'other';

export type AlipayBillQuickFilterId =
  | 'expense'
  | 'shopping'
  | 'offline'
  | 'wealth'
  | 'transfer'
  | 'withdrawal'
  | 'redPacket'
  | 'repayment'
  | 'utility'
  | 'phoneRecharge'
  | 'merchantCollection'
  | 'freeze'
  | 'order'
  | 'refund'
  | 'topUp';

export type AlipayTransferKind =
  | 'transfer'
  | 'payment'
  | 'refund'
  | 'recharge'
  | 'withdrawal'
  | 'redPacket'
  | 'salary'
  | 'utility';

/**
 * 支付宝账单统一字段池：
 *
 * 1. 所有账单都使用同一个 record 结构，某个字段不适用时直接不写
 * 2. 列表展示优先使用 `displayTitle`，没有时再回退到 `counterpartyName`
 * 3. 详情页只渲染有值的字段，因此新增数据时通常只需要补数据，不需要改页面
 *
 * 常见类型建议填法：
 *
 * - 转账：
 *   `detailTimeLabel='创建时间'` `paymentMethod` `transferNote` `targetAccount`
 *   `rewardPoints` `orderId`
 *
 * - 余额充值：
 *   `detailTimeLabel='创建时间'` `paymentMethod` `rechargeDescription`
 *   `orderId`
 *
 * - 多卡充值：
 *   `detailTimeLabel='创建时间'` `paymentMethod` `productDescription`
 *   `merchantOrderId`
 *
 * - 话费充值：
 *   `detailTimeLabel='支付时间'` `paymentMethod` `productDescription`
 *   `phoneNumber` `transactionTarget` `rewardPoints` `acquiringInstitution`
 *   `transactionDetail` `orderId` `merchantOrderId`
 *
 * - 餐饮/智能货柜消费：
 *   `detailTimeLabel='支付时间'` `paymentMethod` `productDescription`
 *   `rewardPoints` `payeeFullName` `serviceDetail`
 *   `orderId` `merchantOrderId`
 *
 * - 超市订单：
 *   `detailTimeLabel='支付时间'` `paymentMethod` `productDescription`
 *   `rewardPoints` `acquiringInstitution` `clearingInstitution`
 *   `payeeFullName` `orderId` `merchantOrderId`
 *
 * - 给个人商家转账：
 *   `detailTimeLabel='创建时间'` `productDescription` `acquiringInstitution`
 *   `payeeFullName` `orderId` `merchantOrderId`
 *
 * - 虚拟充值（如起点币）：
 *   `detailTimeLabel='支付时间'` `paymentMethod` `productDescription`
 *   `rewardPoints` `payeeFullName` `orderId` `merchantOrderId`
 *
 * - 12306 车票：
 *   `detailTimeLabel='支付时间'` `paymentMethod` `payeeFullName`
 *   `transactionDetail` `orderId` `merchantOrderId`
 *
 * - 闲鱼订单：
 *   `detailTimeLabel='支付时间'` `paymentMethod` `productDescription`
 *   `orderId` `merchantOrderId`
 */
export type AlipayTransferRecord = {
  id: string;
  counterpartyName: string;
  counterpartyAvatar: string;
  delta: number;
  timestamp: number;
  displayTitle?: string;
  description?: string;
  note?: string;
  methodId?: string;
  orderId?: string;
  subject?: string;
  kind?: AlipayTransferKind;
  category?: AlipayBillCategoryId;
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
};

export type AlipayBankCard = {
  id: string;
  bankName: string;
  last4: string;
  bound: boolean;
  available: number;
};

export type AlipaySubscription = {
  id: string;
  membershipType: string;
  price: number;
  billingCycle: string;
  autoRenew: boolean;
  createdAt: number;
};

export type AlipayRechargeCard = {
  id: string;
  code: string;
  value: number;
  redeemed: boolean;
  redeemedAt?: number;
};

// ── Chat / Messaging ──────────────────────────────────────────────

export type PersonConversation = {
  id: string;
  kind: 'person';
  contactId: string;
  name: string;
  avatar?: string;
  lastContent: string;
  lastTimestamp: number;
  lastReadAt: number;
  isMuted?: boolean;
  isSticky?: boolean;
};

export type ServiceConversation = {
  id: string;
  kind: 'service' | 'box' | 'birthday';
  name: string;
  avatar?: string;
  lastContent: string;
  lastTimestamp: number;
  lastReadAt: number;
  isMuted?: boolean;
  isSticky?: boolean;
};

export type ConversationItem = PersonConversation | ServiceConversation;

export type ChatMessage = {
  id: string;
  senderId: string;          // 'self' | contactId | 'system'
  type: 'text' | 'transfer' | 'image' | 'system' | 'time';
  content: string;
  timestamp: number;
};

export type NotificationCard = {
  id: string;
  title: string;
  content: string;
  icon: string;
  timestamp: number;
  read: boolean;
};
