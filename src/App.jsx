import React, { useState, useMemo } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceDot, ReferenceLine,
} from 'recharts';
import {
  TrendingDown, DollarSign, Calendar, Settings, Factory,
  Wrench, AlertCircle, CheckCircle2, Sliders, RotateCcw,
} from 'lucide-react';

const DEFAULTS = {
  conventional: {
    name: '従来型フィルター式',
    bodyPrice: 4000,
    tariffRate: 0,
    installation: 500,
    mainFilter: 1200,
    preFilter: 400,
    laborWage: 50,
    laborHours: 2,
    laborTimes: 4,
    disposal: 200,
    downtime: 1000,
  },
  smg: {
    name: 'SMG / SMXシリーズ',
    bodyPrice: 5000,
    tariffRate: 15,
    installation: 500,
    mainFilter: 0,
    preFilter: 0,
    laborWage: 50,
    laborHours: 1,
    laborTimes: 1,
    disposal: 0,
    downtime: 0,
  },
};

const fmt = (n) => '$' + Math.round(n).toLocaleString('en-US');

function calcInitial(p) {
  const tariff = p.bodyPrice * (p.tariffRate / 100);
  return p.bodyPrice + tariff + p.installation;
}
function calcAnnualRunning(p) {
  const labor = p.laborWage * p.laborHours * p.laborTimes;
  return p.mainFilter + p.preFilter + labor + p.disposal + p.downtime;
}

export default function App() {
  const [conv, setConv] = useState(DEFAULTS.conventional);
  const [smg, setSmg] = useState(DEFAULTS.smg);

  const reset = () => {
    setConv(DEFAULTS.conventional);
    setSmg(DEFAULTS.smg);
  };

  const metrics = useMemo(() => {
    const convInit = calcInitial(conv);
    const smgInit = calcInitial(smg);
    const convAnnual = calcAnnualRunning(conv);
    const smgAnnual = calcAnnualRunning(smg);
    const convMonthly = convAnnual / 12;
    const smgMonthly = smgAnnual / 12;
    const monthlySavings = convMonthly - smgMonthly;
    const initialDiff = smgInit - convInit; // 正なら当社が高い

    let payback = null;
    if (monthlySavings > 0 && initialDiff > 0) {
      payback = initialDiff / monthlySavings;
    } else if (initialDiff <= 0) {
      payback = 0;
    }

    const cumulative = [];
    for (let m = 0; m <= 60; m++) {
      cumulative.push({
        month: m,
        conventional: convInit + convMonthly * m,
        smg: smgInit + smgMonthly * m,
      });
    }

    const fiveYearConv = convInit + convAnnual * 5;
    const fiveYearSmg = smgInit + smgAnnual * 5;
    const totalSavings5y = fiveYearConv - fiveYearSmg;

    const annualReductionRate = convAnnual > 0 ? ((convAnnual - smgAnnual) / convAnnual) * 100 : 0;

    const breakdown = [
      { name: 'メインフィルター', conv: conv.mainFilter, smg: smg.mainFilter },
      { name: 'プレフィルター', conv: conv.preFilter, smg: smg.preFilter },
      { name: '保守人件費', conv: conv.laborWage * conv.laborHours * conv.laborTimes, smg: smg.laborWage * smg.laborHours * smg.laborTimes },
      { name: '廃棄コスト', conv: conv.disposal, smg: smg.disposal },
      { name: 'ダウンタイム損失', conv: conv.downtime, smg: smg.downtime },
    ];

    return {
      convInit, smgInit, convAnnual, smgAnnual, monthlySavings, initialDiff,
      payback, cumulative, fiveYearConv, fiveYearSmg, totalSavings5y,
      annualReductionRate, breakdown,
    };
  }, [conv, smg]);

  // 損益分岐点(交点)算出 - グラフのドット表示用
  const breakEvenPoint = useMemo(() => {
    if (metrics.payback === null || metrics.payback > 60) return null;
    const m = metrics.payback;
    const convMonthly = metrics.convAnnual / 12;
    return {
      month: m,
      value: metrics.convInit + convMonthly * m,
    };
  }, [metrics]);

  return (
    <div className="min-h-screen bg-slate-100 p-3 sm:p-6">
      <div className="max-w-7xl mx-auto">
        {/* ヘッダー */}
        <div className="mb-6 bg-white rounded-lg shadow-sm border border-slate-200 p-5">
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2.5 rounded-lg">
                <Factory className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
                  ミストコレクター ROIシミュレーション
                </h1>
                <p className="text-sm text-slate-500 mt-0.5">
                  フィルター式 vs フィルターレス（SMGシリーズ）投資対効果分析
                </p>
              </div>
            </div>
            <button
              onClick={reset}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              初期値にリセット
            </button>
          </div>
        </div>

        {/* サマリーカード */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <SummaryCard
            icon={<Calendar className="w-5 h-5" />}
            label="投資回収期間"
            value={
              metrics.payback === null
                ? '回収不能'
                : metrics.payback === 0
                ? '即時回収'
                : `${metrics.payback.toFixed(1)} ヶ月`
            }
            sub={
              metrics.payback !== null && metrics.payback > 0
                ? `初期費用差額 ${fmt(metrics.initialDiff)} を回収`
                : metrics.payback === 0
                ? '当社製品の初期費用が同等以下'
                : '月間削減額がマイナスです'
            }
            accent="blue"
            highlight={metrics.payback !== null && metrics.payback <= 24}
          />
          <SummaryCard
            icon={<DollarSign className="w-5 h-5" />}
            label="5年間の総削減額"
            value={fmt(metrics.totalSavings5y)}
            sub={`5年TCO比較: ${fmt(metrics.fiveYearConv)} → ${fmt(metrics.fiveYearSmg)}`}
            accent="emerald"
            highlight={metrics.totalSavings5y > 0}
          />
          <SummaryCard
            icon={<TrendingDown className="w-5 h-5" />}
            label="年間コスト削減率"
            value={`${metrics.annualReductionRate.toFixed(1)} %`}
            sub={`年間: ${fmt(metrics.convAnnual)} → ${fmt(metrics.smgAnnual)}`}
            accent="indigo"
            highlight={metrics.annualReductionRate > 0}
          />
        </div>

        {/* グラフエリア */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-6">
          {/* 累積コスト推移 */}
          <div className="lg:col-span-3 bg-white rounded-lg shadow-sm border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-800">
                  累積コスト推移（5年間／月次）
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  2本の線が交差する点が損益分岐点（投資回収完了月）
                </p>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={metrics.cumulative} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="month"
                  stroke="#64748b"
                  fontSize={11}
                  tickFormatter={(v) => v % 12 === 0 ? `${v / 12}年` : ''}
                  ticks={[0, 12, 24, 36, 48, 60]}
                />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(v) => fmt(v)}
                  labelFormatter={(m) => `${m} ヶ月目（${(m / 12).toFixed(1)}年）`}
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="conventional"
                  name="従来型（競合）"
                  stroke="#64748b"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="smg"
                  name="SMG / SMXシリーズ（当社）"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 5 }}
                />
                {breakEvenPoint && (
                  <>
                    <ReferenceLine
                      x={breakEvenPoint.month}
                      stroke="#10b981"
                      strokeDasharray="4 4"
                      strokeWidth={1.5}
                    />
                    <ReferenceDot
                      x={breakEvenPoint.month}
                      y={breakEvenPoint.value}
                      r={6}
                      fill="#10b981"
                      stroke="white"
                      strokeWidth={2}
                    />
                  </>
                )}
              </LineChart>
            </ResponsiveContainer>
            {breakEvenPoint && (
              <div className="mt-3 flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 px-3 py-2 rounded-md border border-emerald-200">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>
                  損益分岐点：<strong>{metrics.payback.toFixed(1)} ヶ月目</strong>に当社製品の累積コストが従来型を下回ります
                </span>
              </div>
            )}
          </div>

          {/* 年間運用コスト比較 */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-slate-200 p-5">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-800">
                年間運用コスト内訳
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                どのコスト項目が削減されているかを比較
              </p>
            </div>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart
                data={[
                  {
                    name: '従来型',
                    メインフィルター: conv.mainFilter,
                    プレフィルター: conv.preFilter,
                    保守人件費: conv.laborWage * conv.laborHours * conv.laborTimes,
                    廃棄コスト: conv.disposal,
                    ダウンタイム: conv.downtime,
                  },
                  {
                    name: '当社SMG',
                    メインフィルター: smg.mainFilter,
                    プレフィルター: smg.preFilter,
                    保守人件費: smg.laborWage * smg.laborHours * smg.laborTimes,
                    廃棄コスト: smg.disposal,
                    ダウンタイム: smg.downtime,
                  },
                ]}
                margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `$${(v / 1000).toFixed(1)}k`} />
                <Tooltip
                  formatter={(v) => fmt(v)}
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="メインフィルター" stackId="a" fill="#1e3a8a" />
                <Bar dataKey="プレフィルター" stackId="a" fill="#2563eb" />
                <Bar dataKey="保守人件費" stackId="a" fill="#60a5fa" />
                <Bar dataKey="廃棄コスト" stackId="a" fill="#94a3b8" />
                <Bar dataKey="ダウンタイム" stackId="a" fill="#dc2626" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 入力パネル */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          <InputPanel
            title="従来型フィルター式（競合）"
            data={conv}
            setData={setConv}
            color="slate"
            initialCost={metrics.convInit}
            annualCost={metrics.convAnnual}
          />
          <InputPanel
            title="SMG / SMXシリーズ（当社）"
            data={smg}
            setData={setSmg}
            color="blue"
            initialCost={metrics.smgInit}
            annualCost={metrics.smgAnnual}
          />
        </div>

        {/* TCO 比較テーブル */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-5">
          <h2 className="text-base font-semibold text-slate-800 mb-4">
            総所有コスト（TCO）比較
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-2.5 px-3 font-medium text-slate-600">期間</th>
                  <th className="text-right py-2.5 px-3 font-medium text-slate-600">従来型</th>
                  <th className="text-right py-2.5 px-3 font-medium text-blue-700">当社SMG</th>
                  <th className="text-right py-2.5 px-3 font-medium text-emerald-700">削減額</th>
                </tr>
              </thead>
              <tbody>
                {[1, 3, 5].map((y) => {
                  const c = metrics.convInit + metrics.convAnnual * y;
                  const s = metrics.smgInit + metrics.smgAnnual * y;
                  return (
                    <tr key={y} className="border-b border-slate-100">
                      <td className="py-2.5 px-3 text-slate-700">{y} 年目</td>
                      <td className="py-2.5 px-3 text-right text-slate-700 tabular-nums">{fmt(c)}</td>
                      <td className="py-2.5 px-3 text-right text-blue-700 font-medium tabular-nums">{fmt(s)}</td>
                      <td className={`py-2.5 px-3 text-right font-medium tabular-nums ${c - s >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                        {c - s >= 0 ? '+' : ''}{fmt(c - s)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500 mt-3 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5" />
            初期費用は当社製品が高くても、ランニングコストの差で短期間に逆転します。
          </p>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ icon, label, value, sub, accent, highlight }) {
  const accents = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-700', icon: 'bg-blue-600 text-white' },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-700', icon: 'bg-emerald-600 text-white' },
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-700', icon: 'bg-indigo-600 text-white' },
  };
  const a = accents[accent];
  return (
    <div className={`bg-white rounded-lg shadow-sm border ${highlight ? 'border-slate-200' : 'border-slate-200 opacity-90'} p-5 relative overflow-hidden`}>
      <div className={`absolute top-0 left-0 w-1 h-full ${a.icon.split(' ')[0]}`}></div>
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</span>
        <div className={`p-1.5 rounded-md ${a.icon}`}>{icon}</div>
      </div>
      <div className={`text-3xl font-bold ${a.text} mb-1.5 tabular-nums`}>{value}</div>
      <div className="text-xs text-slate-500">{sub}</div>
    </div>
  );
}

function InputPanel({ title, data, setData, color, initialCost, annualCost }) {
  const accent = color === 'blue'
    ? { border: 'border-blue-200', bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-600' }
    : { border: 'border-slate-200', bg: 'bg-slate-50', text: 'text-slate-700', dot: 'bg-slate-500' };

  const update = (field, value) => {
    const num = parseFloat(value);
    setData({ ...data, [field]: isNaN(num) ? 0 : num });
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm border ${accent.border} p-5`}>
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${accent.dot}`}></span>
          <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
        </div>
        <Sliders className="w-4 h-4 text-slate-400" />
      </div>

      <div className="mb-4">
        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
          <Settings className="w-3.5 h-3.5" /> 初期費用
        </h4>
        <div className="space-y-2.5">
          <NumField label="本体価格 ($)" value={data.bodyPrice} onChange={(v) => update('bodyPrice', v)} />
          <NumField label="関税率 (%)" value={data.tariffRate} onChange={(v) => update('tariffRate', v)} step={0.1} />
          <NumField label="設置・配管費用 ($)" value={data.installation} onChange={(v) => update('installation', v)} />
        </div>
        <div className={`mt-3 px-3 py-2 ${accent.bg} rounded-md flex justify-between items-center`}>
          <span className="text-xs font-medium text-slate-600">初期費用 合計</span>
          <span className={`text-sm font-bold ${accent.text} tabular-nums`}>{fmt(initialCost)}</span>
        </div>
      </div>

      <div>
        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
          <Wrench className="w-3.5 h-3.5" /> 年間運用費用
        </h4>
        <div className="space-y-2.5">
          <NumField label="メインフィルター代 ($/年)" value={data.mainFilter} onChange={(v) => update('mainFilter', v)} />
          <NumField label="プレフィルター代 ($/年)" value={data.preFilter} onChange={(v) => update('preFilter', v)} />
          <div className="grid grid-cols-3 gap-2">
            <NumField label="時給($)" value={data.laborWage} onChange={(v) => update('laborWage', v)} compact />
            <NumField label="時間" value={data.laborHours} onChange={(v) => update('laborHours', v)} compact step={0.5} />
            <NumField label="年回数" value={data.laborTimes} onChange={(v) => update('laborTimes', v)} compact />
          </div>
          <NumField label="廃棄コスト ($/年)" value={data.disposal} onChange={(v) => update('disposal', v)} />
          <NumField label="ダウンタイム損失 ($/年)" value={data.downtime} onChange={(v) => update('downtime', v)} />
        </div>
        <div className={`mt-3 px-3 py-2 ${accent.bg} rounded-md flex justify-between items-center`}>
          <span className="text-xs font-medium text-slate-600">年間運用費用 合計</span>
          <span className={`text-sm font-bold ${accent.text} tabular-nums`}>{fmt(annualCost)} / 年</span>
        </div>
      </div>
    </div>
  );
}

function NumField({ label, value, onChange, step = 1, compact = false }) {
  return (
    <div className={compact ? '' : 'flex items-center justify-between gap-3'}>
      <label className={`text-xs text-slate-600 ${compact ? 'block mb-1' : 'flex-1'}`}>{label}</label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        step={step}
        min={0}
        className={`${compact ? 'w-full' : 'w-28'} px-2.5 py-1.5 text-sm text-right tabular-nums border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
      />
    </div>
  );
}
