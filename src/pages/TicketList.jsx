import React, { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Filter,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Calendar,
  X,
  Download,
  RotateCcw,
  Check,
} from "lucide-react";
import { ticketsApi } from "../api/tickets";
import { SeverityBadge, StatusBadge } from "../components/Badge";
import { timeAgo, categoryLabel, severityDotColor } from "../utils/helpers";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import TicketForm from "../components/TicketForm";

const PAGE_SIZE_OPTIONS = [15, 25, 50];
const MAX_PAGES_SHOWN = 50; // paginator clamps to this

const CATEGORY_OPTIONS = [
  { value: "", label: "All Categories" },
  { value: "malware", label: "Malware" },
  { value: "phishing", label: "Phishing" },
  { value: "unauthorized_access", label: "Unauthorized Access" },
  { value: "ddos", label: "DDoS" },
  { value: "data_breach", label: "Data Breach" },
  { value: "insider_threat", label: "Insider Threat" },
  { value: "vulnerability", label: "Vulnerability" },
  { value: "other", label: "Other" },
];

const ASSIGNEE_OPTIONS = [
  { value: "", label: "All Assignees" },
  { value: "unassigned", label: "Unassigned" },
];

function buildCSV(tickets) {
  const cols = [
    "ID",
    "Title",
    "Severity",
    "Status",
    "Category",
    "Assignee",
    "Reporter",
    "Source IP",
    "Created",
    "Updated",
  ];
  const rows = tickets.map((t) => [
    t.ticket_number,
    `"${(t.title ?? "").replace(/"/g, '""')}"`,
    t.severity,
    t.status,
    categoryLabel[t.category] ?? t.category,
    t.assignee_name ?? "Unassigned",
    t.reporter_name ?? "",
    t.source_ip ?? "",
    new Date(t.created_at).toISOString(),
    new Date(t.updated_at).toISOString(),
  ]);
  return [cols.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

export default function TicketList() {
  const navigate = useNavigate();

  // ── Filter state ──
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [severity, setSeverity] = useState("");
  const [category, setCategory] = useState("");
  const [assignee, setAssignee] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [pageSize, setPageSize] = useState(15);

  // Pending (not-yet-applied) copies
  const [pSearch, setPSearch] = useState("");
  const [pStatus, setPStatus] = useState("");
  const [pSeverity, setPSeverity] = useState("");
  const [pCategory, setPCategory] = useState("");
  const [pAssignee, setPAssignee] = useState("");
  const [pDateFrom, setPDateFrom] = useState("");
  const [pDateTo, setPDateTo] = useState("");
  const [pPageSize, setPPageSize] = useState(15);

  // ── Data state ──
  const [tickets, setTickets] = useState([
    {
      id: 12345,
      ticket_number: "TICK-001",
      title: "Example ticket",
      severity: "high",
      status: "open",
      category: "malware",
      assignee_name: "Alice",
      created_at: new Date().toISOString(),
    },
    {
      id: 2,
      ticket_number: "TICK-002",
      title:
        "Another ticket with a very long title that should be truncated in the UI",
      severity: "medium",
      status: "in_progress",
      category: "phishing",
      assignee_name: null,
      created_at: new Date(Date.now() - 3600e3).toISOString(),
    },
    {
      id: 3,
      ticket_number: "TICK-003",
      title: "Old ticket",
      severity: "low",
      status: "resolved",
      category: "ddos",
      assignee_name: "Bob",
      created_at: new Date(Date.now() - 86400e3).toISOString(),
    },
    {
      id: 4,
      ticket_number: "TICK-004",
      title: "Unassigned ticket",
      severity: "critical",
      status: "open",
      category: "data_breach",
      assignee_name: null,
      created_at: new Date(Date.now() - 1800e3).toISOString(),
    },
    {
      id: 5,
      ticket_number: "TICK-005",
      title: "Incident with source IP",
      severity: "high",
      status: "open",
      category: "unauthorized_access",
      assignee_name: "Charlie",
      source_ip: "192.168.1.100",
      created_at: new Date(Date.now() - 7200e3).toISOString(),
    },
    {
      id: 6,
      ticket_number: "TICK-006",
      title: "Old resolved ticket",
      severity: "info",
      status: "resolved",
      category: "other",
      assignee_name: "Dana",
      created_at: new Date(Date.now() - 10 * 86400e3).toISOString(),
    },
    {
      id: 7,
      ticket_number: "TICK-007",
      title: "Medium severity ticket",
      severity: "medium",
      status: "in_progress",
      category: "malware",
      assignee_name: "Eve",
      created_at: new Date(Date.now() - 2 * 3600e3).toISOString(),
    },
    {
      id: 8,
      ticket_number: "TICK-008",
      title: "Low severity unassigned",
      severity: "low",
      status: "open",
      category: "phishing",
      assignee_name: null,
      created_at: new Date(Date.now() - 30 * 60e3).toISOString(),
    },
    {
      id: 9,
      ticket_number: "TICK-009",
      title: "Critical incident",
      severity: "critical",
      status: "open",
      category: "data_breach",
      assignee_name: "Frank",
      created_at: new Date(Date.now() - 15 * 60e3).toISOString(),
    },
    {
      id: 10,
      ticket_number: "TICK-010",
      title: "Incident with reporter info",
      severity: "high",
      status: "in_progress",
      category: "unauthorized_access",
      assignee_name: "Grace",
      reporter_name: "Heidi",
      created_at: new Date(Date.now() - 45 * 60e3).toISOString(),
    },
    {
      id: 11,
      ticket_number: "TICK-011",
      title: "DDoS attack ticket",
      severity: "high",
      status: "open",
      category: "ddos",
      assignee_name: "Ivan",
      created_at: new Date(Date.now() - 3 * 3600e3).toISOString(),
    },
    {
      id: 12,
      ticket_number: "TICK-012",
      title: "Resolved vulnerability",
      severity: "medium",
      status: "resolved",
      category: "vulnerability",
      assignee_name: "Judy",
      created_at: new Date(Date.now() - 5 * 86400e3).toISOString(),
    },
    {
      id: 13,
      ticket_number: "TICK-013",
      title: "Incident with all details",
      severity: "critical",
      status: "in_progress",
      category: "malware",
      assignee_name: "Mallory",
      reporter_name: "Oscar",
      source_ip: "192.168.1.100",
      created_at: new Date(Date.now() - 2 * 86400e3).toISOString(),
    },
    {
      id: 14,
      ticket_number: "TICK-014",
      title: "Phishing attempt",
      severity: "high",
      status: "open",
      category: "phishing",
      assignee_name: null,
      created_at: new Date(Date.now() - 60 * 60e3).toISOString(),
    },
    {
      id: 15,
      ticket_number: "TICK-015",
      title: "Old DDoS incident",
      severity: "medium",
      status: "resolved",
      category: "ddos",
      assignee_name: "Peggy",
      created_at: new Date(Date.now() - 20 * 86400e3).toISOString(),
    },
    {
      id: 16,
      ticket_number: "TICK-016",
      title: "Unassigned vulnerability",
      severity: "low",
      status: "open",
      category: "vulnerability",
      assignee_name: null,
      created_at: new Date(Date.now() - 12 * 3600e3).toISOString(),
    },
    {
      id: 17,
      ticket_number: "TICK-017",
      title:
        "Incident with long title that should be truncated in the UI to prevent layout issues and ensure readability for users browsing the ticket list",
      severity: "medium",
      status: "in_progress",
      category: "other",
      assignee_name: "Sybil",
      created_at: new Date(Date.now() - 18 * 3600e3).toISOString(),
    },
    {
      id: 18,
      ticket_number: "TICK-018",
      title: "Data breach incident",
      severity: "critical",
      status: "open",
      category: "data_breach",
      assignee_name: "Trent",
      created_at: new Date(Date.now() - 25 * 60e3).toISOString(),
    },
    {
      id: 19,
      ticket_number: "TICK-019",
      title: "Incident with source IP and reporter info",
      severity: "high",
      status: "in_progress",
      category: "unauthorized_access",
      assignee_name: "Victor",
      reporter_name: "Walter",
      source_ip: "192.168.1.100",
      created_at: new Date(Date.now() - 30 * 60e3).toISOString(),
    },
    {
      id: 20,
      ticket_number: "TICK-020",
      title: "Old resolved incident",
      severity: "info",
      status: "resolved",
      category: "other",
      assignee_name: "Yvonne",
      created_at: new Date(Date.now() - 30 * 86400e3).toISOString(),
    },
    {
      id: 21,
      ticket_number: "TICK-021",
      title: "Medium severity phishing",
      severity: "medium",
      status: "in_progress",
      category: "phishing",
      assignee_name: "Zara",
      created_at: new Date(Date.now() - 4 * 3600e3).toISOString(),
    },
  ]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);

  const activeFilterCount = [
    status,
    severity,
    category,
    assignee,
    dateFrom,
    dateTo,
  ].filter(Boolean).length;

  // Apply pending → active
  const applyFilters = () => {
    setSearch(pSearch);
    setStatus(pStatus);
    setSeverity(pSeverity);
    setCategory(pCategory);
    setAssignee(pAssignee);
    setDateFrom(pDateFrom);
    setDateTo(pDateTo);
    setPageSize(pPageSize);
    setPage(1);
  };

  // Reset both pending and active
  const resetFilters = () => {
    setPSearch("");
    setPStatus("");
    setPSeverity("");
    setPCategory("");
    setPAssignee("");
    setPDateFrom("");
    setPDateTo("");
    setPPageSize(15);
    setSearch("");
    setStatus("");
    setSeverity("");
    setCategory("");
    setAssignee("");
    setDateFrom("");
    setDateTo("");
    setPageSize(15);
    setPage(1);
  };

  const load = useCallback(() => {
    setLoading(true);
    const params = { page, size: pageSize, search, status, severity };
    if (category) params.category = category;
    if (assignee === "unassigned") params.assignee_id = "unassigned";
    else if (assignee) params.assignee_id = assignee;
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;
    ticketsApi
      .list(params)
      .then((r) => {
        setTickets(r.data.items);
        setTotal(r.data.total);
      })
      .finally(() => setLoading(false));
  }, [
    page,
    pageSize,
    search,
    status,
    severity,
    category,
    assignee,
    dateFrom,
    dateTo,
  ]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (data) => {
    setSaving(true);
    try {
      const r = await ticketsApi.create(data);
      setShowCreate(false);
      navigate(`/tickets/${r.data.id}`);
    } finally {
      setSaving(false);
    }
  };

  // Export current filtered results (all pages)
  const handleExport = async () => {
    setExporting(true);
    try {
      const r = await ticketsApi.list({
        page: 1,
        size: 9999,
        search,
        status,
        severity,
        category,
        ...(assignee === "unassigned"
          ? { assignee_id: "unassigned" }
          : assignee
            ? { assignee_id: assignee }
            : {}),
        ...(dateFrom ? { date_from: dateFrom } : {}),
        ...(dateTo ? { date_to: dateTo } : {}),
      });
      const csv = buildCSV(r.data.items);
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `tickets-${new Date().toISOString().slice(0, 10)}.csv`;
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
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-display font-bold text-2xl text-soc-text tracking-wide">
            Tickets
          </h1>
          <p className="text-xs text-soc-subtle font-mono mt-0.5">
            {total} total incidents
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
            <Plus className="w-3.5 h-3.5" /> New Ticket
          </button>
        </div>
      </div>

      {/* ── Filter Panel ── */}
      <div className="bg-soc-panel border border-soc-border rounded-lg p-3 mb-4 space-y-2">
        {/* Row 1 */}
        <div className="flex flex-wrap gap-2 items-center">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-soc-subtle" />
            <input
              className="w-full bg-soc-surface border border-soc-border rounded px-3 py-2 pl-8 text-sm text-soc-text font-mono placeholder-soc-subtle focus:outline-none focus:border-soc-accent/50 transition-colors"
              placeholder="Search tickets…"
              value={pSearch}
              onChange={(e) => setPSearch(e.target.value)}
            />
          </div>
          <Filter className="w-3.5 h-3.5 text-soc-subtle shrink-0" />
          {[
            {
              val: pStatus,
              set: setPStatus,
              opts: ["", "open", "in_progress", "resolved", "closed"],
              labels: [
                "All Status",
                "Open",
                "In Progress",
                "Resolved",
                "Closed",
              ],
              w: "w-36",
            },
            {
              val: pSeverity,
              set: setPSeverity,
              opts: ["", "critical", "high", "medium", "low", "info"],
              labels: [
                "All Severity",
                "Critical",
                "High",
                "Medium",
                "Low",
                "Info",
              ],
              w: "w-36",
            },
          ].map(({ val, set, opts, labels, w }) => (
            <select
              key={opts[1]}
              value={val}
              onChange={(e) => set(e.target.value)}
              className={`${w} bg-soc-surface border border-soc-border rounded px-3 py-2 text-sm text-soc-text font-mono focus:outline-none focus:border-soc-accent/50 transition-colors`}
            >
              {opts.map((o, i) => (
                <option key={o} value={o}>
                  {labels[i]}
                </option>
              ))}
            </select>
          ))}
          <select
            value={pCategory}
            onChange={(e) => setPCategory(e.target.value)}
            className="w-44 bg-soc-surface border border-soc-border rounded px-3 py-2 text-sm text-soc-text font-mono focus:outline-none focus:border-soc-accent/50 transition-colors"
          >
            {CATEGORY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <select
            value={pAssignee}
            onChange={(e) => setPAssignee(e.target.value)}
            className="w-36 bg-soc-surface border border-soc-border rounded px-3 py-2 text-sm text-soc-text font-mono focus:outline-none focus:border-soc-accent/50 transition-colors"
          >
            {ASSIGNEE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        {/* Row 2: Date range + page size */}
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

          {/* Apply + Reset buttons */}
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

      {/* ── Table ── */}
      <div className="bg-soc-panel border border-soc-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-soc-border">
                {[
                  "ID",
                  "Title",
                  "Severity",
                  "Status",
                  "Category",
                  "Assignee",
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
                    colSpan={7}
                    className="text-center py-12 text-soc-subtle font-mono text-sm"
                  >
                    <RefreshCw className="w-4 h-4 animate-spin inline mr-2" />
                    Loading…
                  </td>
                </tr>
              )}
              {!loading && tickets.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-12 text-soc-subtle font-mono text-sm"
                  >
                    No tickets found.
                  </td>
                </tr>
              )}
              {tickets.map((t) => (
                <tr
                  key={t.id}
                  onClick={() => navigate(`/tickets/${t.id}`)}
                  className="border-b border-soc-border/50 hover:bg-soc-muted cursor-pointer transition-colors group"
                >
                  <td className="px-4 py-3 font-mono text-xs text-soc-subtle whitespace-nowrap">
                    {t.ticket_number}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${severityDotColor[t.severity]}`}
                      />
                      <span className="text-sm text-soc-text group-hover:text-soc-accent transition-colors font-medium max-w-xs truncate">
                        {t.title}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <SeverityBadge value={t.severity} />
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <StatusBadge value={t.status} />
                  </td>
                  <td className="px-4 py-3 text-xs text-soc-subtle font-mono whitespace-nowrap">
                    {categoryLabel[t.category] ?? t.category}
                  </td>
                  <td className="px-4 py-3 text-xs text-soc-subtle whitespace-nowrap">
                    {t.assignee_name ?? (
                      <span className="italic text-soc-muted">Unassigned</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-soc-subtle font-mono whitespace-nowrap">
                    {timeAgo(t.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ── Pagination (up to 50 pages) ── */}
        {pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-soc-border">
            <span className="text-xs font-mono text-soc-subtle">
              Page <span className="text-soc-text">{page}</span> of{" "}
              <span className="text-soc-text">{pages}</span>
              {total > pageSize * MAX_PAGES_SHOWN && (
                <span className="ml-1 text-soc-yellow">
                  (showing first {MAX_PAGES_SHOWN} pages)
                </span>
              )}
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
                    key={`ellipsis-${i}`}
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

      {showCreate && (
        <Modal
          title="Create Incident Ticket"
          onClose={() => setShowCreate(false)}
          size="lg"
        >
          <TicketForm
            onSubmit={handleCreate}
            onCancel={() => setShowCreate(false)}
            loading={saving}
          />
        </Modal>
      )}
    </Layout>
  );
}
