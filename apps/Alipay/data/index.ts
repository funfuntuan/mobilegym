import defaults from './defaults.json';
import { resolveDataTimestamp } from '../../../os/TimeService';
import {
  ALIPAY_CONSTANTS,
  QUICK_ACTIONS,
  MAIN_SERVICES,
  COMMON_SERVICES,
  FINANCE_SERVICES,
  MY_SERVICES_LIST,
  MY_SERVICES_GRID,
  MY_CIVIC_SERVICES,
  BANK_OPTIONS,
  DEPOSIT_PRODUCTS,
  FUND_PRODUCTS,
  GOLD_PRODUCTS,
  STOCK_INSTRUMENTS,
  INSURANCE_PRODUCTS,
  PENSION_PRODUCTS,
  CREDIT_LOAN_TERMS,
} from '../constants';
import type { AlipayTransferRecord } from '../types';
import { enrichTransferRecord } from '../utils/bills';

export { BANK_OPTIONS } from '../constants';

/** 按 ID 列表从服务目录中查找并排序，保持用户配置的顺序 */
function resolveById<T extends { id: string }>(ids: string[], catalog: T[]): T[] {
  const map = new Map(catalog.map(item => [item.id, item]));
  return ids.flatMap(id => {
    const item = map.get(id);
    return item ? [item] : [];
  });
}

const ts = (v: unknown) => resolveDataTimestamp(v as string | number);

function resolveAllTimestamps(data: typeof defaults) {
  const bankCards = data.bankCards.map(card => ({ ...card }));
  return {
    ...data,
    conversations: data.conversations.map(c => ({
      ...c,
      lastTimestamp: ts(c.lastTimestamp),
      ...('lastReadAt' in c ? { lastReadAt: ts((c as any).lastReadAt) } : {}),
    })),
    chatHistory: Object.fromEntries(
      Object.entries(data.chatHistory).map(([k, msgs]) => [
        k, msgs.map(m => ({ ...m, timestamp: ts(m.timestamp) })),
      ]),
    ),
    bankCards,
    finance: {
      ...data.finance,
      depositHoldings: data.finance.depositHoldings.map((holding, index) => ({
        ...holding,
        purchasedAt: holding.purchasedAt > 0 ? holding.purchasedAt : ts(`-${20 - index * 5}d`),
      })),
      depositRecords: data.finance.depositRecords.map((record, index) => ({
        ...record,
        timestamp: record.timestamp > 0 ? record.timestamp : ts(`-${20 - index * 5}d`),
      })),
      goldRecords: data.finance.goldRecords.map((record, index) => ({
        ...record,
        timestamp: record.timestamp > 0 ? record.timestamp : ts(`-${18 - index * 6}d`),
      })),
      goldAutoInvestPlans: data.finance.goldAutoInvestPlans.map((plan, index) => ({
        ...plan,
        lastExecutedAt: plan.lastExecutedAt > 0 ? plan.lastExecutedAt : ts(`-${7 + index * 4}d`),
      })),
      fundHoldings: data.finance.fundHoldings.map(holding => ({ ...holding })),
      fundTransactions: data.finance.fundTransactions.map((transaction, index) => ({
        ...transaction,
        timestamp: transaction.timestamp > 0 ? transaction.timestamp : ts(`-${10 + index * 12}d`),
      })),
      fundAutoInvestPlans: data.finance.fundAutoInvestPlans.map((plan, index) => ({
        ...plan,
        lastExecutedAt: plan.lastExecutedAt > 0 ? plan.lastExecutedAt : ts(`-${4 + index * 7}d`),
        createdAt: plan.createdAt > 0 ? plan.createdAt : ts(`-${120 + index * 30}d`),
      })),
      fundTrendBuyPlans: data.finance.fundTrendBuyPlans.map((plan, index) => ({
        ...plan,
        createdAt: plan.createdAt > 0 ? plan.createdAt : ts(`-${20 + index * 15}d`),
      })),
      fundArrivalBuyPlans: [...data.finance.fundArrivalBuyPlans],
      fundSellPlans: [...data.finance.fundSellPlans],
      fundWatchlist: [...data.finance.fundWatchlist],
      stockAccount: {
        ...data.finance.stockAccount,
        positions: data.finance.stockAccount.positions.map(position => ({ ...position })),
      },
      stockOrders: data.finance.stockOrders.map((order, index) => {
        const filledAt = (order as { filledAt?: number }).filledAt ?? 0;
        return {
          ...order,
          createdAt: order.createdAt > 0 ? order.createdAt : ts(`-${index + 1}d`),
          ...(filledAt > 0
            ? { filledAt: ts(filledAt) }
            : order.status === 'filled'
              ? { filledAt: ts(`-${index + 1}d`) }
              : {}),
        };
      }),
      insurancePolicies: data.finance.insurancePolicies.map((policy, index) => ({
        ...policy,
        startedAt: policy.startedAt > 0 ? policy.startedAt : ts(`-${60 - index * 8}d`),
        expiresAt: policy.expiresAt > 0 ? policy.expiresAt : ts(`+${300 + index * 10}d`),
      })),
      insuranceClaims: data.finance.insuranceClaims.map((claim, index) => ({
        ...claim,
        submittedAt: claim.submittedAt > 0 ? claim.submittedAt : ts(`-${6 - index * 2}d`),
        updatedAt: claim.updatedAt > 0 ? claim.updatedAt : ts(`-${3 - index}d`),
      })),
      pensionAccount: {
        ...data.finance.pensionAccount,
        contributions: data.finance.pensionAccount.contributions.map((record, index) => ({
          ...record,
          timestamp: record.timestamp > 0 ? record.timestamp : ts(`-${45 - index * 15}d`),
        })),
        withdrawals: [],
      },
      creditLoan: {
        ...data.finance.creditLoan,
        loans: data.finance.creditLoan.loans.map((loan, index) => ({
          ...loan,
          createdAt: loan.createdAt > 0 ? loan.createdAt : ts(`-${35 + index * 20}d`),
        })),
        repayments: data.finance.creditLoan.repayments.map((repayment, index) => ({
          ...repayment,
          timestamp: repayment.timestamp > 0 ? repayment.timestamp : ts(`-${10 + index * 8}d`),
        })),
      },
    },
    transferRecords: data.transferRecords.map(r => {
      const record: AlipayTransferRecord = {
        ...(r as unknown as AlipayTransferRecord),
        ...(r.detailTimeLabel === '创建时间' || r.detailTimeLabel === '支付时间'
          ? { detailTimeLabel: r.detailTimeLabel }
          : {}),
        timestamp: ts(r.timestamp),
      };
      return enrichTransferRecord(record, bankCards);
    }),
    notifications: data.notifications.map(n => ({
      ...n, timestamp: ts(n.timestamp),
    })),
  };
}

const resolved = resolveAllTimestamps(defaults);

export const ALIPAY_CONFIG = {
  ...ALIPAY_CONSTANTS,
  ...resolved,
  quickActions: resolveById(resolved.quickActionIds, QUICK_ACTIONS),
  mainServices: resolveById(resolved.mainServiceIds, MAIN_SERVICES),
  commonServices: resolveById(resolved.commonServiceIds, COMMON_SERVICES),
  financeServices: resolveById(resolved.financeServiceIds, FINANCE_SERVICES),
  myServicesList: resolveById(resolved.myServicesListIds, MY_SERVICES_LIST),
  myServicesGrid: resolveById(resolved.myServicesGridIds, MY_SERVICES_GRID),
  myCivicServices: resolveById(resolved.myCivicServiceIds, MY_CIVIC_SERVICES),
  bankOptions: BANK_OPTIONS,
  depositProducts: DEPOSIT_PRODUCTS,
  fundProducts: FUND_PRODUCTS,
  goldProducts: GOLD_PRODUCTS,
  stockInstruments: STOCK_INSTRUMENTS,
  insuranceProducts: INSURANCE_PRODUCTS,
  pensionProducts: PENSION_PRODUCTS,
  creditLoanTerms: CREDIT_LOAN_TERMS,
};
