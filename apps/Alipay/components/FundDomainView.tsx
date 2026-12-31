import React from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { ALIPAY_CONFIG } from '../data';
import { useAlipayStrings } from '../hooks/useAlipayStrings';
import { useAlipayGestures } from '../hooks/useAlipayGestures';
import { useLocale } from '../locale';
import {
  IcChart,
  IcCheckCircle,
  IcClock,
  IcCoins,
  IcEye,
  IcEyeOff,
  IcFile,
  IcInfo,
  IcNavForward,
  IcSearch,
  IcShield,
  IcTrend,
  IcWallet,
} from '../res/icons';
import { useAlipayStore } from '../state';
import {
  BottomTabs,
  EmptyState,
  Message,
  PrimaryButton,
  ProductName,
  Shell,
  formatDateTime,
  money,
} from './FinanceDomainView';
import * as TimeService from '../../../os/TimeService';
import type { FundHolding, FundProduct } from '../types';

type FundMode = 'main' | 'detail' | 'buy' | 'sell' | 'autoinvest' | 'convert';

const formatShares = (shares: number) =>
  shares.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fundTransactionLabel = (
  side: string,
  labels: { buy: string; sell: string; auto: string; convertIn: string; convertOut: string },
) => {
  if (side === 'buy') return labels.buy;
  if (side === 'sell') return labels.sell;
  if (side === 'auto_buy') return labels.auto;
  if (side === 'convert_in') return labels.convertIn;
  return labels.convertOut;
};

export const FundDomainView: React.FC<{ mode: FundMode }> = ({ mode }) => {
  const s = useAlipayStrings();
  const isEnglish = useLocale() === 'en';
  const { bindTap } = useAlipayGestures();
  const [searchParams] = useSearchParams();
  const { productId } = useParams<{ productId: string }>();
  const finance = useAlipayStore(state => state.finance);
  const buyFund = useAlipayStore(state => state.buyFund);
  const sellFund = useAlipayStore(state => state.sellFund);
  const createFundAutoInvest = useAlipayStore(state => state.createFundAutoInvest);
  const toggleFundAutoInvest = useAlipayStore(state => state.toggleFundAutoInvest);
  const executeFundAutoInvest = useAlipayStore(state => state.executeFundAutoInvest);
  const convertFund = useAlipayStore(state => state.convertFund);
  const toggleFundWatchlist = useAlipayStore(state => state.toggleFundWatchlist);

  const [assetsVisible, setAssetsVisible] = React.useState(true);
  const [amount, setAmount] = React.useState('');
  const [sellShares, setSellShares] = React.useState('');
  const [autoAmount, setAutoAmount] = React.useState('80');
  const [autoFrequency, setAutoFrequency] = React.useState<'weekly' | 'monthly'>('weekly');
  const [autoDay, setAutoDay] = React.useState('每周 周一');
  const [transferTargetId, setTransferTargetId] = React.useState('');
  const [convertShares, setConvertShares] = React.useState('');
  const [agreed, setAgreed] = React.useState(false);
  const [message, setMessage] = React.useState('');

  const holdingValue = (holding: FundHolding, product: FundProduct) => holding.shares * product.nav;

  if (mode === 'detail') {
    const product = ALIPAY_CONFIG.fundProducts.find(item => item.id === productId);
    if (!product) return <Shell title={s.fund_title}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    const holding = finance.fundHoldings.find(item => item.productId === product.id);
    const marketValue = holding ? holdingValue(holding, product) : 0;
    const holdingGain = holding ? holding.holdingIncome : 0;
    const holdingRate = holding && holding.costAmount > 0 ? holding.holdingIncome / holding.costAmount * 100 : 0;
    const firstTransaction = finance.fundTransactions.find(item => item.productId === product.id);
    const holdingDays = holding
      ? Math.max(1, Math.floor((TimeService.now() - (firstTransaction?.timestamp ?? TimeService.now())) / 86400000))
      : 0;
    return (
      <Shell title={s.asset_detail}>
        <div className="flex flex-1 flex-col">
          <div className="flex-1 space-y-3 p-3">
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[18px] font-semibold leading-snug"><ProductName item={product} /></div>
                  <div className="mt-2 flex items-center gap-2 text-[12px] text-gray-400">
                    <span>{product.code}</span>
                    <span className="rounded bg-red-50 px-1.5 py-0.5 text-[10px] text-[#E83632]">{product.riskLabel}</span>
                  </div>
                </div>
                <span className="flex-shrink-0 whitespace-nowrap text-[12px] text-[#1677FF]">{s.finance_product_detail}</span>
              </div>
              <div className="mt-5 text-center">
                <div className="text-[13px] text-gray-400">{s.holding_amount}</div>
                <div className="mt-2 text-[38px] font-semibold leading-none tabular-nums">{money(marketValue)}</div>
              </div>
              <div className="mt-6 grid grid-cols-3 divide-x divide-gray-100 text-center">
                <div>
                  <div className="text-[12px] text-gray-400">{s.fund_yesterday_income}</div>
                  <div className={`mt-2 text-[18px] font-medium ${(holding?.yesterdayIncome ?? 0) >= 0 ? 'text-[#E83632]' : 'text-green-600'}`}>
                    {(holding?.yesterdayIncome ?? 0) >= 0 ? '+' : ''}{(holding?.yesterdayIncome ?? 0).toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-[12px] text-gray-400">{s.fund_holding_income}</div>
                  <div className={`mt-2 text-[18px] font-medium ${holdingGain >= 0 ? 'text-[#E83632]' : 'text-green-600'}`}>{holdingGain >= 0 ? '+' : ''}{holdingGain.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-[12px] text-gray-400">{s.holding_rate}</div>
                  <div className={`mt-2 text-[18px] font-medium ${holdingRate >= 0 ? 'text-[#E83632]' : 'text-green-600'}`}>{holdingRate >= 0 ? '+' : ''}{holdingRate.toFixed(2)}%</div>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-4 gap-1 border-t border-gray-100 pt-4 text-center text-[11px] text-gray-600">
                {[
                  { label: s.earnings_detail, icon: IcFile, action: '' },
                  { label: s.trade_records, icon: IcClock, action: '' },
                  { label: s.fund_trade_plans, icon: IcTrend, action: 'plans' },
                  { label: s.invest_guide, icon: IcInfo, action: '' },
                ].map(item => {
                  const Icon = item.icon;
                  const content = (
                    <>
                      <Icon size={21} className={item.action === 'plans' ? 'text-[#1677FF]' : 'text-gray-700'} />
                      <span className={item.action === 'plans' ? 'text-[#1677FF]' : ''}>{item.label}</span>
                    </>
                  );
                  return item.action === 'plans' ? (
                    <button
                      key={item.label}
                      type="button"
                      {...bindTap<HTMLButtonElement>('finance.fund.plans.open')}
                      className="flex flex-col items-center gap-1.5"
                    >
                      {content}
                    </button>
                  ) : (
                    <div key={item.label} className="flex flex-col items-center gap-1.5">{content}</div>
                  );
                })}
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[15px] font-semibold">{product.company} × 伴你投</div>
                  <div className="mt-1 text-[12px] text-gray-400">已持有 {holdingDays} 天</div>
                </div>
                <IcNavForward size={15} className="text-gray-300" />
              </div>
              <div className="mt-4 h-36 rounded-xl bg-gradient-to-b from-[#F2F7FF] to-white p-3">
                <svg viewBox="0 0 320 110" className="h-full w-full" preserveAspectRatio="none">
                  <path d="M0 25 L26 42 L49 31 L73 53 L98 68 L122 54 L148 71 L173 63 L196 79 L220 68 L246 88 L271 78 L297 94 L320 87" fill="none" stroke="#1677FF" strokeWidth="3" />
                </svg>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[16px] font-semibold">{product.code} · {product.category}</div>
              <p className="mt-3 text-[13px] leading-relaxed text-gray-600">{product.description}</p>
              <div className="mt-4 flex items-center justify-between text-[13px]">
                <span className="text-gray-500">最新净值</span>
                <span className={`font-semibold ${product.changePct >= 0 ? 'text-[#E83632]' : 'text-green-600'}`}>{product.nav.toFixed(4)} · {product.changePct >= 0 ? '+' : ''}{product.changePct.toFixed(2)}%</span>
              </div>
            </div>
          </div>
          <div className="sticky bottom-0 z-30 mt-auto flex items-center gap-2 border-t border-gray-100 bg-white p-3">
            <button
              type="button"
              disabled={!holding}
              {...bindTap<HTMLButtonElement>('finance.fund.convert.open', { params: { productId: product.id } })}
              className={`h-11 flex-1 rounded-full text-[13px] ${holding ? 'border border-[#1677FF] text-[#1677FF]' : 'bg-gray-100 text-gray-300'}`}
            >
              {s.fund_convert}
            </button>
            <button
              type="button"
              disabled={!holding}
              {...bindTap<HTMLButtonElement>('finance.fund.sell.open', { params: { productId: product.id } })}
              className={`h-11 flex-1 rounded-full text-[13px] ${holding ? 'border border-[#1677FF] text-[#1677FF]' : 'bg-gray-100 text-gray-300'}`}
            >
              {s.fund_sell}
            </button>
            <button
              type="button"
              {...bindTap<HTMLButtonElement>('finance.fund.autoinvest.open', { params: { productId: product.id } })}
              className="h-11 flex-1 rounded-full bg-[#EAF3FF] text-[13px] font-medium text-[#1677FF]"
            >
              {s.fund_autoinvest}
            </button>
            <button
              type="button"
              {...bindTap<HTMLButtonElement>('finance.fund.buy.open', { params: { productId: product.id } })}
              className="h-11 flex-1 rounded-full bg-[#1677FF] text-[13px] font-medium text-white"
            >
              {s.fund_buy}
            </button>
          </div>
        </div>
      </Shell>
    );
  }

  if (mode === 'buy') {
    const product = ALIPAY_CONFIG.fundProducts.find(item => item.id === productId);
    if (!product) return <Shell title={s.fund_buy}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    const parsed = Number.parseFloat(amount) || 0;
    const submit = () => {
      const ok = buyFund(product.id, parsed);
      setMessage(ok ? s.finance_success : parsed < product.minBuy ? s.finance_invalid_amount : s.finance_insufficient);
    };
    return (
      <Shell title={s.fund_buy}>
        <div className="flex flex-1 flex-col">
          <div className="flex-1 space-y-3 p-3">
            <div className="flex items-center gap-2 py-2">
              <div className="flex h-9 w-9 items-center justify-center rounded bg-red-50 text-[11px] font-bold text-[#E83632]">{product.company.slice(0, 2)}</div>
              <div className="min-w-0 flex-1 truncate text-[18px] font-semibold"><ProductName item={product} /></div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[17px] font-medium">{s.fund_buy_amount}</span>
                <span className="flex items-center gap-1 rounded-full border border-blue-200 px-2 py-1 text-[11px] text-[#1677FF]"><IcShield size={12} /> 资金安全</span>
              </div>
              <div className="mt-5 flex items-center border-b border-gray-100 pb-3">
                <span className="mr-2 text-[28px] font-semibold">¥</span>
                <input
                  value={amount}
                  onChange={event => setAmount(event.target.value.replace(/[^\d.]/g, ''))}
                  inputMode="decimal"
                  placeholder={`最低买入${product.minBuy.toFixed(2)}元`}
                  className="min-w-0 flex-1 bg-transparent text-[32px] font-semibold outline-none"
                />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {[2500, 10000, 20000].map(value => (
                  <button key={value} type="button" onClick={() => setAmount(String(value))} className="h-10 rounded-full border border-gray-200 text-[14px]">¥{value}</button>
                ))}
              </div>
              <div className="mt-4 text-[13px] leading-relaxed text-gray-500">
                买入费率折后 {(product.feeRate * 100).toFixed(2)}%，预计按下一交易日净值确认份额。
              </div>
              <div className="mt-4 rounded-xl bg-gradient-to-r from-[#FFF1F1] to-white p-3">
                <div className="flex justify-between text-[14px] font-medium"><span>{s.fund_fee_discount}</span><span className="text-[#E83632]">买入费率折后 {(product.feeRate * 100).toFixed(2)}%</span></div>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[16px]">{s.fund_payment_method}</span>
                <span className="text-[14px] text-gray-400">{s.finance_mock_cash} ¥{money(finance.cashBalance)}</span>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[17px] font-semibold">{s.fund_product_summary}</div>
              <div className="mt-3 rounded-xl bg-[#EAF3FF] p-3 text-[12px] leading-relaxed text-gray-600">为保障投资权益，做出投资决定前请阅读完整招募说明书等文件。</div>
              <div className="mt-3 text-[13px] font-medium">一、产品概况</div>
              <div className="mt-2 text-[12px] text-gray-500">基金简称：{product.name}</div>
              <div className="mt-1 text-[12px] text-gray-500">基金代码：{product.code}</div>
            </div>
            <button type="button" onClick={() => setAgreed(value => !value)} className="flex w-full items-start gap-2 rounded-lg bg-white p-3 text-left">
              <span className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border ${agreed ? 'border-[#1677FF] bg-[#1677FF] text-white' : 'border-gray-300'}`}>{agreed && <IcCheckCircle size={14} />}</span>
              <span className="text-[12px] leading-relaxed text-gray-500">{s.fund_agreement}</span>
            </button>
            <Message text={message} />
          </div>
          <div className="sticky bottom-0 z-30 mt-auto border-t border-gray-100 bg-white p-3">
            <PrimaryButton
              disabled={!agreed || parsed < product.minBuy}
              props={bindTap<HTMLButtonElement>(
                { kind: 'action', id: 'finance.fund.buy.submit' },
                { params: { productId: product.id }, onTrigger: submit },
              )}
            >
              {s.fund_confirm}
            </PrimaryButton>
            {message === s.finance_success && (
              <button type="button" {...bindTap<HTMLButtonElement>('finance.fund.toHoldings')} className="mt-2 h-10 w-full rounded-full border border-[#1677FF] text-[14px] text-[#1677FF]">{s.finance_view_holdings}</button>
            )}
          </div>
        </div>
      </Shell>
    );
  }

  if (mode === 'sell') {
    const product = ALIPAY_CONFIG.fundProducts.find(item => item.id === productId);
    if (!product) return <Shell title={s.fund_sell}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    const holding = finance.fundHoldings.find(item => item.productId === product.id);
    const maxShares = holding?.shares ?? 0;
    const maxValue = maxShares * product.nav;
    const shares = Number.parseFloat(sellShares) || 0;
    const submit = () => {
      const ok = sellFund(product.id, shares);
      setMessage(ok ? s.finance_success : s.finance_invalid_amount);
    };
    return (
      <Shell title={s.fund_title}>
        <div className="flex flex-1 flex-col">
          <div className="flex-1 space-y-3 p-3">
            <div className="flex items-center gap-2 py-2">
              <div className="flex h-9 w-9 items-center justify-center rounded bg-red-50 text-[11px] font-bold text-[#E83632]">{product.company.slice(0, 2)}</div>
              <div className="min-w-0 flex-1 truncate text-[18px] font-semibold"><ProductName item={product} /></div>
            </div>
            <div className="flex border-b border-gray-200">
              <button type="button" className="flex-1 border-b-2 border-[#1677FF] pb-3 text-[18px] font-medium text-[#1677FF]">{s.fund_sell}</button>
              <button type="button" {...bindTap<HTMLButtonElement>('finance.fund.convert.open', { params: { productId: product.id } })} className="flex-1 pb-3 text-[18px] font-medium text-gray-700">{s.fund_convert}</button>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[17px] font-medium">{s.fund_sell_shares}</span>
                <span className="text-[12px] text-gray-400">份额×净值=金额</span>
              </div>
              <div className="mt-5 border-b border-gray-200 pb-4">
                <input
                  value={sellShares}
                  onChange={event => setSellShares(event.target.value.replace(/[^\d.]/g, ''))}
                  inputMode="decimal"
                  placeholder={`最多可卖出${formatShares(maxShares)}份`}
                  className="w-full bg-transparent text-[34px] font-semibold outline-none placeholder:text-[26px] placeholder:text-gray-300"
                />
              </div>
              <div className="mt-4 grid grid-cols-4 gap-2">
                {[
                  ['1/4', 0.25],
                  ['1/3', 1 / 3],
                  ['1/2', 0.5],
                  [s.deposit_all_redeem, 1],
                ].map(([label, ratio]) => (
                  <button key={String(label)} type="button" onClick={() => setSellShares((maxShares * Number(ratio)).toFixed(2))} className="h-10 rounded-full border border-gray-200 text-[14px] text-gray-600">{String(label)}</button>
                ))}
              </div>
              <div className="mt-4 text-[14px]">最多可卖出{formatShares(maxShares)}份，约{money(maxValue)}元</div>
              <div className="mt-4 rounded-xl bg-gray-50 p-4">
                <div className="flex justify-between text-[15px] font-medium"><span>{s.fund_estimated_fee}</span><span>{shares > 0 ? '0.00元' : '--元'}</span></div>
                <div className="mt-4 text-[15px] font-medium">{s.fund_arrival_time}</div>
                <div className="mt-1 text-[12px] leading-relaxed text-gray-500">{s.fund_arrival_desc}</div>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex justify-between text-[16px]"><span>{s.fund_arrival_method}</span><span>{s.finance_mock_cash}</span></div>
              <div className="mt-2 text-[12px] text-gray-400">{s.fund_arrival_desc}</div>
            </div>
            <Message text={message} />
          </div>
          <div className="sticky bottom-0 z-30 mt-auto border-t border-gray-100 bg-white p-3">
            <PrimaryButton
              disabled={!holding || shares <= 0 || shares > maxShares + 1e-6}
              props={bindTap<HTMLButtonElement>(
                { kind: 'action', id: 'finance.fund.sell.submit' },
                { params: { productId: product.id }, onTrigger: submit },
              )}
            >
              {s.fund_confirm}
            </PrimaryButton>
            {message === s.finance_success && (
              <button type="button" {...bindTap<HTMLButtonElement>('finance.fund.toHoldings')} className="mt-2 h-10 w-full rounded-full border border-[#1677FF] text-[14px] text-[#1677FF]">{s.finance_view_holdings}</button>
            )}
          </div>
        </div>
      </Shell>
    );
  }

  if (mode === 'autoinvest') {
    const product = ALIPAY_CONFIG.fundProducts.find(item => item.id === productId);
    if (!product) return <Shell title={s.fund_autoinvest}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    const parsed = Number.parseFloat(autoAmount) || 0;
    const submit = () => {
      const ok = createFundAutoInvest(product.id, parsed, autoFrequency, autoDay);
      setMessage(ok ? s.finance_success : s.finance_invalid_amount);
    };
    return (
      <Shell title={s.fund_autoinvest}>
        <div className="flex flex-1 flex-col">
          <div className="flex-1 space-y-3 p-3">
            <div className="flex border-b border-gray-200">
              <button type="button" className="flex-1 border-b-2 border-[#1677FF] pb-3 text-[18px] font-medium text-[#1677FF]">{s.fund_autoinvest}</button>
              <button type="button" className="flex-1 pb-3 text-[18px] text-gray-600">{s.fund_trend_buy_tab}</button>
            </div>
            <div className="flex items-center gap-2 py-2">
              <div className="flex h-9 w-9 items-center justify-center rounded bg-red-50 text-[11px] font-bold text-[#E83632]">{product.company.slice(0, 2)}</div>
              <div className="min-w-0 flex-1 truncate text-[18px] font-semibold"><ProductName item={product} /></div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[17px] font-medium">{s.fund_autoinvest_amount}</div>
              <div className="mt-5 flex items-center border-b border-gray-100 pb-3">
                <span className="mr-2 text-[28px] font-semibold">¥</span>
                <input value={autoAmount} onChange={event => setAutoAmount(event.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" className="min-w-0 flex-1 bg-transparent text-[34px] font-semibold outline-none" />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {[80, 200, 500].map(value => <button key={value} type="button" onClick={() => setAutoAmount(String(value))} className="h-10 rounded-full border border-gray-200 text-[14px]">¥{value}</button>)}
              </div>
              <div className="mt-4 text-[13px] leading-relaxed text-gray-500">预计买入费用 {(parsed * product.feeRate).toFixed(2)}元/期，以基金公司实际确认费用为准。</div>
              <div className="mt-4 rounded-xl bg-[#FFF1F1] p-3 text-[13px] text-[#E83632]">买入费优惠 · 预计省 {(parsed * product.feeRate * 0.9).toFixed(2)}元/期</div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between pb-3"><span className="text-[16px]">{s.fund_payment_method}</span><span className="text-[14px] text-gray-500">{s.finance_mock_cash}</span></div>
              <div className="border-t border-gray-100 pt-3">
                <label className="text-[16px]">{s.fund_autoinvest_cycle}</label>
                <div className="mt-2 flex gap-2">
                  <select value={autoFrequency} onChange={event => { const value = event.target.value as 'weekly' | 'monthly'; setAutoFrequency(value); setAutoDay(value === 'weekly' ? '每周 周一' : '每月 8日'); }} className="flex-1 rounded-lg border border-gray-200 bg-white py-2 text-[14px] outline-none">
                    <option value="weekly">每周</option>
                    <option value="monthly">每月</option>
                  </select>
                  <select value={autoDay} onChange={event => setAutoDay(event.target.value)} className="flex-1 rounded-lg border border-gray-200 bg-white py-2 text-[14px] outline-none">
                    {(autoFrequency === 'weekly' ? ['每周 周一', '每周 周三', '每周 周五'] : ['每月 8日', '每月 15日', '每月 20日']).map(day => <option key={day} value={day}>{day}</option>)}
                  </select>
                </div>
              </div>
              <div className="mt-3 text-[12px] text-gray-400">{s.fund_autoinvest_next}：下一交易日</div>
            </div>
            <button type="button" onClick={() => setAgreed(value => !value)} className="flex w-full items-start gap-2 rounded-lg bg-white p-3 text-left">
              <span className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border ${agreed ? 'border-[#1677FF] bg-[#1677FF] text-white' : 'border-gray-300'}`}>{agreed && <IcCheckCircle size={14} />}</span>
              <span className="text-[12px] leading-relaxed text-gray-500">{s.fund_agreement}</span>
            </button>
            <Message text={message} />
          </div>
          <div className="sticky bottom-0 z-30 mt-auto border-t border-gray-100 bg-white p-3">
            <PrimaryButton
              disabled={!agreed || parsed <= 0}
              props={bindTap<HTMLButtonElement>(
                { kind: 'action', id: 'finance.fund.autoInvest.submit' },
                { params: { productId: product.id }, onTrigger: submit },
              )}
            >
              {s.fund_confirm}
            </PrimaryButton>
          </div>
        </div>
      </Shell>
    );
  }

  if (mode === 'convert') {
    const source = ALIPAY_CONFIG.fundProducts.find(item => item.id === productId);
    if (!source) return <Shell title={s.fund_convert}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    const holding = finance.fundHoldings.find(item => item.productId === source.id);
    const candidates = ALIPAY_CONFIG.fundProducts.filter(item => item.id !== source.id);
    const target = candidates.find(item => item.id === transferTargetId);
    const maxShares = holding?.shares ?? 0;
    const shares = Number.parseFloat(convertShares) || 0;
    const submit = () => {
      if (!target) return;
      const ok = convertFund(source.id, target.id, shares);
      setMessage(ok ? s.finance_success : s.finance_invalid_amount);
    };
    return (
      <Shell title={s.fund_convert}>
        <div className="flex flex-1 flex-col">
          <div className="flex-1 space-y-3 p-3">
            <div className="flex items-center gap-2 py-2">
              <div className="flex h-9 w-9 items-center justify-center rounded bg-red-50 text-[11px] font-bold text-[#E83632]">{source.company.slice(0, 2)}</div>
              <div className="min-w-0 flex-1 truncate text-[18px] font-semibold"><ProductName item={source} /></div>
            </div>
            <div className="flex border-b border-gray-200">
              <button type="button" {...bindTap<HTMLButtonElement>('finance.fund.sell.open', { params: { productId: source.id } })} className="flex-1 pb-3 text-[18px] text-gray-700">{s.fund_sell}</button>
              <button type="button" className="flex-1 border-b-2 border-[#1677FF] pb-3 text-[18px] font-medium text-[#1677FF]">{s.fund_convert}</button>
            </div>
            <div className="rounded-xl bg-[#EAF3FF] px-3 py-3 text-[13px] text-[#1677FF]">极速交易：当前交易日立即发起转换，预计提前确认。</div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[17px] font-semibold">{s.fund_convert_to}</div>
              <button type="button" className="mt-4 h-12 w-full rounded-full bg-[#1677FF] text-[17px] font-medium text-white">{target ? <ProductName item={target} /> : s.fund_choose_target}</button>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[16px] font-semibold">{s.fund_recommended}</div>
              <div className="mt-3 space-y-3">
                {candidates.slice(0, 2).map(item => {
                  const selected = transferTargetId === item.id;
                  return (
                    <div key={item.id} className={`rounded-xl border p-3 ${selected ? 'border-[#1677FF] bg-blue-50' : 'border-gray-100'}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="truncate text-[14px] font-semibold"><ProductName item={item} /></div>
                          <div className="mt-1 text-[12px] text-gray-400">{item.riskLabel} · 近3年超额收益</div>
                        </div>
                        <button type="button" onClick={() => setTransferTargetId(item.id)} className={`h-8 flex-shrink-0 rounded-full border px-3 text-[12px] ${selected ? 'border-[#1677FF] bg-[#1677FF] text-white' : 'border-[#1677FF] text-[#1677FF]'}`}>{selected ? '已选' : s.fund_choose_it}</button>
                      </div>
                      <div className={`mt-2 text-[18px] font-semibold ${item.oneYearReturn >= 0 ? 'text-[#E83632]' : 'text-green-600'}`}>{item.oneYearReturn >= 0 ? '+' : ''}{item.oneYearReturn.toFixed(2)}%</div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[17px] font-medium">{s.fund_convert_out_shares}</div>
              <div className="mt-4 border-b border-gray-200 pb-3">
                <input value={convertShares} onChange={event => setConvertShares(event.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" placeholder={`最多可转出${formatShares(maxShares)}份`} className="w-full bg-transparent text-[32px] font-semibold outline-none placeholder:text-[24px] placeholder:text-gray-300" />
              </div>
              <div className="mt-4 grid grid-cols-4 gap-2">
                {[
                  ['1/4', 0.25],
                  ['1/3', 1 / 3],
                  ['1/2', 0.5],
                  [s.deposit_all_redeem, 1],
                ].map(([label, ratio]) => (
                  <button key={String(label)} type="button" onClick={() => setConvertShares((maxShares * Number(ratio)).toFixed(2))} className="h-10 rounded-full border border-gray-200 text-[14px] text-gray-600">{String(label)}</button>
                ))}
              </div>
              <div className="mt-4 text-[12px] text-gray-400">转换不产生现金取出，按当前模拟净值折算转入份额。</div>
            </div>
            <Message text={message} />
          </div>
          <div className="sticky bottom-0 z-30 mt-auto border-t border-gray-100 bg-white p-3">
            <PrimaryButton
              disabled={!holding || !target || shares <= 0 || shares > maxShares + 1e-6}
              props={bindTap<HTMLButtonElement>(
                { kind: 'action', id: 'finance.fund.convert.submit' },
                { params: { productId: source.id }, onTrigger: submit },
              )}
            >
              {s.fund_confirm_convert}
            </PrimaryButton>
            {message === s.finance_success && (
              <button type="button" {...bindTap<HTMLButtonElement>('finance.fund.toHoldings')} className="mt-2 h-10 w-full rounded-full border border-[#1677FF] text-[14px] text-[#1677FF]">{s.finance_view_holdings}</button>
            )}
          </div>
        </div>
      </Shell>
    );
  }

  const tab = searchParams.get('tab') ?? 'market';
  const holdings = finance.fundHoldings;
  const totalValue = holdings.reduce((sum, holding) => {
    const product = ALIPAY_CONFIG.fundProducts.find(item => item.id === holding.productId);
    return sum + (product ? holdingValue(holding, product) : 0);
  }, 0);
  const yesterdayTotal = holdings.reduce((sum, item) => sum + item.yesterdayIncome, 0);
  const holdingGainTotal = holdings.reduce((sum, item) => sum + item.holdingIncome, 0);
  const cumulativeTotal = holdingGainTotal - 1807.18;
  const tabs = [
    { key: 'market', label: s.fund_market, icon: <IcWallet size={20} />, props: bindTap<HTMLButtonElement>('finance.fund.tab.market') },
    { key: 'rank', label: s.fund_rank, icon: <IcChart size={20} />, props: bindTap<HTMLButtonElement>('finance.fund.tab.rank') },
    { key: 'watchlist', label: s.fund_watchlist, icon: <IcFile size={20} />, props: bindTap<HTMLButtonElement>('finance.fund.tab.watchlist') },
    { key: 'holdings', label: s.fund_holdings, icon: <IcCoins size={20} />, props: bindTap<HTMLButtonElement>('finance.fund.tab.holdings') },
  ];
  const renderProductRow = (product: FundProduct) => {
    const holding = holdings.find(item => item.productId === product.id);
    const value = holding ? holdingValue(holding, product) : 0;
    const gain = holding?.holdingIncome ?? 0;
    return (
      <button
        key={product.id}
        type="button"
        {...bindTap<HTMLButtonElement>('finance.fund.detail.open', { params: { productId: product.id } })}
        className="flex w-full items-center gap-3 border-t border-gray-100 px-4 py-3 text-left first:border-t-0 active:bg-gray-50"
      >
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded bg-red-50 text-[12px] font-bold text-[#E83632]">{product.company.slice(0, 2)}</div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[14px] font-semibold"><ProductName item={product} /></div>
          <div className="mt-1 text-[11px] text-gray-400">{product.code} · {product.category}</div>
        </div>
        <div className="flex-shrink-0 text-right">
          {holding ? (
            <>
              <div className="text-[15px] font-semibold">{money(value)}</div>
              <div className={`mt-1 text-[12px] ${gain >= 0 ? 'text-[#E83632]' : 'text-green-600'}`}>{gain >= 0 ? '+' : ''}{gain.toFixed(2)}</div>
            </>
          ) : (
            <>
              <div className={`text-[14px] font-semibold ${product.changePct >= 0 ? 'text-[#E83632]' : 'text-green-600'}`}>{product.changePct >= 0 ? '+' : ''}{product.changePct.toFixed(2)}%</div>
              <div className="mt-1 text-[11px] text-gray-400">近1年 {product.oneYearReturn >= 0 ? '+' : ''}{product.oneYearReturn.toFixed(2)}%</div>
            </>
          )}
        </div>
      </button>
    );
  };

  return (
    <Shell title={s.fund_title} statusBar="light" headerTone="blue">
      <div className="flex-1 bg-[#F5F6F8] pb-3">
        {tab !== 'holdings' && (
          <div className="bg-gradient-to-b from-[#D9EAFF] to-[#F5F6F8] px-3 pb-3 pt-3">
            <div className="flex items-center gap-2 rounded-full bg-white px-3 py-2">
              <IcSearch size={17} className="text-gray-400" />
              <span className="flex-1 text-[15px] text-gray-500">搜索基金名称或代码</span>
              <span className="text-[14px] font-medium text-[#1677FF]">搜索</span>
            </div>
            <div className="mt-4 grid grid-cols-5 gap-y-4 text-center text-[12px] text-gray-700">
              {[
                { label: '基金排行', icon: IcChart },
                { label: '热门板块', icon: IcTrend },
                { label: '金选好基', icon: IcCoins },
                { label: '值得投', icon: IcChart },
                { label: '偏股基金', icon: IcTrend },
                { label: '偏债基金', icon: IcShield },
                { label: '指数+', icon: IcTrend },
                { label: '全球投资', icon: IcWallet },
                { label: '红利分红', icon: IcCoins },
                { label: '黄金基金', icon: IcCoins },
              ].map(item => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex flex-col items-center gap-1.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#1677FF] shadow-sm"><Icon size={22} /></span>
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {tab === 'holdings' && (
          <div className="bg-gradient-to-b from-[#1677FF] to-[#3A91FF] px-4 pb-5 pt-5 text-white">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 text-[14px] text-white/80">{s.fund_total_amount}<button type="button" onClick={() => setAssetsVisible(v => !v)}>{assetsVisible ? <IcEye size={17} /> : <IcEyeOff size={17} />}</button></div>
              <div className="mt-2 text-[40px] font-semibold leading-none tabular-nums">{assetsVisible ? money(totalValue) : '****'}</div>
              <div className="mt-3 inline-flex rounded-full bg-white/15 px-3 py-1 text-[12px]">买入待确认 20.00 元</div>
            </div>
            <div className="mt-7 grid grid-cols-3 text-center">
              <div><div className="text-[12px] text-white/75">{s.fund_yesterday_income}</div><div className="mt-2 text-[20px] font-medium">{assetsVisible ? `${yesterdayTotal >= 0 ? '+' : ''}${yesterdayTotal.toFixed(2)}` : '****'}</div></div>
              <div><div className="text-[12px] text-white/75">{s.fund_holding_income}</div><div className="mt-2 text-[20px] font-medium">{assetsVisible ? `${holdingGainTotal >= 0 ? '+' : ''}${holdingGainTotal.toFixed(2)}` : '****'}</div></div>
              <div><div className="text-[12px] text-white/75">{s.fund_cumulative_income}</div><div className="mt-2 text-[20px] font-medium">{assetsVisible ? `${cumulativeTotal >= 0 ? '+' : ''}${cumulativeTotal.toFixed(2)}` : '****'}</div></div>
            </div>
            <div className="mt-5 text-center"><span className="rounded-lg border border-white/40 px-4 py-2 text-[13px]">{s.total_assets} ›</span></div>
          </div>
        )}
        {tab === 'holdings' && (
          <div className="mx-3 -mt-3 rounded-2xl bg-white p-4 shadow-sm">
            <div className="grid grid-cols-5 gap-1 text-center text-[11px] text-gray-600">
              {[
                { label: s.earnings_detail, icon: IcFile, action: '' },
                { label: s.fund_position_analysis, icon: IcChart, action: '' },
                { label: s.trade_records, icon: IcClock, action: '' },
                { label: s.fund_trade_plans, icon: IcTrend, action: 'plans' },
                { label: s.fund_clear_analysis, icon: IcChart, action: '' },
              ].map(item => {
                const Icon = item.icon;
                const content = (
                  <>
                    <Icon size={22} className="text-[#1677FF]" />
                    <span>{item.label}</span>
                  </>
                );
                return item.action === 'plans' ? (
                  <button
                    key={item.label}
                    type="button"
                    {...bindTap<HTMLButtonElement>('finance.fund.plans.open')}
                    className="flex flex-col items-center gap-1.5"
                  >
                    {content}
                  </button>
                ) : (
                  <div key={item.label} className="flex flex-col items-center gap-1.5">{content}</div>
                );
              })}
            </div>
          </div>
        )}
        {tab === 'holdings' && (
          <div className="mx-3 mt-3 rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between"><span className="text-[18px] font-semibold">{s.fund_my_holdings}</span><span className="text-[12px] text-gray-400">持有收益率排序</span></div>
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {[s.fund_all, s.fund_equity, s.fund_bond, s.fund_index, s.fund_watchlist].map((label, index) => <span key={label} className={`flex-shrink-0 rounded-full px-3 py-1.5 text-[12px] ${index === 0 ? 'bg-[#1677FF] text-white' : 'bg-gray-100 text-gray-600'}`}>{label}</span>)}
            </div>
            <div className="mt-2">
              {holdings.length === 0 ? <EmptyState text={s.fund_holdings_empty} /> : holdings.map(holding => {
                const product = ALIPAY_CONFIG.fundProducts.find(item => item.id === holding.productId);
                return product ? renderProductRow(product) : null;
              })}
            </div>
          </div>
        )}
        {tab === 'holdings' && finance.fundAutoInvestPlans.length > 0 && (
          <div className="mx-3 mt-3 rounded-2xl bg-white p-4 shadow-sm">
            <div className="text-[16px] font-semibold">{s.fund_auto_plan}</div>
            {finance.fundAutoInvestPlans.map(plan => {
              const product = ALIPAY_CONFIG.fundProducts.find(item => item.id === plan.productId);
              if (!product) return null;
              return (
                <div key={plan.id} className="mt-3 rounded-xl bg-[#F3F8FF] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0"><div className="truncate text-[14px] font-medium">{product.name}</div><div className="mt-1 text-[12px] text-gray-500">¥{plan.amount} · {plan.dayLabel} · {plan.enabled ? '已开启' : '已暂停'}</div></div>
                    <button type="button" {...bindTap<HTMLButtonElement>({ kind: 'action', id: 'finance.fund.autoInvest.toggle' }, { params: { planId: plan.id }, onTrigger: () => toggleFundAutoInvest(plan.id) })} className="rounded-full border border-[#1677FF] px-3 py-1.5 text-[12px] text-[#1677FF]">{plan.enabled ? s.fund_auto_pause : s.fund_auto_enable}</button>
                  </div>
                  <button type="button" disabled={!plan.enabled} {...bindTap<HTMLButtonElement>({ kind: 'action', id: 'finance.fund.autoInvest.execute.submit' }, { params: { planId: plan.id }, onTrigger: () => executeFundAutoInvest(plan.id) })} className={`mt-2 h-8 w-full rounded-full text-[12px] ${plan.enabled ? 'bg-[#1677FF] text-white' : 'bg-gray-200 text-gray-400'}`}>{s.fund_auto_execute}</button>
                </div>
              );
            })}
          </div>
        )}
        {tab === 'market' && (
          <div className="mx-3 mt-3 overflow-hidden rounded-2xl bg-white shadow-sm">
            <div className="p-4"><div className="text-[18px] font-semibold">精选理财</div><div className="mt-1 text-[12px] text-gray-400">选稳健理财 · 追求收益 2%-4%</div></div>
            {ALIPAY_CONFIG.fundProducts.map(renderProductRow)}
          </div>
        )}
        {tab === 'rank' && (
          <div className="mx-3 mt-3 overflow-hidden rounded-2xl bg-white shadow-sm">
            <div className="p-4 text-[18px] font-semibold">基金排行</div>
            {[...ALIPAY_CONFIG.fundProducts].sort((a, b) => b.oneYearReturn - a.oneYearReturn).map(renderProductRow)}
          </div>
        )}
        {tab === 'watchlist' && (
          <div className="mx-3 mt-3 overflow-hidden rounded-2xl bg-white shadow-sm">
            <div className="p-4 text-[18px] font-semibold">{s.fund_watchlist}</div>
            {finance.fundWatchlist.length === 0 ? <EmptyState text={s.fund_watchlist_empty} /> : finance.fundWatchlist.map(id => {
              const product = ALIPAY_CONFIG.fundProducts.find(item => item.id === id);
              if (!product) return null;
              return (
                <div key={id} className="flex items-center border-t border-gray-100 first:border-t-0">
                  <div className="min-w-0 flex-1">{renderProductRow(product)}</div>
                  <button type="button" {...bindTap<HTMLButtonElement>({ kind: 'action', id: 'finance.fund.watchlist.toggle' }, { params: { productId: product.id }, onTrigger: () => toggleFundWatchlist(product.id) })} className="mr-4 text-[12px] text-gray-400">移除</button>
                </div>
              );
            })}
          </div>
        )}
        {tab === 'holdings' && holdings.length > 0 && (
          <div className="mx-3 mt-3 rounded-2xl bg-white p-4 shadow-sm">
            <div className="text-[16px] font-semibold">{s.trade_records}</div>
            {finance.fundTransactions.slice(0, 5).map(tx => {
              const product = ALIPAY_CONFIG.fundProducts.find(item => item.id === tx.productId);
              return (
                <div key={tx.id} className="flex items-center justify-between border-t border-gray-100 py-3 text-[13px] first:border-t-0">
                  <div><div className="font-medium">{product?.name}</div><div className="mt-1 text-[11px] text-gray-400">{formatDateTime(tx.timestamp)}</div></div>
                  <div className="text-right"><div>{fundTransactionLabel(tx.side, { buy: s.fund_tx_buy, sell: s.fund_tx_sell, auto: s.fund_tx_auto, convertIn: s.fund_tx_convert_in, convertOut: s.fund_tx_convert_out })}</div><div className="mt-1 text-[11px] text-gray-400">¥{money(tx.amount)}</div></div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <BottomTabs tabs={tabs.map(item => ({ ...item, active: item.key === tab }))} />
    </Shell>
  );
};
