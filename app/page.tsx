"use client";

import { useState, useEffect } from "react";
import {
  ShieldCheck, Bell, AlertTriangle, Ban, CheckCircle,
  Activity, DollarSign, Zap, Clock, GitBranch, ExternalLink,
  ChevronRight, RefreshCw, Terminal
} from "lucide-react";

interface Budget {
  name: string;
  project: string;
  limit: number;
  spent: number;
  currency: string;
}

interface AlertItem {
  type: "danger" | "warn" | "ok" | "info";
  title: string;
  desc: string;
  time: string;
}

const INITIAL_BUDGETS: Budget[] = [
  { name: "budget-guard (main)", project: "gen-lang-client-0282779942", limit: 10, spent: 4.2, currency: "USD" },
  { name: "ml-experiments", project: "ml-project-447821", limit: 25, spent: 22.1, currency: "USD" },
  { name: "dev-sandbox", project: "dev-sandbox-112233", limit: 5, spent: 5.3, currency: "USD" },
];

const INITIAL_ALERTS: AlertItem[] = [
  { type: "danger", title: "Billing auto-disabled", desc: "dev-sandbox exceeded 100% — billing disabled via Cloud Billing API", time: "2 min ago" },
  { type: "warn", title: "90% threshold reached", desc: "ml-experiments: $22.10 / $25.00 spent this month — email sent", time: "14 min ago" },
  { type: "warn", title: "80% threshold reached", desc: "ml-experiments: $20.03 / $25.00 — alert email dispatched", time: "1h 8m ago" },
  { type: "ok", title: "Budget Guard deployed", desc: "Cloud Function active, Pub/Sub topic live, monitoring 3 projects", time: "2d ago" },
];

const ARCH_STEPS = [
  { icon: DollarSign, label: "Cloud Billing", sub: "budget monitor", color: "bg-blue-50 text-blue-700 border-blue-200" },
  { icon: ChevronRight, label: "", sub: "", color: "" },
  { icon: Activity, label: "Pub/Sub", sub: "budget-alerts topic", color: "bg-purple-50 text-purple-700 border-purple-200" },
  { icon: ChevronRight, label: "", sub: "", color: "" },
  { icon: Zap, label: "Cloud Function", sub: "budget-guard", color: "bg-amber-50 text-amber-700 border-amber-200" },
];

const ARCH_OUTPUTS = [
  { icon: Bell, label: "Email alert", sub: "80% & 90%", color: "bg-amber-50 text-amber-700 border-amber-200" },
  { icon: Ban, label: "Billing API", sub: "disable at 100%", color: "bg-red-50 text-red-700 border-red-200" },
  { icon: Terminal, label: "Cloud Logging", sub: "audit trail", color: "bg-slate-50 text-slate-700 border-slate-200" },
];

function pct(b: Budget) { return Math.min((b.spent / b.limit) * 100, 100); }

function StatusPill({ p }: { p: number }) {
  if (p >= 100) return <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">billing disabled</span>;
  if (p >= 90) return <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-600">⚠ 90% alert sent</span>;
  if (p >= 80) return <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">⚠ 80% alert sent</span>;
  return <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-700">on track</span>;
}

function BarFill({ p, animated }: { p: number; animated: boolean }) {
  const color = p >= 100 ? "bg-red-500" : p >= 80 ? "bg-amber-500" : "bg-green-500";
  return (
    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
      <div
        className={`h-full rounded-full ${color} ${animated ? "bar-animate" : ""} transition-all duration-700`}
        style={{ width: `${p.toFixed(1)}%` }}
      />
    </div>
  );
}

function AlertIcon({ type }: { type: AlertItem["type"] }) {
  if (type === "danger") return <div className="w-7 h-7 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0"><Ban size={14} className="text-red-600" /></div>;
  if (type === "warn") return <div className="w-7 h-7 rounded-lg bg-amber-50 flex items-center justify-center flex-shrink-0"><AlertTriangle size={14} className="text-amber-600" /></div>;
  if (type === "ok") return <div className="w-7 h-7 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0"><CheckCircle size={14} className="text-green-600" /></div>;
  return <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0"><Bell size={14} className="text-blue-600" /></div>;
}

export default function Home() {
  const [tab, setTab] = useState<"budgets" | "alerts" | "arch">("budgets");
  const [alerts, setAlerts] = useState<AlertItem[]>(INITIAL_ALERTS);
  const [alertCount, setAlertCount] = useState(2);
  const [animated, setAnimated] = useState(false);
  const [simMessage, setSimMessage] = useState<string | null>(null);

  useEffect(() => { setTimeout(() => setAnimated(true), 100); }, []);

  function simulate(thresh: number) {
    const p = Math.round(thresh * 100);
    let newAlert: AlertItem;
    if (thresh >= 1) {
      newAlert = { type: "danger", title: "Billing auto-disabled (simulated)", desc: `budget-guard: $${(thresh * 10).toFixed(2)} / $10.00 — billing disabled via Cloud Billing API`, time: "just now" };
      setSimMessage("🚫 Billing disabled! Cloud Function called Cloud Billing API → billing account unlinked from project.");
    } else {
      newAlert = { type: "warn", title: `${p}% alert triggered (simulated)`, desc: `budget-guard: $${(thresh * 10).toFixed(2)} / $10.00 — HTML email dispatched via Gmail SMTP`, time: "just now" };
      setSimMessage(`📧 Alert sent! Pub/Sub triggered Cloud Function → email dispatched in ~1.3 minutes.`);
    }
    setAlerts(prev => [newAlert, ...prev]);
    setAlertCount(c => c + 1);
    setTab("alerts");
    setTimeout(() => setSimMessage(null), 5000);
  }

  const tabs = [
    { key: "budgets", label: "Budgets" },
    { key: "alerts", label: "Alert log" },
    { key: "arch", label: "Architecture" },
  ] as const;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-3xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
              <ShieldCheck size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-slate-900">GCP Cloud Budget Guard</h1>
              <p className="text-sm text-slate-500">Serverless cost monitoring · auto-alerts at 80% & 90% · billing disabled at 100%</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 pulse" />
              live
            </span>
            <a
              href="https://github.com/sriteja2006/gcp-budget-guard-ui"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs text-slate-600 bg-white border border-slate-200 px-2.5 py-1 rounded-full hover:bg-slate-50 transition-colors"
            >
              <GitBranch size={12} />
              source code
              <ExternalLink size={10} />
            </a>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          {[
            { label: "projects monitored", value: "3", sub: "all active" },
            { label: "alerts fired today", value: alertCount.toString(), sub: "email + log" },
            { label: "avg response time", value: "1.3m", sub: "pub/sub → email" },
            { label: "overruns prevented", value: "100%", sub: "billing auto-disabled", green: true },
          ].map(m => (
            <div key={m.label} className="bg-slate-100 rounded-xl p-3.5">
              <div className="text-xs text-slate-500 mb-1">{m.label}</div>
              <div className={`text-2xl font-semibold ${m.green ? "text-green-600" : "text-slate-900"}`}>{m.value}</div>
              <div className="text-xs text-slate-400 mt-0.5">{m.sub}</div>
            </div>
          ))}
        </div>

        {/* Sim message */}
        {simMessage && (
          <div className="mb-4 px-4 py-3 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-800 fade-in flex items-center gap-2">
            <RefreshCw size={14} className="flex-shrink-0" />
            {simMessage}
          </div>
        )}

        {/* Main card */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-slate-100">
            {tabs.map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`px-5 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
                  tab === t.key
                    ? "text-slate-900 border-slate-900"
                    : "text-slate-400 border-transparent hover:text-slate-600"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Budgets tab */}
          {tab === "budgets" && (
            <div className="p-5">
              <div className="space-y-4">
                {INITIAL_BUDGETS.map((b, i) => {
                  const p = pct(b);
                  return (
                    <div key={i} className="border border-slate-100 rounded-xl p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="font-medium text-slate-900 text-sm">{b.name}</div>
                          <div className="text-xs text-slate-400 mt-0.5 font-mono">{b.project}</div>
                        </div>
                        <StatusPill p={p} />
                      </div>
                      <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                        <span>$0</span>
                        <span className="text-slate-700 font-medium">${b.spent.toFixed(2)} spent</span>
                        <span>${b.limit}</span>
                      </div>
                      <BarFill p={p} animated={animated} />
                      <div className="flex gap-4 mt-2">
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
                          80% = ${(b.limit * 0.8).toFixed(2)}
                        </span>
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-red-400 inline-block" />
                          90% = ${(b.limit * 0.9).toFixed(2)}
                        </span>
                        <span className="text-xs text-slate-400 ml-auto">{p.toFixed(0)}% of budget</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Simulate */}
              <div className="mt-5 pt-4 border-t border-slate-100">
                <div className="text-xs text-slate-400 mb-3 font-medium uppercase tracking-wide">Simulate an alert</div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => simulate(0.82)} className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors">
                    <Bell size={12} className="text-amber-500" /> 80% alert
                  </button>
                  <button onClick={() => simulate(0.93)} className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors">
                    <AlertTriangle size={12} className="text-amber-600" /> 90% alert
                  </button>
                  <button onClick={() => simulate(1.05)} className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 transition-colors">
                    <Ban size={12} /> billing disable
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Alerts tab */}
          {tab === "alerts" && (
            <div className="divide-y divide-slate-100">
              {alerts.map((a, i) => (
                <div key={i} className={`flex items-start gap-3 px-5 py-3.5 ${i === 0 && a.time === "just now" ? "fade-in bg-blue-50/40" : ""}`}>
                  <AlertIcon type={a.type} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-800">{a.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{a.desc}</div>
                  </div>
                  <div className="text-xs text-slate-400 flex items-center gap-1 flex-shrink-0">
                    <Clock size={10} />
                    {a.time}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Architecture tab */}
          {tab === "arch" && (
            <div className="p-5">
              <div className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-4">Event flow</div>
              <div className="flex items-center gap-1 mb-4 overflow-x-auto pb-2">
                {ARCH_STEPS.map((s, i) =>
                  s.label === "" ? (
                    <ChevronRight key={i} size={16} className="text-slate-300 flex-shrink-0" />
                  ) : (
                    <div key={i} className={`flex flex-col items-center p-3 rounded-xl border flex-shrink-0 min-w-[100px] ${s.color}`}>
                      <s.icon size={18} className="mb-1.5" />
                      <div className="text-xs font-semibold text-center leading-tight">{s.label}</div>
                      <div className="text-[10px] opacity-70 text-center mt-0.5">{s.sub}</div>
                    </div>
                  )
                )}
              </div>

              <div className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-3">Outputs</div>
              <div className="grid grid-cols-3 gap-3 mb-5">
                {ARCH_OUTPUTS.map((o, i) => (
                  <div key={i} className={`flex flex-col items-center p-3 rounded-xl border ${o.color}`}>
                    <o.icon size={16} className="mb-1.5" />
                    <div className="text-xs font-semibold text-center">{o.label}</div>
                    <div className="text-[10px] opacity-70 text-center mt-0.5">{o.sub}</div>
                  </div>
                ))}
              </div>

              <div className="bg-slate-50 rounded-xl p-4 text-xs text-slate-600 space-y-2 font-mono">
                <div className="text-slate-400 mb-2 font-sans font-medium text-xs">How it works</div>
                <div><span className="text-blue-600">1.</span> Cloud Billing detects spend hits 80% threshold</div>
                <div><span className="text-blue-600">2.</span> Budget publishes message to Pub/Sub topic</div>
                <div><span className="text-blue-600">3.</span> Cloud Function triggers within seconds</div>
                <div><span className="text-amber-600">4.</span> If ≥80%: HTML email alert sent via Gmail SMTP</div>
                <div><span className="text-red-600">5.</span> If ≥100%: Cloud Billing API disables billing</div>
                <div><span className="text-green-600">6.</span> All events logged to Cloud Monitoring</div>
              </div>

              <div className="mt-4 flex gap-2">
                <a
                  href="https://github.com/sriteja2006/gcp-budget-guard-ui"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors"
                >
                  <GitBranch size={12} /> View source code <ExternalLink size={10} />
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 text-center text-xs text-slate-400">
          Built by{" "}
          <a href="https://github.com/sriteja2006" className="text-blue-500 hover:underline" target="_blank" rel="noopener noreferrer">
            T S K S Teja
          </a>
          {" · "}
          <a href="https://github.com/sriteja2006/gcp-budget-guard-ui" className="text-blue-500 hover:underline" target="_blank" rel="noopener noreferrer">
            gcp-budget-guard
          </a>
        </div>
      </div>
    </div>
  );
}
