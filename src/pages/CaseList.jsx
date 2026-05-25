import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Filter,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Download,
  RotateCcw,
  Check,
  Folder,
  FolderOpen,
} from "lucide-react";
import { casesApi } from "../api/cases";
import Layout from "../components/Layout";

const PAGE_SIZE_OPTIONS = [15, 25, 50];
const MAX_PAGES_SHOWN = 50;

const PRIORITY_OPTIONS = [
  { value: "", label: "All Priorities" },
  { value: "critical", label: "Critical" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

const STATUS_OPTIONS = [
  { value: "", label: "All Status" },
  { value: "open", label: "Open" },
  { value: "active", label: "Active" },
  { value: "on_hold", label: "On Hold" },
  { value: "closed", label: "Closed" },
  { value: "archived", label: "Archived" },
];

const TYPE_OPTIONS = [
  { value: "", label: "All Types" },
  { value: "investigation", label: "Investigation" },
  { value: "incident", label: "Incident Response" },
  { value: "threat_hunt", label: "Threat Hunting" },
  { value: "compliance", label: "Compliance" },
  { value: "other", label: "Other" },
];

const PRIORITY_COLORS = {
  critical: "text-soc-red bg-soc-red/10 border-soc-red/30",
  high: "text-soc-orange bg-soc-orange/10 border-soc-orange/30",
  medium: "text-soc-yellow bg-soc-yellow/10 border-soc-yellow/30",
  low: "text-soc-green bg-soc-green/10 border-soc-green/30",
};

const STATUS_COLORS = {
  open: "text-soc-accent bg-soc-accent/10 border-soc-accent/30",
  active: "text-soc-green bg-soc-green/10 border-soc-green/30",
  on_hold: "text-soc-yellow bg-soc-yellow/10 border-soc-yellow/30",
  closed: "text-soc-subtle bg-soc-muted/20 border-soc-border",
  archived: "text-soc-subtle/60 bg-soc-muted/10 border-soc-border/50",
};

function PriorityBadge({ value }) {
  return (
    <span
      className={`text-xs font-mono px-2 py-0.5 rounded border capitalize ${PRIORITY_COLORS[value] ?? "text-soc-subtle border-soc-border"}`}
    >
      {value}
    </span>
  );
}

function CaseStatusBadge({ value }) {
  const label = STATUS_OPTIONS.find((o) => o.value === value)?.label ?? value;
  return (
    <span
      className={`text-xs font-mono px-2 py-0.5 rounded border ${STATUS_COLORS[value] ?? "text-soc-subtle border-soc-border"}`}
    >
      {label}
    </span>
  );
}

function buildCSV(cases) {
  const cols = [
    "Case ID",
    "Title",
    "Priority",
    "Status",
    "Type",
    "Lead",
    "Linked Tickets",
    "Created",
    "Updated",
  ];
  const rows = cases.map((c) => [
    c.case_number,
    `"${(c.title ?? "").replace(/"/g, '""')}"`,
    c.priority,
    c.status,
    c.case_type,
    c.lead_analyst_name ?? "Unassigned",
    c.linked_ticket_count ?? 0,
    new Date(c.created_at).toISOString(),
    new Date(c.updated_at).toISOString(),
  ]);
  return [cols.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

export default function CaseList() {
  const navigate = useNavigate();

  // Pending filters
  const [pSearch, setPSearch] = useState("");
  const [pStatus, setPStatus] = useState("");
  const [pPriority, setPPriority] = useState("");
  const [pType, setPType] = useState("");
  const [pDateFrom, setPDateFrom] = useState("");
  const [pDateTo, setPDateTo] = useState("");
  const [pPageSize, setPPageSize] = useState(15);

  // Applied filters
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [caseType, setCaseType] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [pageSize, setPageSize] = useState(15);

  const [cases, setCases] = useState([
    {
      id: 12345,
      case_number: "CASE-001",
      title: "Example case",
      priority: "high",
      status: "open",
      case_type: "incident",
      lead_analyst_name: "Alice",
      linked_ticket_count: 2,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 2,
      case_number: "CASE-002",
      title: "Another example case",
      priority: "medium",
      status: "active",
      case_type: "investigation",
      lead_analyst_name: "Bob",
      linked_ticket_count: 1,
      created_at: new Date(Date.now() - 3600e3).toISOString(),
      updated_at: new Date(Date.now() - 1800e3).toISOString(),
    },
  ]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [showCreate, setShowCreate] = useState(false);

  const activeFilterCount = [
    status,
    priority,
    caseType,
    dateFrom,
    dateTo,
  ].filter(Boolean).length;

  const applyFilters = () => {
    setSearch(pSearch);
    setStatus(pStatus);
    setPriority(pPriority);
    setCaseType(pType);
    setDateFrom(pDateFrom);
    setDateTo(pDateTo);
    setPageSize(pPageSize);
    setPage(1);
  };

  const resetFilters = () => {
    setPSearch("");
    setPStatus("");
    setPPriority("");
    setPType("");
    setPDateFrom("");
    setPDateTo("");
    setPPageSize(15);
    setSearch("");
    setStatus("");
    setPriority("");
    setCaseType("");
    setDateFrom("");
    setDateTo("");
    setPageSize(15);
    setPage(1);
  };

  const load = useCallback(() => {
    setLoading(true);
    const params = { page, size: pageSize, search, status, priority };
    if (caseType) params.case_type = caseType;
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;
    casesApi
      .list(params)
      .then((r) => {
        setCases(r.data.items);
        setTotal(r.data.total);
      })
      .catch(() => {
        setCases([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  }, [page, pageSize, search, status, priority, caseType, dateFrom, dateTo]);

  useEffect(() => {
    load();
  }, [load]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const r = await casesApi.list({
        page: 1,
        size: 9999,
        search,
        status,
        priority,
        case_type: caseType,
        ...(dateFrom ? { date_from: dateFrom } : {}),
        ...(dateTo ? { date_to: dateTo } : {}),
      });
      const csv = buildCSV(r.data.items);
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `cases-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  const pages = Math.min(Math.ceil(total / pageSize), MAX_PAGES_SHOWN);
  const pageNumbers =
    pages <= 7
      ? Array.from({ length: pages }, (_, i) => i + 1)
      : page <= 4
        ? [1, 2, 3, 4, 5, "…", pages]
        : page >= pages - 3
          ? [1, "…", pages - 4, pages - 3, pages - 2, pages - 1, pages]
          : [1, "…", page - 1, page, page + 1, "…", pages];

  return (
    <Layout>
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-display font-bold text-2xl text-soc-text tracking-wide">
            Cases
          </h1>
          <p className="text-xs text-soc-subtle font-mono mt-0.5">
            {total} total cases
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={load}
            className="flex items-center gap-2 px-3 py-2 rounded border border-soc-border bg-soc-panel text-soc-subtle hover:text-soc-text hover:border-soc-muted text-xs font-mono transition-colors"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            />
          </button>
          <button
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center gap-2 px-3 py-2 rounded border border-soc-border bg-soc-panel text-soc-subtle hover:text-soc-text hover:border-soc-muted text-xs font-mono transition-colors disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            {exporting ? "Exporting…" : "Export CSV"}
          </button>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-3 py-2 rounded bg-soc-accent text-soc-bg text-xs font-mono font-semibold hover:bg-soc-accent/90 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> New Case
          </button>
        </div>
      </div>

      {/* Filter Panel */}
      <div className="bg-soc-panel border border-soc-border rounded-lg p-3 mb-4 space-y-2">
        <div className="flex flex-wrap gap-2 items-center">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-soc-subtle" />
            <input
              className="w-full bg-soc-surface border border-soc-border rounded px-3 py-2 pl-8 text-sm text-soc-text font-mono placeholder-soc-subtle focus:outline-none focus:border-soc-accent/50 transition-colors"
              placeholder="Search cases…"
              value={pSearch}
              onChange={(e) => setPSearch(e.target.value)}
            />
          </div>
          <Filter className="w-3.5 h-3.5 text-soc-subtle shrink-0" />
          <select
            value={pStatus}
            onChange={(e) => setPStatus(e.target.value)}
            className="w-36 bg-soc-surface border border-soc-border rounded px-3 py-2 text-sm text-soc-text font-mono focus:outline-none focus:border-soc-accent/50 transition-colors"
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <select
            value={pPriority}
            onChange={(e) => setPPriority(e.target.value)}
            className="w-36 bg-soc-surface border border-soc-border rounded px-3 py-2 text-sm text-soc-text font-mono focus:outline-none focus:border-soc-accent/50 transition-colors"
          >
            {PRIORITY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <select
            value={pType}
            onChange={(e) => setPType(e.target.value)}
            className="w-44 bg-soc-surface border border-soc-border rounded px-3 py-2 text-sm text-soc-text font-mono focus:outline-none focus:border-soc-accent/50 transition-colors"
          >
            {TYPE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <Calendar className="w-3.5 h-3.5 text-soc-subtle shrink-0" />
          <span className="text-xs text-soc-subtle font-mono">Date range:</span>
          <input
            type="date"
            className="w-40 bg-soc-surface border border-soc-border rounded px-3 py-2 text-xs font-mono text-soc-text focus:outline-none focus:border-soc-accent/50 transition-colors"
            value={pDateFrom}
            max={pDateTo || undefined}
            onChange={(e) => setPDateFrom(e.target.value)}
          />
          <span className="text-soc-subtle text-xs">→</span>
          <input
            type="date"
            className="w-40 bg-soc-surface border border-soc-border rounded px-3 py-2 text-xs font-mono text-soc-text focus:outline-none focus:border-soc-accent/50 transition-colors"
            value={pDateTo}
            min={pDateFrom || undefined}
            onChange={(e) => setPDateTo(e.target.value)}
          />
          <span className="text-xs text-soc-subtle font-mono ml-2">Rows:</span>
          <select
            value={pPageSize}
            onChange={(e) => setPPageSize(Number(e.target.value))}
            className="w-20 bg-soc-surface border border-soc-border rounded px-2 py-2 text-xs font-mono text-soc-text focus:outline-none focus:border-soc-accent/50 transition-colors"
          >
            {PAGE_SIZE_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>

          <div className="ml-auto flex gap-2">
            <button
              onClick={resetFilters}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-soc-border text-xs font-mono text-soc-subtle hover:text-soc-red hover:border-soc-red/40 transition-colors"
            >
              <RotateCcw className="w-3 h-3" /> Reset
              {activeFilterCount > 0 && (
                <span className="bg-soc-red/20 text-soc-red px-1.5 py-0.5 rounded text-[10px]">
                  {activeFilterCount}
                </span>
              )}
            </button>
            <button
              onClick={applyFilters}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-soc-accent/20 border border-soc-accent/30 text-soc-accent text-xs font-mono font-semibold hover:bg-soc-accent/30 transition-colors"
            >
              <Check className="w-3 h-3" /> Apply
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-soc-panel border border-soc-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-soc-border">
                {[
                  "Case ID",
                  "Title",
                  "Priority",
                  "Status",
                  "Type",
                  "Lead Analyst",
                  "Tickets",
                  "Created",
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left text-xs font-mono text-soc-subtle px-4 py-2.5 uppercase tracking-wider whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td
                    colSpan={8}
                    className="text-center py-12 text-soc-subtle font-mono text-sm"
                  >
                    <RefreshCw className="w-4 h-4 animate-spin inline mr-2" />
                    Loading…
                  </td>
                </tr>
              )}
              {!loading && cases.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="text-center py-16 text-soc-subtle font-mono text-sm"
                  >
                    <div className="flex flex-col items-center gap-3">
                      <FolderOpen className="w-8 h-8 text-soc-muted" />
                      <span>No cases found.</span>
                      <button
                        onClick={() => setShowCreate(true)}
                        className="text-soc-accent hover:underline text-xs"
                      >
                        Create your first case →
                      </button>
                    </div>
                  </td>
                </tr>
              )}
              {cases.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => navigate(`/cases/${c.id}`)}
                  className="border-b border-soc-border/50 hover:bg-soc-muted cursor-pointer transition-colors group"
                >
                  <td className="px-4 py-3 font-mono text-xs text-soc-subtle whitespace-nowrap">
                    {c.case_number}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Folder className="w-3.5 h-3.5 text-soc-subtle shrink-0" />
                      <span className="text-sm text-soc-text group-hover:text-soc-accent transition-colors font-medium max-w-xs truncate">
                        {c.title}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <PriorityBadge value={c.priority} />
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <CaseStatusBadge value={c.status} />
                  </td>
                  <td className="px-4 py-3 text-xs text-soc-subtle font-mono whitespace-nowrap capitalize">
                    {TYPE_OPTIONS.find((o) => o.value === c.case_type)?.label ??
                      c.case_type}
                  </td>
                  <td className="px-4 py-3 text-xs text-soc-subtle whitespace-nowrap">
                    {c.lead_analyst_name ?? (
                      <span className="italic text-soc-muted">Unassigned</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-soc-subtle font-mono whitespace-nowrap">
                    <span className="bg-soc-muted/50 px-2 py-0.5 rounded font-mono">
                      {c.linked_ticket_count ?? 0}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-soc-subtle font-mono whitespace-nowrap">
                    {new Date(c.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-soc-border">
            <span className="text-xs font-mono text-soc-subtle">
              Page <span className="text-soc-text">{page}</span> of{" "}
              <span className="text-soc-text">{pages}</span>
            </span>
            <div className="flex gap-1 items-center">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded border border-soc-border bg-soc-surface text-soc-subtle hover:text-soc-text disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              {pageNumbers.map((n, i) =>
                n === "…" ? (
                  <span
                    key={`e-${i}`}
                    className="px-1 text-xs text-soc-subtle font-mono"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={n}
                    onClick={() => setPage(n)}
                    className={`w-8 h-8 rounded text-xs font-mono transition-colors ${
                      page === n
                        ? "bg-soc-accent text-soc-bg font-bold"
                        : "border border-soc-border bg-soc-surface text-soc-subtle hover:text-soc-text hover:border-soc-muted"
                    }`}
                  >
                    {n}
                  </button>
                ),
              )}
              <button
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
                disabled={page === pages}
                className="p-1.5 rounded border border-soc-border bg-soc-surface text-soc-subtle hover:text-soc-text disabled:opacity-40 transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create Modal placeholder */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-soc-panel border border-soc-border rounded-lg p-6 w-full max-w-lg">
            <h2 className="font-display font-bold text-lg text-soc-text mb-4">
              Create New Case
            </h2>
            <p className="text-sm text-soc-subtle font-mono mb-6">
              Case creation form — wire to{" "}
              <code className="text-soc-accent">POST /api/cases</code>
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 rounded border border-soc-border text-soc-subtle hover:text-soc-text text-xs font-mono transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
