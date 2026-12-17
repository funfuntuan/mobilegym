import type {
  AlipayBillCategoryId,
  AlipayBillQuickFilterId,
  DepositProduct,
  GoldProduct,
  InsuranceProduct,
  PensionProduct,
  StockInstrument,
} from './types';

export const ALIPAY_CONSTANTS = {} as const;

// ── 服务目录（静态结构，用户不可修改）──────────────────────────────

export const QUICK_ACTIONS = [
  { id: 'scan', name: '扫一扫', icon: 'IcScan', color: '#ffffff' },
  { id: 'pay', name: '收付款', icon: 'IcQrCode', color: '#ffffff' },
  { id: 'travel', name: '出行', icon: 'IcBus', color: '#ffffff', badgeText: '年车票' },
  { id: 'card', name: '卡包', icon: 'IcWalletCards', color: '#ffffff', dotBadge: true },
];

export const MAIN_SERVICES = [
  { id: 'antInsure', name: '蚂蚁保', icon: 'IcSecureCheck', color: '#1677FF' },
  { id: 'lifePay', name: '生活缴费', icon: 'IcFastPay', color: '#FF7D00' },
  { id: 'train', name: '火车票机票', icon: 'IcTicket', color: '#FF7D00' },
  { id: 'didi', name: '高德打车', icon: 'IcTaxi', color: '#1677FF' },
  { id: 'movie', name: '淘票票', icon: 'IcMovie', color: '#FF7D00' },
  { id: 'transfer', name: '转账', icon: 'IcTransfer', color: '#1677FF' },
  { id: 'creditCard', name: '我的信用卡', icon: 'IcCard', color: '#1677FF' },
  { id: 'phone', name: '手机营业厅', icon: 'IcPhone', color: '#FF7D00' },
  { id: 'miniPrograms', name: '我的小程序', icon: 'IcApp', color: '#1677FF' },
  { id: 'more', name: '更多', icon: 'IcGrid', color: '#666666' },
];

export const COMMON_SERVICES = [
  { id: 'jinling', name: '金陵网证', icon: 'IcIdCard', color: '#1677FF' },
  { id: 'huabei', name: '花呗', icon: 'IcCircle', color: '#1677FF' },
  { id: 'meituan', name: '美团骑行', icon: 'IcBike', color: '#FFC107' },
  { id: 'haidilao', name: '海底捞火锅', icon: 'IcFood', color: '#FF3B30' },
  { id: 'duodian', name: '多点', icon: 'IcFlame', color: '#FF7D00' },
];

export const FINANCE_SERVICES = [
  { id: '余额宝', name: '余额宝', icon: 'IcPiggyBank', color: '#1677FF' },
  { id: '稳健理财', name: '稳健理财', icon: 'IcSecureCheck', color: '#1677FF' },
  { id: '黄金', name: '黄金', icon: 'IcCoins', color: '#FFD700' },
  { id: '基金', name: '基金', icon: 'IcChart', color: '#1677FF' },
  { id: '股票', name: '股票', icon: 'IcTrend', color: '#1677FF' },
  { id: '定期', name: '定期', icon: 'IcPay', color: '#1677FF' },
  { id: '指数+', name: '指数+', icon: 'IcTrend', color: '#1677FF' },
  { id: '保险', name: '保险', icon: 'IcShield', color: '#1677FF' },
  { id: '帮你投', name: '帮你投', icon: 'IcReceive', color: '#1677FF' },
  { id: '养老金', name: '养老金', icon: 'IcHeart', color: '#1677FF' },
  { id: '借呗', name: '借呗', icon: 'IcLoan', color: '#1677FF' },
  { id: '高端理财', name: '高端理财', icon: 'IcWallet', color: '#1677FF' },
];

export const DEPOSIT_PRODUCTS: DepositProduct[] = [
  {
    id: 'dep_steady_1y',
    name: '金选定期·兴业银行托管',
    nameEn: 'Selected Fixed Income · Industrial Bank',
    provider: '兴业银行托管',
    providerEn: 'Industrial Bank Custody',
    annualRate: 1.35,
    termLabel: '1年',
    termLabelEn: '1 year',
    minAmount: 1000,
    riskLabel: '低风险',
    riskLabelEn: 'Low risk',
    description: '追求收益更高确定性，到期自动回款。',
    descriptionEn: 'Built for steadier returns with automatic maturity settlement.',
  },
  {
    id: 'dep_steady_6m',
    name: '稳健定期·东方证券托管',
    nameEn: 'Steady Fixed Income · Orient Securities',
    provider: '东方证券托管',
    providerEn: 'Orient Securities Custody',
    annualRate: 1.15,
    termLabel: '6个月',
    termLabelEn: '6 months',
    minAmount: 1000,
    riskLabel: '低风险',
    riskLabelEn: 'Low risk',
    description: '期限灵活，适合短期闲置资金。',
    descriptionEn: 'Flexible tenor for short-term idle cash.',
  },
  {
    id: 'dep_national_360',
    name: '国民养老360天',
    nameEn: 'National Pension 360 Days',
    provider: '国民养老',
    providerEn: 'National Pension',
    annualRate: 3.07,
    termLabel: '360天',
    termLabelEn: '360 days',
    minAmount: 500,
    riskLabel: '稳健型',
    riskLabelEn: 'Balanced',
    description: '历史月月正收益，以稳健配置为主。',
    descriptionEn: 'Monthly positive history with a balanced allocation.',
  },
  {
    id: 'dep_cash_90',
    name: '安心存90天',
    nameEn: 'Easy Save 90 Days',
    provider: '蚂蚁基金',
    providerEn: 'Ant Fund',
    annualRate: 2.28,
    termLabel: '90天',
    termLabelEn: '90 days',
    minAmount: 100,
    riskLabel: '中低风险',
    riskLabelEn: 'Medium-low risk',
    description: '短期限、低门槛，适合零钱规划。',
    descriptionEn: 'Short tenor and low entry amount for spare cash.',
  },
];

export const GOLD_PRODUCTS: GoldProduct[] = [
  {
    id: 'gold_icbc',
    name: '工银积存金',
    nameEn: 'ICBC Gold Accumulation',
    provider: '工商银行',
    providerEn: 'ICBC',
    kind: 'bank',
    price: 794.7,
    changePct: 0.91,
    unit: '元/克',
    riskLabel: '银行黄金',
    riskLabelEn: 'Bank gold',
    description: '实时交易，买卖即刻到账。',
    descriptionEn: 'Real-time trading with instant settlement.',
  },
  {
    id: 'gold_minsheng',
    name: '民生积存金',
    nameEn: 'Minsheng Gold Accumulation',
    provider: '民生银行',
    providerEn: 'China Minsheng Bank',
    kind: 'bank',
    price: 794.8,
    changePct: 1.43,
    unit: '元/克',
    riskLabel: '买入0手续费',
    riskLabelEn: 'Zero buy fee',
    description: '支持按克积存与实时卖出。',
    descriptionEn: 'Accumulate by gram and sell in real time.',
  },
  {
    id: 'gold_fund_etf',
    name: '华安黄金ETF联接A',
    nameEn: 'HuaAn Gold ETF Feeder A',
    provider: '华安基金',
    providerEn: 'HuaAn Fund',
    kind: 'fund',
    price: 1.842,
    changePct: -1.26,
    unit: '元/份',
    riskLabel: '中风险',
    riskLabelEn: 'Medium risk',
    description: '跟踪国内AU9999金价的公募基金，1元起购。',
    descriptionEn: 'Public fund tracking domestic AU9999 gold prices.',
  },
  {
    id: 'gold_fund_sge',
    name: '博时黄金ETF联接C',
    nameEn: 'Bosera Gold ETF Feeder C',
    provider: '博时基金',
    providerEn: 'Bosera Fund',
    kind: 'fund',
    price: 2.106,
    changePct: -0.84,
    unit: '元/份',
    riskLabel: '中风险',
    riskLabelEn: 'Medium risk',
    description: '紧密跟踪上海金合约表现。',
    descriptionEn: 'Closely tracks Shanghai Gold benchmark performance.',
  },
];

export const STOCK_INSTRUMENTS: StockInstrument[] = [
  { id: 'sh000001', symbol: '000001.SH', name: '上证指数', nameEn: 'SSE Composite', market: 'SH', sector: '指数', sectorEn: 'Index', price: 3617.75, previousClose: 3622.14, isIndex: true },
  { id: 'sz399001', symbol: '399001.SZ', name: '深证成指', nameEn: 'SZSE Component', market: 'SZ', sector: '指数', sectorEn: 'Index', price: 10823.9, previousClose: 10806.2, isIndex: true },
  { id: 'sz399006', symbol: '399006.SZ', name: '创业板指', nameEn: 'ChiNext', market: 'SZ', sector: '指数', sectorEn: 'Index', price: 2363.88, previousClose: 2359.21, isIndex: true },
  { id: 'bj920876', symbol: '920876.BJ', name: '慧为智能', nameEn: 'Huiwei Intelligent', market: 'BJ', sector: '消费电子', sectorEn: 'Consumer Electronics', price: 19.24, previousClose: 14.8 },
  { id: 'sz301602', symbol: '301602.SZ', name: '超研股份', nameEn: 'Chaoyan Shares', market: 'SZ', sector: '仪器仪表', sectorEn: 'Instruments', price: 14.57, previousClose: 12.14 },
  { id: 'sh600519', symbol: '600519.SH', name: '贵州茅台', nameEn: 'Kweichow Moutai', market: 'SH', sector: '白酒', sectorEn: 'Liquor', price: 1468.2, previousClose: 1465.5 },
  { id: 'sz000063', symbol: '000063.SZ', name: '中兴通讯', nameEn: 'ZTE', market: 'SZ', sector: '通信设备', sectorEn: 'Telecom Equipment', price: 37.62, previousClose: 37.11 },
];

export const INSURANCE_PRODUCTS: InsuranceProduct[] = [
  {
    id: 'ins_accident_free',
    name: '成人综合意外保障',
    nameEn: 'Adult Comprehensive Accident Cover',
    carrier: '众安保险',
    carrierEn: 'ZhongAn Insurance',
    category: 'accident',
    categoryLabel: '意外',
    categoryLabelEn: 'Accident',
    premium: 0,
    coverage: 100000,
    coverageLabel: '最高10万元意外身故/伤残',
    coverageLabelEn: 'Up to ¥100,000 accidental death/disability',
    tags: ['平台保障', '免费领取'],
    tagsEn: ['Platform cover', 'Free'],
    description: '覆盖日常意外，适合作为基础保障。',
    descriptionEn: 'Everyday accident protection for a basic safety net.',
  },
  {
    id: 'ins_medical_free',
    name: '安心医疗基础保障',
    nameEn: 'Essential Medical Cover',
    carrier: '平安产险',
    carrierEn: 'Ping An P&C',
    category: 'health',
    categoryLabel: '医疗',
    categoryLabelEn: 'Medical',
    premium: 0,
    coverage: 20000,
    coverageLabel: '门急诊及住院基础保障',
    coverageLabelEn: 'Basic outpatient and inpatient cover',
    tags: ['免费保单', '当日生效'],
    tagsEn: ['Free policy', 'Active today'],
    description: '小额医疗费用保障，适合家庭基础配置。',
    descriptionEn: 'Everyday medical expense protection for families.',
  },
  {
    id: 'ins_health_pro',
    name: '百万医疗2026',
    nameEn: 'Million Medical 2026',
    carrier: '太平洋健康险',
    carrierEn: 'CPIC Health',
    category: 'health',
    categoryLabel: '医疗',
    categoryLabelEn: 'Medical',
    premium: 286,
    coverage: 4000000,
    coverageLabel: '一般医疗最高400万元',
    coverageLabelEn: 'Up to ¥4M general medical cover',
    tags: ['保证续保', '住院垫付'],
    tagsEn: ['Renewal guaranteed', 'Hospital advance'],
    description: '覆盖住院、特殊门诊和院外特药费用。',
    descriptionEn: 'Covers hospitalization, outpatient care and specialty drugs.',
  },
  {
    id: 'ins_pension_annuity',
    name: '长钱保·养老金',
    nameEn: 'Long-term Pension Annuity',
    carrier: '中国人民人寿',
    carrierEn: 'PICC Life',
    category: 'pension',
    categoryLabel: '养老金',
    categoryLabelEn: 'Pension',
    premium: 500,
    coverage: 519000,
    coverageLabel: '到期收益最高5.19倍',
    coverageLabelEn: 'Projected maturity value up to 5.19x',
    tags: ['蚂蚁保金选', '15天无忧退'],
    tagsEn: ['Ant selected', '15-day cooling-off'],
    description: '按月投入，退休后可按约定领取年金。',
    descriptionEn: 'Build monthly contributions for retirement payouts.',
  },
];

export const PENSION_PRODUCTS: PensionProduct[] = [
  {
    id: 'pen_long_money',
    name: '长钱保·养老金旗舰版',
    nameEn: 'Long-term Pension Flagship',
    carrier: '中国人民人寿',
    carrierEn: 'PICC Life',
    annualReturn: 4.0,
    termLabel: '55岁起领至终身',
    termLabelEn: 'From age 55 for life',
    minAmount: 500,
    category: 'retire',
    description: '月月领到老，急时可用应急金。',
    descriptionEn: 'Lifetime monthly payouts with emergency liquidity.',
  },
  {
    id: 'pen_peoples',
    name: '中国人寿储备养老金',
    nameEn: 'China Life Pension Reserve',
    carrier: '中国人寿',
    carrierEn: 'China Life',
    annualReturn: 3.6,
    termLabel: '45岁起领',
    termLabelEn: 'From age 45',
    minAmount: 300,
    category: 'early',
    description: '起领时间选择多，灵活适配养老节奏。',
    descriptionEn: 'Flexible payout timing for retirement planning.',
  },
  {
    id: 'pen_xinhua_steady',
    name: '新华养老盈佳C款（稳健）',
    nameEn: 'Xinhua Pension C · Steady',
    carrier: '新华养老保险',
    carrierEn: 'Xinhua Pension',
    annualReturn: 4.0,
    termLabel: '5年后至终身',
    termLabelEn: 'After 5 years for life',
    minAmount: 500,
    category: 'early',
    description: '稳健配置，兼顾长期领取与资金灵活性。',
    descriptionEn: 'Balanced allocation with long-term payout flexibility.',
  },
];

export const CREDIT_LOAN_TERMS = [3, 6, 12] as const;

export const MY_SERVICES_LIST = [
  { id: 'bill', name: '账单', icon: 'IcFile', color: '#FF7D00', extra: '' },
  { id: 'assets', name: '总资产', icon: 'IcChart', color: '#1677FF', extra: '查看账户余额' },
  { id: 'balance', name: '余额', icon: 'IcWallet', color: '#1677FF', extra: '' },
  { id: 'yuebao', name: '余额宝', icon: 'IcPiggyBank', color: '#FF7D00', extra: '余额宝收益到账啦' },
  { id: 'huabei', name: '花呗', icon: 'IcCircle', color: '#1677FF', extra: '花呗还款减负担' },
];

export const MY_SERVICES_GRID = [
  { id: 'antInsure', name: '蚂蚁保', icon: 'IcSecureCheck', color: '#1677FF' },
  { id: 'sesame', name: '芝麻信用', icon: 'IcDroplet', color: '#1677FF' },
  { id: 'bankCard', name: '银行卡', icon: 'IcCard', color: '#FF7D00', tag: '可看银行卡号' },
  { id: 'yulibao', name: '余利宝', icon: 'IcBusiness', color: '#1677FF' },
  { id: 'loan', name: '网商贷', icon: 'IcBank', color: '#1677FF' },
  { id: 'mybank', name: '网商银行', icon: 'IcBuilding', color: '#1677FF' },
];

// ── 银行目录（静态结构，用户不可修改）──────────────────────────────

export type BankOption = {
  id: string;
  bankName: string;
  promo?: string;
};

export const BANK_OPTIONS: BankOption[] = [
  { id: 'abc', bankName: '中国农业银行', promo: '信用卡得10元红包' },
  { id: 'icbc', bankName: '中国工商银行', promo: '信用卡得15元红包' },
  { id: 'ccb', bankName: '中国建设银行', promo: '信用卡得8元红包' },
  { id: 'psbc', bankName: '中国邮政储蓄银行' },
  { id: 'boc', bankName: '中国银行' },
  { id: 'cmb', bankName: '招商银行' },
  { id: 'bocom', bankName: '交通银行' },
  { id: 'pab', bankName: '平安银行' },
  { id: 'citic', bankName: '中信银行' },
  { id: 'spdb', bankName: '浦发银行' },
  { id: 'cmbc', bankName: '中国民生银行' },
  { id: 'cgb', bankName: '广发银行' },
  { id: 'cib', bankName: '兴业银行' },
  { id: 'ceb', bankName: '中国光大银行' },
  { id: 'hxb', bankName: '华夏银行' },
];

export const MY_CIVIC_SERVICES = [
  { id: 'medical', name: '医保', icon: 'IcMedical', color: '#1677FF' },
  { id: 'social', name: '社保', icon: 'IcHeart', color: '#1677FF' },
  { id: 'housing', name: '住房公积金', icon: 'IcTabHome', color: '#1677FF' },
  { id: 'job', name: '就业', icon: 'IcUser', color: '#1677FF' },
];

export type BillQuickFilterOption = {
  id: AlipayBillQuickFilterId;
  label: string;
};

export const BILL_QUICK_FILTERS: BillQuickFilterOption[] = [
  { id: 'expense', label: '支出' },
  { id: 'shopping', label: '网购' },
  { id: 'offline', label: '线下消费' },
  { id: 'wealth', label: '理财' },
  { id: 'transfer', label: '转账' },
  { id: 'withdrawal', label: '提现' },
  { id: 'redPacket', label: '红包' },
  { id: 'repayment', label: '还款' },
  { id: 'utility', label: '缴费' },
  { id: 'phoneRecharge', label: '手机充值' },
  { id: 'merchantCollection', label: '二维码收款' },
  { id: 'freeze', label: '冻结/解冻' },
  { id: 'order', label: '订单' },
];

export type BillCategoryOption = {
  id: AlipayBillCategoryId;
  name: string;
  icon: string;
};

export const BILL_CATEGORIES: BillCategoryOption[] = [
  { id: 'dining', name: '餐饮美食', icon: 'IcFood' },
  { id: 'apparel', name: '服饰装扮', icon: 'IcShirt' },
  { id: 'department', name: '日用百货', icon: 'IcShoppingBag' },
  { id: 'home', name: '家居家装', icon: 'IcSofa' },
  { id: 'digital', name: '数码电器', icon: 'IcPhone' },
  { id: 'sports', name: '运动户外', icon: 'IcBike' },
  { id: 'beauty', name: '美容美发', icon: 'IcFeature' },
  { id: 'parentChild', name: '母婴亲子', icon: 'IcBaby' },
  { id: 'pets', name: '宠物', icon: 'IcPawPrint' },
  { id: 'transport', name: '交通出行', icon: 'IcBus' },
  { id: 'auto', name: '爱车养车', icon: 'IcTaxi' },
  { id: 'housing', name: '住房物业', icon: 'IcTabHome' },
  { id: 'travel', name: '酒店旅游', icon: 'IcTicket' },
  { id: 'leisure', name: '文化休闲', icon: 'IcMovie' },
  { id: 'education', name: '教育培训', icon: 'IcEducation' },
  { id: 'medical', name: '医疗健康', icon: 'IcMedical' },
  { id: 'lifeService', name: '生活服务', icon: 'IcApp' },
  { id: 'publicService', name: '公共服务', icon: 'IcGlobe' },
  { id: 'businessService', name: '商业服务', icon: 'IcBusiness' },
  { id: 'charity', name: '公益捐赠', icon: 'IcHeart' },
  { id: 'mutualAid', name: '互助保障', icon: 'IcSecureCheck' },
  { id: 'investment', name: '投资理财', icon: 'IcTrend' },
  { id: 'insurance', name: '保险', icon: 'IcShield' },
  { id: 'creditRepayment', name: '信用借还', icon: 'IcCard' },
  { id: 'topUp', name: '充值缴费', icon: 'IcPhone' },
  { id: 'income', name: '收入', icon: 'IcReceive' },
  { id: 'transferRedPacket', name: '转账红包', icon: 'IcGift' },
  { id: 'friendPayment', name: '亲友代付', icon: 'IcContacts' },
  { id: 'accountDepositWithdraw', name: '账户存取', icon: 'IcWallet' },
  { id: 'refund', name: '退款', icon: 'IcRefresh' },
  { id: 'other', name: '其他', icon: 'IcGrid' },
];
