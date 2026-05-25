import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Ticket,
  CheckCircle,
  Clock,
  Activity,
  TrendingUp,
  RefreshCw,
  Plus,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  Layer,
} from "recharts";
import { ticketsApi } from "../api/tickets";
import StatCard from "../components/StatCard";
import { SeverityBadge, StatusBadge } from "../components/Badge";
import { timeAgo, categoryLabel } from "../utils/helpers";
import { format } from "date-fns";
import Layout from "../components/Layout";

export default function Dashboard() {
  const [stats, setStats] = useState({
    in_progress: 0,
    resolved: 0,
    open: 0,
    total: 0,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    trend: [],
    by_category: {},
    recent_tickets: [],
  });
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    ticketsApi
      .dashboard()
      .then((r) => setStats(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const catData = stats
    ? Object.entries(stats.by_category)
        .map(([k, v]) => ({
          name: categoryLabel[k] ?? k,
          value: v,
        }))
        .sort((a, b) => b.value - a.value)
    : [];

  const BAR_COLORS = [
    "#00d4ff",
    "#00ff9d",
    "#ffcc00",
    "#ff8800",
    "#ff3366",
    "#a855f7",
    "#60a5fa",
    "#f472b6",
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display font-bold text-xl text-soc-text tracking-wide">
              Operations Dashboard
            </h1>
            <p className="text-xs font-mono text-soc-subtle mt-0.5">
              {format(new Date(), "EEEE, MMM dd yyyy · HH:mm")} UTC
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={load}
              className="btn-secondary flex items-center gap-1.5"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link
              to="/tickets/new"
              className="btn-primary flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New Ticket</span>
            </Link>
          </div>
        </div>

        {loading && !stats ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="panel p-4 h-24 animate-pulse bg-soc-muted/20"
              />
            ))}
          </div>
        ) : stats ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                label="Total Tickets"
                value={stats.total}
                icon={<Ticket className="w-4 h-4" />}
                color="accent"
              />
              <StatCard
                label="Open"
                value={stats.open}
                icon={<AlertTriangle className="w-4 h-4" />}
                color="orange"
                sub="Awaiting action"
              />
              <StatCard
                label="In Progress"
                value={stats.in_progress}
                icon={<Clock className="w-4 h-4" />}
                color="purple"
              />
              <StatCard
                label="Resolved"
                value={stats.resolved}
                icon={<CheckCircle className="w-4 h-4" />}
                color="green"
              />
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                label="Critical"
                value={stats.critical}
                icon={<AlertTriangle className="w-4 h-4" />}
                color="red"
              />
              <StatCard
                label="High"
                value={stats.high}
                icon={<TrendingUp className="w-4 h-4" />}
                color="orange"
              />
              <StatCard
                label="Medium"
                value={stats.medium}
                icon={<Activity className="w-4 h-4" />}
                color="yellow"
              />
              <StatCard
                label="Low / Info"
                value={stats.low}
                icon={<CheckCircle className="w-4 h-4" />}
                color="green"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="panel p-4 lg:col-span-2">
                <p className="text-xs font-mono text-soc-subtle uppercase tracking-wider mb-4">
                  Ticket Volume (30d)
                </p>
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={stats.trend}>
                    <defs>
                      <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="5%"
                          stopColor="#00d4ff"
                          stopOpacity={0.25}
                        />
                        <stop
                          offset="95%"
                          stopColor="#00d4ff"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e2a3a" />
                    <XAxis
                      dataKey="date"
                      tick={{
                        fill: "#6b82a0",
                        fontSize: 10,
                        fontFamily: "monospace",
                      }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{
                        fill: "#6b82a0",
                        fontSize: 10,
                        fontFamily: "monospace",
                      }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#0f1420",
                        border: "1px solid #1e2a3a",
                        borderRadius: 6,
                      }}
                      labelStyle={{
                        color: "#c8d8f0",
                        fontFamily: "monospace",
                        fontSize: 11,
                      }}
                      itemStyle={{
                        color: "#00d4ff",
                        fontFamily: "monospace",
                        fontSize: 11,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="#00d4ff"
                      fill="url(#grad)"
                      strokeWidth={2}
                      dot={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="panel p-4">
                <p className="text-xs font-mono text-soc-subtle uppercase tracking-wider mb-4">
                  By Category
                </p>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={catData} layout="vertical">
                    <XAxis
                      type="number"
                      tick={{
                        fill: "#6b82a0",
                        fontSize: 10,
                        fontFamily: "monospace",
                      }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      tick={{
                        fill: "#6b82a0",
                        fontSize: 9,
                        fontFamily: "monospace",
                      }}
                      tickLine={false}
                      width={90}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#0f1420",
                        border: "1px solid #1e2a3a",
                        borderRadius: 6,
                      }}
                      labelStyle={{
                        color: "#c8d8f0",
                        fontFamily: "monospace",
                        fontSize: 11,
                      }}
                      itemStyle={{ fontFamily: "monospace", fontSize: 11 }}
                    />
                    <Bar dataKey="value" radius={[0, 3, 3, 0]}>
                      {catData.map((_, i) => (
                        <Cell
                          key={i}
                          fill={BAR_COLORS[i % BAR_COLORS.length]}
                          fillOpacity={0.8}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="panel overflow-hidden">
              <div className="px-4 py-3 border-b border-soc-border flex items-center justify-between">
                <p className="text-xs font-mono text-soc-subtle uppercase tracking-wider">
                  Recent Tickets
                </p>
                <Link
                  to="/tickets"
                  className="text-xs font-mono text-soc-accent hover:underline"
                >
                  View all →
                </Link>
              </div>
              <div className="divide-y divide-soc-border">
                {stats.recent_tickets.length === 0 && (
                  <p className="text-soc-subtle text-sm text-center py-8 font-mono">
                    No tickets yet.
                  </p>
                )}
                {stats.recent_tickets.map((t) => (
                  <Link
                    key={t.id}
                    to={`/tickets/${t.id}`}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-soc-muted/30 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-mono text-soc-subtle">
                          {t.ticket_number}
                        </span>
                        <SeverityBadge value={t.severity} />
                      </div>
                      <p className="text-sm text-soc-text truncate">
                        {t.title}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <StatusBadge value={t.status} />
                      <span className="text-xs font-mono text-soc-subtle hidden sm:block">
                        {timeAgo(t.created_at)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </>
        ) : (
          <p className="text-soc-subtle font-mono text-center py-20">
            Failed to load stats.
          </p>
        )}
      </div>
    </Layout>
  );
}
