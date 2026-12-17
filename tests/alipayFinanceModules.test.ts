import { beforeEach, describe, expect, it, vi } from 'vitest';

const storage = new Map<string, string>();

(globalThis as any).localStorage = {
  getItem: (key: string) => storage.get(key) ?? null,
  setItem: (key: string, value: string) => storage.set(key, value),
  removeItem: (key: string) => storage.delete(key),
  clear: () => storage.clear(),
};

const loadStore = async () => {
  vi.resetModules();
  const mod = await import('../apps/Alipay/state');
  return mod.useAlipayStore;
};

describe('Alipay finance module actions', () => {
  let store: Awaited<ReturnType<typeof loadStore>>;
  let initialFinance: any;

  beforeEach(async () => {
    store = await loadStore();
    initialFinance = JSON.parse(JSON.stringify(store.getState().finance));
    store.setState({ finance: JSON.parse(JSON.stringify(initialFinance)) });
  });

  it('moves cash into a fixed-income holding and restores it on redemption', () => {
    const initialCount = store.getState().finance.depositHoldings.length;
    expect(store.getState().buyDeposit('dep_steady_1y', 1000)).toBe(true);
    expect(store.getState().finance.cashBalance).toBe(49000);
    expect(store.getState().finance.depositHoldings).toHaveLength(initialCount + 1);

    const holdingId = store.getState().finance.depositHoldings.at(-1)!.id;
    expect(store.getState().redeemDeposit(holdingId)).toBe(true);
    expect(store.getState().finance.cashBalance).toBe(50000);
    expect(store.getState().finance.depositHoldings).toHaveLength(initialCount);
  });

  it('tracks gold grams, cost and sell proceeds consistently', () => {
    const initialHolding = store.getState().finance.goldHoldings.find(item => item.productId === 'gold_icbc')!;
    const initialGrams = initialHolding.grams;
    expect(store.getState().buyGold('gold_icbc', 7947)).toBe(true);
    expect(store.getState().finance.cashBalance).toBe(42053);
    expect(store.getState().finance.goldHoldings.find(item => item.productId === 'gold_icbc')!.grams)
      .toBeCloseTo(initialGrams + 10, 5);

    expect(store.getState().sellGold('gold_icbc', 794.7)).toBe(true);
    expect(store.getState().finance.cashBalance).toBe(42847.7);
    expect(store.getState().finance.goldHoldings.find(item => item.productId === 'gold_icbc')!.grams)
      .toBeCloseTo(initialGrams + 9, 5);
    expect(store.getState().finance.goldRecords).toHaveLength(initialFinance.goldRecords.length + 2);
  });

  it('supports mock stock open, buy fill, sell and cancellation', () => {
    store.setState({
      finance: {
        ...store.getState().finance,
        stockAccount: {
          opened: false,
          availableCash: 100000,
          frozenCash: 0,
          positions: [],
        },
        stockOrders: [],
      },
    });
    expect(store.getState().placeStockOrder({ stockId: 'sh600519', side: 'buy', price: 100, quantity: 100 })).toBe(false);
    store.getState().openStockAccountMock();
    expect(store.getState().finance.stockAccount.opened).toBe(true);

    expect(store.getState().placeStockOrder({ stockId: 'sh600519', side: 'buy', price: 10, quantity: 100 })).toBe(true);
    const buyOrder = store.getState().finance.stockOrders[0];
    expect(store.getState().finance.stockAccount.availableCash).toBe(99000);
    store.getState().fillStockOrder(buyOrder.id);
    expect(store.getState().finance.stockAccount.positions[0].quantity).toBe(100);
    expect(store.getState().finance.stockAccount.positions[0].availableQuantity).toBe(100);

    expect(store.getState().placeStockOrder({ stockId: 'sh600519', side: 'sell', price: 12, quantity: 100 })).toBe(true);
    const sellOrder = store.getState().finance.stockOrders[0];
    store.getState().cancelStockOrder(sellOrder.id);
    expect(store.getState().finance.stockAccount.positions[0].availableQuantity).toBe(100);

    expect(store.getState().placeStockOrder({ stockId: 'sh600519', side: 'sell', price: 12, quantity: 100 })).toBe(true);
    const secondSell = store.getState().finance.stockOrders[0];
    store.getState().fillStockOrder(secondSell.id);
    expect(store.getState().finance.stockAccount.availableCash).toBe(100200);
    expect(store.getState().finance.stockAccount.positions).toHaveLength(0);
  });

  it('updates insurance, pension and credit-loan state with verifiable balances', () => {
    store.setState({
      finance: {
        ...store.getState().finance,
        cashBalance: 50000,
        insurancePolicies: [],
        insuranceClaims: [],
        pensionAccount: {
          personalOpened: false,
          totalAmount: 0,
          holdings: [],
          contributions: [],
          withdrawals: [],
        },
        creditLoan: {
          activated: false,
          totalLimit: 50000,
          availableLimit: 50000,
          loans: [],
          repayments: [],
        },
      },
    });
    expect(store.getState().buyInsurancePolicy('ins_health_pro')).toBe(true);
    expect(store.getState().finance.cashBalance).toBe(49714);
    expect(store.getState().finance.insurancePolicies).toHaveLength(1);

    expect(store.getState().contributePension('pen_long_money', 500)).toBe(true);
    expect(store.getState().finance.pensionAccount.totalAmount).toBe(500);
    expect(store.getState().finance.pensionAccount.personalOpened).toBe(true);

    store.getState().activateCreditLoanMock();
    expect(store.getState().borrowCreditLoan(2000, 6)).toBe(true);
    expect(store.getState().finance.creditLoan.availableLimit).toBe(48000);
    const loanId = store.getState().finance.creditLoan.loans[0].id;
    expect(store.getState().repayCreditLoan(loanId, 2000)).toBe(true);
    expect(store.getState().finance.creditLoan.availableLimit).toBe(50000);
    expect(store.getState().finance.creditLoan.loans[0].status).toBe('paid');
  });

  it('ships with redeemable deposits, sellable gold and stocks, insurance claims, and pension holdings', () => {
    const f = store.getState().finance;
    expect(f.cashBalance).toBe(50000);
    expect(f.depositHoldings.length).toBeGreaterThan(0);
    expect(f.goldHoldings.some(item => item.productId === 'gold_icbc')).toBe(true);
    expect(f.goldAutoInvestPlans.length).toBeGreaterThan(0);
    expect(f.stockAccount.opened).toBe(true);
    expect(f.stockAccount.positions.some(item => item.availableQuantity > 0)).toBe(true);
    expect(f.stockOrders.some(item => item.status === 'pending')).toBe(true);
    expect(f.insurancePolicies.length).toBeGreaterThanOrEqual(4);
    expect(f.insurancePolicies.some(policy => policy.renewable)).toBe(true);
    expect(f.insuranceClaims.length).toBeGreaterThanOrEqual(2);
    expect(f.pensionAccount.totalAmount).toBe(12000);
    expect(f.pensionAccount.holdings.length).toBeGreaterThan(0);
    expect(f.creditLoan.loans.some(loan => loan.status === 'active')).toBe(true);
  });

  it('supports gold recurring execution, policy renewal/claims, and pension withdrawal', () => {
    const activePlan = store.getState().finance.goldAutoInvestPlans.find(plan => plan.enabled)!;
    const beforeCash = store.getState().finance.cashBalance;
    expect(store.getState().executeGoldAutoInvest(activePlan.id)).toBe(true);
    expect(store.getState().finance.cashBalance).toBe(beforeCash - activePlan.amount);

    const policy = store.getState().finance.insurancePolicies.find(item => item.renewable)!;
    expect(store.getState().renewInsurancePolicy(policy.id)).toBe(true);
    expect(store.getState().finance.insurancePolicies.find(item => item.id === policy.id)!.renewalCount)
      .toBe(policy.renewalCount + 1);
    expect(store.getState().submitInsuranceClaim(policy.id, 500)).toBe(true);
    const claim = store.getState().finance.insuranceClaims[0];
    expect(claim.reason).toContain('理赔');
    store.getState().advanceInsuranceClaim(claim.id);
    expect(store.getState().finance.insuranceClaims.find(item => item.id === claim.id)!.status).toBe('approved');

    const pensionBefore = store.getState().finance.pensionAccount.totalAmount;
    expect(store.getState().withdrawPension(1000)).toBe(true);
    expect(store.getState().finance.pensionAccount.totalAmount).toBe(pensionBefore - 1000);
    expect(store.getState().finance.pensionAccount.withdrawals).toHaveLength(1);
  });
});
