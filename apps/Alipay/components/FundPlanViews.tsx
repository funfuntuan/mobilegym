import React from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { ALIPAY_CONFIG } from '../data';
import { useAlipayStrings } from '../hooks/useAlipayStrings';
import { useAlipayGestures } from '../hooks/useAlipayGestures';
import {
  IcCheckCircle,
  IcHeadphone,
  IcInfo,
  IcShield,
  IcTrend,
} from '../res/icons';
import { useAlipayStore } from '../state';
import type {
  FundAutoInvestPlan,
  FundProduct,
  FundSellPlan,
  FundTransaction,
  FundTrendBuyPlan,
} from '../types';
import {
  EmptyState,
  Message,
  ProductName,
  Shell,
  money,
} from './FinanceDomainView';
import * as TimeService from '../../../os/TimeService';

type FundPlanKind =
  | 'auto'
  | 'trend'
  | 'arrival'
  | 'target_profit'
  | 'batch_profit'
  | 'drawdown_profit';

type PaymentOption = {
  id: string;
  label: string;
  sub: string;
};

const WEEKDAYS = ['周一', '周二', '周三', '周四', '周五'];
const MONTH_DAYS = ['1日', '8日', '15日', '20日', '28日'];

const FUND_TREND_INDEXES = [
  { name: '中证500', similarity: 74.58, time: '12-31 15:00', value: '6444.33' },
  { name: '创业板指', similarity: 72.01, time: '12-31 15:00', value: '2227.20' },
  { name: '沪深300', similarity: 65.28, time: '12-31 15:00', value: '3985.80' },
];

const PLAN_LABELS: Record<FundPlanKind, string> = {
  auto: '定投',
  trend: '涨跌幅买入',
  arrival: '到账买入',
  target_profit: '目标收益止盈',
  batch_profit: '分批止盈',
  drawdown_profit: '回撤止盈',
};

const pad2 = (value: number) => String(value).padStart(2, '0');

const formatDate = (timestamp: number) => {
  const d = TimeService.fromTimestamp(timestamp);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};

const formatCnDate = (timestamp: number) => {
  if (timestamp <= 0) return '长期有效';
  const d = TimeService.fromTimestamp(timestamp);
  return `${d.getFullYear()}年${pad2(d.getMonth() + 1)}月${pad2(d.getDate())}日`;
};

const expiryTimestamp = (days: number) => TimeService.now() + days * 24 * 60 * 60 * 1000;

const formatShares = (shares: number) =>
  shares.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const usePlanPayment = () => {
  const finance = useAlipayStore(state => state.finance);
  const bankCards = useAlipayStore(state => state.bankCards);
  const bound = bankCards.find(card => card.bound);
  const bankLabel = bound
    ? `${bound.bankName.replace(/\s*储蓄卡\s*$/, '').trim()}储蓄卡(${bound.last4})`
    : '';
  const options: PaymentOption[] = [
    {
      id: 'cash',
      label: '模拟可用资金',
      sub: `最多支付${money(finance.cashBalance)}元`,
    },
    ...(bound
      ? [{ id: 'bank', label: bankLabel, sub: `最多支付${money(bound.available)}元` }]
      : []),
  ];
  const defaultOption = options.find(item => item.id === (bound ? 'bank' : 'cash')) ?? options[0];
  return { finance, options, defaultOption };
};

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl bg-white shadow-sm ${className}`}>{children}</div>;
}

function PlanSubmitButton({
  disabled,
  children,
  props,
}: {
  disabled?: boolean;
  children: React.ReactNode;
  props?: React.ButtonHTMLAttributes<HTMLButtonElement>;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      {...props}
      className={`h-12 w-full rounded-full text-[18px] font-medium text-white ${
        disabled ? 'bg-[#8ABFFF]' : 'bg-[#1677FF] active:bg-[#0F65DB]'
      }`}
    >
      {children}
    </button>
  );
}

function BottomSheet({
  title,
  onClose,
  children,
}: {
  title?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[80] flex items-end bg-black/45" onClick={onClose}>
      <div
        className="max-h-[88%] w-full overflow-y-auto rounded-t-2xl bg-white px-4 pb-6 pt-5"
        onClick={event => event.stopPropagation()}
      >
        {title && (
          <div className="relative flex items-center justify-center pb-2">
            <span className="text-[20px] font-medium text-gray-900">{title}</span>
            <button type="button" onClick={onClose} className="absolute right-0 text-[28px] leading-none text-gray-700">×</button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

function FundProductBadge({ product, size = 'md' }: { product: FundProduct; size?: 'sm' | 'md' }) {
  return (
    <div
      className={`flex flex-shrink-0 items-center justify-center rounded bg-red-50 font-bold text-[#D71920] ${
        size === 'sm' ? 'h-8 w-8 text-[10px]' : 'h-10 w-10 text-[11px]'
      }`}
    >
      {product.company.replace('基金', '').slice(0, 2)}
    </div>
  );
}

function ProductRow({ product, arrow = false }: { product: FundProduct; arrow?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <FundProductBadge product={product} />
      <div className="min-w-0 flex-1 truncate text-[18px] font-semibold text-gray-900">
        <ProductName item={product} />
      </div>
      {arrow && <span className="flex-shrink-0 text-[24px] text-gray-300">›</span>}
    </div>
  );
}

function PlanCheckbox({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: () => void;
  children: React.ReactNode;
}) {
  return (
    <button type="button" onClick={onChange} className="flex w-full items-start gap-2 text-left">
      <span
        className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border ${
          checked ? 'border-[#1677FF] bg-[#1677FF] text-white' : 'border-gray-300 bg-white'
        }`}
      >
        {checked && <IcCheckCircle size={13} />}
      </span>
      <span className="text-[12px] leading-relaxed text-gray-500">{children}</span>
    </button>
  );
}

function MiniTrendChart({ tone = 'red' }: { tone?: 'red' | 'blue' }) {
  const stroke = tone === 'blue' ? '#1677FF' : '#D93745';
  return (
    <svg viewBox="0 0 160 48" className="h-12 w-40" preserveAspectRatio="none">
      <path d="M2 34 L18 22 L30 30 L46 14 L62 38 L78 22 L96 18 L114 28 L132 12 L158 20" fill="none" stroke={stroke} strokeWidth="2" />
      {[46, 62, 78, 96, 114].map((x, i) => (
        <circle key={x} cx={x} cy={[14, 38, 22, 18, 28][i]} r="2.4" fill="white" stroke={stroke} strokeWidth="1.6" />
      ))}
    </svg>
  );
}

function ProductPickerSheet({
  mode,
  onClose,
  onSelect,
}: {
  mode: 'buy' | 'sell';
  onClose: () => void;
  onSelect: (productId: string) => void;
}) {
  const finance = useAlipayStore(state => state.finance);
  const [tab, setTab] = React.useState<'watchlist' | 'holdings' | 'recent' | 'recommend'>(mode === 'sell' ? 'holdings' : 'watchlist');
  const products = ALIPAY_CONFIG.fundProducts;
  const holdingIds = finance.fundHoldings.map(item => item.productId);
  const holdingMap = new Map(finance.fundHoldings.map(item => [item.productId, item]));
  let list: FundProduct[];
  if (tab === 'holdings') {
    list = holdingIds.map(id => products.find(item => item.id === id)).filter(Boolean) as FundProduct[];
  } else if (tab === 'watchlist') {
    const selected = finance.fundWatchlist.map(id => products.find(item => item.id === id)).filter(Boolean) as FundProduct[];
    list = selected.length > 0 ? selected : products.slice(0, 4);
  } else if (tab === 'recent') {
    list = products.filter(item => !holdingIds.includes(item.id)).slice(0, 4);
  } else {
    list = products;
  }
  const tabs = mode === 'sell'
    ? [{ key: 'holdings' as const, label: '持有' }]
    : [
        { key: 'watchlist' as const, label: '自选' },
        { key: 'holdings' as const, label: '持有' },
        { key: 'recent' as const, label: '最近浏览' },
        { key: 'recommend' as const, label: '推荐' },
      ];
  return (
    <BottomSheet title="选择产品" onClose={onClose}>
      <div className="mt-2 flex gap-8 border-b border-gray-100 px-2">
        {tabs.map(item => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`relative pb-3 text-[18px] ${
              tab === item.key ? 'font-medium text-[#1677FF]' : 'text-gray-700'
            }`}
          >
            {item.label}
            {tab === item.key && <span className="absolute bottom-0 left-1/2 h-[3px] w-10 -translate-x-1/2 rounded-full bg-[#1677FF]" />}
          </button>
        ))}
      </div>
      <div className="mt-3">
        {list.length === 0 && <EmptyState text="暂无可选择的基金" />}
        {list.map(product => {
          const holding = holdingMap.get(product.id);
          const disabled = mode === 'sell' && !holding;
          const holdingRate = holding && holding.costAmount > 0 ? holding.holdingIncome / holding.costAmount * 100 : 0;
          return (
            <div key={product.id} className="flex items-center gap-3 border-b border-gray-100 py-4 last:border-b-0">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[18px] font-medium text-gray-900"><ProductName item={product} /></span>
                  <span className="flex-shrink-0 text-[13px] text-gray-400">详情 ›</span>
                </div>
                <div className="mt-2 flex items-center gap-2 text-[13px]">
                  <span className="rounded bg-[#FFF1EA] px-1.5 py-0.5 text-[11px] text-[#E8673A]">{product.riskLabel}</span>
                  {mode === 'sell' ? (
                    <span className="text-gray-500">
                      持有收益率 <span className={holdingRate >= 0 ? 'text-[#E83632]' : 'text-[#079E77]'}>{holdingRate >= 0 ? '+' : ''}{holdingRate.toFixed(2)}%</span>
                    </span>
                  ) : (
                    <span className="text-gray-500">
                      近1年涨跌幅 <span className={product.oneYearReturn >= 0 ? 'text-[#E83632]' : 'text-[#079E77]'}>{product.oneYearReturn >= 0 ? '+' : ''}{product.oneYearReturn.toFixed(2)}%</span>
                    </span>
                  )}
                </div>
              </div>
              {disabled ? (
                <span className="w-[92px] flex-shrink-0 text-right text-[16px] text-gray-400">暂不可选</span>
              ) : (
                <button
                  type="button"
                  onClick={() => onSelect(product.id)}
                  className="h-10 w-[92px] flex-shrink-0 rounded-full bg-[#1677FF] text-[16px] font-medium text-white active:bg-[#0F65DB]"
                >
                  选择
                </button>
              )}
            </div>
          );
        })}
      </div>
    </BottomSheet>
  );
}

function SellPlanTypeCard({
  kind,
  onOpen,
}: {
  kind: FundPlanKind;
  onOpen: (kind: FundPlanKind) => void;
}) {
  const desc: Record<string, string> = {
    target_profit: '目标收益达成，自动止盈卖出',
    batch_profit: '目标涨幅达成，分批止盈卖出',
    drawdown_profit: '上涨时持有，高点回撤后止盈卖出',
  };
  return (
    <div className="rounded-xl bg-gradient-to-b from-[#EAF4FF] to-white p-3">
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-[#1677FF] text-[13px] font-bold text-white">止</span>
        <span className="text-[17px] font-semibold text-gray-900">{PLAN_LABELS[kind]}</span>
      </div>
      <div className="mt-2 min-h-[42px] text-[12px] leading-relaxed text-gray-500">{desc[kind]}</div>
      <button
        type="button"
        onClick={() => onOpen(kind)}
        className="mt-3 h-8 rounded-full border border-[#1677FF] px-4 text-[13px] text-[#1677FF]"
      >
        去设置 ›
      </button>
    </div>
  );
}

function PlanTypeSheet({
  arrivalEnabled,
  onClose,
  onChoose,
}: {
  arrivalEnabled: boolean;
  onClose: () => void;
  onChoose: (kind: FundPlanKind) => void;
}) {
  const buyRows: Array<{ kind: FundPlanKind; title: string; desc: string; disabled?: boolean; note?: string }> = [
    { kind: 'auto', title: '定投', desc: '设定周期和金额，定期自动投资' },
    { kind: 'trend', title: '涨跌幅买入', desc: '设定目标涨跌幅，达成自动买' },
    {
      kind: 'arrival',
      title: '到账买入',
      desc: '卖出资金不闲置，提前规划买入计划',
      disabled: !arrivalEnabled,
      note: arrivalEnabled ? undefined : '暂无可设置的卖出订单',
    },
  ];
  const sellRows: Array<{ kind: FundPlanKind; title: string; desc: string }> = [
    { kind: 'target_profit', title: '目标收益止盈', desc: '目标收益达成，自动止盈卖出' },
    { kind: 'batch_profit', title: '分批止盈', desc: '目标涨幅达成，分批止盈卖出' },
    { kind: 'drawdown_profit', title: '回撤止盈', desc: '上涨时持有，高点回撤后止盈卖出' },
  ];
  return (
    <BottomSheet onClose={onClose}>
      <div className="flex items-center justify-between">
        <span className="text-[20px] font-semibold text-gray-900">选择计划类型</span>
        <button type="button" onClick={onClose} className="text-[28px] leading-none text-gray-700">×</button>
      </div>
      <div className="mt-5 text-[20px] font-semibold">买入计划</div>
      <div className="mt-3">
        {buyRows.map(row => {
          const disabled = Boolean(row.disabled);
          return (
            <button
              key={row.kind}
              type="button"
              disabled={disabled}
              onClick={() => onChoose(row.kind)}
              className={`flex w-full items-center gap-3 border-b border-gray-100 py-4 text-left ${disabled ? 'opacity-45' : ''}`}
            >
              <span className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-[16px] font-bold text-white ${
                row.kind === 'arrival' ? 'bg-gray-300' : 'bg-gradient-to-br from-[#FF8A65] to-[#FF5A3C]'
              }`}>
                {row.kind === 'auto' ? '定' : row.kind === 'trend' ? '%' : '到'}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-[18px] font-medium text-gray-900">
                  {row.title}
                  {row.note && <span className="text-[14px] font-normal text-gray-500">{row.note}</span>}
                </span>
                <span className="mt-1 block text-[13px] text-gray-400">{row.desc}</span>
              </span>
              <span className="text-[24px] text-gray-300">›</span>
            </button>
          );
        })}
      </div>
      <div className="mt-6 text-[20px] font-semibold">卖出计划</div>
      <div className="mt-3">
        {sellRows.map(row => (
          <button
            key={row.kind}
            type="button"
            onClick={() => onChoose(row.kind)}
            className="flex w-full items-center gap-3 border-b border-gray-100 py-4 text-left last:border-b-0"
          >
            <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#2AA7FF] to-[#1677FF] text-[14px] font-bold text-white">止</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[18px] font-medium text-gray-900">{row.title}</span>
              <span className="mt-1 block text-[13px] text-gray-400">{row.desc}</span>
            </span>
            <span className="text-[24px] text-gray-300">›</span>
          </button>
        ))}
      </div>
    </BottomSheet>
  );
}

function AutoPlanCard({ plan }: { plan: FundAutoInvestPlan }) {
  const s = useAlipayStrings();
  const toggleFundAutoInvest = useAlipayStore(state => state.toggleFundAutoInvest);
  const executeFundAutoInvest = useAlipayStore(state => state.executeFundAutoInvest);
  const { bindTap } = useAlipayGestures();
  const product = ALIPAY_CONFIG.fundProducts.find(item => item.id === plan.productId);
  if (!product) return null;
  const smartLabel = plan.smartMode === 'deviation'
    ? '智能定投·涨跌幅模式'
    : plan.smartMode === 'ma'
      ? '智能定投·均线模式'
      : '普通定投';
  const cycleText = plan.frequency === 'daily'
    ? '每日定投'
    : plan.frequency === 'monthly'
      ? plan.dayLabel.replace('每月 ', '每月')
      : plan.dayLabel;
  return (
    <div className="border-b border-gray-100 py-4 last:border-b-0">
      <div className="flex items-center gap-2">
        <span className="rounded bg-[#EAF4FF] px-2 py-1 text-[12px] font-medium text-[#1677FF]">定投</span>
        <span className="min-w-0 flex-1 truncate text-[18px] font-semibold text-gray-900"><ProductName item={product} /></span>
        <span className="flex-shrink-0 text-[15px] text-[#1677FF]">详情</span>
      </div>
      <div className="mt-4 flex items-end justify-between">
        <MiniTrendChart />
        <div className="text-right">
          <div className="text-[18px] font-semibold text-gray-900">{cycleText}</div>
          <div className="mt-2 text-[12px] text-gray-400">已投{Math.max(1, Math.floor((TimeService.now() - (plan.createdAt ?? TimeService.now())) / (7 * 86400000)) * 2 + 1)}期</div>
        </div>
      </div>
      <div className="mt-1 flex justify-between text-[12px] text-gray-400">
        <span>近一个月业绩走势</span>
        <span>累计定投{money(plan.amount * 28)}元</span>
      </div>
      <div className="mt-3 rounded-xl bg-[#F7F8FA] px-3 py-3 text-[15px]">
        <div className="flex justify-between py-1"><span className="text-gray-500">买入金额</span><span>{money(plan.amount)}元</span></div>
        <div className="flex justify-between py-1"><span className="text-gray-500">付款方式</span><span>{plan.paymentMethod ?? '模拟可用资金'}</span></div>
        <div className="flex justify-between py-1"><span className="text-gray-500">下次定投时间</span><span>{plan.nextDate}</span></div>
      </div>
      <div className="mt-3 flex items-center justify-between text-[12px] text-gray-400">
        <span>{smartLabel}{plan.enabled ? '' : ' · 已暂停'}</span>
        <span className="flex gap-2">
          <button
            type="button"
            {...bindTap<HTMLButtonElement>(
              { kind: 'action', id: 'finance.fund.autoInvest.toggle' },
              { params: { planId: plan.id }, onTrigger: () => toggleFundAutoInvest(plan.id) },
            )}
            className="rounded-full border border-[#1677FF] px-3 py-1 text-[12px] text-[#1677FF]"
          >
            {plan.enabled ? '暂停' : '开启'}
          </button>
          <button
            type="button"
            disabled={!plan.enabled}
            {...bindTap<HTMLButtonElement>(
              { kind: 'action', id: 'finance.fund.autoInvest.execute.submit' },
              { params: { planId: plan.id }, onTrigger: () => { executeFundAutoInvest(plan.id); } },
            )}
            className={`rounded-full px-3 py-1 text-[12px] ${plan.enabled ? 'bg-[#1677FF] text-white' : 'bg-gray-200 text-gray-400'}`}
          >
            立即执行
          </button>
        </span>
      </div>
      <span className="sr-only">{s.fund_confirm}</span>
    </div>
  );
}

function TrendPlanCard({ plan }: { plan: FundTrendBuyPlan }) {
  const product = ALIPAY_CONFIG.fundProducts.find(item => item.id === plan.productId);
  if (!product) return null;
  return (
    <div className="border-b border-gray-100 py-4 last:border-b-0">
      <div className="flex items-center gap-2">
        <span className="rounded bg-[#EAF4FF] px-2 py-1 text-[12px] font-medium text-[#1677FF]">涨跌幅买入</span>
        <span className="min-w-0 flex-1 truncate text-[18px] font-semibold text-gray-900"><ProductName item={product} /></span>
      </div>
      <div className="mt-3 text-[13px] text-gray-500">
        {plan.targetKind === 'index' ? plan.indexName : '基金'}累计
        <span className={plan.direction === 'fall' ? 'text-[#079E77]' : 'text-[#E83632]'}>{plan.direction === 'fall' ? '下跌' : '上涨'} {plan.targetPct.toFixed(2)}%</span>
        时买入
      </div>
      <div className="mt-3 rounded-xl bg-[#F7F8FA] px-3 py-3 text-[15px]">
        <div className="flex justify-between py-1"><span className="text-gray-500">预约买入金额</span><span>{money(plan.amount)}元</span></div>
        <div className="flex justify-between py-1"><span className="text-gray-500">计划有效期</span><span>{plan.validDays}天</span></div>
        <div className="flex justify-between py-1"><span className="text-gray-500">状态</span><span className="text-[#1677FF]">{plan.enabled ? '进行中' : '已暂停'}</span></div>
      </div>
    </div>
  );
}

function ArrivalPlanCard({ plan }: { plan: { id: string; sourceProductId: string; targetProductId: string; amountMode: 'arrival' | 'fixed'; amount?: number; enabled: boolean } }) {
  const source = ALIPAY_CONFIG.fundProducts.find(item => item.id === plan.sourceProductId);
  const target = ALIPAY_CONFIG.fundProducts.find(item => item.id === plan.targetProductId);
  if (!source || !target) return null;
  return (
    <div className="border-b border-gray-100 py-4 last:border-b-0">
      <div className="flex items-center gap-2">
        <span className="rounded bg-[#EAF4FF] px-2 py-1 text-[12px] font-medium text-[#1677FF]">到账买入</span>
        <span className="text-[15px] text-[#1677FF]">监测中</span>
      </div>
      <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-[14px] font-medium">
        <span className="truncate"><ProductName item={source} /></span>
        <span className="text-[#1677FF]">→</span>
        <span className="truncate text-right"><ProductName item={target} /></span>
      </div>
      <div className="mt-3 rounded-xl bg-[#F7F8FA] px-3 py-3 text-[14px] text-gray-600">
        卖出到账后自动买入 · {plan.amountMode === 'arrival' ? '按到账金额买入' : `固定 ${money(plan.amount ?? 0)} 元`}
      </div>
    </div>
  );
}

function SellPlanCard({ plan }: { plan: FundSellPlan }) {
  const product = ALIPAY_CONFIG.fundProducts.find(item => item.id === plan.productId);
  if (!product) return null;
  let condition = '';
  if (plan.type === 'target_profit') condition = `持有收益率达到 ${plan.targetProfitPct?.toFixed(2)}%`;
  if (plan.type === 'batch_profit') condition = `基金每上涨 ${plan.batchStepPct?.toFixed(2)}%，分 ${plan.batchCount} 次卖出`;
  if (plan.type === 'drawdown_profit') condition = `涨幅达到 ${plan.drawdownStartPct?.toFixed(2)}% 后，回撤 ${plan.drawdownPct?.toFixed(2)}% 卖出`;
  return (
    <div className="border-b border-gray-100 py-4 last:border-b-0">
      <div className="flex items-center gap-2">
        <span className="rounded bg-[#EAF4FF] px-2 py-1 text-[12px] font-medium text-[#1677FF]">{PLAN_LABELS[plan.type]}</span>
        <span className="min-w-0 flex-1 truncate text-[17px] font-semibold text-gray-900"><ProductName item={product} /></span>
        <span className="text-[13px] text-[#1677FF]">{plan.enabled ? '监测中' : '已失效'}</span>
      </div>
      <div className="mt-3 rounded-xl bg-[#F7F8FA] px-3 py-3 text-[14px] text-gray-600">
        <div>{condition}</div>
        <div className="mt-1">卖出 {formatShares(plan.shares)} 份 · 到账至{plan.arrivalMethod}</div>
      </div>
    </div>
  );
}

export function FundPlansView() {
  const [searchParams] = useSearchParams();
  const { bindTap, go } = useAlipayGestures();
  const finance = useAlipayStore(state => state.finance);
  const [buyType, setBuyType] = React.useState<'auto' | 'trend' | 'arrival'>('auto');
  const [typeSheetOpen, setTypeSheetOpen] = React.useState(false);
  const [productPickerKind, setProductPickerKind] = React.useState<FundPlanKind | null>(null);
  const tab = searchParams.get('tab') === 'sell' ? 'sell' : 'buy';
  const autoPlans = finance.fundAutoInvestPlans;
  const trendPlans = finance.fundTrendBuyPlans;
  const arrivalPlans = finance.fundArrivalBuyPlans;
  const sellPlans = finance.fundSellPlans;
  const ongoing = autoPlans.filter(item => item.enabled).length
    + trendPlans.filter(item => item.enabled).length
    + arrivalPlans.filter(item => item.enabled).length
    + sellPlans.filter(item => item.enabled).length;
  const pendingSells = finance.fundTransactions.filter(tx => (
    tx.side === 'sell' && tx.status === 'pending' &&
    !arrivalPlans.some(plan => plan.sellTransactionId === tx.id && plan.enabled)
  ));
  const activeAuto = autoPlans.filter(item => item.enabled);
  const pausedAuto = autoPlans.filter(item => !item.enabled);
  const activeTrend = trendPlans.filter(item => item.enabled);
  const pausedTrend = trendPlans.filter(item => !item.enabled);
  const activeArrival = arrivalPlans.filter(item => item.enabled);
  const pausedArrival = arrivalPlans.filter(item => !item.enabled);
  const activeSell = sellPlans.filter(item => item.enabled);
  const pausedSell = sellPlans.filter(item => !item.enabled);
  const autoDays = autoPlans.reduce((sum, plan) => (
    sum + Math.max(1, Math.floor((TimeService.now() - (plan.createdAt ?? TimeService.now())) / 86400000))
  ), 0);

  const openKind = (kind: FundPlanKind) => {
    setTypeSheetOpen(false);
    if (kind === 'arrival') {
      const firstPending = pendingSells[0];
      if (firstPending) {
        go('finance.fund.plan.arrival.open', { transactionId: firstPending.id });
      }
      return;
    }
    setProductPickerKind(kind);
  };

  const goProductSetup = (productId: string) => {
    const kind = productPickerKind;
    setProductPickerKind(null);
    if (kind === 'auto') go('finance.fund.plan.auto.open', { productId });
    else if (kind === 'trend') go('finance.fund.plan.trend.open', { productId });
    else if (kind === 'target_profit') go('finance.fund.plan.target.open', { productId });
    else if (kind === 'batch_profit') go('finance.fund.plan.batch.open', { productId });
    else if (kind === 'drawdown_profit') go('finance.fund.plan.drawdown.open', { productId });
  };

  const selectedStatus = buyType === 'auto'
    ? { active: activeAuto.length, paused: pausedAuto.length, ended: 0 }
    : buyType === 'trend'
      ? { active: activeTrend.length, paused: pausedTrend.length, ended: 0 }
      : { active: activeArrival.length, paused: pausedArrival.length, ended: 0 };
  const selectedPlans = buyType === 'auto'
    ? autoPlans
    : buyType === 'trend'
      ? trendPlans
      : arrivalPlans;

  return (
    <>
      <Shell
        title="买卖计划"
        statusBar="light"
        headerTone="blue"
        headerAlign="left"
        headerRight={<IcHeadphone size={24} className="text-white" />}
      >
        <div className="flex flex-1 flex-col bg-[#F5F6F8]">
          <div className="flex-1 bg-gradient-to-b from-[#1677FF] via-[#5AA7FF] to-[#F5F6F8] px-3 pb-4 pt-4">
            <div className="rounded-2xl bg-white px-4 py-4 text-[20px] font-semibold text-gray-900 shadow-sm">
              当前有 <span className="text-[#1677FF]">{ongoing}</span> 个计划进行中
            </div>
            <div className="mt-4 rounded-2xl bg-white px-4 pb-4 pt-3 shadow-sm">
              <div className="flex justify-around border-b border-gray-100">
                <button
                  type="button"
                  {...(tab === 'sell' ? bindTap<HTMLButtonElement>('finance.fund.plans.tab.buy') : {})}
                  className={`relative pb-3 text-[19px] ${tab === 'buy' ? 'font-semibold text-gray-900' : 'text-gray-600'}`}
                >
                  买入计划
                  {tab === 'buy' && <span className="absolute bottom-0 left-1/2 h-[3px] w-9 -translate-x-1/2 rounded-full bg-[#1677FF]" />}
                </button>
                <button
                  type="button"
                  {...(tab === 'buy' ? bindTap<HTMLButtonElement>('finance.fund.plans.tab.sell') : {})}
                  className={`relative pb-3 text-[19px] ${tab === 'sell' ? 'font-semibold text-gray-900' : 'text-gray-600'}`}
                >
                  卖出计划
                  {tab === 'sell' && <span className="absolute bottom-0 left-1/2 h-[3px] w-9 -translate-x-1/2 rounded-full bg-[#1677FF]" />}
                </button>
              </div>

              {tab === 'buy' ? (
                <>
                  <div className="mt-4 flex gap-2 overflow-x-auto">
                    {([
                      ['auto', '定投'],
                      ['trend', '涨跌幅买入'],
                      ['arrival', '到账买入'],
                    ] as const).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setBuyType(key)}
                        className={`h-10 flex-shrink-0 rounded-full px-5 text-[17px] ${
                          buyType === key ? 'bg-[#1677FF] font-medium text-white' : 'bg-[#EAF3FF] text-[#1677FF]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="mt-4 rounded-xl bg-[#F7F8FA] px-3 py-3 text-[16px]">
                    {buyType === 'auto' && (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span>你已定投</span>
                          {String(autoDays).split('').map((digit, index) => (
                            <span key={`${digit}-${index}`} className="flex h-9 w-7 items-center justify-center rounded bg-white text-[22px] font-semibold text-gray-900">{digit}</span>
                          ))}
                          <span>天</span>
                        </div>
                        <span className="text-[15px] text-gray-500">定投记录 ›</span>
                      </div>
                    )}
                    {buyType === 'trend' && (
                      <div className="flex items-center justify-between text-[15px] text-gray-600">
                        <span>设定目标涨跌幅，达成后自动买入</span>
                        <span>{trendPlans.length} 个计划</span>
                      </div>
                    )}
                    {buyType === 'arrival' && (
                      pendingSells.length > 0 ? (
                        <div className="flex items-center justify-between">
                          <span>当前{pendingSells.length}个卖出订单可设置</span>
                          <button type="button" onClick={() => openKind('arrival')} className="text-gray-500">去规划 ›</button>
                        </div>
                      ) : (
                        <div className="text-[15px] text-gray-400">暂无可设置的卖出订单</div>
                      )
                    )}
                  </div>
                  <div className="mt-4 flex gap-6 text-[17px]">
                    <span className="text-[#1677FF]">进行中 ({selectedStatus.active})</span>
                    <span className="text-gray-500">已暂停 ({selectedStatus.paused})</span>
                    <span className="text-gray-500">已终止 ({selectedStatus.ended})</span>
                  </div>
                  <div className="mt-2">
                    {selectedPlans.length === 0 && (
                      <div className="py-5">
                        <div className="flex h-36 flex-col items-center justify-center rounded-xl bg-gradient-to-b from-[#F7F8FA] to-white text-center">
                          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF3FF] text-[24px] font-bold text-[#1677FF]">
                            {buyType === 'auto' ? '定' : buyType === 'trend' ? '%' : '到'}
                          </div>
                          <div className="mt-4 text-[15px] text-gray-400">
                            {buyType === 'auto'
                              ? '定投：设定周期和金额，定期自动投资'
                              : buyType === 'trend'
                                ? '涨跌幅买入：设定目标涨跌幅，达成自动买'
                                : '到账买入：卖出资金不闲置，提前规划买入计划'}
                          </div>
                        </div>
                      </div>
                    )}
                    {buyType === 'auto' && autoPlans.map(plan => <AutoPlanCard key={plan.id} plan={plan} />)}
                    {buyType === 'trend' && trendPlans.map(plan => <TrendPlanCard key={plan.id} plan={plan} />)}
                    {buyType === 'arrival' && arrivalPlans.map(plan => <ArrivalPlanCard key={plan.id} plan={plan} />)}
                  </div>
                </>
              ) : (
                <>
                  <div className="mt-4 flex gap-6 text-[17px]">
                    <span className="text-[#1677FF]">监测中 ({activeSell.length})</span>
                    <span className="text-gray-500">已执行 (0)</span>
                    <span className="text-gray-500">已失效 ({pausedSell.length})</span>
                  </div>
                  <div className="mt-3">
                    {sellPlans.length > 0 && sellPlans.map(plan => <SellPlanCard key={plan.id} plan={plan} />)}
                    {sellPlans.length === 0 && (
                      <div className="flex flex-col items-center py-5">
                        <div className="flex h-28 w-full items-center justify-center rounded-xl bg-gradient-to-b from-[#F7F8FA] to-white">
                          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#4BA8FF] to-[#1677FF] text-[26px] font-bold text-white shadow-sm">卖</span>
                        </div>
                        <div className="mt-3 text-[15px] text-gray-400">止盈卖出：设定目标，达标后自动卖出</div>
                      </div>
                    )}
                  </div>
                  <div className="mt-5 text-[18px] font-semibold text-gray-900">设置你的卖出计划</div>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <SellPlanTypeCard kind="target_profit" onOpen={openKind} />
                    <SellPlanTypeCard kind="batch_profit" onOpen={openKind} />
                    <SellPlanTypeCard kind="drawdown_profit" onOpen={openKind} />
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="sticky bottom-0 z-30 mt-auto border-t border-gray-100 bg-white p-3">
            <button
              type="button"
              onClick={() => setTypeSheetOpen(true)}
              className="h-12 w-full rounded-full bg-[#1677FF] text-[18px] font-medium text-white active:bg-[#0F65DB]"
            >
              新增买卖计划
            </button>
          </div>
        </div>
      </Shell>
      {typeSheetOpen && (
        <PlanTypeSheet
          arrivalEnabled={pendingSells.length > 0}
          onClose={() => setTypeSheetOpen(false)}
          onChoose={openKind}
        />
      )}
      {productPickerKind && (
        <ProductPickerSheet
          mode={productPickerKind === 'trend' || productPickerKind === 'auto' ? 'buy' : 'sell'}
          onClose={() => setProductPickerKind(null)}
          onSelect={goProductSetup}
        />
      )}
    </>
  );
}

function PaymentPickerSheet({
  options,
  selectedId,
  onClose,
  onSelect,
}: {
  options: PaymentOption[];
  selectedId: string;
  onClose: () => void;
  onSelect: (id: string) => void;
}) {
  return (
    <BottomSheet title="选择付款方式" onClose={onClose}>
      <div className="mt-3">
        {options.map(option => (
          <button
            key={option.id}
            type="button"
            onClick={() => { onSelect(option.id); onClose(); }}
            className="flex w-full items-center gap-3 border-b border-gray-100 py-4 text-left last:border-b-0"
          >
            <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-[#EAF3FF] text-[16px] font-bold text-[#1677FF]">
              {option.id === 'cash' ? '¥' : option.label.slice(0, 1)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[16px] text-gray-900">{option.label}</span>
              <span className="mt-1 block text-[12px] text-gray-400">{option.sub}</span>
            </span>
            {selectedId === option.id && <span className="text-[20px] text-[#1677FF]">✓</span>}
          </button>
        ))}
      </div>
    </BottomSheet>
  );
}

type AutoFrequency = 'daily' | 'weekly' | 'biweekly' | 'monthly';

function CyclePickerSheet({
  frequency,
  day,
  onClose,
  onConfirm,
}: {
  frequency: AutoFrequency;
  day: string;
  onClose: () => void;
  onConfirm: (frequency: AutoFrequency, day: string) => void;
}) {
  const [pendingFrequency, setPendingFrequency] = React.useState<AutoFrequency>(frequency);
  const [pendingDay, setPendingDay] = React.useState(day);
  const days = pendingFrequency === 'daily'
    ? []
    : pendingFrequency === 'monthly'
      ? MONTH_DAYS
      : WEEKDAYS;
  const leftOptions: Array<{ key: AutoFrequency; label: string }> = [
    { key: 'weekly', label: '每周' },
    { key: 'biweekly', label: '每两周' },
    { key: 'monthly', label: '每月' },
    { key: 'daily', label: '每日' },
  ];
  return (
    <div className="fixed inset-0 z-[85] flex flex-col justify-end bg-black/45" onClick={onClose}>
      <div className="bg-white pb-3" onClick={event => event.stopPropagation()}>
        <div className="flex h-12 items-center justify-between border-b border-gray-100 px-5">
          <button type="button" onClick={onClose} className="text-[17px] text-[#1677FF]">取消</button>
          <span className="text-[19px] font-medium">定投周期</span>
          <button
            type="button"
            onClick={() => onConfirm(pendingFrequency, pendingFrequency === 'daily' ? '' : pendingDay)}
            className="text-[17px] text-[#1677FF]"
          >
            确定
          </button>
        </div>
        <div className="grid h-[230px] grid-cols-2 overflow-hidden">
          <div className="overflow-y-auto border-r border-gray-100 py-2 text-center">
            {leftOptions.map(item => (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setPendingFrequency(item.key);
                  if (item.key === 'monthly' && !MONTH_DAYS.includes(pendingDay)) setPendingDay('8日');
                  if ((item.key === 'weekly' || item.key === 'biweekly') && !WEEKDAYS.includes(pendingDay)) setPendingDay('周一');
                }}
                className={`block h-11 w-full text-[20px] ${pendingFrequency === item.key ? 'font-medium text-gray-900' : 'text-gray-400'}`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="overflow-y-auto py-2 text-center">
            {days.length === 0 ? (
              <div className="pt-10 text-[18px] text-gray-400">每日自动扣款</div>
            ) : days.map(item => (
              <button
                key={item}
                type="button"
                onClick={() => setPendingDay(item)}
                className={`block h-11 w-full text-[20px] ${pendingDay === item ? 'font-medium text-gray-900' : 'text-gray-400'}`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SmartInvestPage({
  mode,
  onModeChange,
  onBack,
}: {
  mode: 'deviation' | 'ma';
  onModeChange: (mode: 'deviation' | 'ma') => void;
  onBack: () => void;
}) {
  const deviationSelected = mode === 'deviation';
  const selected = deviationSelected
    ? {
        title: '涨跌幅模式',
        sub: '高于成本少投,低于成本多投',
        desc: '根据该基金净值相对于平均持仓成本 的涨跌幅，动态调整扣款率。',
        result: '136.33%',
        minFactor: '× 0.5',
        maxFactor: '× 2.0',
        minLabel: '原始定投金额',
        maxLabel: '原始定投金额',
      }
    : {
        title: '均线模式',
        sub: '高于均线少投,低于均线多投',
        desc: '根据该基金净值相对于均线的涨跌幅，动态调整扣款率。',
        result: '119.90%',
        minFactor: '× 0.6',
        maxFactor: '× 2.1',
        minLabel: '原始定投金额',
        maxLabel: '原始定投金额',
      };
  return (
    <div className="flex min-h-full flex-1 flex-col bg-[#F5F6F8] pt-10 text-gray-900" data-status-bar-foreground="dark">
      <header className="sticky top-0 z-30 flex h-[52px] items-center bg-[#F5F6F8] px-3">
        <button type="button" onClick={onBack} className="flex h-10 w-10 items-center justify-center text-[26px] text-gray-900">‹</button>
        <span className="ml-1 text-[19px] font-medium">智能定投</span>
      </header>
      <div className="flex-1 px-3 pb-8">
        <div className="rounded-xl bg-[#EDF5FF] px-3 py-2 text-[15px] text-gray-800">
          根据过去5年定投回测业绩推荐<span className="text-[#1677FF]">涨跌幅模式</span>
        </div>
        <div className="mt-3 rounded-2xl bg-white p-4 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 text-[21px] font-medium">{selected.title}<span className="text-[14px]">▲</span></div>
              <div className="mt-1 text-[13px] text-gray-400">{selected.sub}</div>
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1677FF] text-[18px] text-white">✓</span>
          </div>
          <div className="mt-4 border-t border-gray-100 pt-4 text-[13px] leading-relaxed text-gray-400">
            {selected.desc}
            <span className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full border border-[#1677FF] text-[10px] text-[#1677FF]">i</span>
            <div className="text-[#1677FF]">查看详情</div>
          </div>
          <div className="mt-5 text-[17px] text-gray-800">该基金过去5年定投回测业绩</div>
          <div className="mt-3 grid grid-cols-2 overflow-hidden rounded-xl">
            <div className="bg-[#EAF5FF] px-2 py-5 text-center">
              <div className="text-[34px] font-semibold leading-none text-[#E83632]">{selected.result}</div>
              <div className="mt-3 text-[15px] text-gray-500">{selected.title}</div>
            </div>
            <div className="bg-[#F5F6F8] px-2 py-5 text-center">
              <div className="text-[34px] font-semibold leading-none text-[#E83632]">108.06%</div>
              <div className="mt-3 text-[15px] text-gray-500">普通定投</div>
            </div>
          </div>
          <div className="mt-4 rounded-xl bg-[#F7F8FA] px-4 py-4">
            <div className="grid grid-cols-2 gap-x-4 border-b border-gray-200 pb-3 text-center text-[17px] text-gray-700">
              <span>最低定投金额</span><span>最高定投金额</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-x-4 text-center">
              <div><div className="text-[15px] text-gray-700">{selected.minLabel}</div><div className="mt-3 text-[28px] font-medium">{selected.minFactor}</div></div>
              <div><div className="text-[15px] text-gray-700">{selected.maxLabel}</div><div className="mt-3 text-[28px] font-medium">{selected.maxFactor}</div></div>
            </div>
          </div>
          <div className="mt-4 text-[13px] leading-relaxed text-gray-400">
            * 由于分红当日持仓成本可能出现较大临时波动，因此当扣款日当天遇到产品分红时，将暂停当期定投。
          </div>
        </div>
        <button
          type="button"
          onClick={() => onModeChange(deviationSelected ? 'ma' : 'deviation')}
          className="mt-3 flex w-full items-center gap-2 rounded-2xl bg-white px-4 py-4 text-left shadow-sm"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[21px] font-medium">
              {deviationSelected ? '均线模式' : '涨跌幅模式'}
              <span className="text-[14px]">▼</span>
            </div>
            <div className="mt-1 text-[13px] text-gray-400">
              {deviationSelected ? '高于均线少投,低于均线多投' : '高于成本少投,低于成本多投'}
            </div>
          </div>
          <div className="flex items-center overflow-hidden rounded-lg text-[15px] font-medium">
            <span className="bg-[#EAF5FF] px-2 py-2 text-[#E83632]">{deviationSelected ? '119.90%' : '136.33%'}</span>
            <span className="px-1 text-[#1677FF]">vs</span>
            <span className="bg-[#F5F6F8] px-2 py-2 text-[#E83632]">108.06%</span>
          </div>
          <span className="flex h-6 w-6 flex-shrink-0 rounded-full border border-gray-300" />
        </button>
        <div className="mt-6 text-center text-[15px] text-gray-400">投资需谨慎，基金过往业绩不代表未来表现</div>
      </div>
    </div>
  );
}

function FundOverview({ product }: { product: FundProduct }) {
  const companyFull = product.company.endsWith('基金') ? `${product.company}管理有限公司` : product.company;
  const fields: Array<[string, string]> = [
    ['基金简称', product.name],
    ['基金代码', product.code],
    ['基金管理人', companyFull],
    ['基金托管人', '中国工商银行股份有限公司'],
    ['基金合同生效日期', '2019年03月20日'],
    ['基金类型', product.category],
    ['交易币种', '人民币'],
    ['运作方式', '普通开放式'],
    ['开放频率', '每个开放日'],
    ['基金经理', '余海燕'],
    ['开始担任本基金经理的日期', '2019年03月20日'],
    ['证券从业日期', '2005年06月01日'],
  ];
  return (
    <Card className="p-4">
      <div className="text-[20px] font-semibold text-gray-900">产品概要</div>
      <div className="mt-3 flex items-start gap-2 rounded-lg bg-[#EAF4FF] px-3 py-3 text-[13px] leading-relaxed text-gray-600">
        <span className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-[#4AA7FF] text-[13px] font-bold text-white">+</span>
        <span>为了保障您的投资权益，在做出投资决定前，请您阅读完整的招募说明书等文件。</span>
      </div>
      <div className="mt-4 text-[18px] font-medium text-gray-900">一、产品概况</div>
      <div className="mt-2 space-y-1.5">
        {fields.map(([label, value]) => (
          <div key={label} className="flex gap-2 text-[14px] leading-relaxed text-gray-500">
            <span className="flex-shrink-0">·</span>
            <span>{label}: {value}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 text-center text-[16px] text-[#1677FF]">查看全部 ›</div>
    </Card>
  );
}

function FundSaleFooter() {
  return (
    <div className="space-y-1 py-5 text-center text-[13px] text-gray-400">
      <div>基金销售服务由蚂蚁（杭州）基金销售有限公司提供</div>
      <div>基金销售资格：证监许可 [2012] 481 号</div>
    </div>
  );
}

function AutoInvestForm({ product }: { product: FundProduct }) {
  const s = useAlipayStrings();
  const { bindTap, go } = useAlipayGestures();
  const createFundAutoInvest = useAlipayStore(state => state.createFundAutoInvest);
  const { options, defaultOption } = usePlanPayment();
  const [amount, setAmount] = React.useState('80');
  const [paymentId, setPaymentId] = React.useState(defaultOption.id);
  const [frequency, setFrequency] = React.useState<AutoFrequency>('weekly');
  const [weekdayOrDate, setWeekdayOrDate] = React.useState('周一');
  const [smartEnabled, setSmartEnabled] = React.useState(false);
  const [smartMode, setSmartMode] = React.useState<'deviation' | 'ma'>('deviation');
  const [agreed, setAgreed] = React.useState(false);
  const [message, setMessage] = React.useState('');
  const [cycleOpen, setCycleOpen] = React.useState(false);
  const [paymentOpen, setPaymentOpen] = React.useState(false);
  const [smartOpen, setSmartOpen] = React.useState(false);
  const parsed = Number.parseFloat(amount) || 0;
  const payment = options.find(item => item.id === paymentId) ?? defaultOption;
  const dayLabel = frequency === 'daily'
    ? '每日'
    : frequency === 'weekly'
      ? `每周 ${weekdayOrDate}`
      : frequency === 'biweekly'
        ? `每两周 ${weekdayOrDate}`
        : `每月 ${weekdayOrDate}`;
  const nextDate = formatDate(
    TimeService.now() + (frequency === 'daily' ? 1 : frequency === 'weekly' ? 4 : frequency === 'biweekly' ? 11 : 18) * 86400000,
  );
  const estimatedFee = parsed * product.feeRate;
  const discountedFee = estimatedFee * 0.1;
  const savedFee = estimatedFee - discountedFee;
  const yearlySaved = frequency === 'daily' ? savedFee * 365 : frequency === 'monthly' ? savedFee * 12 : frequency === 'biweekly' ? savedFee * 26 : savedFee * 52;
  const range = smartMode === 'ma' ? { min: 0.6, max: 2.1 } : { min: 0.5, max: 2.0 };
  const submit = () => {
    const ok = createFundAutoInvest(product.id, parsed, frequency, dayLabel, {
      smartMode: smartEnabled ? smartMode : 'none',
      paymentMethod: payment.label,
    });
    if (ok) {
      setMessage(s.finance_success);
      go('finance.fund.plan.buy.done');
    } else {
      setMessage(s.finance_invalid_amount);
    }
  };
  if (smartOpen) {
    return (
      <div className="fixed inset-0 z-[90] overflow-y-auto bg-[#F5F6F8]">
        <SmartInvestPage mode={smartMode} onModeChange={setSmartMode} onBack={() => setSmartOpen(false)} />
      </div>
    );
  }
  return (
    <>
      <div className="flex flex-1 flex-col">
        <div className="flex-1 space-y-3 p-3">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[18px] text-gray-900">定投金额</span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#A9CCFF] px-2 py-0.5 text-[12px] text-[#1677FF]"><IcShield size={12} />资金安全</span>
              </div>
              <span className="text-[16px] text-[#1677FF]">交易规则</span>
            </div>
            <div className="mt-4 flex items-center border-b border-gray-100 pb-3">
              <span className="mr-2 text-[30px] font-semibold">¥</span>
              <input
                value={amount}
                onChange={event => setAmount(event.target.value.replace(/[^\d.]/g, ''))}
                inputMode="decimal"
                className="min-w-0 flex-1 bg-transparent text-[36px] font-semibold leading-none outline-none"
              />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[80, 200, 500].map(value => (
                <button key={value} type="button" onClick={() => setAmount(String(value))} className="h-9 rounded-full border border-gray-300 text-[15px] text-gray-800">¥{value}</button>
              ))}
            </div>
            {smartEnabled && (
              <div className="mt-4 text-[15px] text-gray-800">
                实际定投金额<span className="text-[#F05A28]">{(parsed * range.min).toFixed(2)}~{(parsed * range.max).toFixed(2)}元</span>
                <span className="ml-2 text-[#1677FF]">如何计算?</span>
              </div>
            )}
            {product.feeRate > 0 ? (
              <>
                <div className="mt-4 text-[15px] leading-relaxed text-gray-500">
                  预计买入费用<span className="line-through">{estimatedFee.toFixed(2)}元/期</span><span className="text-gray-900">{discountedFee.toFixed(2)}元/期</span>，以基金公司实际确认买入费用为准（其他详见交易规则）
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 text-[16px]">
                  <span>买入费优惠</span>
                  <span className="text-[#F04B3B]">预计省{savedFee.toFixed(2)}元/期 <span className="text-gray-400">ⓘ</span></span>
                </div>
                <div className="-mx-4 mt-3 flex items-center justify-between rounded-b-2xl bg-gradient-to-r from-[#FFE4E4] to-[#FFF5F2] px-4 py-3">
                  <span className="text-[17px] font-semibold text-[#E83632]">蚂蚁好省钱</span>
                  <div className="text-right">
                    <div className="text-[17px] font-semibold text-[#E83632]">劲省{savedFee.toFixed(2)}元/期 <span className="text-[12px] font-normal text-gray-400">ⓘ</span></div>
                    <div className="mt-0.5 text-[12px] text-gray-500">坚持投入，全年预计累计省{yearlySaved.toFixed(2)}元</div>
                  </div>
                </div>
              </>
            ) : (
              <div className="mt-4 text-[15px] leading-relaxed text-gray-500">买入0费率，以基金公司实际确认买入费用为准。</div>
            )}
          </Card>

          <Card className="px-4">
            <button type="button" onClick={() => setPaymentOpen(true)} className="flex w-full items-center justify-between border-b border-gray-100 py-4 text-left">
              <span className="text-[18px]">付款方式</span>
              <span className="text-right">
                <span className="block text-[17px] text-gray-900">{payment.label} <span className="text-gray-400">⌄</span></span>
                <span className="mt-1 block text-[14px] text-gray-400">{payment.sub}</span>
              </span>
            </button>
            <button type="button" onClick={() => setCycleOpen(true)} className="flex w-full items-center justify-between py-4 text-left">
              <span className="text-[18px]">定投周期</span>
              <span className="text-[18px] text-gray-900">{dayLabel} <span className="text-gray-400">⌄</span></span>
            </button>
            <div className="-mt-2 pb-4 text-[13px] text-gray-400">下次扣款时间：{nextDate}，如遇非交易日顺延。</div>
          </Card>

          <Card className="flex items-center justify-between px-4 py-4">
            <div className="min-w-0 flex-1">
              <div className="text-[19px] font-medium text-gray-900">智能定投</div>
              {smartEnabled ? (
                <div className="mt-1 text-[13px]">
                  <span className="text-[#1677FF]">{smartMode === 'ma' ? '均线模式' : '涨跌幅模式'}</span>
                  <span className="text-gray-400"> | {smartMode === 'ma' ? '高于均线少投,低于均线多投' : '高于成本少投,低于成本多投'}</span>
                  <button type="button" onClick={() => setSmartOpen(true)} className="ml-2 text-[#1677FF]">修改</button>
                </div>
              ) : (
                <div className="mt-1 text-[13px] text-gray-400">过去5年收益率比普通定投<span className="text-[#E83632]">高28.27%</span></div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSmartEnabled(value => !value)}
              className={`relative ml-3 h-8 w-14 flex-shrink-0 rounded-full transition-colors ${smartEnabled ? 'bg-[#1677FF]' : 'bg-gray-200'}`}
              aria-label="智能定投"
            >
              <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${smartEnabled ? 'left-7' : 'left-1'}`} />
            </button>
          </Card>

          <FundOverview product={product} />
          <PlanCheckbox checked={agreed} onChange={() => setAgreed(value => !value)}>
            点击按钮即代表您已知悉该产品的<span className="text-[#1677FF]">产品概要</span>及<span className="text-[#1677FF]">投资者权益须知</span>等相关内容。
          </PlanCheckbox>
          <Message text={message} />
        </div>
        <div className="sticky bottom-0 z-30 mt-auto border-t border-gray-100 bg-white p-3">
          <PlanSubmitButton
            disabled={!agreed || parsed <= 0}
            props={bindTap<HTMLButtonElement>(
              { kind: 'action', id: 'finance.fund.autoInvest.submit' },
              { params: { productId: product.id }, onTrigger: submit },
            )}
          >
            确定
          </PlanSubmitButton>
        </div>
      </div>
      {cycleOpen && (
        <CyclePickerSheet
          frequency={frequency}
          day={weekdayOrDate}
          onClose={() => setCycleOpen(false)}
          onConfirm={(nextFrequency, nextDay) => {
            setFrequency(nextFrequency);
            if (nextFrequency !== 'daily') setWeekdayOrDate(nextDay);
            setCycleOpen(false);
          }}
        />
      )}
      {paymentOpen && (
        <PaymentPickerSheet
          options={options}
          selectedId={payment.id}
          onClose={() => setPaymentOpen(false)}
          onSelect={setPaymentId}
        />
      )}
    </>
  );
}

export function FundAutoInvestSetupView() {
  const { productId } = useParams<{ productId: string }>();
  const product = ALIPAY_CONFIG.fundProducts.find(item => item.id === productId);
  if (!product) return <Shell title="定投买入"><EmptyState text="基金不存在" /></Shell>;
  return (
    <Shell title="定投买入" headerAlign="left" headerRight={<span className="text-[24px] font-bold leading-none text-gray-900">···</span>}>
      <div className="flex flex-1 flex-col">
        <div className="bg-white px-4 py-3">
          <ProductRow product={product} arrow />
        </div>
        <AutoInvestForm product={product} />
      </div>
    </Shell>
  );
}

function TrendBuyForm({ product, showBuyProductCard }: { product: FundProduct; showBuyProductCard: boolean }) {
  const s = useAlipayStrings();
  const { bindTap, go } = useAlipayGestures();
  const createFundTrendBuyPlan = useAlipayStore(state => state.createFundTrendBuyPlan);
  const { options, defaultOption } = usePlanPayment();
  const [targetKind, setTargetKind] = React.useState<'fund' | 'index'>('fund');
  const [direction, setDirection] = React.useState<'fall' | 'rise'>('fall');
  const [targetPct, setTargetPct] = React.useState('');
  const [indexName, setIndexName] = React.useState('');
  const [amount, setAmount] = React.useState('');
  const [validDays, setValidDays] = React.useState<90 | 180 | 365 | 730>(365);
  const [paymentId, setPaymentId] = React.useState(defaultOption.id);
  const [agreed, setAgreed] = React.useState(false);
  const [message, setMessage] = React.useState('');
  const [paymentOpen, setPaymentOpen] = React.useState(false);
  const [indexOpen, setIndexOpen] = React.useState(false);
  const payment = options.find(item => item.id === paymentId) ?? defaultOption;
  const parsedPct = Number.parseFloat(targetPct);
  const parsedAmount = Number.parseFloat(amount) || 0;
  const validPercent = Number.isFinite(parsedPct) && parsedPct > 0;
  const feeText = product.feeRate > 0
    ? `买入费率折后${(product.feeRate * 100).toFixed(2)}%`
    : '买入0费率';
  const submit = () => {
    const ok = createFundTrendBuyPlan({
      productId: product.id,
      targetKind,
      direction,
      targetPct: parsedPct,
      indexName: targetKind === 'index' ? indexName : undefined,
      amount: parsedAmount,
      validDays,
      paymentMethod: payment.label,
    });
    if (ok) {
      setMessage(s.finance_success);
      go('finance.fund.plan.buy.done');
    } else {
      setMessage(s.finance_invalid_amount);
    }
  };
  return (
    <>
      <div className="flex flex-1 flex-col">
        <div className="flex-1 space-y-3 p-3">
          {showBuyProductCard && (
            <Card className="px-4 py-4">
              <ProductRow product={product} arrow />
            </Card>
          )}
          <Card className="overflow-hidden">
            <div className="grid grid-cols-2">
              <button
                type="button"
                onClick={() => setTargetKind('fund')}
                className={`relative py-4 text-[19px] ${targetKind === 'fund' ? 'bg-white font-medium text-gray-900' : 'bg-[#EAF3FF] text-gray-500'}`}
              >
                基金涨跌
              </button>
              <button
                type="button"
                onClick={() => setTargetKind('index')}
                className={`relative flex items-center justify-center gap-2 py-4 text-[19px] ${targetKind === 'index' ? 'bg-white font-medium text-gray-900' : 'bg-[#EAF3FF] text-gray-500'}`}
              >
                指数涨跌
                <span className="rounded bg-[#DCEBFF] px-1.5 py-0.5 text-[12px] text-[#1677FF]">15点前买</span>
              </button>
            </div>
            <div className="bg-white px-4 pb-4 pt-4">
              <div className="flex items-start justify-between gap-2">
                <span className="mt-1 w-[100px] flex-shrink-0 text-[18px] leading-snug text-gray-900">
                  {targetKind === 'fund' ? '基金涨跌幅' : <span className="inline-flex items-start">指数累计涨跌幅 <span className="ml-1 text-[20px] text-gray-400">⌄</span></span>}
                </span>
                <div className="flex min-w-0 flex-1 flex-col items-end">
                  <div className="flex w-full items-center justify-end gap-2">
                    <div className="flex overflow-hidden rounded-full bg-[#F2F3F5] p-0.5">
                      <button
                        type="button"
                        onClick={() => setDirection('fall')}
                        className={`h-8 w-12 rounded-full text-[17px] ${direction === 'fall' ? 'bg-[#079E77] font-medium text-white' : 'text-gray-500'}`}
                      >
                        跌
                      </button>
                      <button
                        type="button"
                        onClick={() => setDirection('rise')}
                        className={`h-8 w-12 rounded-full text-[17px] ${direction === 'rise' ? 'bg-[#F05A28] font-medium text-white' : 'text-gray-500'}`}
                      >
                        涨
                      </button>
                    </div>
                    <div className="flex min-w-0 flex-1 items-end border-b border-gray-300 pb-1">
                      <input
                        value={targetPct}
                        onChange={event => setTargetPct(event.target.value.replace(/[^\d.]/g, ''))}
                        inputMode="decimal"
                        className="min-w-0 flex-1 bg-transparent text-right text-[22px] font-medium outline-none"
                      />
                      <span className="ml-1 flex-shrink-0 text-[22px] text-gray-900">%</span>
                    </div>
                  </div>
                  {!validPercent && <div className="mt-2 whitespace-nowrap text-[14px] text-[#E83632]">请输入目标涨跌幅</div>}
                </div>
              </div>
              {targetKind === 'index' && (
                <button type="button" onClick={() => setIndexOpen(true)} className="mt-4 flex w-full items-center justify-between border-t border-gray-100 pt-4 text-left">
                  <span className="text-[18px] text-gray-900">选择指数</span>
                  <span className="text-[17px] text-gray-400">{indexName || '请选择'} ›</span>
                </button>
              )}
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[18px] text-gray-900">预约买入金额</span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#A9CCFF] px-2 py-0.5 text-[12px] text-[#1677FF]"><IcShield size={12} />资金安全</span>
              </div>
              <span className="text-[16px] text-[#1677FF]">交易规则</span>
            </div>
            <div className="mt-4 flex items-center border-b border-gray-100 pb-3">
              <span className="mr-2 text-[30px] font-semibold">¥</span>
              <input
                value={amount}
                onChange={event => setAmount(event.target.value.replace(/[^\d.]/g, ''))}
                inputMode="decimal"
                placeholder={`最低买入${product.minBuy.toFixed(2)}元`}
                className="min-w-0 flex-1 bg-transparent text-[30px] font-semibold leading-none outline-none placeholder:text-[26px] placeholder:text-gray-300"
              />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[2000, 3000, 5000].map(value => (
                <button key={value} type="button" onClick={() => setAmount(String(value))} className="h-9 rounded-full border border-gray-300 text-[15px] text-gray-800">¥{value}</button>
              ))}
            </div>
            <div className="mt-4 rounded-lg bg-[#F7F8FA] px-3 py-3 text-[14px] leading-relaxed text-gray-600">
              {feeText}，实际确认净值以基金公司确认为准(其他详见交易规则)。如买入金额超过基金限额，则按当日限额买入。
            </div>
          </Card>

          <Card className="px-4 py-4">
            <div className="flex items-center justify-between">
              <span className="text-[18px] text-gray-900">计划有效期</span>
              <span className="text-[17px] text-gray-900">{formatCnDate(expiryTimestamp(validDays))}</span>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {([90, 180, 365, 730] as const).map(days => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setValidDays(days)}
                  className={`h-9 rounded-full border text-[15px] ${
                    validDays === days ? 'border-[#1677FF] bg-[#EAF3FF] text-[#1677FF]' : 'border-gray-300 text-gray-800'
                  }`}
                >
                  {days}天
                </button>
              ))}
            </div>
          </Card>

          <Card>
            <button type="button" onClick={() => setPaymentOpen(true)} className="flex w-full items-center justify-between px-4 py-4 text-left">
              <span className="text-[18px] text-gray-900">付款方式</span>
              <span className="text-right">
                <span className="block text-[17px] text-gray-900">{payment.label} <span className="text-gray-400">⌄</span></span>
                <span className="mt-1 block text-[14px] text-gray-400">{payment.sub}</span>
              </span>
            </button>
          </Card>

          <FundOverview product={product} />
          <FundSaleFooter />
          <PlanCheckbox checked={agreed} onChange={() => setAgreed(value => !value)}>
            点击确定代表您知悉<span className="text-[#1677FF]">产品概要</span>和<span className="text-[#1677FF]">投资人权益须知</span>等，及您已阅读并同意<span className="text-[#1677FF]">买卖计划功能须知</span>
          </PlanCheckbox>
          <Message text={message} />
        </div>
        <div className="sticky bottom-0 z-30 mt-auto border-t border-gray-100 bg-white p-3">
          <PlanSubmitButton
            disabled={!agreed || !validPercent || parsedAmount < product.minBuy || (targetKind === 'index' && !indexName)}
            props={bindTap<HTMLButtonElement>(
              { kind: 'action', id: 'finance.fund.trendBuy.submit' },
              { params: { productId: product.id }, onTrigger: submit },
            )}
          >
            确定
          </PlanSubmitButton>
        </div>
      </div>
      {paymentOpen && (
        <PaymentPickerSheet
          options={options}
          selectedId={payment.id}
          onClose={() => setPaymentOpen(false)}
          onSelect={setPaymentId}
        />
      )}
      {indexOpen && (
        <BottomSheet title="选择指数" onClose={() => setIndexOpen(false)}>
          <div className="mt-3 space-y-3">
            {FUND_TREND_INDEXES.map(item => (
              <div key={item.name} className="flex items-center gap-3 rounded-xl border border-gray-100 p-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[19px] font-medium text-gray-900">{item.name}</span>
                    <span className="rounded bg-[#EAF4FF] px-2 py-0.5 text-[12px] text-[#1677FF]">产品历史业绩相似度 {item.similarity.toFixed(2)}%</span>
                  </div>
                  <div className="mt-2 flex items-center gap-3 text-[14px] text-gray-500">
                    <span>{item.time}</span><span className="font-medium text-gray-700">{item.value}</span><span className="text-gray-400">详情 ›</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => { setIndexName(item.name); setIndexOpen(false); }}
                  className="h-10 flex-shrink-0 rounded-full bg-[#1677FF] px-5 text-[16px] font-medium text-white"
                >
                  选择
                </button>
              </div>
            ))}
          </div>
          <div className="mt-4 text-[12px] leading-relaxed text-gray-400">
            基金表现与指数涨跌可能存在差异，非基金跟踪指数与基金的偏离度可能较大。业绩相似度基于历史数据，不预示未来表现。
          </div>
        </BottomSheet>
      )}
    </>
  );
}

function FundProductPlanTabsHeader({
  productId,
  tab,
}: {
  productId: string;
  tab: 'invest' | 'trend';
}) {
  const { bindTap, bindBack } = useAlipayGestures();
  return (
    <header className="sticky top-0 z-30 flex h-[52px] items-center bg-white px-2">
      <button type="button" {...bindBack<HTMLButtonElement>()} className="flex h-10 w-10 items-center justify-center text-[26px] text-gray-900">‹</button>
      <div className="flex flex-1 items-center justify-center gap-10">
        <button
          type="button"
          {...(tab === 'trend' ? bindTap<HTMLButtonElement>('finance.fund.autoinvest.tab.invest', { params: { productId } }) : {})}
          className={`relative py-3 text-[19px] ${tab === 'invest' ? 'font-medium text-[#1677FF]' : 'text-gray-800'}`}
        >
          定投
          {tab === 'invest' && <span className="absolute bottom-0 left-1/2 h-[3px] w-12 -translate-x-1/2 rounded-full bg-[#1677FF]" />}
        </button>
        <button
          type="button"
          {...(tab === 'invest' ? bindTap<HTMLButtonElement>('finance.fund.autoinvest.tab.trend', { params: { productId } }) : {})}
          className={`relative py-3 text-[19px] ${tab === 'trend' ? 'font-medium text-[#1677FF]' : 'text-gray-800'}`}
        >
          涨跌幅买入
          {tab === 'trend' && <span className="absolute bottom-0 left-1/2 h-[3px] w-20 -translate-x-1/2 rounded-full bg-[#1677FF]" />}
        </button>
      </div>
      <span className="flex h-10 w-10 items-center justify-center text-[24px] font-bold leading-none text-gray-900">···</span>
    </header>
  );
}

export function FundProductPlanEntryView() {
  const { productId } = useParams<{ productId: string }>();
  const [searchParams] = useSearchParams();
  const tab = searchParams.get('tab') === 'trend' ? 'trend' : 'invest';
  const product = ALIPAY_CONFIG.fundProducts.find(item => item.id === productId);
  if (!product) return <Shell title="基金定投"><EmptyState text="基金不存在" /></Shell>;
  return (
    <div className="flex min-h-full flex-1 flex-col bg-[#F5F6F8] pt-10 text-gray-900" data-status-bar-foreground="dark">
      <FundProductPlanTabsHeader productId={product.id} tab={tab} />
      <div className="flex flex-1 flex-col">
        <div className="bg-white px-4 py-3">
          <ProductRow product={product} />
        </div>
        {tab === 'invest'
          ? <AutoInvestForm product={product} />
          : <TrendBuyForm product={product} showBuyProductCard={false} />}
      </div>
    </div>
  );
}

export function FundTrendBuySetupView() {
  const { productId } = useParams<{ productId: string }>();
  const product = ALIPAY_CONFIG.fundProducts.find(item => item.id === productId);
  if (!product) return <Shell title="涨跌幅买入"><EmptyState text="基金不存在" /></Shell>;
  return (
    <Shell title="涨跌幅买入" headerAlign="left" headerRight={<span className="text-[24px] font-bold leading-none text-gray-900">···</span>}>
      <TrendBuyForm product={product} showBuyProductCard />
    </Shell>
  );
}

export function FundArrivalBuyView() {
  const s = useAlipayStrings();
  const { transactionId } = useParams<{ transactionId: string }>();
  const { bindTap, go } = useAlipayGestures();
  const finance = useAlipayStore(state => state.finance);
  const createFundArrivalBuyPlan = useAlipayStore(state => state.createFundArrivalBuyPlan);
  const [targetId, setTargetId] = React.useState('');
  const [amountMode, setAmountMode] = React.useState<'arrival' | 'fixed'>('arrival');
  const [fixedAmount, setFixedAmount] = React.useState('');
  const [agreed, setAgreed] = React.useState(false);
  const [message, setMessage] = React.useState('');
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const tx = finance.fundTransactions.find(
    item => item.id === transactionId && item.side === 'sell' && item.status === 'pending',
  );
  if (!tx) {
    return <Shell title="到账买入" headerAlign="left"><EmptyState text="暂无可设置的卖出订单" /></Shell>;
  }
  const sourceProduct = ALIPAY_CONFIG.fundProducts.find(item => item.id === tx.productId);
  if (!sourceProduct) {
    return <Shell title="到账买入" headerAlign="left"><EmptyState text="卖出订单对应基金不存在" /></Shell>;
  }
  const targetProduct = ALIPAY_CONFIG.fundProducts.find(item => item.id === targetId);
  const arrivalAt = TimeService.now() + 4 * 86400000;
  const arrivalDate = formatDate(arrivalAt);
  const buyAt = formatDate(arrivalAt + 3600000);
  const parsedFixed = Number.parseFloat(fixedAmount) || 0;
  const invalidFixed = amountMode === 'fixed' && targetProduct && parsedFixed < targetProduct.minBuy;
  const submit = () => {
    if (!targetProduct) return;
    const ok = createFundArrivalBuyPlan({
      sellTransactionId: tx.id,
      targetProductId: targetProduct.id,
      amountMode,
      amount: amountMode === 'fixed' ? parsedFixed : undefined,
      arrivalMethod: '余额宝',
    });
    if (ok) {
      setMessage(s.finance_success);
      go('finance.fund.plan.buy.done');
    } else {
      setMessage(s.finance_invalid_amount);
    }
  };
  const targetFeeNote = targetProduct && targetProduct.feeRate > 0
    ? `买入费率折后${(targetProduct.feeRate * 100).toFixed(2)}%`
    : '买入0费率';
  return (
    <>
      <Shell title="到账买入" headerAlign="left" headerRight={<span className="text-[24px] font-bold leading-none text-gray-900">···</span>}>
        <div className="flex flex-1 flex-col">
          <div className="flex-1 space-y-3 p-3">
            <Card className="p-4">
              <div className="text-[18px] font-medium text-gray-900">卖出订单</div>
              <div className="mt-4 text-[19px] font-semibold leading-snug text-gray-900"><ProductName item={sourceProduct} /></div>
              <div className="mt-2 text-[14px] text-gray-500">
                卖出{formatShares(tx.shares)}份份额，约{money(tx.amount)}元 预计{arrivalDate}到账
              </div>
            </Card>
            <div className="relative flex items-center gap-3 py-1 pl-8">
              <div className="absolute bottom-0 left-[42px] top-0 border-l border-dashed border-[#B7D7FF]" />
              <span className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-[#D7E8FF] bg-white shadow-sm">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-b from-[#7BB8FF] to-[#1677FF] text-[20px] font-bold text-white">↓</span>
              </span>
              <span className="relative z-10 rounded-full bg-gradient-to-r from-[#F4F9FF] to-[#EAF3FF] px-5 py-2 text-[18px] text-[#1677FF] shadow-sm">到账后自动买入</span>
            </div>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-[18px] font-medium text-gray-900">买入产品</span>
                {targetProduct && (
                  <button type="button" onClick={() => setPickerOpen(true)} className="text-[17px] text-[#1677FF]">更换</button>
                )}
              </div>
              {targetProduct ? (
                <div className="mt-4 flex items-center gap-2">
                  <span className="text-[18px] font-medium text-gray-900"><ProductName item={targetProduct} /></span>
                  <span className="text-[14px] text-gray-400">详情 ›</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="mt-4 h-14 w-full rounded-full bg-[#1677FF] text-[20px] font-medium text-white active:bg-[#0F65DB]"
                >
                  选择买入基金
                </button>
              )}
              <div className="mt-4 border-t border-gray-100 pt-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[18px] text-gray-900">买入金额</span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#A9CCFF] px-2 py-0.5 text-[12px] text-[#1677FF]"><IcShield size={12} />资金安全</span>
                  </div>
                  {targetProduct && <span className="text-[16px] text-[#1677FF]">交易规则</span>}
                </div>
                {targetProduct ? (
                  <>
                    <div className="mt-4 flex items-center justify-between border-b border-gray-100 pb-3">
                      {amountMode === 'arrival' ? (
                        <span className="text-[28px] font-medium text-gray-900">按到账金额买入</span>
                      ) : (
                        <div className="flex min-w-0 flex-1 items-center">
                          <span className="mr-1 text-[28px] font-semibold">¥</span>
                          <input
                            value={fixedAmount}
                            onChange={event => setFixedAmount(event.target.value.replace(/[^\d.]/g, ''))}
                            inputMode="decimal"
                            placeholder={`最低买入${targetProduct.minBuy.toFixed(2)}元`}
                            className="min-w-0 flex-1 bg-transparent text-[30px] font-semibold outline-none placeholder:text-[22px] placeholder:text-gray-300"
                          />
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => { setAmountMode('arrival'); setFixedAmount(''); }}
                        className="ml-2 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-gray-300 text-[16px] text-white"
                      >
                        ×
                      </button>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => { setAmountMode('arrival'); setFixedAmount(''); }}
                        className={`h-9 rounded-full border text-[15px] ${amountMode === 'arrival' ? 'border-[#1677FF] bg-[#EAF3FF] text-[#1677FF]' : 'border-gray-300 text-gray-800'}`}
                      >
                        到账金额
                      </button>
                      {[2000, 3000].map(value => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => { setAmountMode('fixed'); setFixedAmount(String(value)); }}
                          className={`h-9 rounded-full border text-[15px] ${amountMode === 'fixed' && fixedAmount === String(value) ? 'border-[#1677FF] bg-[#EAF3FF] text-[#1677FF]' : 'border-gray-300 text-gray-800'}`}
                        >
                          ¥{value}
                        </button>
                      ))}
                    </div>
                    <div className="mt-4 flex gap-2 text-[13px] leading-relaxed text-gray-500">
                      <span>·</span>
                      <span>
                        预估<span className="text-[#E83632]">{buyAt} 15:00后</span>发起买入，
                        {amountMode === 'arrival'
                          ? '最终买入金额以卖出订单到账金额为准。'
                          : `按固定金额${money(parsedFixed)}元买入，如实际到账金额不足则以实际到账金额为准。`}
                        {targetFeeNote}。发起时，如买入金额超过基金限额，则按当日限额买入。实际确认净值以基金公司确认为准(其他详见交易规则)。
                      </span>
                    </div>
                    {invalidFixed && <div className="mt-2 text-[13px] text-[#E83632]">请输入不低于{targetProduct.minBuy.toFixed(2)}元的买入金额</div>}
                  </>
                ) : (
                  <>
                    <div className="mt-4 flex items-center gap-1 text-[28px] font-medium text-gray-900">
                      按到账金额买入 <span className="text-[18px] text-gray-400">ⓘ</span>
                    </div>
                    <div className="mt-4 border-t border-gray-100 pt-4 text-[14px] leading-relaxed text-gray-500">
                      <div className="flex gap-2">
                        <span>·</span>
                        <span>预估<span className="text-[#E83632]">{buyAt} 15:00后</span>发起买入，最终买入金额以卖出订单到账金额为准。</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </Card>
            <Card className="flex items-center justify-between p-4">
              <span className="text-[18px] text-gray-900">付款方式</span>
              <div className="text-right">
                <div className="text-[18px] font-medium text-gray-900">余额宝</div>
                <div className="mt-1 text-[14px] text-gray-400">与卖出到账方式一致</div>
              </div>
            </Card>
            <FundSaleFooter />
            <PlanCheckbox checked={agreed} onChange={() => setAgreed(value => !value)}>
              点击确定代表您知悉<span className="text-[#1677FF]">产品概要</span>和<span className="text-[#1677FF]">投资人权益须知</span>等
            </PlanCheckbox>
            <Message text={message} />
          </div>
          <div className="sticky bottom-0 z-30 mt-auto border-t border-gray-100 bg-white p-3">
            <PlanSubmitButton
              disabled={!targetProduct || !agreed || Boolean(invalidFixed)}
              props={bindTap<HTMLButtonElement>(
                { kind: 'action', id: 'finance.fund.arrivalBuy.submit' },
                { params: { transactionId: tx.id, productId: targetProduct?.id ?? '' }, onTrigger: submit },
              )}
            >
              确定
            </PlanSubmitButton>
          </div>
        </div>
      </Shell>
      {pickerOpen && (
        <ProductPickerSheet
          mode="buy"
          onClose={() => setPickerOpen(false)}
          onSelect={id => { setTargetId(id); setPickerOpen(false); }}
        />
      )}
    </>
  );
}

function SellPlanIllustration({ planType }: { planType: 'target_profit' | 'batch_profit' | 'drawdown_profit' }) {
  if (planType === 'drawdown_profit') {
    return (
      <div className="relative h-[220px] overflow-hidden rounded-xl bg-gradient-to-b from-[#F2F8FF] to-white">
        <div className="absolute inset-x-0 top-3 text-center text-[16px] font-medium text-[#163A6B]">上涨时持有，高点回撤后止盈卖出</div>
        <svg viewBox="0 0 360 180" className="h-full w-full">
          <path d="M26 154 C90 148, 112 128, 150 108 C184 88, 190 52, 222 58 C252 64, 268 108, 304 122 C322 130, 340 132, 356 126" fill="none" stroke="#1677FF" strokeWidth="3" strokeLinecap="round" />
          <path d="M222 58 C252 64, 272 108, 310 126" fill="none" stroke="#0DB39A" strokeWidth="3" strokeLinecap="round" />
          <circle cx="132" cy="116" r="6" fill="#F04B3B" />
          <circle cx="252" cy="92" r="14" fill="#1677FF" />
          <text x="252" y="97" textAnchor="middle" fontSize="14" fontWeight="700" fill="white">卖</text>
          <text x="36" y="104" fontSize="13" fill="#1677FF">涨幅达到设置值</text>
          <text x="52" y="122" fontSize="12" fill="#7B8AA0">开始监控回撤</text>
          <text x="186" y="38" fontSize="13" fill="#667085">高点识别</text>
          <text x="220" y="58" fontSize="11" fill="#087E6D">高点累计回撤达设置值</text>
          <text x="254" y="74" fontSize="11" fill="#087E6D">触发卖出</text>
        </svg>
      </div>
    );
  }
  const batch = planType === 'batch_profit';
  return (
    <div className="relative h-[170px] overflow-hidden rounded-xl bg-gradient-to-b from-[#F2F8FF] to-white">
      <div className="absolute left-1/2 top-3 -translate-x-1/2 whitespace-nowrap text-[16px] font-medium text-[#163A6B]">
        {batch ? '基金涨幅达标，分批卖出锁定收益' : '持有收益率达标，触发卖出'}
      </div>
      <svg viewBox="0 0 360 150" className="h-full w-full">
        <path d="M28 132 C86 130, 110 112, 144 92 C176 72, 206 54, 230 42 C264 26, 298 76, 330 96" fill="none" stroke="#1677FF" strokeWidth="3" strokeLinecap="round" />
        {batch ? (
          <>
            <circle cx="132" cy="102" r="13" fill="#1677FF" /><text x="132" y="107" textAnchor="middle" fontSize="13" fontWeight="700" fill="white">卖</text>
            <circle cx="178" cy="74" r="13" fill="#1677FF" /><text x="178" y="79" textAnchor="middle" fontSize="13" fontWeight="700" fill="white">卖</text>
            <circle cx="226" cy="46" r="13" fill="#1677FF" /><text x="226" y="51" textAnchor="middle" fontSize="13" fontWeight="700" fill="white">卖</text>
            <path d="M110 92 L122 86 M156 68 L168 62 M204 42 L216 38" stroke="#F04B3B" strokeWidth="3" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="178" cy="76" r="14" fill="#1677FF" /><text x="178" y="81" textAnchor="middle" fontSize="14" fontWeight="700" fill="white">卖</text>
            <path d="M150 84 L160 74 M158 82 L168 78" stroke="#F04B3B" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
}

function BatchCountSheet({
  value,
  onClose,
  onConfirm,
}: {
  value?: number;
  onClose: () => void;
  onConfirm: (count: number) => void;
}) {
  const [pending, setPending] = React.useState(value ?? 1);
  return (
    <BottomSheet title="计划卖出次数" onClose={onClose}>
      <div className="mt-2 py-2 text-center">
        {[1, 2, 3].map(count => (
          <button
            key={count}
            type="button"
            onClick={() => setPending(count)}
            className={`block h-13 w-full py-3 text-[20px] ${pending === count ? 'font-medium text-gray-900' : 'text-gray-400'}`}
          >
            {count}次
          </button>
        ))}
      </div>
      <div className="mt-3">
        <button type="button" onClick={() => onConfirm(pending)} className="h-12 w-full rounded-full bg-[#1677FF] text-[18px] font-medium text-white">确定</button>
      </div>
    </BottomSheet>
  );
}

function ArrivalMethodSheet({
  value,
  onClose,
  onSelect,
}: {
  value: string;
  onClose: () => void;
  onSelect: (value: string) => void;
}) {
  return (
    <BottomSheet title="选择到账方式" onClose={onClose}>
      <div className="mt-3">
        {['余额宝', '模拟可用资金'].map(option => (
          <button
            key={option}
            type="button"
            onClick={() => { onSelect(option); onClose(); }}
            className="flex w-full items-center justify-between border-b border-gray-100 py-4 text-left last:border-b-0"
          >
            <span>
              <span className="block text-[17px] text-gray-900">{option}</span>
              <span className="mt-1 block text-[12px] text-gray-400">{option === '余额宝' ? '卖出资金到账余额宝，可直接用于到账买入' : '卖出资金到账模拟可用资金'}</span>
            </span>
            {value === option && <span className="text-[20px] text-[#1677FF]">✓</span>}
          </button>
        ))}
      </div>
    </BottomSheet>
  );
}

function FundSellPlanView({ planType }: { planType: 'target_profit' | 'batch_profit' | 'drawdown_profit' }) {
  const s = useAlipayStrings();
  const { productId } = useParams<{ productId: string }>();
  const { bindTap, go } = useAlipayGestures();
  const finance = useAlipayStore(state => state.finance);
  const createFundSellPlan = useAlipayStore(state => state.createFundSellPlan);
  const product = ALIPAY_CONFIG.fundProducts.find(item => item.id === productId);
  const holding = finance.fundHoldings.find(item => item.productId === productId);
  const [targetProfitPct, setTargetProfitPct] = React.useState('');
  const [batchStepPct, setBatchStepPct] = React.useState('');
  const [batchCount, setBatchCount] = React.useState<number | undefined>(undefined);
  const [drawdownStartPct, setDrawdownStartPct] = React.useState('');
  const [drawdownPct, setDrawdownPct] = React.useState('');
  const [sharesInput, setSharesInput] = React.useState('');
  const [validDays, setValidDays] = React.useState<90 | 180 | 365 | 0>(365);
  const [arrivalMethod, setArrivalMethod] = React.useState('余额宝');
  const [countOpen, setCountOpen] = React.useState(false);
  const [arrivalOpen, setArrivalOpen] = React.useState(false);
  const [message, setMessage] = React.useState('');
  const title = PLAN_LABELS[planType];
  if (!product || !holding) {
    return <Shell title={title} headerAlign="left"><EmptyState text="暂无可卖出的持有份额" /></Shell>;
  }
  const maxShares = holding.shares;
  const holdingRate = holding.costAmount > 0 ? holding.holdingIncome / holding.costAmount * 100 : 0;
  const shares = Number.parseFloat(sharesInput) || 0;
  const targetValue = Number.parseFloat(targetProfitPct);
  const batchValue = Number.parseFloat(batchStepPct);
  const startValue = Number.parseFloat(drawdownStartPct);
  const drawdownValue = Number.parseFloat(drawdownPct);
  const validInputs = planType === 'target_profit'
    ? Number.isFinite(targetValue) && targetValue > 0
    : planType === 'batch_profit'
      ? Number.isFinite(batchValue) && batchValue > 0 && Boolean(batchCount)
      : Number.isFinite(startValue) && startValue > 0 && Number.isFinite(drawdownValue) && drawdownValue > 0;
  const sharesValid = shares > 0 && shares <= maxShares + 1e-6;
  const shareChips = planType === 'batch_profit'
    ? [['1/5', 0.2], ['1/4', 0.25], ['1/3', 1 / 3], ['1/2', 0.5]] as const
    : [['1/4', 0.25], ['1/3', 1 / 3], ['1/2', 0.5], [s.deposit_all_redeem, 1]] as const;
  const submit = () => {
    const ok = createFundSellPlan({
      type: planType,
      productId: product.id,
      shares,
      targetProfitPct: planType === 'target_profit' ? targetValue : undefined,
      batchStepPct: planType === 'batch_profit' ? batchValue : undefined,
      batchCount: planType === 'batch_profit' ? batchCount : undefined,
      drawdownStartPct: planType === 'drawdown_profit' ? startValue : undefined,
      drawdownPct: planType === 'drawdown_profit' ? drawdownValue : undefined,
      arrivalMethod,
      validDays,
    });
    if (ok) {
      setMessage(s.finance_success);
      go('finance.fund.plan.sell.done');
    } else {
      setMessage(s.finance_invalid_amount);
    }
  };
  return (
    <>
      <Shell title={title} headerAlign="left" headerRight={<span className="text-[24px] font-bold leading-none text-gray-900">···</span>}>
        <div className="flex flex-1 flex-col">
          <div className="flex-1 space-y-3 p-3">
            <Card className="flex items-start justify-between p-4">
              <span className="mt-1 text-[18px] text-gray-900">卖出产品</span>
              <div className="min-w-0 text-right">
                <div className="flex items-center justify-end gap-1 text-[19px] font-medium text-gray-900">
                  <span className="truncate"><ProductName item={product} /></span>
                  <span className="text-[22px] font-normal text-gray-400">›</span>
                </div>
                <div className="mt-2 text-[15px] text-gray-400">
                  持有收益率 <span className={holdingRate >= 0 ? 'text-[#E83632]' : 'text-[#079E77]'}>{holdingRate >= 0 ? '+' : ''}{holdingRate.toFixed(2)}%</span>
                </div>
              </div>
            </Card>

            <Card className="p-3">
              <SellPlanIllustration planType={planType} />
              <div className="px-1 pb-1 pt-3">
                {planType === 'target_profit' && (
                  <>
                    <div className="flex items-end justify-between">
                      <span className="pb-2 text-[18px] text-gray-900">目标收益率</span>
                      <div className="flex w-[150px] items-end border-b border-gray-300 pb-1">
                        <input value={targetProfitPct} onChange={event => setTargetProfitPct(event.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" className="min-w-0 flex-1 bg-transparent text-right text-[22px] font-medium outline-none" />
                        <span className="ml-1 text-[22px]">%</span>
                      </div>
                    </div>
                    {!(Number.isFinite(targetValue) && targetValue > 0) && <div className="mt-2 text-right text-[14px] text-[#E83632]">请输入目标收益率</div>}
                  </>
                )}
                {planType === 'batch_profit' && (
                  <>
                    <div className="flex items-end justify-between">
                      <span className="pb-2 text-[18px] text-gray-900">卖出条件</span>
                      <div className="flex flex-1 items-end justify-end gap-1">
                        <span className="pb-2 text-[17px] text-gray-800">基金每上涨</span>
                        <div className="flex w-[120px] items-end border-b border-gray-300 pb-1">
                          <input value={batchStepPct} onChange={event => setBatchStepPct(event.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" className="min-w-0 flex-1 bg-transparent text-right text-[22px] font-medium outline-none" />
                          <span className="ml-1 text-[22px]">%</span>
                        </div>
                      </div>
                    </div>
                    {!(Number.isFinite(batchValue) && batchValue > 0) && <div className="mt-2 text-right text-[14px] text-[#E83632]">请输入基金涨幅目标</div>}
                  </>
                )}
                {planType === 'drawdown_profit' && (
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-end justify-between">
                        <span className="pb-2 text-[18px] text-gray-900">开始监控条件</span>
                        <div className="flex items-end gap-1">
                          <span className="pb-2 text-[17px] text-gray-800">涨幅达到</span>
                          <div className="flex w-[100px] items-end border-b border-gray-300 pb-1">
                            <input value={drawdownStartPct} onChange={event => setDrawdownStartPct(event.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" className="min-w-0 flex-1 bg-transparent text-right text-[22px] font-medium outline-none" />
                            <span className="ml-1 text-[22px]">%</span>
                          </div>
                        </div>
                      </div>
                      {!(Number.isFinite(startValue) && startValue > 0) && <div className="mt-2 text-right text-[14px] text-[#E83632]">请输入基金涨幅目标</div>}
                    </div>
                    <div>
                      <div className="flex items-end justify-between">
                        <span className="pb-2 text-[18px] text-gray-900">触发卖出条件</span>
                        <div className="flex items-end gap-1">
                          <span className="pb-2 text-[17px] text-gray-800">累计回撤</span>
                          <div className="flex w-[100px] items-end border-b border-gray-300 pb-1">
                            <input value={drawdownPct} onChange={event => setDrawdownPct(event.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" className="min-w-0 flex-1 bg-transparent text-right text-[22px] font-medium outline-none" />
                            <span className="ml-1 text-[22px]">%</span>
                          </div>
                        </div>
                      </div>
                      {!(Number.isFinite(drawdownValue) && drawdownValue > 0) && <div className="mt-2 text-right text-[14px] text-[#E83632]">请输入回撤目标</div>}
                    </div>
                  </div>
                )}
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 text-[18px] font-medium text-gray-900">
                  {planType === 'batch_profit' ? '每次卖出份额' : '卖出份额'}
                  <span className="ml-1 text-[15px] font-normal text-gray-400">ⓘ</span>
                  <span className="ml-1 text-[14px] font-normal text-gray-400">| 份额x净值=金额</span>
                </div>
                <span className="flex-shrink-0 text-[16px] text-[#1677FF]">交易规则</span>
              </div>
              <div className="mt-5 border-b border-gray-100 pb-4">
                <input
                  value={sharesInput}
                  onChange={event => setSharesInput(event.target.value.replace(/[^\d.]/g, ''))}
                  inputMode="decimal"
                  placeholder={`持仓最多可卖${formatShares(maxShares)}份`}
                  className="w-full bg-transparent text-[30px] font-medium outline-none placeholder:text-[26px] placeholder:text-gray-300"
                />
              </div>
              <div className="mt-4 grid grid-cols-4 gap-2">
                {shareChips.map(([label, ratio]) => (
                  <button
                    key={String(label)}
                    type="button"
                    onClick={() => setSharesInput((maxShares * Number(ratio)).toFixed(2))}
                    className="h-9 rounded-full border border-gray-300 text-[15px] text-gray-700"
                  >
                    {String(label)}
                  </button>
                ))}
              </div>
              <div className="mt-4 rounded-xl bg-[#F7F8FA] px-3 py-3">
                <div className="text-[15px] font-medium text-gray-900">手续费规则 <span className="ml-1 font-normal text-gray-400">ⓘ</span></div>
                <div className="mt-2 text-[14px] leading-relaxed text-gray-800">
                  卖出费率：0.00% (持有&gt;=7天) ~ 1.50% (持有不足7天)。实际费用以基金公司确认为准。
                </div>
              </div>
              {planType === 'batch_profit' && (
                <button type="button" onClick={() => setCountOpen(true)} className="mt-4 flex w-full items-center justify-between border-t border-gray-100 pt-4 text-left">
                  <span className="text-[18px] font-medium text-gray-900">卖出次数 <span className="ml-1 text-[15px] font-normal text-gray-400">ⓘ</span></span>
                  <span className="text-[18px] text-gray-400">{batchCount ? `${batchCount}次` : '请选择'} ›</span>
                </button>
              )}
              {shares > maxShares + 1e-6 && <div className="mt-2 text-[13px] text-[#E83632]">卖出份额不能超过持仓可用份额</div>}
            </Card>

            <Card className="flex items-center justify-between p-4">
              <span className="text-[18px] text-gray-900">到账方式</span>
              <button type="button" onClick={() => setArrivalOpen(true)} className="text-[18px] font-medium text-gray-900">{arrivalMethod} <span className="font-normal text-gray-400">›</span></button>
            </Card>

            <Card className="px-4 py-4">
              <div className="flex items-center justify-between">
                <span className="text-[18px] text-gray-900">计划有效期</span>
                <span className="text-[17px] text-gray-900">{formatCnDate(expiryTimestamp(validDays))}</span>
              </div>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {([[90, '90天'], [180, '180天'], [365, '365天'], [0, '长期']] as const).map(([days, label]) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setValidDays(days)}
                    className={`h-9 rounded-full border text-[15px] ${validDays === days ? 'border-[#1677FF] bg-[#EAF3FF] text-[#1677FF]' : 'border-gray-300 text-gray-800'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Card>

            <div className="px-1 text-[15px] leading-relaxed text-gray-500">
              卖出时，若可卖出份额低于当前设置的卖出份额或不满足基金最低保留份额要求，将为你卖出全部剩余份额。具体以基金管理机构确认为准。
            </div>
            <div className="py-2 text-center text-[14px] text-gray-400">基金销售服务由蚂蚁（杭州）基金销售有限公司提供</div>
            <Message text={message} />
          </div>
          <div className="sticky bottom-0 z-30 mt-auto border-t border-gray-100 bg-white p-3">
            <PlanSubmitButton
              disabled={!validInputs || !sharesValid}
              props={bindTap<HTMLButtonElement>(
                { kind: 'action', id: 'finance.fund.sellPlan.submit' },
                { params: { productId: product.id, planType }, onTrigger: submit },
              )}
            >
              确定
            </PlanSubmitButton>
          </div>
        </div>
      </Shell>
      {countOpen && (
        <BatchCountSheet
          value={batchCount}
          onClose={() => setCountOpen(false)}
          onConfirm={count => { setBatchCount(count); setCountOpen(false); }}
        />
      )}
      {arrivalOpen && (
        <ArrivalMethodSheet
          value={arrivalMethod}
          onClose={() => setArrivalOpen(false)}
          onSelect={setArrivalMethod}
        />
      )}
    </>
  );
}

export function FundTargetProfitSetupView() {
  return <FundSellPlanView planType="target_profit" />;
}

export function FundBatchProfitSetupView() {
  return <FundSellPlanView planType="batch_profit" />;
}

export function FundDrawdownProfitSetupView() {
  return <FundSellPlanView planType="drawdown_profit" />;
}
