import React from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { ALIPAY_CONFIG } from '../data';
import { useAlipayStrings } from '../hooks/useAlipayStrings';
import { useAlipayGestures } from '../hooks/useAlipayGestures';
import { useLocale } from '../locale';
import {
  IcBank,
  IcChart,
  IcCheckCircle,
  IcClock,
  IcCoins,
  IcHeadphone,
  IcHeart,
  IcInfo,
  IcNavBack,
  IcNavForward,
  IcLoan,
  IcPiggyBank,
  IcShield,
  IcTrend,
} from '../res/icons';
import { useAlipayStore } from '../state';
import type {
  DepositProduct,
  GoldProduct,
  InsuranceProduct,
  PensionProduct,
  StockInstrument,
} from '../types';
import * as TimeService from '../../../os/TimeService';

type FinanceModule = 'deposit' | 'gold' | 'stocks' | 'insurance' | 'pension' | 'jiebei';
type FinanceMode =
  | 'main'
  | 'product'
  | 'order'
  | 'buy'
  | 'sell'
  | 'holding'
  | 'redeem'
  | 'withdraw'
  | 'claim'
  | 'renew'
  | 'disclaimer'
  | 'confirm'
  | 'borrow'
  | 'bills'
  | 'repay';

interface FinanceDomainViewProps {
  module: FinanceModule;
  mode: FinanceMode;
}

export const money = (value: number) =>
  Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const pct = (value: number) => `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;

export const formatDateTime = (timestamp: number) => {
  const d = TimeService.fromTimestamp(timestamp);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const ProductName: React.FC<{ item: { name: string; nameEn: string } }> = ({ item }) => {
  const isEnglish = useLocale() === 'en';
  return <>{isEnglish ? item.nameEn : item.name}</>;
};

export function Shell({
  title,
  children,
  statusBar = 'dark',
  headerTone = 'default',
  headerRight,
  headerAlign = 'center',
}: {
  title: string;
  children: React.ReactNode;
  statusBar?: 'dark' | 'light';
  headerTone?: 'default' | 'blue';
  headerRight?: React.ReactNode;
  headerAlign?: 'center' | 'left';
}) {
  const { bindBack } = useAlipayGestures();
  return (
    <div
      className={`flex min-h-full flex-col pt-10 text-gray-900 ${
        headerTone === 'blue' ? 'bg-[#1677FF]' : 'bg-[#F5F6F8]'
      }`}
      data-status-bar-foreground={statusBar}
    >
      <header className={`sticky top-0 z-30 flex h-[52px] items-center border-b px-3 ${
        headerTone === 'blue' ? 'border-[#1677FF] bg-[#1677FF]' : 'border-gray-100 bg-white'
      }`}>
        <button
          type="button"
          {...bindBack<HTMLButtonElement>()}
          className={`flex h-10 w-10 items-center justify-center rounded-full ${
            headerTone === 'blue' ? 'active:bg-white/10' : 'active:bg-gray-100'
          }`}
          aria-label="back"
        >
          <IcNavBack size={24} className={headerTone === 'blue' ? 'text-white' : 'text-gray-900'} strokeWidth={1.7} />
        </button>
        <h1 className={`flex-1 text-[18px] font-semibold ${headerAlign === 'left' ? 'pl-2 text-left' : 'text-center'} ${
          headerTone === 'blue' ? 'text-white' : 'text-gray-900'
        }`}>{title}</h1>
        <div className="flex h-10 w-10 items-center justify-center">{headerRight}</div>
      </header>
      {children}
    </div>
  );
}

function MockNotice() {
  const s = useAlipayStrings();
  return (
    <div className="mx-3 mt-3 flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-[12px] text-[#1677FF]">
      <IcInfo size={15} />
      <span>{s.finance_mock_only}</span>
    </div>
  );
}

export function BottomTabs({
  tabs,
}: {
  tabs: Array<{ key: string; label: string; active: boolean; icon: React.ReactNode; props: React.ButtonHTMLAttributes<HTMLButtonElement> }>;
}) {
  return (
    <nav className="sticky bottom-0 z-30 mt-auto flex border-t border-gray-100 bg-white pb-3 pt-1">
      {tabs.map(tab => (
        <button
          key={tab.key}
          type="button"
          {...tab.props}
          className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] ${
            tab.active ? 'text-[#1677FF] font-medium' : 'text-gray-500'
          }`}
        >
          {tab.icon}
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}

export function EmptyState({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center py-16 text-gray-400">
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-[#1677FF]">
        <IcInfo size={26} />
      </div>
      <span className="text-[14px]">{text}</span>
    </div>
  );
}

export function PrimaryButton({
  children,
  disabled,
  props,
  tone = 'blue',
}: {
  children: React.ReactNode;
  disabled?: boolean;
  props?: React.ButtonHTMLAttributes<HTMLButtonElement>;
  tone?: 'blue' | 'gold' | 'red';
}) {
  const toneClass = tone === 'gold'
    ? 'bg-gradient-to-r from-[#C99132] to-[#9C671A]'
    : tone === 'red'
      ? 'bg-gradient-to-r from-[#FF6034] to-[#E83632]'
      : 'bg-[#1677FF]';
  return (
    <button
      type="button"
      {...props}
      disabled={disabled}
      className={`h-12 w-full rounded-full text-[16px] font-semibold text-white active:opacity-90 ${
        disabled ? 'bg-gray-300' : toneClass
      }`}
    >
      {children}
    </button>
  );
}

function AmountField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const s = useAlipayStrings();
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <label className="text-[13px] text-gray-500">{s.finance_amount}</label>
      <div className="mt-2 flex items-end gap-1 border-b border-gray-100 pb-2">
        <span className="pb-1 text-[28px] font-semibold text-gray-900">¥</span>
        <input
          value={value}
          onChange={event => onChange(event.target.value.replace(/[^\d.]/g, ''))}
          inputMode="decimal"
          placeholder={placeholder ?? '0.00'}
          className="min-w-0 flex-1 bg-transparent text-[32px] font-semibold leading-none text-gray-900 outline-none"
        />
      </div>
    </div>
  );
}

export function Message({ text }: { text: string }) {
  if (!text) return null;
  return (
    <div className="mt-3 rounded-xl bg-green-50 px-3 py-2 text-center text-[13px] text-green-700">
      {text}
    </div>
  );
}

// ── Fixed income ────────────────────────────────────────────────────

function DepositView({ mode }: { mode: FinanceMode }) {
  const s = useAlipayStrings();
  const { bindTap, go } = useAlipayGestures();
  const [searchParams] = useSearchParams();
  const { productId, holdingId } = useParams<{ productId: string; holdingId: string }>();
  const finance = useAlipayStore(state => state.finance);
  const buyDeposit = useAlipayStore(state => state.buyDeposit);
  const redeemDepositAmount = useAlipayStore(state => state.redeemDepositAmount);
  const [amount, setAmount] = React.useState('');
  const [redeemAmount, setRedeemAmount] = React.useState('');
  const [message, setMessage] = React.useState('');

  if (mode === 'holding') {
    const holding = finance.depositHoldings.find(item => item.id === holdingId);
    const product = holding
      ? ALIPAY_CONFIG.depositProducts.find(item => item.id === holding.productId)
      : undefined;
    if (!holding || !product) {
      return <Shell title={s.asset_detail}><EmptyState text={s.deposit_no_holdings} /></Shell>;
    }
    const holdingDays = Math.max(1, Math.floor((TimeService.now() - holding.purchasedAt) / 86400000));
    const holdingIncome = holding.principal * (product.annualRate / 100) * (holdingDays / 365);
    const holdingRate = holding.principal > 0 ? (holdingIncome / holding.principal) * 100 : 0;
    return (
      <Shell title={s.asset_detail}>
        <div className="flex flex-1 flex-col">
          <div className="flex-1 space-y-3 p-3">
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[18px] font-semibold leading-snug text-gray-900"><ProductName item={product} /></div>
                  <div className="mt-2 flex items-center gap-2 text-[12px] text-gray-400">
                    <span>{product.provider}</span>
                    <span className="rounded bg-red-50 px-1.5 py-0.5 text-[10px] text-[#E83632]">{product.riskLabel}</span>
                  </div>
                </div>
                <span className="flex-shrink-0 text-[13px] font-medium text-[#1677FF]">{s.finance_product_detail}</span>
              </div>
              <div className="mt-6 text-center">
                <div className="text-[13px] text-gray-400">{s.holding_amount}</div>
                <div className="mt-2 text-[38px] font-semibold leading-none tracking-tight text-gray-900 tabular-nums">{money(holding.principal)}</div>
              </div>
              <div className="mt-6 grid grid-cols-3 divide-x divide-gray-100 text-center">
                <div>
                  <div className="text-[12px] text-gray-400">{s.yesterday_income}</div>
                  <div className="mt-2 text-[18px] font-medium text-[#E83632]">+{(holdingIncome / Math.max(holdingDays, 1)).toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-[12px] text-gray-400">{s.holding_income}</div>
                  <div className={`mt-2 text-[18px] font-medium ${holdingIncome >= 0 ? 'text-[#E83632]' : 'text-green-600'}`}>{holdingIncome >= 0 ? '+' : ''}{holdingIncome.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-[12px] text-gray-400">{s.holding_rate}</div>
                  <div className={`mt-2 text-[18px] font-medium ${holdingRate >= 0 ? 'text-[#E83632]' : 'text-green-600'}`}>{holdingRate >= 0 ? '+' : ''}{holdingRate.toFixed(2)}%</div>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-4 gap-1 border-t border-gray-100 pt-4 text-center text-[11px] text-gray-600">
                {[
                  { label: s.earnings_detail, icon: IcChart },
                  { label: s.trade_records, icon: IcClock },
                  { label: s.buy_sell_plan, icon: IcTrend },
                  { label: s.invest_guide, icon: IcInfo },
                ].map(item => {
                  const Icon = item.icon;
                  return (
                  <div key={item.label} className="flex flex-col items-center gap-1.5">
                    <Icon size={21} className="text-gray-700" />
                    <span>{item.label}</span>
                  </div>
                  );
                })}
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[16px] font-semibold">{product.termLabel} · {product.annualRate.toFixed(2)}%</div>
                  <div className="mt-1 text-[12px] text-gray-400">已持有 {holdingDays} 天 · {s.trade_records}</div>
                </div>
                <span className="text-[12px] text-[#1677FF]">{s.earnings_detail}</span>
              </div>
              <div className="mt-4 h-32 rounded-xl bg-gradient-to-b from-[#F3F8FF] to-white p-3">
                <svg viewBox="0 0 320 100" className="h-full w-full" preserveAspectRatio="none">
                  <path d="M0 70 L28 61 L54 74 L82 48 L110 56 L140 37 L170 54 L201 30 L232 41 L265 28 L294 36 L320 18" fill="none" stroke="#1677FF" strokeWidth="3" />
                </svg>
              </div>
            </div>
          </div>
          <div className="sticky bottom-0 z-30 mt-auto flex items-center gap-3 border-t border-gray-100 bg-white p-3">
            <button
              type="button"
              {...bindTap<HTMLButtonElement>('finance.deposit.holding.redeem.open', { params: { holdingId: holding.id } })}
              className="h-12 flex-1 rounded-full border border-[#1677FF] text-[16px] font-semibold text-[#1677FF]"
            >
              {s.deposit_redeem}
            </button>
            <button
              type="button"
              {...bindTap<HTMLButtonElement>('finance.deposit.holding.buy.open', { params: { productId: product.id } })}
              className="h-12 flex-1 rounded-full bg-[#1677FF] text-[16px] font-semibold text-white"
            >
              {s.deposit_buy}
            </button>
          </div>
        </div>
      </Shell>
    );
  }

  if (mode === 'redeem') {
    const holding = finance.depositHoldings.find(item => item.id === holdingId);
    const product = holding
      ? ALIPAY_CONFIG.depositProducts.find(item => item.id === holding.productId)
      : undefined;
    if (!holding || !product) {
      return <Shell title={s.deposit_redeem}><EmptyState text={s.deposit_no_holdings} /></Shell>;
    }
    const estimated = Number.parseFloat(redeemAmount) || 0;
    const setRatio = (ratio: number) => setRedeemAmount((holding.principal * ratio).toFixed(2));
    const submit = () => {
      const parsed = Number.parseFloat(redeemAmount);
      const ok = Number.isFinite(parsed) && redeemDepositAmount(holding.id, parsed);
      if (ok) {
        setMessage(s.finance_success);
        go('finance.deposit.redeem.done');
      } else {
        setMessage(parsed > holding.principal ? s.finance_insufficient : s.finance_invalid_amount);
      }
    };
    return (
      <Shell title={s.deposit_redeem}>
        <div className="flex flex-1 flex-col">
          <div className="flex-1 space-y-3 p-3">
            <div className="flex items-center gap-2 bg-white px-1 py-2">
              <div className="flex h-9 w-9 items-center justify-center rounded bg-red-50 text-[12px] font-bold text-[#E83632]">定期</div>
              <div className="min-w-0 flex-1 truncate text-[17px] font-semibold text-gray-900"><ProductName item={product} /></div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[16px] font-medium text-gray-900">{s.deposit_redeem_amount}</span>
                <span className="text-[12px] text-gray-400">份额×净值=金额</span>
              </div>
              <div className="mt-4 flex items-center border-b border-gray-200 pb-3">
                <input
                  value={redeemAmount}
                  onChange={event => setRedeemAmount(event.target.value.replace(/[^\d.]/g, ''))}
                  inputMode="decimal"
                  placeholder="0.00"
                  className="min-w-0 flex-1 bg-transparent text-[38px] font-semibold leading-none text-gray-900 outline-none"
                />
                <span className="ml-2 text-[22px] font-medium text-gray-400">元</span>
                {redeemAmount && (
                  <button type="button" onClick={() => setRedeemAmount('')} className="ml-2 text-[22px] text-gray-300">×</button>
                )}
              </div>
              <div className="mt-4 grid grid-cols-4 gap-2">
                {[
                  ['1/4', 0.25],
                  ['1/3', 1 / 3],
                  ['1/2', 0.5],
                  [s.deposit_all_redeem, 1],
                ].map(([label, ratio]) => (
                  <button
                    key={String(label)}
                    type="button"
                    onClick={() => setRatio(Number(ratio))}
                    className="h-10 rounded-full border border-gray-200 text-[14px] text-gray-600 active:bg-gray-50"
                  >
                    {String(label)}
                  </button>
                ))}
              </div>
              <div className="mt-5 rounded-xl bg-[#FFF7E6] px-3 py-3 text-[13px] text-[#7B4D00]">
                {s.deposit_estimated_cash} {estimated.toFixed(2)}元
              </div>
              <div className="mt-3 rounded-xl bg-gray-50 p-4">
                <div className="flex justify-between text-[15px] font-medium text-gray-900">
                  <span>{s.deposit_fee}</span>
                  <span>预计 0.00元</span>
                </div>
                <div className="mt-2 text-[12px] leading-relaxed text-gray-500">
                  {s.deposit_fee_rate}：0.00%。{s.deposit_arrival_instant}。
                </div>
                <div className="mt-4 text-[14px] font-medium text-gray-900">{s.deposit_arrival}</div>
                <div className="mt-1 text-[12px] text-gray-500">{s.deposit_arrival_instant}</div>
              </div>
              <Message text={message} />
            </div>
          </div>
          <div className="sticky bottom-0 z-30 mt-auto border-t border-gray-100 bg-white p-3">
            <PrimaryButton
              props={bindTap<HTMLButtonElement>(
                { kind: 'action', id: 'finance.deposit.redeem.submit' },
                { params: { holdingId: holding.id }, onTrigger: submit },
              )}
            >
              {s.confirm_redeem}
            </PrimaryButton>
          </div>
        </div>
      </Shell>
    );
  }

  if (mode === 'product' || mode === 'order') {
    const product = ALIPAY_CONFIG.depositProducts.find(item => item.id === productId);
    if (!product) return <Shell title={s.deposit_title}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    return (
      <Shell title={s.deposit_product_title}>
        <div className="p-4">
          <div className="rounded-2xl bg-gradient-to-b from-[#FFF4D6] to-white p-5 shadow-sm">
            <div className="text-center text-[20px] font-semibold text-gray-900"><ProductName item={product} /></div>
            <div className="mt-1 text-center text-[13px] text-gray-500">{product.provider}</div>
            <div className="mt-6 grid grid-cols-2 gap-3 text-center">
              <div>
                <div className="text-[32px] font-bold text-[#E83632]">{product.annualRate.toFixed(2)}%</div>
                <div className="text-[12px] text-gray-500">{s.deposit_expected_rate}</div>
              </div>
              <div>
                <div className="text-[24px] font-semibold text-gray-900">{product.termLabel}</div>
                <div className="text-[12px] text-gray-500">{s.deposit_term}</div>
              </div>
            </div>
            <p className="mt-5 rounded-xl bg-white p-3 text-[13px] leading-relaxed text-gray-600">{product.description}</p>
            <div className="mt-4 flex justify-between text-[13px] text-gray-500">
              <span>{s.deposit_min_amount}</span>
              <span>¥{money(product.minAmount)}</span>
            </div>
          </div>
          <div className="mt-4 rounded-xl bg-white p-4 text-[13px] text-gray-600">
            <div className="flex justify-between"><span>{s.finance_mock_cash}</span><span className="font-medium text-gray-900">¥{money(finance.cashBalance)}</span></div>
          </div>
          <div className="mt-5">
            <PrimaryButton
              tone="gold"
              props={bindTap<HTMLButtonElement>('finance.deposit.trade.open', { params: { productId: product.id } })}
            >
              {s.deposit_buy}
            </PrimaryButton>
          </div>
        </div>
      </Shell>
    );
  }

  if (mode === 'buy') {
    const product = ALIPAY_CONFIG.depositProducts.find(item => item.id === productId);
    if (!product) return <Shell title={s.deposit_title}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    const submit = () => {
      const parsed = Number.parseFloat(amount);
      const result = Number.isFinite(parsed)
        ? buyDeposit(product.id, parsed)
        : false;
      setMessage(result ? s.finance_success : parsed > finance.cashBalance ? s.finance_insufficient : s.finance_invalid_amount);
      if (result) setAmount('');
    };
    return (
      <Shell title={s.deposit_buy}>
        <div className="space-y-3 p-4">
          <div className="rounded-xl bg-white p-4">
            <div className="text-[17px] font-semibold"><ProductName item={product} /></div>
            <div className="mt-1 text-[12px] text-gray-500">{product.annualRate.toFixed(2)}% · {product.termLabel}</div>
          </div>
          <AmountField value={amount} onChange={setAmount} />
          <div className="rounded-xl bg-white px-4 py-3 text-[13px] text-gray-500">
            <div className="flex justify-between"><span>{s.finance_mock_cash}</span><span className="font-medium text-gray-900">¥{money(finance.cashBalance)}</span></div>
            <div className="mt-2 flex justify-between"><span>{s.deposit_min_amount}</span><span>¥{money(product.minAmount)}</span></div>
          </div>
          <Message text={message} />
          <PrimaryButton
            tone="gold"
            props={bindTap<HTMLButtonElement>(
              { kind: 'action', id: 'finance.deposit.buy.submit' },
              { params: { productId: product.id }, onTrigger: submit },
            )}
          >
            {s.deposit_confirm_buy}
          </PrimaryButton>
        </div>
      </Shell>
    );
  }

  const tab = searchParams.get('tab') ?? 'market';
  const tabs = [
    { key: 'market', label: s.deposit_market, props: bindTap<HTMLButtonElement>('finance.deposit.tab.market') },
    { key: 'holdings', label: s.deposit_holdings, props: bindTap<HTMLButtonElement>('finance.deposit.tab.holdings') },
    { key: 'records', label: s.deposit_records, props: bindTap<HTMLButtonElement>('finance.deposit.tab.records') },
  ];

  return (
    <Shell title={s.deposit_title}>
      <div className="bg-gradient-to-b from-[#EEF5FF] to-[#F5F6F8] px-4 pb-4 pt-4">
        <div className="rounded-2xl bg-[#1677FF] p-4 text-white shadow-sm">
          <div className="text-[13px] text-white/80">{s.finance_mock_cash}</div>
          <div className="mt-1 text-[32px] font-semibold tabular-nums">¥{money(finance.cashBalance)}</div>
          <div className="mt-3 flex gap-2 text-[12px] text-white/85">
            <span className="rounded-full bg-white/15 px-2 py-1">{ALIPAY_CONFIG.depositProducts.length} 款模拟产品</span>
            <span className="rounded-full bg-white/15 px-2 py-1">{finance.depositHoldings.length} 笔持有</span>
          </div>
        </div>
      </div>
      <div className="flex border-b border-gray-100 bg-white px-4">
        {tabs.map(item => (
          <button
            key={item.key}
            type="button"
            {...item.props}
            className={`relative flex-1 py-3 text-[15px] ${tab === item.key ? 'font-semibold text-[#1677FF]' : 'text-gray-500'}`}
          >
            {item.label}
            {tab === item.key && <span className="absolute bottom-0 left-1/2 h-[3px] w-8 -translate-x-1/2 rounded-full bg-[#1677FF]" />}
          </button>
        ))}
      </div>
      <div className="p-3">
        {tab === 'market' && (
          <div className="space-y-3">
            <div className="rounded-xl bg-[#FFF6DB] px-3 py-3 text-[13px] text-[#7B4D00]">
              金选定期+ · 追求收益更高确定性
            </div>
            {ALIPAY_CONFIG.depositProducts.map(product => (
              <button
                key={product.id}
                type="button"
                {...bindTap<HTMLButtonElement>('finance.deposit.product.open', { params: { productId: product.id } })}
                className="block w-full rounded-2xl bg-white p-4 text-left shadow-sm active:bg-gray-50"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[16px] font-semibold text-gray-900"><ProductName item={product} /></div>
                    <div className="mt-1 text-[12px] text-gray-400">{product.provider}</div>
                  </div>
                  <span className="rounded-full bg-[#FFF4D6] px-2 py-1 text-[11px] text-[#9C671A]">{product.riskLabel}</span>
                </div>
                <div className="mt-4 flex items-end justify-between">
                  <div>
                    <div className="text-[25px] font-bold text-[#E83632]">{product.annualRate.toFixed(2)}%</div>
                    <div className="text-[11px] text-gray-400">{s.deposit_expected_rate}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[17px] font-medium text-gray-900">{product.termLabel}</div>
                    <div className="text-[11px] text-gray-400">{s.deposit_term}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
        {tab === 'holdings' && (
          finance.depositHoldings.length === 0 ? <EmptyState text={s.deposit_no_holdings} /> : (
            <div className="space-y-3">
              {finance.depositHoldings.map(holding => {
                const product = ALIPAY_CONFIG.depositProducts.find(item => item.id === holding.productId);
                if (!product) return null;
                const holdingDays = Math.max(1, Math.floor((TimeService.now() - holding.purchasedAt) / 86400000));
                const holdingIncome = holding.principal * (product.annualRate / 100) * (holdingDays / 365);
                return (
                  <button
                    key={holding.id}
                    type="button"
                    {...bindTap<HTMLButtonElement>('finance.deposit.holding.open', { params: { holdingId: holding.id } })}
                    className="block w-full rounded-2xl bg-white p-4 text-left shadow-sm active:bg-gray-50"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="truncate text-[16px] font-semibold"><ProductName item={product} /></div>
                        <div className="mt-1 text-[12px] text-gray-400">{product.termLabel} · {product.annualRate.toFixed(2)}%</div>
                      </div>
                      <IcNavForward size={16} className="mt-1 flex-shrink-0 text-gray-300" />
                    </div>
                    <div className="mt-4 flex items-end justify-between">
                      <div>
                        <div className="text-[24px] font-semibold tabular-nums">¥{money(holding.principal)}</div>
                        <div className="mt-1 text-[11px] text-gray-400">{s.holding_amount}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[15px] font-medium text-[#E83632]">+{holdingIncome.toFixed(2)}</div>
                        <div className="mt-1 text-[11px] text-gray-400">{s.holding_income}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )
        )}
        {tab === 'records' && (
          finance.depositRecords.length === 0 ? <EmptyState text={s.deposit_no_records} /> : (
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
              {finance.depositRecords.map(record => {
                const product = ALIPAY_CONFIG.depositProducts.find(item => item.id === record.productId);
                return (
                  <div key={record.id} className="flex items-center justify-between border-b border-gray-100 px-4 py-3 last:border-b-0">
                    <div>
                      <div className="text-[14px] font-medium">{product ? <ProductName item={product} /> : record.productId}</div>
                      <div className="mt-1 text-[11px] text-gray-400">{formatDateTime(record.timestamp)}</div>
                    </div>
                    <div className={`text-[15px] font-semibold ${record.side === 'buy' ? 'text-gray-900' : 'text-[#1677FF]'}`}>
                      {record.side === 'buy' ? '-' : '+'}¥{money(record.amount)}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        )}
        <Message text={message} />
      </div>
    </Shell>
  );
}

// ── Gold ────────────────────────────────────────────────────────────

function GoldView({ mode }: { mode: FinanceMode }) {
  const s = useAlipayStrings();
  const { bindTap } = useAlipayGestures();
  const [searchParams] = useSearchParams();
  const { productId } = useParams<{ productId: string }>();
  const finance = useAlipayStore(state => state.finance);
  const bankCards = useAlipayStore(state => state.bankCards);
  const buyGold = useAlipayStore(state => state.buyGold);
  const sellGold = useAlipayStore(state => state.sellGold);
  const createGoldAutoInvest = useAlipayStore(state => state.createGoldAutoInvest);
  const toggleGoldAutoInvest = useAlipayStore(state => state.toggleGoldAutoInvest);
  const executeGoldAutoInvest = useAlipayStore(state => state.executeGoldAutoInvest);
  const [buyAmount, setBuyAmount] = React.useState('');
  const [sellAmount, setSellAmount] = React.useState('');
  const [autoProductId, setAutoProductId] = React.useState('gold_icbc');
  const [autoAmount, setAutoAmount] = React.useState('100');
  const [autoFrequency, setAutoFrequency] = React.useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [goldBuyAgreed, setGoldBuyAgreed] = React.useState(false);
  const [message, setMessage] = React.useState('');

  if (mode === 'holding') {
    const product = ALIPAY_CONFIG.goldProducts.find(item => item.id === productId);
    const holding = finance.goldHoldings.find(item => item.productId === productId);
    if (!product || !holding) {
      return <Shell title={s.gold_holding_title}><EmptyState text={s.gold_no_holdings} /></Shell>;
    }
    const unit = product.kind === 'fund' ? '份' : '克';
    const value = holding.grams * product.price;
    const costAvg = holding.grams > 0 ? holding.costAmount / holding.grams : product.price;
    const gain = value - holding.costAmount;
    return (
      <Shell title={s.gold_holding_title}>
        <div className="flex flex-1 flex-col">
          <div className="flex-1 space-y-3 p-3">
            <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#FCE7B4] via-[#FFF7E5] to-white shadow-sm">
              <div className="flex items-center justify-between px-4 py-3 text-[13px] text-[#7A5318]">
                <span className="font-semibold">{product.provider}(5335)</span>
                <span>{s.finance_mock_cash} ¥{money(finance.cashBalance)} ›</span>
              </div>
              <div className="bg-white/90 p-4">
                <div className="text-[13px] text-gray-500">{s.current_holding_grams}</div>
                <div className="mt-1 flex items-end gap-2">
                  <span className="text-[34px] font-semibold leading-none text-gray-900 tabular-nums">{holding.grams.toFixed(unit === '克' ? 3 : 2)}</span>
                  <span className="pb-1 text-[15px] text-gray-500">{unit} ›</span>
                </div>
                <div className="mt-2 text-[12px] text-gray-500">{s.holding_value} {money(value)}元</div>
                <div className="mt-5 grid grid-cols-3 gap-2">
                  <div>
                    <div className="text-[12px] text-gray-500">{s.cost_avg}</div>
                    <div className="mt-1 text-[17px] font-semibold text-[#9C671A]">{costAvg.toFixed(2)}</div>
                  </div>
                  <div>
                    <div className="text-[12px] text-gray-500">{s.holding_gain}</div>
                    <div className={`mt-1 text-[17px] font-semibold ${gain >= 0 ? 'text-[#E83632]' : 'text-green-600'}`}>{gain >= 0 ? '+' : ''}{gain.toFixed(2)}</div>
                  </div>
                  <div>
                    <div className="text-[12px] text-gray-500">{s.cumulative_gain}</div>
                    <div className={`mt-1 text-[17px] font-semibold ${gain >= 0 ? 'text-[#E83632]' : 'text-green-600'}`}>{gain >= 0 ? '+' : ''}{gain.toFixed(2)}</div>
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-4 gap-1 border-t border-[#F4E4C2] pt-4 text-center text-[11px] text-gray-600">
                  {[
                    { label: s.trade_records, icon: IcClock },
                    { label: s.earnings_detail, icon: IcChart },
                    { label: s.reserve_orders, icon: IcInfo },
                    { label: s.account_management, icon: IcShield },
                  ].map(item => {
                    const Icon = item.icon;
                    return (
                      <div key={item.label} className="flex flex-col items-center gap-1.5">
                        <Icon size={21} className="text-[#9C671A]" />
                        <span>{item.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[16px] font-semibold"><ProductName item={product} /> ({product.unit})</div>
                  <div className="mt-1 text-[12px] text-gray-400">{product.provider} · 交易中</div>
                </div>
                <div className="text-right">
                  <div className="text-[12px] text-gray-500">今日盈亏(元)</div>
                  <div className="mt-1 text-[16px] font-semibold text-green-600">{gain.toFixed(2)}</div>
                </div>
              </div>
              <div className="mt-3 flex items-end gap-2">
                <span className="text-[26px] font-semibold text-[#9C671A]">{product.price.toFixed(product.kind === 'fund' ? 3 : 2)}</span>
                <span className={product.changePct >= 0 ? 'pb-1 text-[13px] text-[#E83632]' : 'pb-1 text-[13px] text-green-600'}>{pct(product.changePct)}</span>
              </div>
              <div className="mt-4 h-40 rounded-xl bg-gradient-to-b from-[#FFF7E5] to-white p-3">
                <svg viewBox="0 0 320 120" className="h-full w-full" preserveAspectRatio="none">
                  <path d="M0 85 L20 55 L42 75 L65 40 L88 62 L108 38 L130 68 L154 27 L179 48 L202 31 L228 58 L252 40 L280 52 L320 25" fill="none" stroke="#C99132" strokeWidth="3" />
                </svg>
              </div>
            </div>
          </div>
          <div className="sticky bottom-0 z-30 mt-auto flex items-center gap-3 border-t border-gray-100 bg-white p-3">
            <button
              type="button"
              {...bindTap<HTMLButtonElement>('finance.gold.holding.sell.open', { params: { productId: product.id } })}
              className="h-12 flex-1 rounded-full bg-[#FFF3DB] text-[16px] font-semibold text-[#9C671A]"
            >
              {s.stocks_sell}
            </button>
            <button
              type="button"
              {...bindTap<HTMLButtonElement>('finance.gold.holding.buy.open', { params: { productId: product.id } })}
              className="h-12 flex-1 rounded-full bg-gradient-to-r from-[#B27A20] to-[#7C4E0A] text-[16px] font-semibold text-white"
            >
              {s.stocks_buy}
            </button>
          </div>
        </div>
      </Shell>
    );
  }

  if (mode === 'product') {
    const product = ALIPAY_CONFIG.goldProducts.find(item => item.id === productId);
    if (!product) return <Shell title={s.gold_title}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    const holding = finance.goldHoldings.find(item => item.productId === product.id);
    const unit = product.kind === 'fund' ? '份' : '克';
    return (
      <Shell title={product.kind === 'bank' ? s.gold_holding_title : s.gold_fund}>
        <div className="flex flex-1 flex-col">
          <div className="flex-1 space-y-3 p-3">
            <div className="rounded-2xl bg-gradient-to-b from-[#FFF4D9] to-white p-5 shadow-sm">
              <div className="text-[20px] font-semibold"><ProductName item={product} /></div>
              <div className="mt-1 text-[12px] text-gray-500">{product.provider} · {product.riskLabel}</div>
              <div className="mt-5 flex items-end gap-2">
                <span className="text-[36px] font-semibold leading-none text-[#9C671A]">{product.price.toFixed(product.kind === 'fund' ? 3 : 2)}</span>
                <span className="pb-1 text-[13px] text-gray-500">{product.unit}</span>
                <span className={`pb-1 text-[13px] ${product.changePct >= 0 ? 'text-[#E83632]' : 'text-green-600'}`}>{pct(product.changePct)}</span>
              </div>
              <div className="mt-4 h-44 rounded-xl bg-white p-3">
                <svg viewBox="0 0 320 130" className="h-full w-full" preserveAspectRatio="none">
                  <path d="M0 96 L22 72 L45 84 L68 52 L92 70 L116 42 L140 64 L166 35 L190 58 L215 40 L242 63 L270 47 L296 54 L320 30" fill="none" stroke="#C99132" strokeWidth="3" />
                </svg>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[17px] font-semibold">产品介绍</div>
              <p className="mt-3 text-[13px] leading-relaxed text-gray-600">{product.description}</p>
              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-gray-100 pt-4 text-center">
                <div><div className="text-[12px] text-gray-400">交易时间</div><div className="mt-1 text-[14px] font-medium">交易日</div></div>
                <div><div className="text-[12px] text-gray-400">起购金额</div><div className="mt-1 text-[14px] font-medium">1元</div></div>
                <div><div className="text-[12px] text-gray-400">风险等级</div><div className="mt-1 text-[14px] font-medium">{product.riskLabel}</div></div>
              </div>
            </div>
            {holding && (
              <div className="rounded-2xl bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[14px] font-medium">{s.gold_holdings}</span>
                  <span className="text-[18px] font-semibold text-[#9C671A]">{holding.grams.toFixed(product.kind === 'fund' ? 2 : 3)} {unit}</span>
                </div>
                <div className="mt-1 text-[12px] text-gray-400">当前价值 ¥{money(holding.grams * product.price)}</div>
              </div>
            )}
          </div>
          <div className="sticky bottom-0 z-30 mt-auto flex items-center gap-3 border-t border-gray-100 bg-white p-3">
            {holding && (
              <button
                type="button"
                {...bindTap<HTMLButtonElement>('finance.gold.product.sell.open', { params: { productId: product.id } })}
                className="h-12 flex-1 rounded-full bg-[#FFF3DB] text-[16px] font-semibold text-[#9C671A]"
              >
                {s.stocks_sell}
              </button>
            )}
            <button
              type="button"
              {...bindTap<HTMLButtonElement>('finance.gold.product.buy.open', { params: { productId: product.id } })}
              className="h-12 flex-1 rounded-full bg-gradient-to-r from-[#B27A20] to-[#7C4E0A] text-[16px] font-semibold text-white"
            >
              {s.stocks_buy}
            </button>
          </div>
        </div>
      </Shell>
    );
  }

  if (mode === 'buy') {
    const product = ALIPAY_CONFIG.goldProducts.find(item => item.id === productId);
    if (!product) return <Shell title={s.gold_title}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    const parsed = Number.parseFloat(buyAmount) || 0;
    const estimatedGrams = parsed / product.price;
    const boundCard = bankCards.find(card => card.bound);
    const boundCardName = boundCard
      ? boundCard.bankName.replace(/\s*储蓄卡\s*$/, '').trim()
      : '';
    const paymentLabel = boundCard
      ? `${boundCardName}储蓄卡(${boundCard.last4})`
      : s.finance_mock_cash;
    const submitBuy = () => {
      const ok = buyGold(product.id, parsed);
      setMessage(ok ? s.finance_success : parsed > finance.cashBalance ? s.finance_insufficient : s.finance_invalid_amount);
      if (ok) {
        setBuyAmount('');
        setGoldBuyAgreed(false);
      }
    };
    return (
      <Shell title={product.kind === 'bank' ? s.gold_buy_bank_title : s.gold_buy}>
        <div className="flex flex-1 flex-col">
          <div className="flex-1 space-y-3 p-3">
            {product.kind === 'bank' && (
              <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3 text-[14px] text-[#9C671A]">
                <span>{s.gold_learn_banner}</span>
                <span className="text-gray-400">×</span>
              </div>
            )}
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full border-2 border-[#D71920] text-[20px] font-bold text-[#D71920]">
                  {product.provider.slice(0, 1)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[19px] font-semibold">{product.kind === 'bank' ? `${product.provider}黄金` : product.name}</span>
                    <span className="flex-shrink-0 rounded border border-gray-200 px-1.5 py-0.5 text-[10px] text-gray-400">交易中</span>
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-[22px] font-semibold text-[#9C671A]">{product.price.toFixed(product.kind === 'fund' ? 3 : 2)}</span>
                    <span className={`text-[13px] ${product.changePct >= 0 ? 'text-[#E83632]' : 'text-green-600'}`}>{product.changePct >= 0 ? '+' : ''}{product.changePct.toFixed(2)}%</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[19px] font-medium text-gray-900">买入金额</span>
                  <span className="inline-flex items-center gap-1 rounded border border-[#E7C67A] px-2 py-1 text-[11px] text-[#9C671A]"><IcShield size={12} />资金安全</span>
                </div>
                <span className="text-[14px] text-[#1677FF]">交易规则</span>
              </div>
              <div className="mt-5 flex items-center border-b border-gray-100 pb-3">
                <span className="mr-2 text-[30px] font-semibold">¥</span>
                <input
                  value={buyAmount}
                  onChange={event => setBuyAmount(event.target.value.replace(/[^\d.]/g, ''))}
                  inputMode="decimal"
                  placeholder="0.00"
                  className="min-w-0 flex-1 bg-transparent text-[38px] font-semibold outline-none placeholder:text-gray-300"
                />
                {buyAmount && <button type="button" onClick={() => setBuyAmount('')} className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-200 text-[18px] text-white">×</button>}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {[1088, 3000, 5000].map(value => (
                  <button key={value} type="button" onClick={() => setBuyAmount(String(value))} className="h-10 rounded-full border border-gray-300 text-[14px]">¥{value}</button>
                ))}
              </div>
              <div className="mt-4 text-[13px] text-gray-500">{s.gold_estimated_buy} {estimatedGrams.toFixed(4)}{product.kind === 'fund' ? '份' : '克'}，实际以交易确认为准</div>
              <div className="mt-4 rounded-xl bg-gray-50 p-4">
                <div className="text-[14px] font-medium text-gray-900">买入限时优惠费率 <span className="text-gray-400 line-through">0.50%</span> 0.00%</div>
                <div className="mt-2 text-[12px] leading-relaxed text-gray-500">{s.gold_bank_buy_note}</div>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">
              <span className="text-[17px] font-medium">付款方式</span>
              <span className="flex items-center gap-1.5 text-[15px]">{paymentLabel} <span className="text-gray-400">▾</span></span>
            </div>
            <button type="button" onClick={() => setGoldBuyAgreed(value => !value)} className="flex w-full items-start gap-3 rounded-xl bg-white p-3 text-left">
              <span className={`mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border-2 ${goldBuyAgreed ? 'border-[#1677FF] bg-[#1677FF] text-white' : 'border-gray-300'}`}>
                {goldBuyAgreed && <IcCheckCircle size={14} />}
              </span>
              <span className="text-[13px] leading-relaxed text-gray-500">{s.gold_bank_agreement}</span>
            </button>
            <Message text={message} />
          </div>
          <div className="sticky bottom-0 z-30 mt-auto border-t border-gray-100 bg-white p-3">
            <PrimaryButton
              disabled={!goldBuyAgreed || parsed <= 0}
              props={bindTap<HTMLButtonElement>(
                { kind: 'action', id: 'finance.gold.buy.submit' },
                { params: { productId: product.id }, onTrigger: submitBuy },
              )}
            >
              {s.gold_confirm_buy}
            </PrimaryButton>
          </div>
        </div>
      </Shell>
    );
  }

  if (mode === 'sell') {
    const product = ALIPAY_CONFIG.goldProducts.find(item => item.id === productId);
    if (!product) return <Shell title={s.gold_title}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    const holding = finance.goldHoldings.find(item => item.productId === product.id);
    const maxValue = holding ? holding.grams * product.price : 0;
    const estimated = Number.parseFloat(sellAmount) || 0;
    const submitSell = () => {
      const parsed = Number.parseFloat(sellAmount);
      const ok = Number.isFinite(parsed) && sellGold(product.id, parsed);
      setMessage(ok ? s.finance_success : s.finance_invalid_amount);
      if (ok) setSellAmount('');
    };
    return (
      <Shell title={s.gold_sell}>
        <div className="flex flex-1 flex-col">
          <div className="flex-1 space-y-3 p-3">
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[17px] font-semibold"><ProductName item={product} /></div>
                  <div className="mt-1 text-[12px] text-gray-400">{product.provider} · {product.unit}</div>
                </div>
                <div className="text-right">
                  <div className="text-[12px] text-gray-400">{s.gold_holdings}</div>
                  <div className="mt-1 text-[16px] font-semibold">{holding ? holding.grams.toFixed(product.kind === 'fund' ? 2 : 3) : 0} {product.kind === 'fund' ? '份' : '克'}</div>
                </div>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[16px] font-semibold">{s.gold_sell}</span>
                <span className="text-[12px] text-gray-400">当前价值 ¥{money(maxValue)}</span>
              </div>
              <div className="mt-4 flex items-center border-b border-gray-200 pb-3">
                <input
                  value={sellAmount}
                  onChange={event => setSellAmount(event.target.value.replace(/[^\d.]/g, ''))}
                  inputMode="decimal"
                  placeholder="0.00"
                  className="min-w-0 flex-1 bg-transparent text-[38px] font-semibold leading-none text-gray-900 outline-none"
                />
                <span className="ml-2 text-[22px] font-medium text-gray-400">元</span>
              </div>
              <div className="mt-4 grid grid-cols-4 gap-2">
                {[
                  ['1/4', 0.25],
                  ['1/3', 1 / 3],
                  ['1/2', 0.5],
                  [s.deposit_all_redeem, 1],
                ].map(([label, ratio]) => (
                  <button
                    key={String(label)}
                    type="button"
                    onClick={() => setSellAmount((maxValue * Number(ratio)).toFixed(2))}
                    className="h-10 rounded-full border border-gray-200 text-[14px] text-gray-600"
                  >
                    {String(label)}
                  </button>
                ))}
              </div>
              <div className="mt-5 rounded-xl bg-[#FFF7E6] px-3 py-3 text-[13px] text-[#7B4D00]">
                本次卖出约 {estimated / product.price > 0 ? (estimated / product.price).toFixed(product.kind === 'fund' ? 2 : 3) : '0'} {product.kind === 'fund' ? '份' : '克'}，预计到账 {estimated.toFixed(2)}元
              </div>
              <div className="mt-3 rounded-xl bg-gray-50 p-4">
                <div className="flex justify-between text-[14px] font-medium"><span>预估卖出手续费</span><span>0.00元</span></div>
                <div className="mt-2 text-[12px] text-gray-500">卖出费率：0.00%，预计实时到账至模拟可用资金。</div>
              </div>
              <Message text={message} />
            </div>
          </div>
          <div className="sticky bottom-0 z-30 mt-auto border-t border-gray-100 bg-white p-3">
            <PrimaryButton
              tone="gold"
              disabled={!holding}
              props={bindTap<HTMLButtonElement>(
                { kind: 'action', id: 'finance.gold.sell.submit' },
                { params: { productId: product.id }, onTrigger: submitSell },
              )}
            >
              {s.gold_confirm_sell}
            </PrimaryButton>
          </div>
        </div>
      </Shell>
    );
  }

  const tab = searchParams.get('tab') ?? 'gold';
  const products = ALIPAY_CONFIG.goldProducts.filter(item =>
    tab === 'fund' ? item.kind === 'fund' : tab === 'bank' ? item.kind === 'bank' : true,
  );
  const tabs = [
    { key: 'gold', label: s.gold_section, icon: <IcCoins size={20} />, props: bindTap<HTMLButtonElement>('finance.gold.tab.market') },
    { key: 'bank', label: s.gold_bank, icon: <IcBank size={20} />, props: bindTap<HTMLButtonElement>('finance.gold.tab.bank') },
    { key: 'fund', label: s.gold_fund, icon: <IcTrend size={20} />, props: bindTap<HTMLButtonElement>('finance.gold.tab.fund') },
  ];
  const quote = ALIPAY_CONFIG.goldProducts[0];
  return (
    <Shell title={tab === 'bank' ? s.gold_bank : tab === 'fund' ? s.gold_fund : s.gold_title}>
      <div className="p-3">
        {tab === 'gold' && (
          <div className="mb-3 rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[16px] font-semibold">{s.gold_today_price}</span>
              <span className="text-[12px] text-[#9C671A]">AU9999 · 交易中</span>
            </div>
            <div className="mt-4 text-[40px] font-semibold leading-none text-gray-900">{quote.price.toFixed(2)}</div>
            <div className="mt-2 text-[13px] text-[#E83632]">{pct(quote.changePct)} · 单位：元/克</div>
            <div className="mt-5 h-28 rounded-xl bg-gradient-to-b from-[#FFF4D9] to-white p-3">
              <svg viewBox="0 0 300 80" className="h-full w-full" preserveAspectRatio="none">
                <path d="M0 55 L30 48 L55 58 L85 32 L110 45 L140 25 L170 38 L205 16 L240 30 L270 20 L300 36" fill="none" stroke="#C99132" strokeWidth="3" />
              </svg>
            </div>
          </div>
        )}
        {tab === 'bank' && (
          <div className="mb-3 rounded-2xl bg-gradient-to-b from-[#FFF1CC] to-[#FFF9EA] p-4 text-center">
            <div className="text-[24px] font-semibold tracking-[0.22em] text-gray-900">795.06</div>
            <div className="mt-1 text-[12px] text-gray-500">元/克 · 浙商银行黄金最新金价</div>
          </div>
        )}
        {tab === 'fund' && (
          <div className="mb-3 rounded-2xl bg-white p-4 text-[13px] leading-relaxed text-gray-600">
            黄金基金跟踪AU9999金价，1元起购、灵活申赎。非保本保收益产品，投资有风险。
          </div>
        )}
        <div className="space-y-3">
          {products.map(product => (
            <button
              key={product.id}
              type="button"
              {...bindTap<HTMLButtonElement>('finance.gold.product.open', { params: { productId: product.id } })}
              className="block w-full rounded-2xl bg-white p-4 text-left shadow-sm active:bg-[#FFFBF0]"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[16px] font-semibold"><ProductName item={product} /></div>
                  <div className="mt-1 text-[12px] text-gray-400">{product.provider} · {product.riskLabel}</div>
                </div>
                <IcNavForward size={16} className="text-gray-300" />
              </div>
              <div className="mt-4 flex items-end justify-between">
                <span className="text-[24px] font-semibold text-[#9C671A]">{product.price.toFixed(product.kind === 'fund' ? 3 : 2)}</span>
                <span className={product.changePct >= 0 ? 'text-[13px] text-[#E83632]' : 'text-[13px] text-green-600'}>{pct(product.changePct)}</span>
              </div>
            </button>
          ))}
        </div>
        {tab === 'gold' && (
          <div className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[16px] font-semibold">{s.gold_auto_invest}</span>
              <span className="text-[12px] text-gray-400">{finance.goldAutoInvestPlans.length} 个计划</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <select
                value={autoProductId}
                onChange={event => setAutoProductId(event.target.value)}
                className="rounded-lg border border-gray-200 bg-white px-2 py-2 text-[12px] outline-none"
              >
                {ALIPAY_CONFIG.goldProducts.map(product => (
                  <option key={product.id} value={product.id}>{product.name}</option>
                ))}
              </select>
              <select
                value={autoFrequency}
                onChange={event => setAutoFrequency(event.target.value as 'daily' | 'weekly' | 'monthly')}
                className="rounded-lg border border-gray-200 bg-white px-2 py-2 text-[12px] outline-none"
              >
                <option value="daily">{s.gold_auto_invest_daily}</option>
                <option value="weekly">{s.gold_auto_invest_weekly}</option>
                <option value="monthly">{s.gold_auto_invest_monthly}</option>
              </select>
            </div>
            <div className="mt-2 flex gap-2">
              <input
                value={autoAmount}
                onChange={event => setAutoAmount(event.target.value.replace(/[^\d.]/g, ''))}
                inputMode="decimal"
                className="min-w-0 flex-1 rounded-lg border border-gray-200 px-3 py-2 text-[14px] outline-none"
                placeholder="100"
              />
              <button
                type="button"
                {...bindTap<HTMLButtonElement>(
                  { kind: 'action', id: 'finance.gold.autoInvest.submit' },
                  {
                    onTrigger: () => {
                      const parsed = Number.parseFloat(autoAmount);
                      const ok = Number.isFinite(parsed) && createGoldAutoInvest(autoProductId, parsed, autoFrequency);
                      setMessage(ok ? s.finance_success : s.finance_invalid_amount);
                    },
                  },
                )}
                className="flex-shrink-0 rounded-lg bg-[#9C671A] px-4 text-[13px] font-medium text-white"
              >
                {s.gold_auto_invest_new}
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {finance.goldAutoInvestPlans.map(plan => {
                const product = ALIPAY_CONFIG.goldProducts.find(item => item.id === plan.productId);
                if (!product) return null;
                return (
                  <div key={plan.id} className="rounded-xl bg-[#FFF8E9] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-[14px] font-medium"><ProductName item={product} /></div>
                        <div className="mt-1 text-[12px] text-gray-500">
                          ¥{money(plan.amount)} · {
                            plan.frequency === 'daily'
                              ? s.gold_auto_invest_daily
                              : plan.frequency === 'weekly'
                                ? s.gold_auto_invest_weekly
                                : s.gold_auto_invest_monthly
                          } · {plan.enabled ? s.gold_auto_invest_enabled : s.gold_auto_invest_paused}
                        </div>
                      </div>
                      <button
                        type="button"
                        {...bindTap<HTMLButtonElement>(
                          { kind: 'action', id: 'finance.gold.autoInvest.toggle' },
                          {
                            params: { planId: plan.id },
                            onTrigger: () => toggleGoldAutoInvest(plan.id),
                          },
                        )}
                        className="rounded-full border border-[#C99132] px-3 py-1.5 text-[12px] text-[#9C671A]"
                      >
                        {plan.enabled ? s.gold_auto_invest_paused : s.gold_auto_invest_enabled}
                      </button>
                    </div>
                    <button
                      type="button"
                      {...bindTap<HTMLButtonElement>(
                        { kind: 'action', id: 'finance.gold.autoInvest.execute.submit' },
                        {
                          params: { planId: plan.id },
                          onTrigger: () => {
                            const ok = executeGoldAutoInvest(plan.id);
                            setMessage(ok ? s.finance_success : s.finance_invalid_amount);
                          },
                        },
                      )}
                      disabled={!plan.enabled}
                      className={`mt-2 h-8 w-full rounded-full text-[12px] font-medium ${
                        plan.enabled ? 'bg-[#9C671A] text-white' : 'bg-gray-200 text-gray-400'
                      }`}
                    >
                      {s.gold_auto_invest_execute}
                    </button>
                  </div>
                );
              })}
            </div>
            <Message text={message} />
          </div>
        )}
        {finance.goldHoldings.length > 0 && (
          <div className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
            <div className="mb-3 text-[16px] font-semibold">{s.gold_holdings}</div>
            {finance.goldHoldings.map(item => {
              const product = ALIPAY_CONFIG.goldProducts.find(p => p.id === item.productId);
              if (!product) return null;
              const value = item.grams * product.price;
              return (
                <button
                  key={item.productId}
                  type="button"
                  {...bindTap<HTMLButtonElement>('finance.gold.holding.open', { params: { productId: product.id } })}
                  className="flex w-full items-center justify-between border-t border-gray-100 py-3 text-left first:border-t-0 active:bg-gray-50"
                >
                  <div>
                    <div className="text-[13px] font-medium">{product.name}</div>
                    <div className="mt-1 text-[11px] text-gray-400">{item.grams.toFixed(product.kind === 'fund' ? 2 : 3)} {product.kind === 'fund' ? '份' : '克'}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[14px] font-semibold">¥{money(value)}</span>
                    <IcNavForward size={14} className="text-gray-300" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
        {finance.goldRecords.length > 0 && (
          <div className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
            <div className="mb-3 text-[16px] font-semibold">{s.trade_records}</div>
            {finance.goldRecords.slice(0, 6).map(record => {
              const product = ALIPAY_CONFIG.goldProducts.find(item => item.id === record.productId);
              return (
                <div key={record.id} className="flex items-center justify-between border-t border-gray-100 py-3 text-[13px] first:border-t-0">
                  <div>
                    <div className="font-medium">{product?.name ?? record.productId}</div>
                    <div className="mt-1 text-[11px] text-gray-400">{formatDateTime(record.timestamp)}</div>
                  </div>
                  <div className="text-right">
                    <div className={record.side === 'buy' ? 'font-medium text-gray-900' : 'font-medium text-[#E83632]'}>
                      {record.side === 'buy' ? '-' : '+'}¥{money(record.amount)}
                    </div>
                    <div className="mt-1 text-[11px] text-gray-400">{record.grams.toFixed(3)}{product?.kind === 'fund' ? '份' : '克'}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <BottomTabs tabs={tabs.map(item => ({ ...item, active: item.key === tab }))} />
    </Shell>
  );
}

// ── Stocks ──────────────────────────────────────────────────────────

function StockQuote({ stock }: { stock: StockInstrument }) {
  const change = stock.price - stock.previousClose;
  const changePct = (change / stock.previousClose) * 100;
  const color = change >= 0 ? 'text-[#E83632]' : 'text-green-600';
  return (
    <span className={`text-[13px] font-medium ${color}`}>{change >= 0 ? '+' : ''}{change.toFixed(2)} {pct(changePct)}</span>
  );
}

function StocksView({ mode }: { mode: FinanceMode }) {
  const s = useAlipayStrings();
  const isEnglish = useLocale() === 'en';
  const { bindTap } = useAlipayGestures();
  const [searchParams] = useSearchParams();
  const { stockId } = useParams<{ stockId: string }>();
  const finance = useAlipayStore(state => state.finance);
  const openStockAccountMock = useAlipayStore(state => state.openStockAccountMock);
  const toggleStockWatchlist = useAlipayStore(state => state.toggleStockWatchlist);
  const placeStockOrder = useAlipayStore(state => state.placeStockOrder);
  const cancelStockOrder = useAlipayStore(state => state.cancelStockOrder);
  const fillStockOrder = useAlipayStore(state => state.fillStockOrder);
  const [price, setPrice] = React.useState('');
  const [quantity, setQuantity] = React.useState('100');
  const [message, setMessage] = React.useState('');

  if (mode === 'product') {
    const stock = ALIPAY_CONFIG.stockInstruments.find(item => item.id === stockId);
    if (!stock) return <Shell title={s.stocks_title}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    const watched = finance.stockWatchlist.includes(stock.id);
    return (
      <Shell title={`${stock.name} ${stock.symbol}`}>
        <div className="p-4">
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex items-end justify-between">
              <div>
                <div className={`text-[34px] font-semibold ${stock.price >= stock.previousClose ? 'text-[#E83632]' : 'text-green-600'}`}>
                  {stock.price.toFixed(2)}
                </div>
                <StockQuote stock={stock} />
              </div>
              <button
                type="button"
                {...bindTap<HTMLButtonElement>(
                  { kind: 'action', id: 'finance.stocks.watchlist.toggle' },
                  { params: { stockId: stock.id }, onTrigger: () => toggleStockWatchlist(stock.id) },
                )}
                className={`rounded-full px-4 py-2 text-[13px] ${watched ? 'bg-blue-50 text-[#1677FF]' : 'border border-[#1677FF] text-[#1677FF]'}`}
              >
                {watched ? '已自选' : '加自选'}
              </button>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[12px] text-gray-500">
              <div><div>最高</div><div className="mt-1 text-gray-900">{Math.max(stock.price, stock.previousClose).toFixed(2)}</div></div>
              <div><div>最低</div><div className="mt-1 text-gray-900">{Math.min(stock.price, stock.previousClose).toFixed(2)}</div></div>
              <div><div>昨收</div><div className="mt-1 text-gray-900">{stock.previousClose.toFixed(2)}</div></div>
            </div>
            <div className="mt-5 h-56 rounded-xl bg-gradient-to-b from-[#F8FBFF] to-white p-3">
              <svg viewBox="0 0 320 180" className="h-full w-full" preserveAspectRatio="none">
                <path d="M0 145 L25 132 L45 150 L68 93 L92 114 L118 70 L142 98 L166 52 L192 82 L218 41 L244 70 L270 55 L292 63 L320 24" fill="none" stroke={stock.price >= stock.previousClose ? '#E83632' : '#16A36A'} strokeWidth="3" />
              </svg>
            </div>
            <div className="mt-3 flex items-center justify-between text-[12px] text-gray-500">
              <span>{stock.sector}</span>
              <span>{isEnglish ? stock.sectorEn : stock.sector} · {stock.market}</span>
            </div>
          </div>
          {!stock.isIndex && (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <PrimaryButton tone="red" props={bindTap<HTMLButtonElement>('finance.stocks.buy.open', { params: { stockId: stock.id } })}>{s.stocks_buy}</PrimaryButton>
              <PrimaryButton tone="blue" props={bindTap<HTMLButtonElement>('finance.stocks.sell.open', { params: { stockId: stock.id } })}>{s.stocks_sell}</PrimaryButton>
            </div>
          )}
        </div>
      </Shell>
    );
  }

  if (mode === 'buy' || mode === 'sell') {
    const stock = ALIPAY_CONFIG.stockInstruments.find(item => item.id === stockId);
    if (!stock) return <Shell title={s.stocks_title}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    const side = mode;
    const account = finance.stockAccount;
    const position = account.positions.find(item => item.stockId === stock.id);
    const submit = () => {
      const parsedPrice = Number.parseFloat(price || String(stock.price));
      const parsedQty = Number.parseInt(quantity, 10);
      const ok = placeStockOrder({ stockId: stock.id, side, price: parsedPrice, quantity: parsedQty });
      setMessage(ok ? s.stocks_order_success : !account.opened ? s.stocks_account_required : s.finance_invalid_amount);
    };
    return (
      <Shell title={`${side === 'buy' ? s.stocks_buy : s.stocks_sell} ${stock.name}`}>
        <div className="space-y-3 p-4">
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex justify-between"><span className="text-[14px]">{stock.name}</span><span className="text-[20px] font-semibold text-[#E83632]">{stock.price.toFixed(2)}</span></div>
            <div className="mt-2 text-[12px] text-gray-400">{stock.symbol} · {side === 'buy' ? s.stocks_buy : s.stocks_sell}</div>
          </div>
          {!account.opened ? (
            <div className="rounded-2xl bg-white p-5 text-center shadow-sm">
              <div className="text-[15px] font-semibold">{s.stocks_account_required}</div>
              <p className="mt-2 text-[12px] text-gray-500">{s.stocks_open_hint}</p>
              <div className="mt-4">
                <PrimaryButton props={bindTap<HTMLButtonElement>('finance.stocks.account.open')}>{s.stocks_open_mock}</PrimaryButton>
              </div>
            </div>
          ) : (
            <>
              <div className="rounded-xl bg-white p-4">
                <label className="text-[13px] text-gray-500">{s.stocks_price}</label>
                <input value={price} onChange={e => setPrice(e.target.value.replace(/[^\d.]/g, ''))} placeholder={stock.price.toFixed(2)} className="mt-2 w-full border-b border-gray-100 pb-2 text-[24px] font-semibold outline-none" />
                <label className="mt-4 block text-[13px] text-gray-500">{s.stocks_quantity}</label>
                <input value={quantity} onChange={e => setQuantity(e.target.value.replace(/\D/g, ''))} className="mt-2 w-full border-b border-gray-100 pb-2 text-[24px] font-semibold outline-none" />
              </div>
              <div className="rounded-xl bg-white px-4 py-3 text-[13px] text-gray-500">
                <div className="flex justify-between"><span>{s.stocks_available_cash}</span><span className="font-medium text-gray-900">¥{money(account.availableCash)}</span></div>
                {side === 'sell' && <div className="mt-2 flex justify-between"><span>可卖数量</span><span>{position?.availableQuantity ?? 0} 股</span></div>}
              </div>
              <Message text={message} />
              <PrimaryButton
                tone={side === 'buy' ? 'red' : 'blue'}
                props={bindTap<HTMLButtonElement>(
                  { kind: 'action', id: side === 'buy' ? 'finance.stocks.buy.submit' : 'finance.stocks.sell.submit' },
                  { params: { stockId: stock.id }, onTrigger: submit },
                )}
              >
                {s.stocks_place_order}
              </PrimaryButton>
            </>
          )}
        </div>
      </Shell>
    );
  }

  const tab = searchParams.get('tab') ?? 'discover';
  const account = finance.stockAccount;
  const tabs = [
    { key: 'discover', label: s.stocks_discover, icon: <IcChart size={20} />, props: bindTap<HTMLButtonElement>('finance.stocks.tab.discover') },
    { key: 'watchlist', label: s.stocks_watchlist, icon: <IcNavForward size={20} />, props: bindTap<HTMLButtonElement>('finance.stocks.tab.watchlist') },
    { key: 'market', label: s.stocks_market, icon: <IcTrend size={20} />, props: bindTap<HTMLButtonElement>('finance.stocks.tab.market') },
    { key: 'account', label: s.stocks_account, icon: <IcBank size={20} />, props: bindTap<HTMLButtonElement>('finance.stocks.tab.account') },
  ];
  const visibleStocks = tab === 'watchlist'
    ? ALIPAY_CONFIG.stockInstruments.filter(item => finance.stockWatchlist.includes(item.id))
    : ALIPAY_CONFIG.stockInstruments;

  const renderStockRow = (stock: StockInstrument) => {
    const change = stock.price - stock.previousClose;
    return (
      <button
        key={stock.id}
        type="button"
        {...bindTap<HTMLButtonElement>('finance.stocks.detail.open', { params: { stockId: stock.id } })}
        className="flex w-full items-center justify-between border-b border-gray-100 px-4 py-3 text-left last:border-b-0 active:bg-gray-50"
      >
        <div>
          <div className="text-[15px] font-medium text-gray-900">{isEnglish ? stock.nameEn : stock.name}</div>
          <div className="mt-0.5 text-[11px] text-gray-400">{stock.symbol}</div>
        </div>
        <div className="text-right">
          <div className={`text-[16px] font-semibold ${change >= 0 ? 'text-[#E83632]' : 'text-green-600'}`}>{stock.price.toFixed(2)}</div>
          <StockQuote stock={stock} />
        </div>
      </button>
    );
  };

  return (
    <Shell title={s.stocks_title}>
      <div className={tab === 'discover' ? 'bg-gradient-to-b from-[#FFE0E4] to-[#F5F6F8] px-3 pb-4 pt-4' : 'p-3'}>
        {tab === 'discover' && (
          <>
            <div className="rounded-2xl bg-white/90 p-4 shadow-sm">
              <div className="text-[12px] text-gray-500">3分钟快速开户，行情来了不错过</div>
              <div className="mt-2 flex items-center justify-between">
                <div className="text-[24px] font-semibold text-gray-900">极速开户，把握机会</div>
                <button type="button" {...bindTap<HTMLButtonElement>('finance.stocks.account.open')} className="rounded-full bg-[#E83632] px-4 py-2 text-[13px] text-white">立即开户</button>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-3 rounded-2xl bg-white p-4 shadow-sm">
              {[
                { label: '热门股票', icon: IcTrend, props: bindTap<HTMLButtonElement>('finance.stocks.tab.market') },
                { label: '股票自选', icon: IcChart, props: bindTap<HTMLButtonElement>('finance.stocks.tab.watchlist') },
                { label: '证券账户', icon: IcBank, props: bindTap<HTMLButtonElement>('finance.stocks.tab.account') },
              ].map(item => {
                const Icon = item.icon;
                return (
                <button
                  key={item.label}
                  type="button"
                  {...item.props}
                  className="flex flex-col items-center gap-2 text-[12px] text-gray-700"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-[#E83632]"><Icon size={23} /></span>
                  {item.label}
                </button>
                );
              })}
            </div>
          </>
        )}
        {tab === 'discover' && (
          <div className="mt-3 rounded-2xl bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between"><span className="text-[17px] font-semibold">A股市场</span><span className="text-[12px] text-gray-400">盘中休市</span></div>
            <div className="grid grid-cols-3 gap-2">
              {ALIPAY_CONFIG.stockInstruments.filter(item => item.isIndex).map(stock => (
                <button key={stock.id} type="button" {...bindTap<HTMLButtonElement>('finance.stocks.detail.open', { params: { stockId: stock.id } })} className="text-left">
                  <div className="text-[12px] text-gray-500">{stock.name}</div>
                  <div className={`mt-1 text-[16px] font-semibold ${stock.price >= stock.previousClose ? 'text-[#E83632]' : 'text-green-600'}`}>{stock.price.toFixed(2)}</div>
                  <StockQuote stock={stock} />
                </button>
              ))}
            </div>
          </div>
        )}
        {tab === 'market' && (
          <div className="mb-5 overflow-hidden rounded-2xl bg-white shadow-sm">
            <div className="flex items-center justify-between p-3"><span className="text-[16px] font-semibold">沪深京</span><span className="text-[12px] text-gray-400">涨跌幅排序</span></div>
            {visibleStocks.map(renderStockRow)}
          </div>
        )}
        {tab === 'watchlist' && (
          <>
            <div className="mb-3 rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[16px] font-semibold">股票自选</div>
              <div className="mt-1 text-[12px] text-gray-400">点击自选股票进入行情详情</div>
            </div>
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
              {visibleStocks.map(renderStockRow)}
              {visibleStocks.length === 0 && <EmptyState text={s.deposit_no_records} />}
            </div>
          </>
        )}
        {tab === 'account' && (
          account.opened ? (
            <div className="space-y-3">
              <div className="rounded-2xl bg-gradient-to-br from-[#E83632] to-[#FF754D] p-4 text-white shadow-sm">
                <div className="text-[13px] text-white/80">{s.stocks_available_cash}</div>
                <div className="mt-1 text-[32px] font-semibold">¥{money(account.availableCash)}</div>
                <div className="mt-2 text-[12px] text-white/80">{s.stocks_frozen_cash} ¥{money(account.frozenCash)}</div>
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-sm">
                <div className="mb-3 text-[16px] font-semibold">{s.stocks_positions}</div>
                {account.positions.length === 0 ? <div className="py-5 text-center text-[13px] text-gray-400">暂无持仓</div> : account.positions.map(position => {
                  const stock = ALIPAY_CONFIG.stockInstruments.find(item => item.id === position.stockId);
                  if (!stock) return null;
                  return (
                    <div key={position.stockId} className="flex items-center justify-between border-t border-gray-100 py-3 text-[13px] first:border-t-0">
                      <div><div className="font-medium">{stock.name}</div><div className="mt-1 text-[11px] text-gray-400">成本 {position.averageCost.toFixed(2)}</div></div>
                      <div className="text-right"><div>{position.quantity} 股</div><div className="mt-1 text-[11px] text-gray-400">可卖 {position.availableQuantity}</div></div>
                    </div>
                  );
                })}
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-sm">
                <div className="mb-3 text-[16px] font-semibold">{s.stocks_orders}</div>
                {finance.stockOrders.length === 0 ? <div className="py-5 text-center text-[13px] text-gray-400">{s.deposit_no_records}</div> : finance.stockOrders.slice(0, 8).map(order => {
                  const stock = ALIPAY_CONFIG.stockInstruments.find(item => item.id === order.stockId);
                  return (
                    <div key={order.id} className="border-t border-gray-100 py-3 first:border-t-0">
                      <div className="flex justify-between text-[13px]">
                        <span>{stock?.name} · {order.side === 'buy' ? s.stocks_buy : s.stocks_sell}</span>
                        <span className={order.status === 'pending' ? 'text-orange-500' : order.status === 'filled' ? 'text-green-600' : 'text-gray-400'}>
                          {order.status === 'pending' ? s.stocks_pending : order.status === 'filled' ? s.stocks_filled : s.stocks_cancelled}
                        </span>
                      </div>
                      <div className="mt-1 text-[12px] text-gray-400">{order.price.toFixed(2)} × {order.quantity} 股</div>
                      {order.status === 'pending' && (
                        <div className="mt-2 flex gap-2">
                          <button
                            type="button"
                            {...bindTap<HTMLButtonElement>(
                              { kind: 'action', id: 'finance.stocks.order.cancel.submit' },
                              { params: { orderId: order.id }, onTrigger: () => cancelStockOrder(order.id) },
                            )}
                            className="h-8 rounded-full border border-gray-200 px-3 text-[12px] text-gray-600"
                          >
                            {s.stocks_cancel_order}
                          </button>
                          <button
                            type="button"
                            {...bindTap<HTMLButtonElement>(
                              { kind: 'action', id: 'finance.stocks.order.fill.submit' },
                              { params: { orderId: order.id }, onTrigger: () => fillStockOrder(order.id) },
                            )}
                            className="h-8 rounded-full bg-[#1677FF] px-3 text-[12px] text-white"
                          >
                            {s.stocks_mock_fill}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-sm">
                <div className="mb-3 text-[16px] font-semibold">{s.funds_flow}</div>
                {finance.stockOrders.filter(order => order.status === 'filled').length === 0 ? (
                  <div className="py-5 text-center text-[13px] text-gray-400">{s.deposit_no_records}</div>
                ) : finance.stockOrders.filter(order => order.status === 'filled').slice(0, 6).map(order => {
                  const stock = ALIPAY_CONFIG.stockInstruments.find(item => item.id === order.stockId);
                  const amount = order.price * order.quantity;
                  return (
                    <div key={`flow_${order.id}`} className="flex items-center justify-between border-t border-gray-100 py-3 text-[13px] first:border-t-0">
                      <div>
                        <div className="font-medium">{stock?.name}</div>
                        <div className="mt-1 text-[11px] text-gray-400">{s.stocks_filled} · {formatDateTime(order.filledAt ?? order.createdAt)}</div>
                      </div>
                      <div className={`font-semibold ${order.side === 'buy' ? 'text-gray-900' : 'text-[#E83632]'}`}>
                        {order.side === 'buy' ? '-' : '+'}¥{money(amount)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white p-6 text-center shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-[#E83632]"><IcTrend size={30} /></div>
              <div className="mt-4 text-[19px] font-semibold">{s.stocks_open_mock}</div>
              <p className="mt-2 text-[13px] text-gray-500">{s.stocks_open_hint}</p>
              <div className="mt-5">
                <PrimaryButton
                  tone="red"
                  props={bindTap<HTMLButtonElement>(
                    { kind: 'action', id: 'finance.stocks.account.mock.submit' },
                    { onTrigger: openStockAccountMock },
                  )}
                >
                  {s.stocks_open_mock}
                </PrimaryButton>
              </div>
            </div>
          )
        )}
      </div>
      <BottomTabs tabs={tabs.map(item => ({ ...item, active: item.key === tab }))} />
    </Shell>
  );
}

// ── Insurance ───────────────────────────────────────────────────────

function InsuranceView({ mode }: { mode: FinanceMode }) {
  const s = useAlipayStrings();
  const isEnglish = useLocale() === 'en';
  const { bindTap, go } = useAlipayGestures();
  const [searchParams] = useSearchParams();
  const { productId, policyId } = useParams<{ productId: string; policyId: string }>();
  const finance = useAlipayStore(state => state.finance);
  const userInfo = useAlipayStore(state => state.userInfo);
  const buyInsurancePolicy = useAlipayStore(state => state.buyInsurancePolicy);
  const renewInsurancePolicy = useAlipayStore(state => state.renewInsurancePolicy);
  const surrenderInsurancePolicy = useAlipayStore(state => state.surrenderInsurancePolicy);
  const submitInsuranceClaim = useAlipayStore(state => state.submitInsuranceClaim);
  const advanceInsuranceClaim = useAlipayStore(state => state.advanceInsuranceClaim);
  const [message, setMessage] = React.useState('');
  const [claimAmount, setClaimAmount] = React.useState('500');
  const [claimApplicant, setClaimApplicant] = React.useState('');
  const [claimPhone, setClaimPhone] = React.useState('');
  const [claimReason, setClaimReason] = React.useState('');
  const [claimDocuments, setClaimDocuments] = React.useState<string[]>([]);
  const [renewPaymentMode, setRenewPaymentMode] = React.useState<'annual' | 'installment'>('annual');
  const [renewContinueCover, setRenewContinueCover] = React.useState(true);

  if (mode === 'renew') {
    const policy = finance.insurancePolicies.find(item => item.id === policyId);
    const product = policy
      ? ALIPAY_CONFIG.insuranceProducts.find(item => item.id === policy.productId)
      : undefined;
    if (!policy || !product) {
      return <Shell title={s.insurance_renew_title}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    }
    const annualPremium = product.renewalPremium ?? (product.premium || policy.premium);
    const displayPremium = renewPaymentMode === 'installment'
      ? Math.round((annualPremium / 12) * 100) / 100
      : annualPremium;
    const submitRenew = () => {
      const ok = renewInsurancePolicy(policy.id, renewPaymentMode, renewContinueCover);
      if (ok) {
        setMessage(s.finance_success);
        go('finance.insurance.renew.done');
      } else {
        setMessage(s.finance_insufficient);
      }
    };
    return (
      <Shell title={s.insurance_renew_title}>
        <div className="flex flex-1 flex-col">
          <div className="flex-1 space-y-3 p-3">
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[18px] font-medium text-gray-900">{s.insurance_renew_confirm_info}</div>
              <div className="mt-4 rounded-xl bg-gray-50 p-3">
                <div className="text-[15px] font-semibold"><ProductName item={product} /></div>
                <div className="mt-1 text-[12px] text-gray-400">被保险人：{policy.insuredName} · 保单号 {policy.policyNo}</div>
                <div className="mt-2 text-[12px] text-gray-500">保障额度 ¥{money(policy.coverage)} · 已续保 {policy.renewalCount} 次</div>
              </div>
              <div className="mt-5 text-[17px] font-medium">{s.insurance_payment_method}</div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRenewPaymentMode('annual')}
                  className={`relative rounded-lg px-2 py-3 text-center ${renewPaymentMode === 'annual' ? 'bg-[#EAF3FF] text-[#1677FF]' : 'bg-gray-100 text-gray-800'}`}
                >
                  <div className="text-[16px] font-medium">{s.insurance_annual_payment}</div>
                  <div className="mt-1 text-[12px] opacity-75">{s.insurance_annual_payment_desc}</div>
                  {renewPaymentMode === 'annual' && <span className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-tl-lg bg-[#1677FF] text-[11px] text-white">✓</span>}
                </button>
                <button
                  type="button"
                  onClick={() => setRenewPaymentMode('installment')}
                  className={`relative rounded-lg px-2 py-3 text-center ${renewPaymentMode === 'installment' ? 'bg-[#EAF3FF] text-[#1677FF]' : 'bg-gray-100 text-gray-800'}`}
                >
                  <div className="text-[16px] font-medium">{s.insurance_installment_payment}</div>
                  <div className="mt-1 text-[12px] opacity-75">{s.insurance_installment_payment_desc}</div>
                  {renewPaymentMode === 'installment' && <span className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-tl-lg bg-[#1677FF] text-[11px] text-white">✓</span>}
                </button>
              </div>
              <div className="mt-6 flex items-center gap-2">
                <span className="text-[17px] font-medium">{s.insurance_continue_cover}</span>
                <span className="rounded bg-orange-500 px-2 py-1 text-[11px] text-white">{s.insurance_recommended}</span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRenewContinueCover(true)}
                  className={`relative rounded-lg py-3 text-[16px] ${renewContinueCover ? 'bg-[#EAF3FF] font-medium text-[#1677FF]' : 'bg-gray-100 text-gray-700'}`}
                >
                  {s.insurance_enable_now}
                  {renewContinueCover && <span className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-tl-lg bg-[#1677FF] text-[11px] text-white">✓</span>}
                </button>
                <button
                  type="button"
                  onClick={() => setRenewContinueCover(false)}
                  className={`relative rounded-lg py-3 text-[16px] ${!renewContinueCover ? 'bg-[#EAF3FF] font-medium text-[#1677FF]' : 'bg-gray-100 text-gray-700'}`}
                >
                  {s.insurance_disable_now}
                  {!renewContinueCover && <span className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-tl-lg bg-[#1677FF] text-[11px] text-white">✓</span>}
                </button>
              </div>
              {!renewContinueCover && (
                <div className="mt-4 text-[13px] leading-relaxed text-gray-600">
                  <div className="font-medium">{s.insurance_break_warning_title}</div>
                  <div className="mt-2">· {s.insurance_break_warning_1}</div>
                  <div className="mt-2">· {s.insurance_break_warning_2}</div>
                  <div className="mt-2">· {s.insurance_break_warning_3}</div>
                </div>
              )}
            </div>
            <div className="rounded-2xl bg-white p-4 text-center shadow-sm">
              <div className="text-[16px] font-medium">{s.insurance_renew_platform}</div>
              <div className="mt-1 text-[12px] text-gray-400">本平台由蚂蚁保保险代理有限公司管理并运营</div>
            </div>
            <div className="rounded-xl bg-white p-3 text-[12px] leading-relaxed text-gray-500">
              {s.insurance_renew_read}
            </div>
            <Message text={message} />
          </div>
          <div className="sticky bottom-0 z-30 mt-auto flex items-center gap-3 border-t border-gray-100 bg-white p-3">
            <div className="flex-shrink-0">
              <div className="text-[22px] font-semibold text-orange-600">¥{money(displayPremium)}</div>
              <div className="text-[10px] text-gray-400">{renewPaymentMode === 'installment' ? '/月' : '/年'}</div>
            </div>
            <button
              type="button"
              {...bindTap<HTMLButtonElement>(
                { kind: 'action', id: 'finance.insurance.policy.renew.submit' },
                { params: { policyId: policy.id }, onTrigger: submitRenew },
              )}
              className="h-12 flex-1 rounded-full bg-[#1677FF] text-[16px] font-semibold text-white"
            >
              {s.insurance_agree_renew}
            </button>
          </div>
        </div>
      </Shell>
    );
  }

  if (mode === 'claim') {
    const policy = finance.insurancePolicies.find(item => item.id === policyId);
    const product = policy
      ? ALIPAY_CONFIG.insuranceProducts.find(item => item.id === policy.productId)
      : undefined;
    if (!policy || !product) {
      return <Shell title={s.claim_form_title}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    }
    const uploadItems = [
      s.claim_image_id,
      s.claim_image_invoice,
      s.claim_image_diagnosis,
      s.claim_image_detail,
    ];
    const toggleDocument = (name: string) => {
      setClaimDocuments(prev => prev.includes(name) ? prev.filter(item => item !== name) : [...prev, name]);
    };
    const submitClaim = () => {
      const parsed = Number.parseFloat(claimAmount);
      const insuredName = claimApplicant.trim() || userInfo.name || '本人';
      const contactPhone = claimPhone.trim() || userInfo.phone || '';
      if (!claimReason.trim() || !Number.isFinite(parsed) || parsed <= 0 || claimDocuments.length === 0) {
        setMessage(s.claim_required);
        return;
      }
      const ok = submitInsuranceClaim(policy.id, parsed, {
        reason: claimReason,
        insuredName,
        contactPhone,
        documents: claimDocuments,
      });
      if (ok) {
        setMessage(s.finance_success);
        go('finance.insurance.claim.done');
      } else {
        setMessage(s.finance_invalid_amount);
      }
    };
    return (
      <Shell title={s.claim_form_title}>
        <div className="flex flex-1 flex-col">
          <div className="flex-1 space-y-3 p-3">
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[12px] text-gray-400">{s.claim_policy_info}</div>
              <div className="mt-2 text-[17px] font-semibold"><ProductName item={product} /></div>
              <div className="mt-1 text-[12px] text-gray-400">保单号 {policy.policyNo} · 最高可赔 ¥{money(policy.coverage)}</div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[16px] font-semibold">{s.claim_person_info}</div>
              <label className="mt-3 block text-[12px] text-gray-500">{s.claim_insured_name}</label>
              <input
                value={claimApplicant || userInfo.name}
                onChange={event => setClaimApplicant(event.target.value)}
                className="mt-1 w-full border-b border-gray-200 pb-2 text-[15px] outline-none"
              />
              <label className="mt-4 block text-[12px] text-gray-500">{s.claim_contact_phone}</label>
              <input
                value={claimPhone || userInfo.phone}
                onChange={event => setClaimPhone(event.target.value.replace(/[^\d]/g, ''))}
                inputMode="numeric"
                className="mt-1 w-full border-b border-gray-200 pb-2 text-[15px] outline-none"
              />
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <label className="text-[16px] font-semibold">{s.claim_reason}</label>
              <textarea
                value={claimReason}
                onChange={event => setClaimReason(event.target.value)}
                rows={3}
                placeholder={s.claim_reason_placeholder}
                className="mt-3 w-full resize-none rounded-xl border border-gray-200 p-3 text-[14px] leading-relaxed outline-none"
              />
              <label className="mt-4 block text-[12px] text-gray-500">{s.insurance_claim_amount}</label>
              <input
                value={claimAmount}
                onChange={event => setClaimAmount(event.target.value.replace(/[^\d.]/g, ''))}
                inputMode="decimal"
                className="mt-1 w-full border-b border-gray-200 pb-2 text-[24px] font-semibold outline-none"
              />
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[16px] font-semibold">{s.claim_upload_images}</div>
              <div className="mt-1 text-[12px] text-gray-400">{s.claim_upload_hint}</div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {uploadItems.map(item => {
                  const uploaded = claimDocuments.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleDocument(item)}
                      className={`flex h-24 flex-col items-center justify-center rounded-xl border text-[12px] ${
                        uploaded
                          ? 'border-[#1677FF] bg-blue-50 text-[#1677FF]'
                          : 'border-dashed border-gray-300 bg-gray-50 text-gray-500'
                      }`}
                    >
                      <span className="text-[24px] leading-none">{uploaded ? '✓' : '+'}</span>
                      <span className="mt-2">{item}</span>
                      {uploaded && <span className="mt-1 text-[10px]">{s.claim_uploaded}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
            <Message text={message} />
          </div>
          <div className="sticky bottom-0 z-30 mt-auto border-t border-gray-100 bg-white p-3">
            <PrimaryButton
              props={bindTap<HTMLButtonElement>(
                { kind: 'action', id: 'finance.insurance.claim.submit' },
                { params: { policyId: policy.id }, onTrigger: submitClaim },
              )}
            >
              {s.claim_submit}
            </PrimaryButton>
          </div>
        </div>
      </Shell>
    );
  }

  if (mode === 'product') {
    const product = ALIPAY_CONFIG.insuranceProducts.find(item => item.id === productId);
    if (!product) return <Shell title={s.insurance_title}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    return (
      <Shell title={isEnglish ? product.nameEn : product.name}>
        <div className="p-4">
          <div className="rounded-2xl bg-gradient-to-b from-[#EAF3FF] to-white p-5 shadow-sm">
            <div className="text-[12px] text-gray-500">{isEnglish ? product.carrierEn : product.carrier}</div>
            <div className="mt-2 text-[22px] font-semibold">{isEnglish ? product.nameEn : product.name}</div>
            <div className="mt-4 flex flex-wrap gap-2">
              {(isEnglish ? product.tagsEn : product.tags).map(tag => <span key={tag} className="rounded-full bg-blue-50 px-2 py-1 text-[11px] text-[#1677FF]">{tag}</span>)}
            </div>
            <p className="mt-4 text-[13px] leading-relaxed text-gray-600">{isEnglish ? product.descriptionEn : product.description}</p>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white p-4"><div className="text-[12px] text-gray-500">{s.insurance_coverage}</div><div className="mt-2 text-[18px] font-semibold">¥{money(product.coverage)}</div></div>
            <div className="rounded-xl bg-white p-4"><div className="text-[12px] text-gray-500">{s.insurance_premium}</div><div className="mt-2 text-[18px] font-semibold text-[#E83632]">¥{money(product.premium)}</div></div>
          </div>
          <div className="mt-5">
            <PrimaryButton props={bindTap<HTMLButtonElement>('finance.insurance.order.open', { params: { productId: product.id } })}>{s.insurance_confirm_buy}</PrimaryButton>
          </div>
        </div>
      </Shell>
    );
  }

  if (mode === 'order') {
    const product = ALIPAY_CONFIG.insuranceProducts.find(item => item.id === productId);
    if (!product) return <Shell title={s.insurance_title}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    const submit = () => {
      const ok = buyInsurancePolicy(product.id);
      setMessage(ok ? s.finance_success : s.finance_insufficient);
    };
    return (
      <Shell title={s.insurance_confirm_buy}>
        <div className="space-y-3 p-4">
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="text-[18px] font-semibold"><ProductName item={product} /></div>
            <div className="mt-1 text-[12px] text-gray-500">{product.carrier}</div>
            <div className="mt-4 divide-y divide-gray-100 text-[13px]">
              <div className="flex justify-between py-2"><span className="text-gray-500">被保险人</span><span>本人</span></div>
              <div className="flex justify-between py-2"><span className="text-gray-500">{s.insurance_coverage}</span><span>¥{money(product.coverage)}</span></div>
              <div className="flex justify-between py-2"><span className="text-gray-500">{s.insurance_premium}</span><span className="text-[#E83632]">¥{money(product.premium)}</span></div>
            </div>
          </div>
          <div className="rounded-xl bg-blue-50 px-3 py-2 text-[12px] text-[#1677FF]">{s.finance_mock_only}</div>
          <Message text={message} />
          <PrimaryButton
            props={bindTap<HTMLButtonElement>(
              { kind: 'action', id: 'finance.insurance.policy.buy.submit' },
              { params: { productId: product.id }, onTrigger: submit },
            )}
          >
            {s.insurance_confirm_buy}
          </PrimaryButton>
          {message && (
            <PrimaryButton props={bindTap<HTMLButtonElement>('finance.insurance.order.policies.open')}>{s.insurance_policies}</PrimaryButton>
          )}
        </div>
      </Shell>
    );
  }

  const tab = searchParams.get('tab') ?? 'home';
  const tabs = [
    { key: 'home', label: s.insurance_home, icon: <IcShield size={20} />, props: bindTap<HTMLButtonElement>('finance.insurance.tab.home') },
    { key: 'products', label: s.insurance_products, icon: <IcHeart size={20} />, props: bindTap<HTMLButtonElement>('finance.insurance.tab.products') },
    { key: 'mine', label: s.insurance_mine, icon: <IcCheckCircle size={20} />, props: bindTap<HTMLButtonElement>('finance.insurance.tab.mine') },
  ];
  return (
    <Shell title={s.insurance_title}>
      <div className={tab === 'products' ? 'p-3' : 'bg-gradient-to-b from-[#2F91FF] to-[#F5F6F8] px-3 pb-4 pt-4'}>
        {tab === 'home' && (
          <>
            <div className="rounded-2xl bg-white/95 p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[14px] text-gray-600">我的保单</span>
                <span className="text-[28px] font-semibold text-[#1677FF]">{finance.insurancePolicies.filter(p => p.status === 'active').length}<span className="ml-1 text-[13px] font-normal">份</span></span>
              </div>
              <div className="mt-1 text-[12px] text-gray-400">点击下方产品查看保障详情</div>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-3 rounded-2xl bg-white p-4 shadow-sm">
              {ALIPAY_CONFIG.insuranceProducts.map(product => (
                <button key={product.id} type="button" {...bindTap<HTMLButtonElement>('finance.insurance.product.open', { params: { productId: product.id } })} className="flex flex-col items-center gap-2 text-[11px] text-gray-700">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-[#1677FF]"><IcShield size={22} /></span>
                  {isEnglish ? product.categoryLabelEn : product.categoryLabel}
                </button>
              ))}
            </div>
          </>
        )}
        {tab === 'products' && (
          <div className="space-y-3">
            <div className="rounded-xl bg-[#1677FF] px-3 py-3 text-[13px] text-white">保险产品 · 本地模拟投保</div>
            {ALIPAY_CONFIG.insuranceProducts.map(product => (
              <button key={product.id} type="button" {...bindTap<HTMLButtonElement>('finance.insurance.product.open', { params: { productId: product.id } })} className="block w-full rounded-2xl bg-white p-4 text-left shadow-sm">
                <div className="flex justify-between">
                  <div>
                    <div className="text-[17px] font-semibold"><ProductName item={product} /></div>
                    <div className="mt-1 text-[12px] text-gray-400">{product.carrier}</div>
                  </div>
                  <span className="h-fit rounded-full bg-[#EAF3FF] px-2 py-1 text-[11px] text-[#1677FF]">{isEnglish ? product.categoryLabelEn : product.categoryLabel}</span>
                </div>
                <div className="mt-3 text-[13px] text-gray-600">{isEnglish ? product.coverageLabelEn : product.coverageLabel}</div>
                <div className="mt-2 text-[18px] font-semibold text-[#E83632]">¥{money(product.premium)} <span className="text-[11px] font-normal text-gray-400">/ 年起</span></div>
              </button>
            ))}
          </div>
        )}
        {tab === 'mine' && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[18px] font-semibold">{s.insurance_policies}</div>
              <div className="mt-1 text-[12px] text-gray-400">共 {finance.insurancePolicies.length} 份</div>
            </div>
            {finance.insurancePolicies.map(policy => {
              const product = ALIPAY_CONFIG.insuranceProducts.find(item => item.id === policy.productId);
              if (!product) return null;
              const statusLabel = policy.status === 'active'
                ? s.insurance_active
                : policy.status === 'cancelled'
                  ? s.insurance_cancelled
                  : s.insurance_expired;
              return (
                <div key={policy.id} className="rounded-2xl bg-white p-4 shadow-sm">
                  <div className="flex justify-between">
                    <div className="text-[16px] font-semibold"><ProductName item={product} /></div>
                    <span className={`text-[12px] ${policy.status === 'active' ? 'text-green-600' : 'text-gray-400'}`}>{statusLabel}</span>
                  </div>
                  <div className="mt-2 text-[12px] text-gray-400">保单号 {policy.policyNo}</div>
                  <div className="mt-3 flex justify-between text-[13px]"><span className="text-gray-500">{s.insurance_coverage}</span><span>¥{money(policy.coverage)}</span></div>
                  <div className="mt-2 flex justify-between text-[12px] text-gray-500">
                    <span>{s.insurance_expires} {formatDateTime(policy.expiresAt).slice(0, 10)}</span>
                    <span>{s.insurance_renewals} {policy.renewalCount} 次</span>
                  </div>
                  {policy.status === 'active' && (
                    <>
                      <div className="mt-3 flex gap-2">
                        {policy.renewable && (
                          <button
                            type="button"
                            {...bindTap<HTMLButtonElement>('finance.insurance.renew.open', { params: { policyId: policy.id } })}
                            className="h-9 flex-1 rounded-full border border-[#1677FF] text-[13px] text-[#1677FF]"
                          >
                            {s.insurance_renew}
                          </button>
                        )}
                        <button
                          type="button"
                          {...bindTap<HTMLButtonElement>('finance.insurance.claim.open', { params: { policyId: policy.id } })}
                          className="h-9 flex-1 rounded-full bg-[#1677FF] text-[13px] text-white"
                        >
                          {s.insurance_claim}
                        </button>
                      </div>
                      <button
                        type="button"
                        {...bindTap<HTMLButtonElement>(
                          { kind: 'action', id: 'finance.insurance.policy.surrender.submit' },
                          {
                            params: { policyId: policy.id },
                            onTrigger: () => {
                              const ok = surrenderInsurancePolicy(policy.id);
                              setMessage(ok ? s.finance_success : s.finance_invalid_amount);
                            },
                          },
                        )}
                        className="mt-2 h-8 w-full rounded-full border border-gray-200 text-[12px] text-gray-500"
                      >
                        {s.insurance_surrender}
                      </button>
                    </>
                  )}
                  {policy.status !== 'active' && (
                    <div className="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-[12px] text-gray-400">{s.insurance_refund_hint}</div>
                  )}
                </div>
              );
            })}
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[16px] font-semibold">{s.insurance_claims}</div>
              <div className="mt-3 space-y-3">
                {finance.insuranceClaims.map(claim => {
                  const policy = finance.insurancePolicies.find(item => item.id === claim.policyId);
                  const product = policy
                    ? ALIPAY_CONFIG.insuranceProducts.find(item => item.id === policy.productId)
                    : undefined;
                  const statusLabel = claim.status === 'reviewing'
                    ? s.insurance_claim_reviewing
                    : claim.status === 'approved'
                      ? s.insurance_claim_approved
                      : claim.status === 'paid'
                        ? s.insurance_claim_paid
                        : claim.status;
                  return (
                    <div key={claim.id} className="rounded-xl bg-gray-50 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[13px] font-medium">{product ? <ProductName item={product} /> : claim.policyId}</span>
                        <span className="flex-shrink-0 text-[12px] text-[#1677FF]">{statusLabel}</span>
                      </div>
                      <div className="mt-1 text-[12px] text-gray-500">{claim.reason} · ¥{money(claim.amount)}</div>
                      {['submitted', 'reviewing', 'approved'].includes(claim.status) && (
                        <button
                          type="button"
                          {...bindTap<HTMLButtonElement>(
                            { kind: 'action', id: 'finance.insurance.claim.advance.submit' },
                            {
                              params: { claimId: claim.id },
                              onTrigger: () => advanceInsuranceClaim(claim.id),
                            },
                          )}
                          className="mt-2 h-8 rounded-full border border-gray-300 px-3 text-[12px] text-gray-700"
                        >
                          {s.insurance_claim_advance}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
            <Message text={message} />
          </div>
        )}
      </div>
      <BottomTabs tabs={tabs.map(item => ({ ...item, active: item.key === tab }))} />
    </Shell>
  );
}

// ── Pension ─────────────────────────────────────────────────────────

function PensionView({ mode }: { mode: FinanceMode }) {
  const s = useAlipayStrings();
  const isEnglish = useLocale() === 'en';
  const { bindTap, go } = useAlipayGestures();
  const [searchParams] = useSearchParams();
  const { productId } = useParams<{ productId: string }>();
  const finance = useAlipayStore(state => state.finance);
  const contributePension = useAlipayStore(state => state.contributePension);
  const withdrawPension = useAlipayStore(state => state.withdrawPension);
  const [amount, setAmount] = React.useState('1000');
  const [withdrawAmount, setWithdrawAmount] = React.useState('');
  const [withdrawReason, setWithdrawReason] = React.useState<'retire' | 'other'>('retire');
  const [message, setMessage] = React.useState('');

  if (mode === 'withdraw') {
    const total = finance.pensionAccount.totalAmount;
    const estimated = Number.parseFloat(withdrawAmount) || 0;
    const submit = () => {
      const parsed = Number.parseFloat(withdrawAmount);
      const ok = Number.isFinite(parsed) && withdrawPension(parsed);
      if (ok) {
        setMessage(s.finance_success);
        go('finance.pension.withdraw.done');
      } else {
        setMessage(parsed > total ? s.finance_insufficient : s.finance_invalid_amount);
      }
    };
    return (
      <Shell title={s.pension_withdraw_page_title}>
        <div className="flex flex-1 flex-col">
          <div className="flex-1 space-y-3 p-3">
            <div className="rounded-2xl bg-gradient-to-br from-[#FFF4DB] to-white p-4 shadow-sm">
              <div className="text-[13px] text-gray-500">{s.pension_withdrawable}</div>
              <div className="mt-2 text-[34px] font-semibold leading-none text-gray-900">¥{money(total)}</div>
              <div className="mt-2 text-[12px] text-gray-400">个人养老金账户 · {finance.pensionAccount.personalOpened ? '已开通' : '未开通'}</div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[16px] font-medium">{s.pension_withdraw_amount}</div>
              <div className="mt-4 flex items-center border-b border-gray-200 pb-3">
                <input
                  value={withdrawAmount}
                  onChange={event => setWithdrawAmount(event.target.value.replace(/[^\d.]/g, ''))}
                  inputMode="decimal"
                  placeholder="0.00"
                  className="min-w-0 flex-1 bg-transparent text-[38px] font-semibold leading-none text-gray-900 outline-none"
                />
                <span className="ml-2 text-[22px] font-medium text-gray-400">元</span>
                {withdrawAmount && <button type="button" onClick={() => setWithdrawAmount('')} className="ml-2 text-[22px] text-gray-300">×</button>}
              </div>
              <div className="mt-4 grid grid-cols-4 gap-2">
                {[
                  ['1/4', 0.25],
                  ['1/3', 1 / 3],
                  ['1/2', 0.5],
                  [s.deposit_all_redeem, 1],
                ].map(([label, ratio]) => (
                  <button
                    key={String(label)}
                    type="button"
                    onClick={() => setWithdrawAmount((total * Number(ratio)).toFixed(2))}
                    className="h-10 rounded-full border border-gray-200 text-[14px] text-gray-600"
                  >
                    {String(label)}
                  </button>
                ))}
              </div>
              <div className="mt-5 rounded-xl bg-[#FFF7E6] px-3 py-3 text-[13px] text-[#7B4D00]">
                本次取出 {estimated.toFixed(2)}元
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <label className="text-[14px] font-medium text-gray-700">{s.pension_withdraw_reason}</label>
              <select
                value={withdrawReason}
                onChange={event => setWithdrawReason(event.target.value as 'retire' | 'other')}
                className="mt-2 w-full rounded-lg border border-gray-200 bg-white py-2.5 text-[14px] outline-none"
              >
                <option value="retire">{s.pension_withdraw_reason_retire}</option>
                <option value="other">{s.pension_withdraw_reason_other}</option>
              </select>
              <div className="mt-4 flex justify-between text-[13px]">
                <span className="text-gray-500">{s.pension_withdraw_method}</span>
                <span>{s.finance_mock_cash}</span>
              </div>
              <div className="mt-3 flex justify-between text-[13px]">
                <span className="text-gray-500">{s.pension_withdraw_fee}</span>
                <span>0.00元</span>
              </div>
              <div className="mt-3 text-[12px] text-gray-400">预计实时到账至模拟可用资金，仅更新本地模拟状态。</div>
            </div>
            <Message text={message} />
          </div>
          <div className="sticky bottom-0 z-30 mt-auto border-t border-gray-100 bg-white p-3">
            <PrimaryButton
              disabled={total <= 0}
              props={bindTap<HTMLButtonElement>(
                { kind: 'action', id: 'finance.pension.withdraw.submit' },
                { onTrigger: submit },
              )}
            >
              {s.pension_withdraw_confirm}
            </PrimaryButton>
          </div>
        </div>
      </Shell>
    );
  }

  if (mode === 'disclaimer') {
    const product = ALIPAY_CONFIG.pensionProducts.find(item => item.id === productId);
    if (!product) return <Shell title={s.pension_disclaimer_title}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    const currentTab = searchParams.get('tab') ?? 'disclaimer';
    return (
      <Shell title={s.pension_disclaimer_title}>
        <div className="flex flex-1 flex-col">
          <div className="flex border-b border-gray-200 bg-white">
            <button
              type="button"
              {...bindTap<HTMLButtonElement>('finance.pension.disclaimer.tab.disclaimer')}
              className={`relative flex-1 py-4 text-[18px] font-medium ${currentTab === 'disclaimer' ? 'text-[#1677FF]' : 'text-gray-700'}`}
            >
              {s.pension_disclaimer_tab}
              {currentTab === 'disclaimer' && <span className="absolute bottom-0 left-1/2 h-[3px] w-28 -translate-x-1/2 rounded-full bg-[#1677FF]" />}
            </button>
            <button
              type="button"
              {...bindTap<HTMLButtonElement>('finance.pension.disclaimer.tab.special')}
              className={`relative flex-1 py-4 text-[18px] font-medium ${currentTab === 'special' ? 'text-[#1677FF]' : 'text-gray-700'}`}
            >
              {s.pension_special_tab}
              {currentTab === 'special' && <span className="absolute bottom-0 left-1/2 h-[3px] w-28 -translate-x-1/2 rounded-full bg-[#1677FF]" />}
            </button>
          </div>
          <div className="flex-1 p-3">
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              {currentTab === 'disclaimer' ? (
                <>
                  <div className="border-b border-gray-100 pb-4 text-[18px] font-semibold">{s.pension_disclaimer_heading}</div>
                  <div className="mt-5 text-[18px] font-semibold">{s.pension_disclaimer_section}</div>
                  <div className="mt-5 space-y-4 text-[16px] leading-relaxed text-gray-500">
                    <p>{s.pension_disclaimer_text_1}</p>
                    <p>{s.pension_disclaimer_text_2}</p>
                    <p>{s.pension_disclaimer_text_3}</p>
                    <p>{s.pension_disclaimer_text_4}</p>
                    <p>{s.pension_disclaimer_text_5}</p>
                    <p>{s.pension_disclaimer_text_6}</p>
                    <p>{s.pension_disclaimer_text_7}</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="border-b border-gray-100 pb-4 text-[18px] font-semibold">{s.pension_special_tab}</div>
                  <div className="mt-5 space-y-4 text-[16px] leading-relaxed text-gray-500">
                    <p>1. 本产品为模拟养老保险产品，仅用于本地交互演示。</p>
                    <p>2. 演示收益不代表实际收益，领取金额与现金价值均为合成数据。</p>
                    <p>3. 投保人确认已阅读并理解相关条款、免责说明与特别约定。</p>
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="sticky bottom-0 z-30 mt-auto flex items-center gap-3 border-t border-gray-100 bg-white p-3">
            <div className="flex w-12 flex-shrink-0 flex-col items-center text-[11px] text-gray-500">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-[#1677FF]"><IcHeadphone size={22} /></span>
              咨询
            </div>
            <button
              type="button"
              {...bindTap<HTMLButtonElement>('finance.pension.confirm.open', { params: { productId: product.id } })}
              className="h-12 flex-1 rounded-full bg-[#1677FF] text-[18px] font-medium text-white"
            >
              {s.pension_disclaimer_agree}
            </button>
          </div>
        </div>
      </Shell>
    );
  }

  if (mode === 'confirm') {
    const product = ALIPAY_CONFIG.pensionProducts.find(item => item.id === productId);
    if (!product) return <Shell title={s.pension_confirm_title}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    const totalInvested = product.id === 'pen_long_money' ? 264000 : 240000;
    const valueAt85 = product.id === 'pen_long_money' ? 505646 : 448000;
    const carrierFullName = product.id === 'pen_long_money' ? '中国人民人寿保险股份有限公司' : product.carrier;
    const submit = () => {
      const ok = contributePension(product.id, 1000);
      if (ok) {
        setMessage(s.finance_success);
        go('finance.pension.confirm.done');
      } else {
        setMessage(s.finance_insufficient);
      }
    };
    return (
      <Shell title={s.pension_confirm_title}>
        <div className="flex flex-1 flex-col">
          <div className="flex-1 space-y-3 p-3">
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[21px] font-semibold"><ProductName item={product} /></div>
              <div className="mt-2 text-[14px] text-gray-400">由{carrierFullName}承保</div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <span className="text-[18px] font-semibold">{s.pension_invest_info}</span>
                <span className="text-[12px] font-medium text-green-600">{s.pension_worry_free}</span>
              </div>
              <div className="flex justify-between border-b border-gray-100 py-3 text-[14px]">
                <span className="text-gray-500">{s.pension_invest_method}</span>
                <span className="text-right">{s.pension_invest_method_value} <span className="text-[#1677FF]">修改</span></span>
              </div>
              <div className="flex justify-between border-b border-gray-100 py-3 text-[14px]">
                <span className="text-gray-500">{s.pension_followup_invest}</span>
                <div className="text-right"><div>{s.pension_followup_value}</div><div className="mt-1 text-[11px] text-gray-400">{s.pension_followup_note}</div></div>
              </div>
              <div className="mt-3 flex justify-between rounded-lg bg-[#F7F8FA] px-3 py-3 text-[15px] font-medium">
                <span>{s.pension_total_invest}</span>
                <span className="text-[18px]">{money(totalInvested)}元</span>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">
              <span className="text-[17px] font-semibold">{s.pension_underwriting_assessment}</span>
              <span className="text-[13px] text-gray-400">{s.pension_underwriting_ok} ›</span>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[18px] font-semibold">{s.pension_receive_info}</div>
              <div className="mt-3 flex justify-between border-b border-gray-100 pb-3 text-[14px]">
                <span className="text-gray-500">{s.pension_receive_method}</span>
                <div className="text-right"><div>{s.pension_receive_method_value}</div><div className="mt-1 text-[11px] text-gray-400">{s.pension_receive_method_note}</div></div>
              </div>
              <div className="mt-3 flex justify-between border-b border-gray-100 pb-3 text-[14px]">
                <span className="text-gray-500">{s.pension_receive_time}</span>
                <div className="text-right"><div>{s.pension_receive_time_value}</div><div className="mt-1 text-[11px] text-gray-400">{s.pension_receive_time_note}</div></div>
              </div>
              <div className="mt-3 flex justify-between">
                <div className="text-[14px] text-gray-500">{s.pension_to_age_total}</div>
                <div className="text-right"><div className="text-[20px] font-semibold text-orange-500">{money(valueAt85)}元</div><div className="mt-1 text-[11px] text-[#1677FF]">{s.pension_detail_link}</div></div>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[18px] font-semibold">{s.pension_personal_info}</span>
                <span className="text-[14px] text-[#1677FF]">{s.pension_view}</span>
              </div>
              <div className="mt-4 flex items-center gap-3 border-l-4 border-[#1677FF] pl-3">
                <span className="text-[16px] font-medium">{s.pension_applicant}</span>
                <span className="ml-auto text-[14px] text-gray-500">张三 | 3**************5</span>
                <span className="rounded border border-[#1677FF] px-1.5 py-0.5 text-[10px] text-[#1677FF]">{s.pension_verified}</span>
              </div>
              <div className="mt-2 text-[12px] text-gray-400">{s.pension_applicant_note}</div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[15px] font-semibold">{s.pension_important_notice}</div>
              <div className="mt-3 space-y-2 text-[12px] leading-relaxed text-gray-500">
                <div>· {s.pension_notice_1}</div>
                <div>· {s.pension_notice_2}</div>
                <div>· {s.pension_notice_3}</div>
              </div>
            </div>
            <div className="rounded-xl bg-white p-3 text-[12px] leading-relaxed text-gray-500">{s.pension_read_agree}</div>
            <Message text={message} />
          </div>
          <div className="sticky bottom-0 z-30 mt-auto flex items-center gap-3 border-t border-gray-100 bg-white p-3">
            <div className="flex w-12 flex-shrink-0 flex-col items-center text-[11px] text-gray-500">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-[#1677FF]"><IcHeadphone size={22} /></span>
              咨询
            </div>
            <button
              type="button"
              {...bindTap<HTMLButtonElement>(
                { kind: 'action', id: 'finance.pension.buy.submit' },
                { params: { productId: product.id }, onTrigger: submit },
              )}
              className="h-12 flex-1 rounded-full bg-[#1677FF] text-[17px] font-semibold text-white"
            >
              {s.pension_agree_and_insure}
            </button>
          </div>
        </div>
      </Shell>
    );
  }

  if (mode === 'product') {
    const product = ALIPAY_CONFIG.pensionProducts.find(item => item.id === productId);
    if (!product) return <Shell title={s.pension_title}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    const totalInvested = product.id === 'pen_long_money' ? 264000 : 240000;
    const valueAt85 = product.id === 'pen_long_money' ? 505646 : 448000;
    const surrenderAt59 = product.id === 'pen_long_money' ? 336571 : 302000;
    return (
      <Shell title={isEnglish ? product.nameEn : product.name}>
        <div className="flex flex-1 flex-col">
          <div className="flex-1 space-y-3 p-3">
            <div className="rounded-2xl bg-gradient-to-br from-[#FFF7EB] to-white p-5 shadow-sm">
              <div className="text-[13px] text-gray-500">蚂蚁保 × {product.carrier}</div>
              <div className="mt-2 text-[24px] font-semibold"><ProductName item={product} /></div>
              <div className="mt-2 flex gap-2">
                <span className="rounded bg-orange-50 px-2 py-1 text-[11px] text-orange-600">蚂蚁保金选</span>
                <span className="rounded bg-orange-50 px-2 py-1 text-[11px] text-orange-600">24小时内3000+人浏览</span>
              </div>
              <div className="mt-4 rounded-xl bg-gradient-to-r from-[#FFE6B5] to-[#FFF7E8] p-4">
                <div className="text-[19px] font-semibold text-[#5A3B0A]">{s.pension_trust_banner} ›</div>
                <div className="mt-1 text-[13px] text-[#805C24]">{s.pension_trust_sub}</div>
              </div>
            </div>
            <div className="rounded-2xl bg-white px-4 py-1 shadow-sm">
              <div className="flex items-center justify-between border-b border-gray-100 py-3 text-[13px]">
                <span className="text-gray-400">{s.pension_service_row}</span>
                <span className="flex-1 px-3 text-gray-700">{s.pension_service_value}</span>
                <span className="text-gray-300">›</span>
              </div>
              <div className="flex items-center justify-between py-3 text-[13px]">
                <span className="text-gray-400">{s.pension_insurer_row}</span>
                <span className="flex-1 truncate px-3 text-gray-700">{s.pension_insurer_value}</span>
                <span className="text-gray-300">›</span>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[18px] font-semibold">{s.pension_insured_plan}</span>
                <span className="text-[13px] text-[#1677FF]">更多方案 ›</span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <span className="rounded-lg bg-[#EAF3FF] px-2 py-3 text-center text-[13px] text-[#1677FF]">{s.pension_monthly_invest} ▾</span>
                <div className="col-span-2 flex items-center justify-center gap-2 rounded-lg bg-[#EAF3FF] py-2 text-[19px] font-semibold text-gray-900">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1677FF] text-[16px] text-white">−</span>
                  1000元
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1677FF] text-[16px] text-white">+</span>
                </div>
              </div>
              <div className="mt-3 text-[18px] font-semibold">{s.benefit_demo}</div>
              <div className="mt-3 text-[15px] font-medium text-orange-600">○ {s.pension_receive_age}</div>
              <div className="mt-1 text-[12px] text-gray-400">{s.pension_receive_desc}</div>
              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#FFF8F0] p-4">
                <div>
                  <div className="text-[12px] text-gray-500">{s.pension_sum_at_85}</div>
                  <div className="mt-2 whitespace-nowrap text-[24px] font-semibold tabular-nums">{valueAt85.toFixed(2)}元</div>
                  <div className="mt-1 text-[11px] text-gray-400">{s.pension_total_invested} {totalInvested.toFixed(2)}元</div>
                </div>
                <div>
                  <div className="text-[12px] text-gray-500">{s.pension_multiplier}</div>
                  <div className="mt-2 text-[25px] font-semibold text-orange-500">1.91倍</div>
                </div>
              </div>
              <div className="mt-4 flex h-28 items-end gap-2 rounded-xl bg-[#FFF8F2] px-3 pb-3 pt-4">
                {[28, 34, 40, 47, 56, 67, 80, 96].map((height, index) => (
                  <div key={index} className="flex-1 rounded-t bg-gradient-to-t from-orange-500 to-orange-200" style={{ height: `${height}%` }} />
                ))}
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[17px] font-semibold text-orange-600">○ {s.pension_cash_value_growth}</div>
              <div className="mt-1 text-[12px] text-gray-400">{s.pension_cash_value_desc}</div>
              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#FFF8F0] p-4">
                <div><div className="text-[12px] text-gray-500">{s.pension_exit_at_59}</div><div className="mt-2 whitespace-nowrap text-[22px] font-semibold tabular-nums">{surrenderAt59.toFixed(2)}元</div></div>
                <div><div className="text-[12px] text-gray-500">{s.pension_avg_return}</div><div className="mt-2 text-[23px] font-semibold text-orange-500">1.82%</div></div>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[17px] font-semibold">{s.pension_benefit_explain}</div>
              <div className="mt-3 text-[13px] text-gray-600">· {s.pension_benefit_1}</div>
              <div className="mt-2 text-[13px] text-gray-600">· {s.pension_benefit_2}</div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[17px] font-semibold">{s.pension_who_insured}</div>
              <div className="mt-1 text-[12px] text-gray-400">{s.pension_who_insured_hint}</div>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {[s.pension_self, s.pension_spouse, s.pension_parents, s.pension_children].map((label, index) => (
                  <span key={label} className={`rounded-lg py-2 text-center text-[13px] ${index === 0 ? 'bg-[#EAF3FF] font-medium text-[#1677FF]' : 'bg-gray-100 text-gray-600'}`}>{label}</span>
                ))}
              </div>
              <div className="mt-4 flex justify-between border-b border-gray-100 pb-3 text-[14px]"><span className="text-gray-400">{s.pension_insured_name}</span><span>张三</span></div>
              <div className="mt-3 flex justify-between text-[14px]"><span className="text-gray-400">{s.pension_id_number}</span><span>3**************5</span></div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[17px] font-semibold">{s.pension_planner}</div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-[12px]">
                {[s.pension_question_1, s.pension_question_2, s.pension_question_3, s.pension_question_4].map(question => (
                  <div key={question} className="rounded-xl bg-gray-50 p-3 text-gray-700">{question}</div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex justify-between"><span className="text-[17px] font-semibold">{s.pension_coverage_details}</span><span className="text-[12px] text-[#1677FF]">{s.pension_more_details}</span></div>
              {[
                [s.pension_annuity, s.pension_annuity_desc],
                [s.pension_maturity_benefit, s.pension_maturity_desc],
                [s.pension_death_benefit, s.pension_death_desc],
                [s.pension_cooling_off, s.pension_cooling_off_desc],
                [s.pension_surrender_rule, s.pension_surrender_desc],
              ].map(([label, desc]) => (
                <div key={label} className="mt-3 grid grid-cols-[88px_1fr] gap-3 border-t border-gray-100 pt-3 text-[12px] first:border-t-0">
                  <span className="text-gray-600">{label}</span>
                  <span className="text-right leading-relaxed text-gray-400">{desc}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="sticky bottom-0 z-30 mt-auto border-t border-gray-100 bg-white p-3">
            <PrimaryButton props={bindTap<HTMLButtonElement>('finance.pension.trade.open', { params: { productId: product.id } })}>{s.pension_next_step}</PrimaryButton>
          </div>
        </div>
      </Shell>
    );
  }

  if (mode === 'buy') {
    const product = ALIPAY_CONFIG.pensionProducts.find(item => item.id === productId);
    if (!product) return <Shell title={s.pension_title}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    const parsedAmount = Number.parseFloat(amount) || 0;
    const projected = Math.round(parsedAmount * 15.6 * 100) / 100;
    const step = 1000;
    const adjust = (delta: number) => {
      const next = Math.max(product.minAmount, Math.max(0, parsedAmount + delta));
      setAmount(String(next));
    };
    const submit = () => {
      const parsed = Number.parseFloat(amount);
      const ok = Number.isFinite(parsed) && contributePension(product.id, parsed);
      setMessage(ok ? s.finance_success : parsed > finance.cashBalance ? s.finance_insufficient : s.finance_invalid_amount);
    };
    return (
      <Shell title={s.pension_purchase}>
        <div className="flex flex-1 flex-col">
          <div className="flex-1 space-y-3 p-3">
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="text-[18px] font-semibold"><ProductName item={product} /></div>
                <span className="rounded bg-blue-50 px-2 py-1 text-[11px] text-[#1677FF]">蚂蚁保</span>
              </div>
              <div className="mt-1 text-[12px] text-gray-400">{product.carrier} · {product.termLabel}</div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[17px] font-semibold">{s.purchase_plan}</span>
                <span className="text-[12px] text-[#1677FF]">更多方案 ›</span>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <button type="button" onClick={() => adjust(-step)} className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EAF3FF] text-[24px] font-medium text-[#1677FF]">−</button>
                <div className="flex min-w-0 flex-1 items-center justify-center gap-1 rounded-xl bg-[#F3F8FF] px-3 py-3">
                  <input
                    value={amount}
                    onChange={event => setAmount(event.target.value.replace(/[^\d.]/g, ''))}
                    inputMode="decimal"
                    className="w-24 bg-transparent text-center text-[24px] font-semibold text-gray-900 outline-none"
                  />
                  <span className="text-[17px] text-gray-600">元</span>
                </div>
                <button type="button" onClick={() => adjust(step)} className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EAF3FF] text-[24px] font-medium text-[#1677FF]">+</button>
              </div>
              <div className="mt-2 text-center text-[12px] text-gray-400">{s.monthly_contribution} · {product.minAmount} 元起</div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[17px] font-semibold">{s.benefit_demo}</div>
              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#FFF8F0] p-4">
                <div>
                  <div className="text-[12px] text-gray-500">{s.projected_maturity}</div>
                  <div className="mt-2 text-[24px] font-semibold text-[#9C671A]">¥{money(projected)}</div>
                </div>
                <div>
                  <div className="text-[12px] text-gray-500">领取倍数</div>
                  <div className="mt-2 text-[24px] font-semibold text-orange-500">15.6倍</div>
                </div>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3 text-[13px]">
                <span className="text-gray-500">{s.contribution_method}</span>
                <span className="font-medium">{s.finance_mock_cash}</span>
              </div>
              <div className="mt-3 flex items-center justify-between text-[13px]">
                <span className="text-gray-500">{s.finance_mock_cash}</span>
                <span className="font-semibold">¥{money(finance.cashBalance)}</span>
              </div>
            </div>
            <Message text={message} />
          </div>
          <div className="sticky bottom-0 z-30 mt-auto space-y-2 border-t border-gray-100 bg-white p-3">
            <PrimaryButton
              props={bindTap<HTMLButtonElement>(
                { kind: 'action', id: 'finance.pension.contribute.submit' },
                { params: { productId: product.id }, onTrigger: submit },
              )}
            >
              {s.pension_confirm_contribute}
            </PrimaryButton>
            {message === s.finance_success && (
              <button
                type="button"
                {...bindTap<HTMLButtonElement>('finance.pension.trade.done')}
                className="h-10 w-full rounded-full border border-[#1677FF] text-[14px] text-[#1677FF]"
              >
                {s.finance_view_holdings}
              </button>
            )}
          </div>
        </div>
      </Shell>
    );
  }

  const tab = searchParams.get('tab') ?? 'retire';
  const products = ALIPAY_CONFIG.pensionProducts.filter(item => item.category === tab);
  return (
    <Shell title={s.pension_title}>
      <div className="bg-gradient-to-b from-[#F6E9D3] to-[#F5F6F8] px-3 pb-4 pt-4">
        <div className="rounded-2xl bg-white/90 p-4 shadow-sm">
          <div className="flex justify-between">
            <div>
              <div className="text-[12px] text-gray-500">{s.pension_total}</div>
              <div className="mt-1 text-[30px] font-semibold tabular-nums">¥{money(finance.pensionAccount.totalAmount)}</div>
            </div>
            <div className="text-right">
              <div className="text-[12px] text-gray-500">{s.finance_mock_cash}</div>
              <div className="mt-1 text-[20px] font-semibold">¥{money(finance.cashBalance)}</div>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-gray-500">
            <span className={`rounded-full px-2 py-1 ${finance.pensionAccount.personalOpened ? 'bg-green-50 text-green-600' : 'bg-gray-100'}`}>
              {finance.pensionAccount.personalOpened ? '个人养老金已模拟开通' : '个人养老金未开通'}
            </span>
            <button
              type="button"
              {...bindTap<HTMLButtonElement>('finance.pension.withdraw.open')}
              className="rounded-full bg-[#1677FF] px-4 py-2 text-[13px] font-medium text-white"
            >
              {s.pension_withdraw_entry}
            </button>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 rounded-2xl bg-white p-1 shadow-sm">
          <button type="button" {...bindTap<HTMLButtonElement>('finance.pension.tab.retire')} className={`rounded-xl py-3 text-[15px] ${tab === 'retire' ? 'bg-[#EAF3FF] font-semibold text-[#1677FF]' : 'text-gray-500'}`}>{s.pension_retire}</button>
          <button type="button" {...bindTap<HTMLButtonElement>('finance.pension.tab.early')} className={`rounded-xl py-3 text-[15px] ${tab === 'early' ? 'bg-[#EAF3FF] font-semibold text-[#1677FF]' : 'text-gray-500'}`}>{s.pension_early}</button>
        </div>
        <div className="mt-3 space-y-3">
          {products.map(product => (
            <button key={product.id} type="button" {...bindTap<HTMLButtonElement>('finance.pension.product.open', { params: { productId: product.id } })} className="block w-full rounded-2xl bg-white p-4 text-left shadow-sm">
              <div className="text-[17px] font-semibold"><ProductName item={product} /></div>
              <div className="mt-1 text-[12px] text-gray-400">{product.carrier}</div>
              <div className="mt-4 flex justify-between">
                <div><div className="text-[24px] font-semibold text-[#E83632]">{product.annualReturn.toFixed(2)}%</div><div className="text-[11px] text-gray-400">演示年化</div></div>
                <div className="text-right"><div className="text-[15px] font-medium">{product.termLabel}</div><div className="text-[11px] text-gray-400">领取安排</div></div>
              </div>
            </button>
          ))}
        </div>
        <div className="mt-3 rounded-2xl bg-white p-4 shadow-sm">
          <div className="text-[16px] font-semibold">{s.pension_holdings}</div>
          {finance.pensionAccount.holdings.length === 0 ? <div className="py-5 text-center text-[13px] text-gray-400">{s.pension_no_records}</div> : finance.pensionAccount.holdings.map(item => {
            const product = ALIPAY_CONFIG.pensionProducts.find(p => p.id === item.productId);
            return <div key={item.productId} className="flex justify-between border-t border-gray-100 py-3 text-[13px] first:border-t-0"><span>{product?.name}</span><span>¥{money(item.amount)}</span></div>;
          })}
        </div>
        <div className="mt-3 rounded-2xl bg-white p-4 shadow-sm">
          <div className="text-[16px] font-semibold">{s.contribution_records}</div>
          {finance.pensionAccount.contributions.length === 0 ? (
            <div className="py-5 text-center text-[13px] text-gray-400">{s.pension_no_records}</div>
          ) : finance.pensionAccount.contributions.slice(0, 6).map(item => {
            const product = ALIPAY_CONFIG.pensionProducts.find(p => p.id === item.productId);
            return (
              <div key={item.id} className="flex justify-between border-t border-gray-100 py-3 text-[13px] first:border-t-0">
                <div>
                  <div className="font-medium">{product?.name ?? item.productId}</div>
                  <div className="mt-1 text-[11px] text-gray-400">{formatDateTime(item.timestamp)}</div>
                </div>
                <span className="font-medium">+¥{money(item.amount)}</span>
              </div>
            );
          })}
        </div>
        <Message text={message} />
      </div>
    </Shell>
  );
}

// ── Credit loan ─────────────────────────────────────────────────────

function JiebeiView({ mode }: { mode: FinanceMode }) {
  const s = useAlipayStrings();
  const { bindTap, go, bindBack, back } = useAlipayGestures();
  const [searchParams] = useSearchParams();
  const { loanId } = useParams<{ loanId: string }>();
  const finance = useAlipayStore(state => state.finance);
  const activateCreditLoanMock = useAlipayStore(state => state.activateCreditLoanMock);
  const borrowCreditLoan = useAlipayStore(state => state.borrowCreditLoan);
  const repayCreditLoanTotal = useAlipayStore(state => state.repayCreditLoanTotal);
  const [amount, setAmount] = React.useState('');
  const [repayAmount, setRepayAmount] = React.useState('');
  const [term, setTerm] = React.useState(3);
  const [repaymentMethod, setRepaymentMethod] = React.useState<'equal' | 'interest_first'>('interest_first');
  const [selectedAccount, setSelectedAccount] = React.useState('icbc_6653');
  const [message, setMessage] = React.useState('');
  const credit = finance.creditLoan;

  if (mode === 'borrow') {
    const parsed = Number.parseFloat(amount) || 0;
    const annualRate = term <= 3 ? 7.2 : term <= 6 ? 8.4 : 10.8;
    const rawInterest = parsed * (annualRate / 100) * (term / 12) * (repaymentMethod === 'equal' ? 0.9 : 1);
    const totalInterest = Math.max(0, Math.round((rawInterest - 20) * 100) / 100);
    const monthlyEqual = term > 0 ? (parsed + totalInterest) / term : 0;
    const modal = searchParams.get('modal');
    const accounts = [
      { id: 'icbc_6653', bank: '中国工商银行', last4: '6653', glyph: '工', color: '#D71920' },
      { id: 'cib_8011', bank: '兴业银行', last4: '8011', glyph: '兴', color: '#1864AB' },
      { id: 'ccb_2092', bank: '中国建设银行', last4: '2092', glyph: '建', color: '#1B5DA8' },
    ];
    const selected = accounts.find(item => item.id === selectedAccount) ?? accounts[0];
    const accountLabel = `${selected.bank}(${selected.last4})`;
    const quickAmounts = Array.from(new Set([
      Math.min(30000, Math.max(1000, Math.floor(credit.availableLimit * 0.6 / 100) * 100)),
      Math.min(40000, Math.max(1000, Math.floor(credit.availableLimit * 0.85 / 100) * 100)),
      Math.floor(credit.availableLimit),
    ])).filter(value => value > 0);
    const repaymentLabel = repaymentMethod === 'equal' ? s.jiebei_equal_installment : s.jiebei_interest_first;
    const periodLabels = Array.from({ length: term }, (_, index) => (
      index === 0 ? s.jiebei_first_period : `${index + 1}期`
    ));
    const perPeriodInterest = Math.round(totalInterest / Math.max(1, term - 1) * 100) / 100;
    const schedule = repaymentMethod === 'interest_first'
      ? periodLabels.map((label, index) => {
          if (index === 0) return { label, amount: 0, note: '含本金 0.00 + 30天免息' };
          if (index < term - 1) return { label, amount: perPeriodInterest, note: '含本金 0.00 + 折后利息' };
          const lastInterest = Math.max(0, Math.round((totalInterest - perPeriodInterest * Math.max(0, term - 2)) * 100) / 100);
          return { label, amount: parsed + lastInterest, note: `含本金 ${money(parsed)} + 利息 ${money(lastInterest)}` };
        })
      : periodLabels.map(label => ({ label, amount: monthlyEqual, note: '每月等额' }));
    const firstPayment = repaymentMethod === 'interest_first' ? 0 : monthlyEqual;
    const submit = () => {
      const ok = Number.isFinite(parsed) && borrowCreditLoan(parsed, term, repaymentMethod, accountLabel);
      setMessage(ok ? s.finance_success : s.finance_invalid_amount);
      if (ok) {
        setAmount('');
      }
    };
    return (
      <>
        <Shell
          title={s.jiebei_borrow_title}
          statusBar="light"
          headerTone="blue"
          headerRight={<IcHeadphone size={24} className="text-white" />}
        >
          <div className="relative flex flex-1 flex-col bg-[#F5F6F8]">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[150px] bg-gradient-to-b from-[#1677FF] via-[#2F88FF] to-[#F5F6F8]" />
            <div className="relative z-10 flex-1 space-y-3 p-3">
              <div className="rounded-2xl bg-white p-4 shadow-sm">
                <div className="flex items-end justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] text-gray-400">可借金额 ¥{money(credit.availableLimit)}</div>
                    <div className="mt-2 flex items-center">
                      <span className="mr-2 text-[38px] font-semibold text-gray-900">¥</span>
                      <input
                        value={amount}
                        onChange={event => setAmount(event.target.value.replace(/[^\d.]/g, ''))}
                        inputMode="decimal"
                        placeholder={s.enter_amount}
                        className="min-w-0 flex-1 bg-transparent text-[42px] font-semibold leading-none text-gray-900 outline-none placeholder:text-[26px] placeholder:font-normal placeholder:text-gray-300"
                      />
                    </div>
                  </div>
                  <button type="button" onClick={() => setAmount(String(Math.floor(credit.availableLimit)))} className="mb-1 flex-shrink-0 text-[14px] text-[#1677FF]">{s.jiebei_all_borrow}</button>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {quickAmounts.map(value => (
                    <button key={value} type="button" onClick={() => setAmount(String(value))} className="h-10 rounded-lg border border-[#1677FF]/50 text-[14px] text-[#1677FF]">借{value}</button>
                  ))}
                </div>
                <div className="mt-4 rounded-xl bg-gray-50 px-3 py-3 text-[13px] text-gray-500">{s.jiebei_daily_interest}</div>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-4 shadow-sm">
                <span className="text-[17px] font-medium">{s.jiebei_discount}</span>
                <span className="text-[14px] text-orange-600">{s.jiebei_discount_detail} ›</span>
              </div>
              <div className="rounded-2xl bg-white px-4 py-4 shadow-sm">
                <button type="button" {...bindTap<HTMLButtonElement>('finance.jiebei.borrow.plan.open')} className="flex w-full items-center justify-between text-left">
                  <span className="text-[17px] font-medium">{s.jiebei_how_repay}</span>
                  <span className="text-[15px]">{repaymentLabel} | 分{term}个月还 ›</span>
                </button>
                <div className="mt-2 text-right text-[13px] text-gray-400">{s.jiebei_summary_first.replace('{amount}', money(firstPayment)).replace('{interest}', money(totalInterest))}</div>
                <div className="my-3 h-px bg-gray-100" />
                <button type="button" {...bindTap<HTMLButtonElement>('finance.jiebei.borrow.account.open')} className="flex w-full items-center justify-between text-left">
                  <span className="text-[17px] font-medium">{s.jiebei_receiving_account}</span>
                  <span className="flex items-center gap-2 text-[15px]"><span className="flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-bold text-white" style={{ backgroundColor: selected.color }}>{selected.glyph}</span>{selected.bank} {selected.last4} ›</span>
                </button>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-4 shadow-sm">
                <span className="text-[17px] font-medium">{s.jiebei_institution_agreement}</span>
                <span className="text-[15px]">中信信托 ›</span>
              </div>
              <Message text={message} />
            </div>
            <div className="sticky bottom-0 z-30 mt-auto border-t border-gray-100 bg-white p-3">
              <PrimaryButton
                props={bindTap<HTMLButtonElement>(
                  { kind: 'action', id: 'finance.jiebei.borrow.submit' },
                  { onTrigger: submit },
                )}
              >
                {s.jiebei_agree_confirm}
              </PrimaryButton>
            </div>
          </div>
        </Shell>
        {modal === 'plan' && (
          <div className="fixed inset-0 z-[70] flex items-end bg-black/40">
            <div className="max-h-[88%] w-full overflow-y-auto rounded-t-2xl bg-white px-4 pb-7 pt-5">
              <div className="relative flex items-center justify-center">
                <span className="text-[20px] font-medium">{s.jiebei_how_repay}</span>
                <button type="button" {...bindBack<HTMLButtonElement>()} className="absolute right-0 text-[26px] text-gray-700">×</button>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3">
                {[
                  { id: 'equal' as const, title: s.jiebei_equal_installment, desc: s.jiebei_equal_desc },
                  { id: 'interest_first' as const, title: s.jiebei_interest_first, desc: s.jiebei_interest_first_desc },
                ].map(method => (
                  <button key={method.id} type="button" onClick={() => setRepaymentMethod(method.id)} className={`relative rounded-lg p-3 text-center ${repaymentMethod === method.id ? 'bg-[#EAF3FF] text-[#1677FF]' : 'bg-gray-100 text-gray-800'}`}>
                    <div className="text-[17px] font-medium">{method.title}</div>
                    <div className="mt-1 text-[12px] opacity-70">{method.desc}</div>
                    {repaymentMethod === method.id && <span className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-tl-lg bg-[#1677FF] text-[11px] text-white">✓</span>}
                  </button>
                ))}
              </div>
              <div className="mt-6 grid grid-cols-4 gap-2">
                {[3, 6, 9, 12].map(months => (
                  <button key={months} type="button" onClick={() => setTerm(months)} className={`relative h-11 rounded-lg text-[16px] ${term === months ? 'bg-[#EAF3FF] font-medium text-[#1677FF]' : 'bg-gray-100 text-gray-800'}`}>
                    {months}个月
                    {term === months && <span className="absolute bottom-0 right-0 flex h-4 w-4 items-center justify-center rounded-tl-md bg-[#1677FF] text-[9px] text-white">✓</span>}
                  </button>
                ))}
              </div>
              <div className="mt-5 rounded-full bg-gray-50 px-4 py-2.5 text-center text-[13px] text-gray-600">
                {s.jiebei_repay_term.replace('{term}', String(term))}：{money(totalInterest)}
              </div>
              <div className="mt-5 max-h-[270px] space-y-4 overflow-y-auto px-8">
                {schedule.map(item => (
                  <div key={item.label} className="flex items-start gap-4">
                    <div className="w-16 text-right"><div className="text-[16px] font-medium">{item.label}</div><div className="mt-1 text-[11px] text-gray-400">待还</div></div>
                    <div className="mt-1 h-3 w-3 flex-shrink-0 rounded-full border-2 border-[#1677FF] bg-white" />
                    <div><div className="text-[18px] font-medium">{money(item.amount)}</div><div className="mt-1 text-[12px] text-gray-400">{item.note}</div></div>
                  </div>
                ))}
              </div>
              <div className="mt-7">
                <PrimaryButton props={bindBack<HTMLButtonElement>()}>{s.fund_confirm}</PrimaryButton>
              </div>
            </div>
          </div>
        )}
        {modal === 'account' && (
          <div className="fixed inset-0 z-[70] flex items-end bg-black/40">
            <div className="max-h-[88%] w-full overflow-y-auto rounded-t-2xl bg-white px-4 pb-7 pt-5">
              <div className="relative flex items-center justify-center">
                <span className="text-[20px] font-medium">{s.jiebei_account_title}</span>
                <button type="button" {...bindBack<HTMLButtonElement>()} className="absolute right-0 text-[26px] text-gray-700">×</button>
              </div>
              <div className="mt-5">
                {accounts.map(account => {
                  const checked = selectedAccount === account.id;
                  return (
                    <button key={account.id} type="button" onClick={() => { setSelectedAccount(account.id); back(); }} className="flex w-full items-center gap-3 border-b border-gray-100 py-4 text-left">
                      <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-[17px] font-bold text-white" style={{ backgroundColor: account.color }}>{account.glyph}</span>
                      <span className="min-w-0 flex-1"><span className="block text-[17px]">{account.bank}({account.last4})</span><span className="mt-1 block text-[12px] text-gray-400">{s.jiebei_account_instant}</span></span>
                      {checked && <span className="text-[20px] text-[#1677FF]">✓</span>}
                    </button>
                  );
                })}
                <div className="flex items-center gap-3 border-b border-gray-100 py-4 opacity-45">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-[17px] font-bold text-[#1677FF]">¥</span>
                  <span><span className="block text-[17px]">{s.jiebei_account_balance}</span><span className="mt-1 block text-[12px]">{s.jiebei_account_balance_desc}</span></span>
                </div>
                <div className="mt-4 flex items-center gap-3 text-[16px]"><span className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 text-[24px] text-gray-400">+</span>{s.jiebei_add_bankcard}<span className="ml-auto text-gray-300">›</span></div>
              </div>
              <div className="mt-7 text-[13px] leading-relaxed text-gray-500">{s.jiebei_bank_support}</div>
              <div className="mt-3 text-[12px] leading-relaxed text-gray-400">{s.jiebei_bank_note}</div>
            </div>
          </div>
        )}
      </>
    );
  }

  if (mode === 'repay') {
    const loan = credit.loans.find(item => item.id === loanId);
    if (!loan || loan.status !== 'active') {
      return <Shell title={s.jiebei_repay_title}><EmptyState text={s.jiebei_no_loans} /></Shell>;
    }
    const interestDue = Math.round(loan.outstanding * (loan.annualRate / 100) / 12 * 100) / 100;
    const totalDue = loan.outstanding + interestDue;
    const currentAmount = repayAmount || totalDue.toFixed(2);
    const submit = () => {
      const parsed = Number.parseFloat(currentAmount);
      const ok = Number.isFinite(parsed) && repayCreditLoanTotal(loan.id, parsed);
      if (ok) {
        setMessage(s.finance_success);
        go('finance.jiebei.repay.done');
      } else {
        setMessage(parsed > finance.cashBalance ? s.finance_insufficient : s.finance_invalid_amount);
      }
    };
    return (
      <Shell title={s.jiebei_repay_title}>
        <div className="flex flex-1 flex-col">
          <div className="flex-1 space-y-3 p-3">
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[17px] font-semibold">{s.jiebei_repay_amount}</div>
              <div className="mt-4 flex items-center border-b border-gray-100 pb-4">
                <span className="mr-2 text-[26px] font-semibold text-gray-900">¥</span>
                <input
                  value={currentAmount}
                  onChange={event => setRepayAmount(event.target.value.replace(/[^\d.]/g, ''))}
                  inputMode="decimal"
                  className="min-w-0 flex-1 bg-transparent text-[34px] font-semibold text-gray-900 outline-none"
                />
                <button type="button" onClick={() => setRepayAmount(totalDue.toFixed(2))} className="flex-shrink-0 text-[13px] font-medium text-[#1677FF]">
                  {s.jiebei_repay_all}
                </button>
              </div>
              <div className="mt-3 text-[12px] text-gray-500">
                {s.jiebei_total_due} {money(totalDue)}（{s.jiebei_interest.replace('（优先还）', '')} {money(interestDue)}），{s.jiebei_partial_supported}
              </div>
            </div>
            <div className="rounded-2xl bg-white px-4 shadow-sm">
              <div className="flex justify-between border-b border-gray-100 py-4 text-[15px]">
                <span>{s.jiebei_interest}</span>
                <span>{money(interestDue)} ›</span>
              </div>
              <div className="flex justify-between py-4 text-[15px]">
                <span>{s.jiebei_principal}</span>
                <span>{money(loan.outstanding)}</span>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-[16px] font-semibold">{s.jiebei_payment_method}</div>
              <div className="mt-4 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1677FF] text-[14px] font-bold text-white">¥</span>
                <span className="flex-1 text-[15px]">{s.finance_mock_cash}（{money(finance.cashBalance)}）</span>
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1677FF] text-white"><IcCheckCircle size={14} /></span>
              </div>
              <div className="mt-4 rounded-xl bg-[#FFF4EC] px-3 py-2.5 text-[12px] text-[#9B4B22]">
                模拟还款：不会扣减真实银行卡或支付宝余额
              </div>
            </div>
            <Message text={message} />
          </div>
          <div className="sticky bottom-0 z-30 mt-auto border-t border-gray-100 bg-white p-3">
            <PrimaryButton
              props={bindTap<HTMLButtonElement>(
                { kind: 'action', id: 'finance.jiebei.repay.submit' },
                { params: { loanId: loan.id }, onTrigger: submit },
              )}
            >
              {s.jiebei_repay_confirm}
            </PrimaryButton>
          </div>
        </div>
      </Shell>
    );
  }

  if (mode === 'bills') {
    return (
      <Shell title={s.jiebei_check_repay}>
        <div className="space-y-3 p-4">
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex justify-between"><span className="text-[13px] text-gray-500">{s.jiebei_total_limit}</span><span>¥{money(credit.totalLimit)}</span></div>
            <div className="mt-2 flex justify-between"><span className="text-[13px] text-gray-500">{s.jiebei_available_limit}</span><span className="font-semibold text-[#1677FF]">¥{money(credit.availableLimit)}</span></div>
          </div>
          {credit.loans.length === 0 ? <EmptyState text={s.jiebei_no_loans} /> : credit.loans.map(loan => (
            <div key={loan.id} className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="text-[16px] font-semibold">¥{money(loan.principal)}</div>
                <span className={`text-[12px] ${loan.status === 'paid' ? 'text-green-600' : 'text-orange-500'}`}>{loan.status === 'paid' ? '已还清' : '待还本金 ¥' + money(loan.outstanding)}</span>
              </div>
              <div className="mt-2 text-[12px] text-gray-400">{loan.termMonths} 个月 · 演示年化 {loan.annualRate.toFixed(1)}%</div>
              {loan.status === 'active' && (
                <button
                  type="button"
                  {...bindTap<HTMLButtonElement>('finance.jiebei.repay.open', { params: { loanId: loan.id } })}
                  className="mt-3 h-9 rounded-full border border-[#1677FF] px-4 text-[13px] text-[#1677FF]"
                >
                  {s.jiebei_repay_title}
                </button>
              )}
            </div>
          ))}
          {credit.repayments.length > 0 && (
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="mb-3 text-[16px] font-semibold">{s.repayment_records}</div>
              {credit.repayments.slice(0, 6).map(item => (
                <div key={item.id} className="flex justify-between border-t border-gray-100 py-3 text-[13px] first:border-t-0">
                  <div>
                    <div className="font-medium">模拟还款</div>
                    <div className="mt-1 text-[11px] text-gray-400">{formatDateTime(item.timestamp)}</div>
                  </div>
                  <span className="font-medium text-[#1677FF]">-¥{money(item.amount)}</span>
                </div>
              ))}
            </div>
          )}
          <Message text={message} />
        </div>
      </Shell>
    );
  }

  if (!credit.activated) {
    return (
      <Shell title={s.jiebei_credit_title} statusBar="light" headerTone="blue">
        <div className="flex-1 bg-gradient-to-b from-[#1677FF] via-[#55B8FF] to-[#F4F7FA] p-3">
          <div className="rounded-[24px] bg-white p-6 text-center shadow-lg">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-[#1677FF]"><IcLoan size={32} /></div>
            <div className="mt-4 text-[20px] font-semibold">{s.jiebei_activate_mock}</div>
            <div className="mt-2 text-[13px] text-gray-500">{s.finance_mock_only}</div>
            <div className="mt-5">
              <PrimaryButton
                props={bindTap<HTMLButtonElement>(
                  { kind: 'action', id: 'finance.jiebei.activate.submit' },
                  { onTrigger: activateCreditLoanMock },
                )}
              >
                {s.jiebei_activate_mock}
              </PrimaryButton>
            </div>
          </div>
        </div>
      </Shell>
    );
  }

  return (
    <Shell title={s.jiebei_credit_title} statusBar="light" headerTone="blue">
      <div className="flex-1 bg-gradient-to-b from-[#1677FF] via-[#55B8FF] to-[#F4F7FA] px-3 pb-8 pt-5">
        <div className="rounded-[24px] bg-white px-5 pb-7 pt-9 text-center shadow-lg">
          <div className="text-[18px] text-gray-600">{s.jiebei_can_borrow}</div>
          <div className="mt-3 text-[46px] font-semibold leading-none tracking-tight text-gray-900 tabular-nums">{money(credit.availableLimit)}</div>
          <div className="mx-auto mt-5 inline-flex items-center gap-2 rounded-lg bg-[#EAF3FF] px-3 py-2 text-[12px] text-gray-600">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#1677FF] text-[10px] text-white">i</span>
            近期临时额度提升 10,000元
          </div>
          <div className="mt-5 text-[13px] text-gray-700">
            <span className="mr-2 rounded bg-orange-500 px-1.5 py-1 text-[11px] text-white">限时</span>
            {s.jiebei_rate_line}
          </div>
          <button
            type="button"
            {...bindTap<HTMLButtonElement>('finance.jiebei.borrow.open')}
            className="mt-6 h-12 w-full rounded-full bg-[#1677FF] text-[18px] font-semibold text-white active:bg-[#0E6AE6]"
          >
            {s.jiebei_go_borrow}
          </button>
          <div className="mt-4 text-[14px] font-medium text-[#1677FF]">低价保障 · 立即降利率 ›</div>
        </div>
        <div className="mt-3 overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-4">
            <div>
              <div className="text-[16px] font-medium text-gray-900">{s.jiebei_growth_center}</div>
              <div className="mt-1 text-[12px] text-gray-400">{s.jiebei_growth_hint}</div>
            </div>
            <span className="text-[18px] text-gray-300">›</span>
          </div>
          <button
            type="button"
            {...bindTap<HTMLButtonElement>('finance.jiebei.bills.open')}
            className="flex w-full items-center justify-between px-4 py-4 text-left active:bg-gray-50"
          >
            <span className="text-[16px] font-medium text-gray-900">{s.jiebei_check_repay}</span>
            <span className="text-[18px] text-gray-300">›</span>
          </button>
        </div>
        <div className="mt-10 text-center text-[12px] text-gray-400">
          由蚂蚁智信合作的金融机构提供服务
        </div>
        <div className="mt-2 text-center text-[11px] text-gray-300">
          {s.finance_mock_only}
        </div>
      </div>
    </Shell>
  );
}

export const FinanceDomainView: React.FC<FinanceDomainViewProps> = ({ module, mode }) => {
  if (module === 'deposit') return <DepositView mode={mode} />;
  if (module === 'gold') return <GoldView mode={mode} />;
  if (module === 'stocks') return <StocksView mode={mode} />;
  if (module === 'insurance') return <InsuranceView mode={mode} />;
  if (module === 'pension') return <PensionView mode={mode} />;
  return <JiebeiView mode={mode} />;
};
