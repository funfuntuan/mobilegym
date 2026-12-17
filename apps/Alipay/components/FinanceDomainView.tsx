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
type FinanceMode = 'main' | 'product' | 'order' | 'buy' | 'sell' | 'borrow' | 'bills';

interface FinanceDomainViewProps {
  module: FinanceModule;
  mode: FinanceMode;
}

const money = (value: number) =>
  Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const pct = (value: number) => `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;

const formatDateTime = (timestamp: number) => {
  const d = TimeService.fromTimestamp(timestamp);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const ProductName: React.FC<{ item: { name: string; nameEn: string } }> = ({ item }) => {
  const isEnglish = useLocale() === 'en';
  return <>{isEnglish ? item.nameEn : item.name}</>;
};

function Shell({
  title,
  children,
  statusBar = 'dark',
}: {
  title: string;
  children: React.ReactNode;
  statusBar?: 'dark' | 'light';
}) {
  const { bindBack } = useAlipayGestures();
  return (
    <div
      className="flex min-h-full flex-col bg-[#F5F6F8] pt-10 text-gray-900"
      data-status-bar-foreground={statusBar}
    >
      <header className="sticky top-0 z-30 flex h-[52px] items-center border-b border-gray-100 bg-white px-3">
        <button
          type="button"
          {...bindBack<HTMLButtonElement>()}
          className="flex h-10 w-10 items-center justify-center rounded-full active:bg-gray-100"
          aria-label="back"
        >
          <IcNavBack size={24} className="text-gray-900" strokeWidth={1.7} />
        </button>
        <h1 className="flex-1 text-center text-[18px] font-semibold text-gray-900">{title}</h1>
        <div className="h-10 w-10" />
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

function BottomTabs({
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

function EmptyState({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center py-16 text-gray-400">
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-[#1677FF]">
        <IcInfo size={26} />
      </div>
      <span className="text-[14px]">{text}</span>
    </div>
  );
}

function PrimaryButton({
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

function Message({ text }: { text: string }) {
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
  const { bindTap } = useAlipayGestures();
  const [searchParams] = useSearchParams();
  const { productId } = useParams<{ productId: string }>();
  const finance = useAlipayStore(state => state.finance);
  const buyDeposit = useAlipayStore(state => state.buyDeposit);
  const redeemDeposit = useAlipayStore(state => state.redeemDeposit);
  const [amount, setAmount] = React.useState('');
  const [message, setMessage] = React.useState('');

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
                return (
                  <div key={holding.id} className="rounded-2xl bg-white p-4 shadow-sm">
                    <div className="text-[16px] font-semibold"><ProductName item={product} /></div>
                    <div className="mt-2 text-[24px] font-semibold tabular-nums">¥{money(holding.principal)}</div>
                    <div className="mt-1 text-[12px] text-gray-400">{product.termLabel} · {product.annualRate.toFixed(2)}%</div>
                    <button
                      type="button"
                      {...bindTap<HTMLButtonElement>(
                        { kind: 'action', id: 'finance.deposit.redeem.submit' },
                        {
                          params: { holdingId: holding.id },
                          onTrigger: () => {
                            redeemDeposit(holding.id);
                            setMessage(s.finance_success);
                          },
                        },
                      )}
                      className="mt-3 h-9 rounded-full border border-[#1677FF] px-4 text-[13px] text-[#1677FF]"
                    >
                      {s.deposit_redeem}
                    </button>
                  </div>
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
  const [message, setMessage] = React.useState('');

  if (mode === 'product') {
    const product = ALIPAY_CONFIG.goldProducts.find(item => item.id === productId);
    if (!product) return <Shell title={s.gold_title}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    return (
      <Shell title={s.finance_product_detail}>
        <div className="p-4">
          <div className="rounded-2xl bg-gradient-to-b from-[#FFF4D9] to-white p-5 shadow-sm">
            <div className="text-[20px] font-semibold"><ProductName item={product} /></div>
            <div className="mt-1 text-[12px] text-gray-500">{product.provider}</div>
            <div className="mt-5 text-[34px] font-semibold text-[#9C671A]">{product.price.toFixed(product.kind === 'fund' ? 3 : 2)}</div>
            <div className="mt-1 text-[13px] text-gray-500">{product.unit} · <span className={product.changePct >= 0 ? 'text-[#E83632]' : 'text-green-600'}>{pct(product.changePct)}</span></div>
            <p className="mt-4 rounded-xl bg-white p-3 text-[13px] leading-relaxed text-gray-600">{product.description}</p>
          </div>
          <div className="mt-4">
            <PrimaryButton
              tone="gold"
              props={bindTap<HTMLButtonElement>('finance.gold.trade.open', { params: { productId: product.id } })}
            >
              {s.gold_buy} / {s.gold_sell}
            </PrimaryButton>
          </div>
        </div>
      </Shell>
    );
  }

  if (mode === 'buy' || mode === 'sell') {
    const product = ALIPAY_CONFIG.goldProducts.find(item => item.id === productId);
    if (!product) return <Shell title={s.gold_title}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    const holding = finance.goldHoldings.find(item => item.productId === product.id);
    const submitBuy = () => {
      const parsed = Number.parseFloat(buyAmount);
      const ok = Number.isFinite(parsed) && buyGold(product.id, parsed);
      setMessage(ok ? s.finance_success : parsed > finance.cashBalance ? s.finance_insufficient : s.finance_invalid_amount);
      if (ok) setBuyAmount('');
    };
    const submitSell = () => {
      const parsed = Number.parseFloat(sellAmount);
      const ok = Number.isFinite(parsed) && sellGold(product.id, parsed);
      setMessage(ok ? s.finance_success : s.finance_invalid_amount);
      if (ok) setSellAmount('');
    };
    return (
      <Shell title={s.gold_title}>
        <div className="space-y-3 p-4">
          <div className="rounded-2xl bg-gradient-to-b from-[#FFF4D9] to-white p-4">
            <div className="text-[17px] font-semibold"><ProductName item={product} /></div>
            <div className="mt-2 text-[28px] font-semibold text-[#9C671A]">{product.price.toFixed(product.kind === 'fund' ? 3 : 2)}</div>
            <div className="text-[12px] text-gray-500">{product.unit} · {product.provider}</div>
          </div>
          <div className="rounded-xl bg-white p-4">
            <div className="mb-3 text-[15px] font-semibold">{s.gold_buy}</div>
            <AmountField value={buyAmount} onChange={setBuyAmount} />
            <div className="mt-2 text-[12px] text-gray-500">{s.finance_mock_cash} ¥{money(finance.cashBalance)}</div>
            <div className="mt-3">
              <PrimaryButton
                tone="gold"
                props={bindTap<HTMLButtonElement>(
                  { kind: 'action', id: 'finance.gold.buy.submit' },
                  { params: { productId: product.id }, onTrigger: submitBuy },
                )}
              >
                {s.gold_confirm_buy}
              </PrimaryButton>
            </div>
          </div>
          <div className="rounded-xl bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[15px] font-semibold">{s.gold_sell}</span>
              <span className="text-[12px] text-gray-500">{s.gold_holdings} ¥{money(holding ? holding.grams * product.price : 0)}</span>
            </div>
            <AmountField value={sellAmount} onChange={setSellAmount} />
            <div className="mt-3">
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
          <Message text={message} />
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
              {...bindTap<HTMLButtonElement>('finance.gold.trade.open', { params: { productId: product.id } })}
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
              return (
                <div key={item.productId} className="flex justify-between border-t border-gray-100 py-3 text-[13px] first:border-t-0">
                  <span>{product.name}</span>
                  <span className="font-medium">{item.grams.toFixed(3)} 克</span>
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
              <div className="text-[12px] text-gray-500">3分钟模拟开户，行情来了不错过</div>
              <div className="mt-2 flex items-center justify-between">
                <div className="text-[24px] font-semibold text-gray-900">极速开户，把握机会</div>
                <button type="button" {...bindTap<HTMLButtonElement>('finance.stocks.account.open')} className="rounded-full bg-[#E83632] px-4 py-2 text-[13px] text-white">模拟开户</button>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-3 rounded-2xl bg-white p-4 shadow-sm">
              {[
                { label: '热门股票', icon: IcTrend, props: bindTap<HTMLButtonElement>('finance.stocks.tab.market') },
                { label: '股票自选', icon: IcChart, props: bindTap<HTMLButtonElement>('finance.stocks.tab.watchlist') },
                { label: '模拟账户', icon: IcBank, props: bindTap<HTMLButtonElement>('finance.stocks.tab.account') },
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
  const { bindTap } = useAlipayGestures();
  const [searchParams] = useSearchParams();
  const { productId } = useParams<{ productId: string }>();
  const finance = useAlipayStore(state => state.finance);
  const buyInsurancePolicy = useAlipayStore(state => state.buyInsurancePolicy);
  const renewInsurancePolicy = useAlipayStore(state => state.renewInsurancePolicy);
  const submitInsuranceClaim = useAlipayStore(state => state.submitInsuranceClaim);
  const advanceInsuranceClaim = useAlipayStore(state => state.advanceInsuranceClaim);
  const [message, setMessage] = React.useState('');
  const [claimAmount, setClaimAmount] = React.useState('500');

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
              <div className="mt-3 flex items-center gap-2">
                <span className="text-[12px] text-gray-500">{s.insurance_claim_amount}</span>
                <input
                  value={claimAmount}
                  onChange={event => setClaimAmount(event.target.value.replace(/[^\d.]/g, ''))}
                  inputMode="decimal"
                  className="min-w-0 flex-1 rounded-lg border border-gray-200 px-3 py-2 text-[14px] outline-none"
                />
              </div>
            </div>
            {finance.insurancePolicies.map(policy => {
              const product = ALIPAY_CONFIG.insuranceProducts.find(item => item.id === policy.productId);
              if (!product) return null;
              return (
                <div key={policy.id} className="rounded-2xl bg-white p-4 shadow-sm">
                  <div className="flex justify-between">
                    <div className="text-[16px] font-semibold"><ProductName item={product} /></div>
                    <span className="text-[12px] text-green-600">{s.insurance_active}</span>
                  </div>
                  <div className="mt-2 text-[12px] text-gray-400">保单号 {policy.policyNo}</div>
                  <div className="mt-3 flex justify-between text-[13px]"><span className="text-gray-500">{s.insurance_coverage}</span><span>¥{money(policy.coverage)}</span></div>
                  <div className="mt-2 flex justify-between text-[12px] text-gray-500">
                    <span>{s.insurance_expires} {formatDateTime(policy.expiresAt).slice(0, 10)}</span>
                    <span>{s.insurance_renewals} {policy.renewalCount} 次</span>
                  </div>
                  <div className="mt-3 flex gap-2">
                    {policy.renewable && (
                      <button
                        type="button"
                        {...bindTap<HTMLButtonElement>(
                          { kind: 'action', id: 'finance.insurance.policy.renew.submit' },
                          {
                            params: { policyId: policy.id },
                            onTrigger: () => {
                              const ok = renewInsurancePolicy(policy.id);
                              setMessage(ok ? s.finance_success : s.finance_insufficient);
                            },
                          },
                        )}
                        className="h-9 flex-1 rounded-full border border-[#1677FF] text-[13px] text-[#1677FF]"
                      >
                        {s.insurance_renew}
                      </button>
                    )}
                    <button
                      type="button"
                      {...bindTap<HTMLButtonElement>(
                        { kind: 'action', id: 'finance.insurance.policy.claim.submit' },
                        {
                          params: { policyId: policy.id },
                          onTrigger: () => {
                            const parsed = Number.parseFloat(claimAmount);
                            const ok = Number.isFinite(parsed) && submitInsuranceClaim(policy.id, parsed);
                            setMessage(ok ? s.finance_success : s.finance_invalid_amount);
                          },
                        },
                      )}
                      className="h-9 flex-1 rounded-full bg-[#1677FF] text-[13px] text-white"
                    >
                      {s.insurance_claim}
                    </button>
                  </div>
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
  const { bindTap } = useAlipayGestures();
  const [searchParams] = useSearchParams();
  const { productId } = useParams<{ productId: string }>();
  const finance = useAlipayStore(state => state.finance);
  const contributePension = useAlipayStore(state => state.contributePension);
  const withdrawPension = useAlipayStore(state => state.withdrawPension);
  const [amount, setAmount] = React.useState('');
  const [withdrawAmount, setWithdrawAmount] = React.useState('1000');
  const [message, setMessage] = React.useState('');

  if (mode === 'product') {
    const product = ALIPAY_CONFIG.pensionProducts.find(item => item.id === productId);
    if (!product) return <Shell title={s.pension_title}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    return (
      <Shell title={isEnglish ? product.nameEn : product.name}>
        <div className="p-4">
          <div className="rounded-2xl bg-gradient-to-b from-[#FFF1E4] to-white p-5 shadow-sm">
            <div className="text-[12px] text-gray-500">{product.carrier}</div>
            <div className="mt-2 text-[22px] font-semibold"><ProductName item={product} /></div>
            <div className="mt-5 text-[34px] font-semibold text-[#E83632]">{product.annualReturn.toFixed(2)}%</div>
            <div className="mt-1 text-[12px] text-gray-500">演示年化收益率</div>
            <div className="mt-4 flex justify-between text-[13px]"><span className="text-gray-500">{s.deposit_term}</span><span>{product.termLabel}</span></div>
            <p className="mt-4 rounded-xl bg-white p-3 text-[13px] leading-relaxed text-gray-600">{isEnglish ? product.descriptionEn : product.description}</p>
          </div>
          <div className="mt-4">
            <PrimaryButton props={bindTap<HTMLButtonElement>('finance.pension.trade.open', { params: { productId: product.id } })}>{s.pension_contribute}</PrimaryButton>
          </div>
        </div>
      </Shell>
    );
  }

  if (mode === 'buy') {
    const product = ALIPAY_CONFIG.pensionProducts.find(item => item.id === productId);
    if (!product) return <Shell title={s.pension_title}><EmptyState text={s.finance_invalid_amount} /></Shell>;
    const submit = () => {
      const parsed = Number.parseFloat(amount);
      const ok = Number.isFinite(parsed) && contributePension(product.id, parsed);
      setMessage(ok ? s.finance_success : parsed > finance.cashBalance ? s.finance_insufficient : s.finance_invalid_amount);
      if (ok) setAmount('');
    };
    return (
      <Shell title={s.pension_contribute}>
        <div className="space-y-3 p-4">
          <div className="rounded-xl bg-white p-4">
            <div className="text-[17px] font-semibold"><ProductName item={product} /></div>
            <div className="mt-1 text-[12px] text-gray-500">{product.carrier} · {product.minAmount} 元起</div>
          </div>
          <AmountField value={amount} onChange={setAmount} />
          <div className="rounded-xl bg-white px-4 py-3 text-[13px] text-gray-500">
            <div className="flex justify-between"><span>{s.finance_mock_cash}</span><span className="font-medium text-gray-900">¥{money(finance.cashBalance)}</span></div>
          </div>
          <Message text={message} />
          <PrimaryButton
            props={bindTap<HTMLButtonElement>(
              { kind: 'action', id: 'finance.pension.contribute.submit' },
              { params: { productId: product.id }, onTrigger: submit },
            )}
          >
            {s.pension_confirm_contribute}
          </PrimaryButton>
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
          <div className="mt-3 flex gap-2 text-[11px] text-gray-500">
            <span className={`rounded-full px-2 py-1 ${finance.pensionAccount.personalOpened ? 'bg-green-50 text-green-600' : 'bg-gray-100'}`}>
              {finance.pensionAccount.personalOpened ? '个人养老金已模拟开通' : '个人养老金未开通'}
            </span>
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
        {tab === 'retire' && (
          <div className="mt-3 rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[16px] font-semibold">{s.pension_withdraw}</span>
              <span className="text-[12px] text-gray-400">{s.pension_withdraw_amount}</span>
            </div>
            <div className="mt-3 flex gap-2">
              <input
                value={withdrawAmount}
                onChange={event => setWithdrawAmount(event.target.value.replace(/[^\d.]/g, ''))}
                inputMode="decimal"
                className="min-w-0 flex-1 rounded-lg border border-gray-200 px-3 py-2 text-[15px] outline-none"
              />
              <button
                type="button"
                {...bindTap<HTMLButtonElement>(
                  { kind: 'action', id: 'finance.pension.withdraw.submit' },
                  {
                    onTrigger: () => {
                      const parsed = Number.parseFloat(withdrawAmount);
                      const ok = Number.isFinite(parsed) && withdrawPension(parsed);
                      setMessage(ok ? s.finance_success : s.finance_insufficient);
                    },
                  },
                )}
                className="flex-shrink-0 rounded-lg bg-[#1677FF] px-4 text-[13px] font-medium text-white"
              >
                {s.pension_withdraw}
              </button>
            </div>
            <Message text={message} />
            {finance.pensionAccount.withdrawals.length > 0 && (
              <div className="mt-3">
                <div className="text-[13px] font-medium text-gray-600">{s.pension_withdrawals}</div>
                {finance.pensionAccount.withdrawals.map(item => (
                  <div key={item.id} className="mt-2 flex justify-between text-[12px] text-gray-500">
                    <span>{formatDateTime(item.timestamp)}</span>
                    <span className="text-[#1677FF]">+¥{money(item.amount)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        <Message text={message} />
      </div>
    </Shell>
  );
}

// ── Credit loan ─────────────────────────────────────────────────────

function JiebeiView({ mode }: { mode: FinanceMode }) {
  const s = useAlipayStrings();
  const { bindTap } = useAlipayGestures();
  const finance = useAlipayStore(state => state.finance);
  const activateCreditLoanMock = useAlipayStore(state => state.activateCreditLoanMock);
  const borrowCreditLoan = useAlipayStore(state => state.borrowCreditLoan);
  const repayCreditLoan = useAlipayStore(state => state.repayCreditLoan);
  const [amount, setAmount] = React.useState('');
  const [term, setTerm] = React.useState(6);
  const [message, setMessage] = React.useState('');
  const credit = finance.creditLoan;

  if (mode === 'borrow') {
    const submit = () => {
      const parsed = Number.parseFloat(amount);
      const ok = Number.isFinite(parsed) && borrowCreditLoan(parsed, term);
      setMessage(ok ? s.finance_success : s.finance_invalid_amount);
      if (ok) setAmount('');
    };
    return (
      <Shell title={s.jiebei_borrow}>
        <div className="space-y-3 p-4">
          <div className="rounded-2xl bg-gradient-to-br from-[#1677FF] to-[#55A7FF] p-4 text-white shadow-sm">
            <div className="text-[12px] text-white/80">{s.jiebei_available_limit}</div>
            <div className="mt-1 text-[32px] font-semibold">¥{money(credit.availableLimit)}</div>
          </div>
          {!credit.activated ? (
            <div className="rounded-2xl bg-white p-5 text-center text-[14px] text-gray-600 shadow-sm">
              请先返回借呗首页，点击“{s.jiebei_activate_mock}”。
            </div>
          ) : (
            <>
              <AmountField value={amount} onChange={setAmount} />
              <div className="rounded-xl bg-white p-4">
                <label className="text-[13px] text-gray-500">{s.jiebei_term}</label>
                <select value={term} onChange={event => setTerm(Number(event.target.value))} className="mt-2 w-full rounded-lg border border-gray-200 bg-white py-2.5 outline-none">
                  {ALIPAY_CONFIG.creditLoanTerms.map(months => <option key={months} value={months}>{months} 个月</option>)}
                </select>
              </div>
              <Message text={message} />
              <PrimaryButton
                props={bindTap<HTMLButtonElement>(
                  { kind: 'action', id: 'finance.jiebei.borrow.submit' },
                  { onTrigger: submit },
                )}
              >
                {s.jiebei_confirm_borrow}
              </PrimaryButton>
            </>
          )}
          <MockNotice />
        </div>
      </Shell>
    );
  }

  if (mode === 'bills') {
    return (
      <Shell title={s.jiebei_bills}>
        <div className="space-y-3 p-4">
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex justify-between"><span className="text-[13px] text-gray-500">{s.jiebei_total_limit}</span><span>¥{money(credit.totalLimit)}</span></div>
            <div className="mt-2 flex justify-between"><span className="text-[13px] text-gray-500">{s.jiebei_available_limit}</span><span className="font-semibold text-[#1677FF]">¥{money(credit.availableLimit)}</span></div>
          </div>
          {credit.loans.length === 0 ? <EmptyState text={s.jiebei_no_loans} /> : credit.loans.map(loan => (
            <div key={loan.id} className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="text-[16px] font-semibold">¥{money(loan.principal)}</div>
                <span className={`text-[12px] ${loan.status === 'paid' ? 'text-green-600' : 'text-orange-500'}`}>{loan.status === 'paid' ? '已还清' : '待还 ¥' + money(loan.outstanding)}</span>
              </div>
              <div className="mt-2 text-[12px] text-gray-400">{loan.termMonths} 个月 · 演示年化 {loan.annualRate.toFixed(1)}%</div>
              {loan.status === 'active' && (
                <button
                  type="button"
                  {...bindTap<HTMLButtonElement>(
                    { kind: 'action', id: 'finance.jiebei.repay.submit' },
                    {
                      params: { loanId: loan.id },
                      onTrigger: () => {
                        const ok = repayCreditLoan(loan.id, loan.outstanding);
                        setMessage(ok ? s.finance_success : s.finance_insufficient);
                      },
                    },
                  )}
                  className="mt-3 h-9 rounded-full border border-[#1677FF] px-4 text-[13px] text-[#1677FF]"
                >
                  {s.jiebei_repay_all}
                </button>
              )}
            </div>
          ))}
          <Message text={message} />
        </div>
      </Shell>
    );
  }

  return (
    <Shell title={s.jiebei_title}>
      <div className="bg-gradient-to-b from-[#BFDDFF] to-[#F5F6F8] px-3 pb-4 pt-4">
        <div className="rounded-2xl bg-white/95 p-5 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-[#1677FF]"><IcLoan size={32} /></div>
          <div className="mt-3 text-[22px] font-semibold">{credit.activated ? s.jiebei_title : s.jiebei_activate_mock}</div>
          <div className="mt-1 text-[13px] text-gray-500">{s.finance_mock_only}</div>
          {credit.activated ? (
            <>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-blue-50 p-3"><div className="text-[12px] text-gray-500">{s.jiebei_total_limit}</div><div className="mt-1 text-[20px] font-semibold">¥{money(credit.totalLimit)}</div></div>
                <div className="rounded-xl bg-blue-50 p-3"><div className="text-[12px] text-gray-500">{s.jiebei_available_limit}</div><div className="mt-1 text-[20px] font-semibold text-[#1677FF]">¥{money(credit.availableLimit)}</div></div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <PrimaryButton props={bindTap<HTMLButtonElement>('finance.jiebei.borrow.open')}>{s.jiebei_borrow}</PrimaryButton>
                <PrimaryButton props={bindTap<HTMLButtonElement>('finance.jiebei.bills.open')}>{s.jiebei_bills}</PrimaryButton>
              </div>
            </>
          ) : (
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
          )}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {[
            ['快速查额', '最高 5 万元'],
            ['按日计息', '随借随还'],
            ['本地模拟', '不连接真实资金'],
          ].map(([title, desc]) => (
            <div key={title} className="rounded-xl bg-white p-3 text-center shadow-sm">
              <div className="text-[13px] font-medium">{title}</div>
              <div className="mt-1 text-[11px] text-gray-400">{desc}</div>
            </div>
          ))}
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
