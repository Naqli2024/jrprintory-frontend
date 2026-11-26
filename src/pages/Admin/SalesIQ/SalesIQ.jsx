// npm install react recharts
import React from "react";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    ReferenceLine,
    Tooltip,
} from "recharts";
import "../../../assets/styles/admin/sales-iq.css";
import { useNavigate } from "react-router-dom";

/* ---------- data (replace with your API response) ---------- */
const TODAY_SALES = 2722.25;
const SEVEN_DAY_AVG = 10417;
const TARGET = 11458;

// oldest -> newest; the last entry is today. Labels are generated from the current date.
const salesValues = [5200, 7600, 11000, 10100, 15000, 13600, TODAY_SALES];

const transactions = [
    { invoice: "INV-1039", customer: "Walk-in Customer", amount: 95, status: "Draft" },
    { invoice: "INV-1037", customer: "Walk-in Customer", amount: 95, status: "Pending" },
    { invoice: "INV-1036", customer: "Walk-in Customer", amount: 142, status: "Draft" },
    { invoice: "INV-1035", customer: "Walk-in Customer", amount: 142, status: "Paid" },
    { invoice: "INV-1034", customer: "Walk-in Customer", amount: 368, status: "Paid" },
];

const lowStockItems = []; // empty = nothing low on stock

const metricsTop = [
    { label: "Today’s sales", value: "₹2,722.25", tone: "green" },
    { label: "7-day average", value: "₹10,417" },
    { label: "Target", value: "₹11,458", tone: "amber" },
    { label: "Variance", value: "−₹8,735.75", tone: "red" },
];

const metricsBottom = [
    { label: "Pending payments", value: "₹279.3", tone: "amber" },
    { label: "Open job orders", value: "11", tone: "blue" },
    { label: "Jobs at risk", value: "11", tone: "red" },
    { label: "Low stock items", value: "0", tone: "green" },
];

const customerStages = [0, 1, 0, 0, 3];
const vendorStages = [0, 1, 1, 0, 2];

/* ---------- date helpers ---------- */
const headerDate = (d) =>
    d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short", year: "numeric" });

const shortDate = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });

function buildTrend(now) {
    return salesValues.map((sales, i) => {
        const d = new Date(now);
        d.setDate(now.getDate() - (salesValues.length - 1 - i));
        return { day: i === salesValues.length - 1 ? "Today" : shortDate(d), sales };
    });
}

/* ---------- small pieces ---------- */
const inr = (n) => "₹" + n.toLocaleString("en-IN");

function MetricRow({ items }) {
    return (
        <div className="si-metrics">
            {items.map((m) => (
                <div className="si-tile" key={m.label}>
                    <span className="si-tile-label">{m.label}</span>
                    <b className={`si-tile-value ${m.tone ? `si-tone-${m.tone}` : ""}`}>{m.value}</b>
                </div>
            ))}
        </div>
    );
}

function StatusBadge({ status }) {
    return <span className={`si-badge si-badge--${status.toLowerCase()}`}>{status}</span>;
}

/* ---------- main component ---------- */
export default function SalesIQ() {
    const now = new Date();
    const salesTrend = buildTrend(now);
    const navigate = useNavigate()
    return (
        <div className="si-root">
            <main className="si-page">
                <header className="si-header">
                    <h1 className="si-title">📈 Sales intelligence</h1>
                    <span className="si-date-chip">{headerDate(now)}</span>
                </header>

                <div className="si-alert">
                    <b>🟠 WATCH</b> — 11 job(s) at risk of missing deadline, 0 item(s) low on stock, 1 PO(s)
                    awaiting approval. Paid sales today are ₹2,722.25 against a 7-day average of ₹10,417.
                </div>

                <MetricRow items={metricsTop} />
                <MetricRow items={metricsBottom} />

                <section className="si-panel">
                    <div className="si-panel-head">
                        <h2 className="si-panel-title">Sales trend</h2>
                        <span className="si-panel-hint">last 7 days and today</span>
                    </div>
                    <div className="si-chart-box">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                                data={salesTrend}
                                margin={{ top: 16, right: 24, left: 24, bottom: 8 }}
                            >
                                <XAxis
                                    dataKey="day"
                                    stroke="#8b95a3"
                                    tickLine={false}
                                    axisLine={false}
                                    interval="preserveStartEnd"
                                    minTickGap={15}
                                    tick={{ fontSize: 14 }}
                                    tickMargin={8}
                                />

                                <YAxis hide={true} />

                                <ReferenceLine
                                    y={TARGET}
                                    stroke="var(--yl)"
                                    strokeWidth={2}
                                    strokeDasharray="6 6"
                                    label={{
                                        value: "Target",
                                        position: "insideTopRight",
                                        fill: "var(--yl)",
                                        fontSize: 12,
                                    }}
                                />

                                <Line
                                    type="linear"
                                    dataKey="sales"
                                    stroke="var(--gr)"
                                    strokeWidth={3}
                                    dot={{ r: 4, fill: "var(--gr)" }}
                                    activeDot={{ r: 6 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </section>

                <div className="si-columns">
                    <section className="si-panel">
                        <h2 className="si-panel-title">Recent transactions</h2>
                        <div className="si-table-wrap">
                            <table className="si-table">
                                <thead>
                                    <tr>
                                        <th>Invoice</th>
                                        <th>Customer</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {transactions.map((t) => (
                                        <tr key={t.invoice}>
                                            <td>{t.invoice}</td>
                                            <td>{t.customer}</td>
                                            <td className="si-table-amount">{inr(t.amount)}</td>
                                            <td>
                                                <StatusBadge status={t.status} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <section className="si-panel">
                        <h2 className="si-panel-title">Low stock</h2>
                        {lowStockItems.length === 0 ? (
                            <p className="si-empty">Nothing is running low.</p>
                        ) : (
                            <ul>
                                {lowStockItems.map((i) => (
                                    <li key={i.name}>
                                        {i.name} — {i.qty} left
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <section className="si-panel">
                        <h2 className="si-panel-title">Onboarding pipeline</h2>
                        <p className="si-stage-line">Customers by stage: {customerStages.join(" · ")}</p>
                        <p className="si-stage-line">Vendors by stage: {vendorStages.join(" · ")}</p>
                        <div className="si-link-row">
                            <button className="si-link-btn" onClick={() => navigate("/back-office/customers")}>
                                Customers
                            </button>
                            <button className="si-link-btn" onClick={() => navigate("/back-office/vendors")}>
                                Vendors
                            </button>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
}