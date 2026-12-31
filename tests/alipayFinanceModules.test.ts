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

  it('supports partial fixed-income withdrawal without removing the holding', () => {
    const holding = store.getState().finance.depositHoldings[0];
    const cashBefore = store.getState().finance.cashBalance;
    expect(store.getState().redeemDepositAmount(holding.id, 1000)).toBe(true);
    expect(store.getState().finance.cashBalance).toBe(cashBefore + 1000);
    expect(store.getState().finance.depositHoldings.find(item => item.id === holding.id)!.principal)
      .toBe(holding.principal - 1000);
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

  it('repays principal and current-period interest on the early-repayment page', () => {
    const loan = store.getState().finance.creditLoan.loans.find(item => item.id === 'loan_seed_active')!;
    const interest = Math.round(loan.outstanding * (loan.annualRate / 100) / 12 * 100) / 100;
    const total = loan.outstanding + interest;
    const cashBefore = store.getState().finance.cashBalance;
    const limitBefore = store.getState().finance.creditLoan.availableLimit;
    expect(store.getState().repayCreditLoanTotal(loan.id, total)).toBe(true);
    expect(store.getState().finance.cashBalance).toBeCloseTo(cashBefore - total, 2);
    expect(store.getState().finance.creditLoan.availableLimit).toBe(limitBefore + loan.outstanding);
    expect(store.getState().finance.creditLoan.loans.find(item => item.id === loan.id)!.status).toBe('paid');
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
    expect(store.getState().submitInsuranceClaim(policy.id, 500, {
      reason: '住院医疗费用报销测试',
      insuredName: '张三',
      contactPhone: '13812348888',
      documents: ['身份证明'],
    })).toBe(true);
    const claim = store.getState().finance.insuranceClaims[0];
    expect(claim.reason).toBe('住院医疗费用报销测试');
    expect(claim.insuredName).toBe('张三');
    expect(claim.contactPhone).toBe('13812348888');
    expect(claim.documents).toEqual(['身份证明']);
    store.getState().advanceInsuranceClaim(claim.id);
    expect(store.getState().finance.insuranceClaims.find(item => item.id === claim.id)!.status).toBe('approved');

    const paidPolicy = store.getState().finance.insurancePolicies.find(item => item.id === 'policy_health_active')!;
    const cashBeforeSurrender = store.getState().finance.cashBalance;
    expect(store.getState().surrenderInsurancePolicy(paidPolicy.id)).toBe(true);
    expect(store.getState().finance.insurancePolicies.find(item => item.id === paidPolicy.id)!.status).toBe('cancelled');
    expect(store.getState().finance.cashBalance).toBeCloseTo(cashBeforeSurrender + paidPolicy.premium * 0.8, 2);

    const pensionBefore = store.getState().finance.pensionAccount.totalAmount;
    expect(store.getState().withdrawPension(1000)).toBe(true);
    expect(store.getState().finance.pensionAccount.totalAmount).toBe(pensionBefore - 1000);
    expect(store.getState().finance.pensionAccount.withdrawals).toHaveLength(1);
  });

  it('records installment renewal choices and Jiebei repayment/account selections', () => {
    const policy = store.getState().finance.insurancePolicies.find(item => item.id === 'policy_health_active')!;
    const cashBeforeRenew = store.getState().finance.cashBalance;
    expect(store.getState().renewInsurancePolicy(policy.id, 'installment', false)).toBe(true);
    const renewed = store.getState().finance.insurancePolicies.find(item => item.id === policy.id)!;
    expect(renewed.renewalCount).toBe(policy.renewalCount + 1);
    expect(renewed.autoRenew).toBe(false);
    expect(store.getState().finance.cashBalance).toBeCloseTo(cashBeforeRenew - policy.premium / 12, 2);

    store.setState({
      finance: {
        ...store.getState().finance,
        creditLoan: {
          activated: true,
          totalLimit: 50000,
          availableLimit: 50000,
          loans: [],
          repayments: [],
        },
      },
    });
    const cashBeforeBorrow = store.getState().finance.cashBalance;
    expect(store.getState().borrowCreditLoan(3000, 6, 'equal', '兴业银行(8011)')).toBe(true);
    const loan = store.getState().finance.creditLoan.loans[0];
    expect(loan.repaymentMethod).toBe('equal');
    expect(loan.receivingAccount).toBe('兴业银行(8011)');
    expect(loan.termMonths).toBe(6);
    expect(store.getState().finance.cashBalance).toBe(cashBeforeBorrow + 3000);
    expect(store.getState().finance.creditLoan.availableLimit).toBe(47000);
  });

  it('charges a non-zero annual premium when renewing the free starter policies', () => {
    const expectedPremiums: Record<string, number> = {
      policy_free_accident: 19.9,
      policy_free_medical: 39.9,
    };
    for (const [policyId, expectedPremium] of Object.entries(expectedPremiums)) {
      const cashBefore = store.getState().finance.cashBalance;
      const policyBefore = store.getState().finance.insurancePolicies.find(item => item.id === policyId)!;
      expect(store.getState().renewInsurancePolicy(policyId)).toBe(true);
      const policyAfter = store.getState().finance.insurancePolicies.find(item => item.id === policyId)!;
      expect(policyAfter.renewalCount).toBe(policyBefore.renewalCount + 1);
      expect(store.getState().finance.cashBalance).toBeCloseTo(cashBefore - expectedPremium, 2);
    }
  });

  it('supports fund buy, sell, auto-invest and conversion with verifiable holdings', () => {
    const initialHolding = store.getState().finance.fundHoldings.find(item => item.productId === 'fund_017192')!;
    const cashBeforeBuy = store.getState().finance.cashBalance;
    expect(store.getState().buyFund('fund_017192', 1000)).toBe(true);
    expect(store.getState().finance.cashBalance).toBe(cashBeforeBuy - 1000);
    expect(store.getState().finance.fundHoldings.find(item => item.productId === 'fund_017192')!.shares)
      .toBeGreaterThan(initialHolding.shares);

    const cashBeforeSell = store.getState().finance.cashBalance;
    expect(store.getState().sellFund('fund_017192', 100)).toBe(true);
    expect(store.getState().finance.cashBalance).toBeGreaterThan(cashBeforeSell);

    const plansBefore = store.getState().finance.fundAutoInvestPlans.length;
    expect(store.getState().createFundAutoInvest('fund_000961', 200, 'monthly', '每月 8日')).toBe(true);
    expect(store.getState().finance.fundAutoInvestPlans).toHaveLength(plansBefore + 1);
    const newPlan = store.getState().finance.fundAutoInvestPlans[0];
    store.getState().toggleFundAutoInvest(newPlan.id);
    expect(store.getState().finance.fundAutoInvestPlans[0].enabled).toBe(false);
    store.getState().toggleFundAutoInvest(newPlan.id);
    const cashBeforeAuto = store.getState().finance.cashBalance;
    expect(store.getState().executeFundAutoInvest(newPlan.id)).toBe(true);
    expect(store.getState().finance.cashBalance).toBe(cashBeforeAuto - 200);

    const sourceBefore = store.getState().finance.fundHoldings.find(item => item.productId === 'fund_000961')!;
    const targetBefore = store.getState().finance.fundHoldings.find(item => item.productId === 'fund_110022');
    const cashBeforeConvert = store.getState().finance.cashBalance;
    expect(store.getState().convertFund('fund_000961', 'fund_110022', 100)).toBe(true);
    expect(store.getState().finance.fundHoldings.find(item => item.productId === 'fund_000961')!.shares)
      .toBeCloseTo(sourceBefore.shares - 100, 2);
    expect(store.getState().finance.fundHoldings.find(item => item.productId === 'fund_110022')!.shares)
      .toBeGreaterThan(targetBefore?.shares ?? 0);
    expect(store.getState().finance.cashBalance).toBe(cashBeforeConvert);
  });

  it('creates fund trend, arrival and sell plans with verifiable settings', () => {
    const financeBefore = store.getState().finance;
    expect(financeBefore.fundTrendBuyPlans.length).toBeGreaterThan(0);
    expect(financeBefore.fundTransactions.some(tx => tx.side === 'sell' && tx.status === 'pending')).toBe(true);

    expect(store.getState().createFundAutoInvest('fund_000961', 200, 'biweekly', '每两周 周三', {
      smartMode: 'ma',
      paymentMethod: '建设银行储蓄卡(5445)',
    })).toBe(true);
    const autoPlan = store.getState().finance.fundAutoInvestPlans[0];
    expect(autoPlan.frequency).toBe('biweekly');
    expect(autoPlan.smartMode).toBe('ma');
    expect(autoPlan.paymentMethod).toBe('建设银行储蓄卡(5445)');

    expect(store.getState().createFundTrendBuyPlan({
      productId: 'fund_017192',
      targetKind: 'index',
      direction: 'rise',
      targetPct: 2.5,
      indexName: '中证500',
      amount: 2000,
      validDays: 365,
    })).toBe(true);
    const trendPlan = store.getState().finance.fundTrendBuyPlans[0];
    expect(trendPlan).toMatchObject({
      productId: 'fund_017192',
      targetKind: 'index',
      direction: 'rise',
      targetPct: 2.5,
      indexName: '中证500',
      amount: 2000,
      validDays: 365,
    });
    expect(store.getState().createFundTrendBuyPlan({
      productId: 'fund_017192', targetKind: 'index', direction: 'fall', targetPct: 2, amount: 2000, validDays: 365,
    })).toBe(false);

    const pendingTx = store.getState().finance.fundTransactions.find(tx => tx.side === 'sell' && tx.status === 'pending')!;
    expect(store.getState().createFundArrivalBuyPlan({
      sellTransactionId: pendingTx.id,
      targetProductId: 'fund_000961',
      amountMode: 'arrival',
    })).toBe(true);
    const arrivalPlan = store.getState().finance.fundArrivalBuyPlans[0];
    expect(arrivalPlan).toMatchObject({
      sellTransactionId: pendingTx.id,
      sourceProductId: pendingTx.productId,
      targetProductId: 'fund_000961',
      amountMode: 'arrival',
      arrivalMethod: '余额宝',
    });
    expect(store.getState().createFundArrivalBuyPlan({
      sellTransactionId: pendingTx.id, targetProductId: 'fund_000961', amountMode: 'arrival',
    })).toBe(false);

    const holding = store.getState().finance.fundHoldings.find(item => item.productId === 'fund_000961')!;
    expect(store.getState().createFundSellPlan({
      type: 'target_profit', productId: 'fund_000961', shares: holding.shares / 2, targetProfitPct: 12, validDays: 365,
    })).toBe(true);
    expect(store.getState().createFundSellPlan({
      type: 'batch_profit', productId: 'fund_000961', shares: 100, batchStepPct: 5, batchCount: 3, validDays: 180,
    })).toBe(true);
    expect(store.getState().createFundSellPlan({
      type: 'drawdown_profit', productId: 'fund_000961', shares: 100, drawdownStartPct: 10, drawdownPct: 5, validDays: 0,
    })).toBe(true);
    expect(store.getState().createFundSellPlan({
      type: 'batch_profit', productId: 'fund_000961', shares: 100, batchStepPct: 5, validDays: 180,
    })).toBe(false);
    const sellPlans = store.getState().finance.fundSellPlans;
    expect(sellPlans).toHaveLength(3);
    expect(sellPlans[0]).toMatchObject({ type: 'drawdown_profit', drawdownStartPct: 10, drawdownPct: 5, validDays: 0 });
    expect(sellPlans.find(plan => plan.type === 'batch_profit')).toMatchObject({ batchStepPct: 5, batchCount: 3 });
    expect(sellPlans.find(plan => plan.type === 'target_profit')?.targetProfitPct).toBe(12);
  });
});
