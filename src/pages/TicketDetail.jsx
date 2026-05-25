import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Edit2,
  Trash2,
  MessageSquare,
  Lock,
  Clock,
  User,
  Tag,
  Shield,
  Wifi,
  Monitor,
  Hash,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  UserCheck,
  FileText,
  ThumbsUp,
  ThumbsDown,
  Save,
  X,
} from "lucide-react";
import { ticketsApi } from "../api/tickets";
import { SeverityBadge, StatusBadge } from "../components/Badge";
import Modal from "../components/Modal";
import TicketForm from "../components/TicketForm";
import {
  formatDate,
  timeAgo,
  categoryLabel,
  statusLabel,
} from "../utils/helpers";
import { useAuth } from "../context/AuthContext";

const STATUS_FLOW = ["open", "in_progress", "resolved", "closed"];

const TRIAGE_OPTIONS = [
  {
    value: "true_positive",
    label: "True Positive",
    icon: ThumbsUp,
    color: "text-soc-red",
    bg: "bg-soc-red/10 border-soc-red/30",
  },
  {
    value: "false_positive",
    label: "False Positive",
    icon: ThumbsDown,
    color: "text-soc-green",
    bg: "bg-soc-green/10 border-soc-green/30",
  },
  {
    value: "undetermined",
    label: "Undetermined",
    icon: AlertTriangle,
    color: "text-soc-yellow",
    bg: "bg-soc-yellow/10 border-soc-yellow/30",
  },
];

const CLOSURE_STATUS_OPTIONS = [
  { value: "resolved", label: "Resolved" },
  { value: "mitigated", label: "Mitigated" },
  { value: "false_alarm", label: "False Alarm" },
  { value: "escalated", label: "Escalated" },
  { value: "no_action", label: "No Action Required" },
];

function TriageVerdict({ value, onSave }) {
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState(value ?? "");
  const [saving, setSaving] = useState(false);

  const current = TRIAGE_OPTIONS.find((o) => o.value === (value ?? ""));

  const save = async () => {
    setSaving(true);
    try {
      await onSave(selected);
    } finally {
      setSaving(false);
      setEditing(false);
    }
  };

  if (!editing) {
    return (
      <div className="flex items-center gap-2">
        {current ? (
          <span
            className={`flex items-center gap-1.5 text-xs font-mono px-2 py-1 rounded border ${current.bg} ${current.color}`}
          >
            <current.icon className="w-3 h-3" /> {current.label}
          </span>
        ) : (
          <span className="text-xs text-soc-subtle italic font-mono">
            Not set
          </span>
        )}
        <button
          onClick={() => setEditing(true)}
          className="text-xs text-soc-accent hover:text-soc-accent/70 font-mono px-2 py-0.5 rounded border border-soc-accent/30 bg-soc-accent/10 transition-colors"
        >
          Edit
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {TRIAGE_OPTIONS.map((o) => (
        <button
          key={o.value}
          onClick={() => setSelected(o.value)}
          className={`flex items-center gap-1.5 text-xs font-mono px-2 py-1 rounded border transition-colors ${
            selected === o.value
              ? `${o.bg} ${o.color}`
              : "border-soc-border text-soc-subtle hover:border-soc-muted"
          }`}
        >
          <o.icon className="w-3 h-3" /> {o.label}
        </button>
      ))}
      <button
        onClick={save}
        disabled={saving}
        className="flex items-center gap-1 text-xs font-mono px-2 py-1 rounded bg-soc-accent text-soc-bg disabled:opacity-50 transition-colors"
      >
        <Save className="w-3 h-3" /> {saving ? "Saving…" : "Save"}
      </button>
      <button
        onClick={() => {
          setEditing(false);
          setSelected(value ?? "");
        }}
        className="p-1 text-soc-subtle hover:text-soc-text transition-colors"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export default function TicketDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [ticket, setTicket] = useState({
    ticket_number: "12345",
    title: "Example Ticket Title",
    description:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
    severity: "high",
    status: "open",
    reporter_name: "Alice Smith",
    created_at: "2024-01-01T12:00:00Z",
    comments: [],
    audit_log: [],
  });
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [comment, setComment] = useState("");
  const [internal, setInternal] = useState(false);
  const [posting, setPosting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [tab, setTab] = useState("details");

  const load = () => {
    if (!id) return;
    setLoading(true);
    ticketsApi
      .get(Number(id))
      .then((r) => setTicket(r.data))
      .finally(() => setLoading(false));
  };
  useEffect(load, [id]);

  const handleUpdate = async (form) => {
    setSaving(true);
    try {
      const r = await ticketsApi.update(Number(id), form);
      setTicket(r.data);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (s) => {
    const r = await ticketsApi.update(Number(id), { status: s });
    setTicket(r.data);
  };

  const handleTriageSave = async (verdict) => {
    const r = await ticketsApi.update(Number(id), { triage_verdict: verdict });
    setTicket(r.data);
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setPosting(true);
    try {
      const r = await ticketsApi.addComment(Number(id), comment, internal);
      setTicket((prev) =>
        prev ? { ...prev, comments: [...prev.comments, r.data] } : prev,
      );
      setComment("");
    } finally {
      setPosting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this ticket? This cannot be undone.")) return;
    setDeleting(true);
    await ticketsApi.delete(Number(id));
    navigate("/tickets");
  };

  if (loading)
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-6 bg-soc-muted/30 rounded w-48" />
        <div className="bg-soc-panel border border-soc-border rounded-lg p-6 h-40 bg-soc-muted/20" />
      </div>
    );
  if (!ticket)
    return (
      <p className="text-soc-red font-mono text-center py-20">
        Ticket not found.
      </p>
    );

  const nextStatus = STATUS_FLOW[STATUS_FLOW.indexOf(ticket.status) + 1];
  const triageOption = TRIAGE_OPTIONS.find(
    (o) => o.value === ticket.triage_verdict,
  );
  const closureOption = CLOSURE_STATUS_OPTIONS.find(
    (o) => o.value === ticket.closure_status,
  );

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-mono text-soc-subtle">
        <Link
          to="/tickets"
          className="flex items-center gap-1 hover:text-soc-accent transition-colors"
        >
          <ArrowLeft className="w-3 h-3" /> Tickets
        </Link>
        <span>/</span>
        <span className="text-soc-accent">{ticket.ticket_number}</span>
      </div>

      {/* Header card */}
      <div className="bg-soc-panel border border-soc-border rounded-lg p-5">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className="text-xs font-mono text-soc-subtle">
                {ticket.ticket_number}
              </span>
              <SeverityBadge value={ticket.severity} />
              <StatusBadge value={ticket.status} />
              {triageOption && (
                <span
                  className={`flex items-center gap-1 text-xs font-mono px-2 py-0.5 rounded border ${triageOption.bg} ${triageOption.color}`}
                >
                  <triageOption.icon className="w-3 h-3" /> {triageOption.label}
                </span>
              )}
            </div>
            <h1 className="font-display font-bold text-lg text-soc-text">
              {ticket.title}
            </h1>
            <p className="text-xs font-mono text-soc-subtle mt-1">
              Reported by{" "}
              <span className="text-soc-text">{ticket.reporter_name}</span> ·{" "}
              {formatDate(ticket.created_at)}
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            {nextStatus && (
              <button
                onClick={() => handleStatusChange(nextStatus)}
                className="flex items-center gap-1.5 text-xs px-3 py-2 rounded border border-soc-border bg-soc-surface text-soc-subtle hover:text-soc-text hover:border-soc-muted font-mono transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Mark {statusLabel[nextStatus]}
              </button>
            )}
            <button
              onClick={() => setEditing(true)}
              className="p-2 rounded border border-soc-border bg-soc-surface text-soc-subtle hover:text-soc-text hover:border-soc-muted transition-colors"
              title="Edit"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="p-2 rounded border border-soc-red/30 bg-soc-red/10 text-soc-red hover:bg-soc-red/20 transition-colors"
              title="Delete"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-soc-border">
        {["details", "activity"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-xs font-mono capitalize transition-colors border-b-2 -mb-px ${
              tab === t
                ? "border-soc-accent text-soc-accent"
                : "border-transparent text-soc-subtle hover:text-soc-text"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "details" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-4">
            {/* Description */}
            <div className="bg-soc-panel border border-soc-border rounded-lg p-4">
              <p className="text-xs font-mono text-soc-subtle uppercase tracking-wider mb-3">
                Description
              </p>
              <p className="text-sm text-soc-text leading-relaxed whitespace-pre-wrap">
                {ticket.description}
              </p>
            </div>

            {/* Forensic Details */}
            {(ticket.source_ip || ticket.affected_assets || ticket.ioc) && (
              <div className="bg-soc-panel border border-soc-border rounded-lg p-4 space-y-3">
                <p className="text-xs font-mono text-soc-subtle uppercase tracking-wider">
                  Forensic Details
                </p>
                {ticket.source_ip && (
                  <div className="flex items-center gap-2">
                    <Wifi className="w-3.5 h-3.5 text-soc-subtle" />
                    <span className="text-xs font-mono text-soc-subtle">
                      Source IP:
                    </span>
                    <code className="text-xs font-mono text-soc-orange bg-soc-orange/10 px-2 py-0.5 rounded">
                      {ticket.source_ip}
                    </code>
                  </div>
                )}
                {ticket.affected_assets && (
                  <div className="flex items-start gap-2">
                    <Monitor className="w-3.5 h-3.5 text-soc-subtle mt-0.5" />
                    <span className="text-xs font-mono text-soc-subtle">
                      Assets:
                    </span>
                    <span className="text-xs text-soc-text">
                      {ticket.affected_assets}
                    </span>
                  </div>
                )}
                {ticket.ioc && (
                  <div className="flex items-start gap-2">
                    <Hash className="w-3.5 h-3.5 text-soc-subtle mt-0.5" />
                    <span className="text-xs font-mono text-soc-subtle">
                      IOC:
                    </span>
                    <code className="text-xs font-mono text-soc-purple bg-soc-purple/10 px-2 py-0.5 rounded break-all">
                      {ticket.ioc}
                    </code>
                  </div>
                )}
              </div>
            )}

            {/* Triage & Closure */}
            <div className="bg-soc-panel border border-soc-border rounded-lg p-4 space-y-4">
              <p className="text-xs font-mono text-soc-subtle uppercase tracking-wider">
                Triage & Closure
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-mono text-soc-subtle mb-2">
                    Triage Verdict
                  </p>
                  <TriageVerdict
                    value={ticket.triage_verdict}
                    onSave={handleTriageSave}
                  />
                </div>
                <div>
                  <p className="text-xs font-mono text-soc-subtle mb-2">
                    Closure Status
                  </p>
                  <span className="text-xs font-mono text-soc-text">
                    {closureOption ? (
                      closureOption.label
                    ) : (
                      <span className="italic text-soc-subtle">Not closed</span>
                    )}
                  </span>
                </div>
                {ticket.closed_by_name && (
                  <div>
                    <p className="text-xs font-mono text-soc-subtle mb-1">
                      Closed By
                    </p>
                    <div className="flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-soc-green" />
                      <span className="text-xs text-soc-text">
                        {ticket.closed_by_name}
                      </span>
                    </div>
                  </div>
                )}
                {ticket.remarks && (
                  <div className="sm:col-span-2">
                    <p className="text-xs font-mono text-soc-subtle mb-1">
                      Remarks
                    </p>
                    <p className="text-xs text-soc-text bg-soc-surface rounded p-2 border border-soc-border">
                      {ticket.remarks}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Comments */}
            <div className="bg-soc-panel border border-soc-border rounded-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-soc-border flex items-center gap-2">
                <MessageSquare className="w-3.5 h-3.5 text-soc-subtle" />
                <p className="text-xs font-mono text-soc-subtle uppercase tracking-wider">
                  Comments ({ticket.comments.length})
                </p>
              </div>
              {ticket.comments.length === 0 && (
                <p className="text-soc-subtle text-xs font-mono text-center py-6">
                  No comments yet.
                </p>
              )}
              <div className="divide-y divide-soc-border">
                {ticket.comments.map((c) => (
                  <div
                    key={c.id}
                    className={`px-4 py-3 ${c.is_internal ? "bg-soc-yellow/5 border-l-2 border-soc-yellow" : ""}`}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-xs font-semibold text-soc-text">
                        {c.user_name}
                      </span>
                      {c.is_internal && (
                        <span className="flex items-center gap-0.5 text-xs font-mono text-soc-yellow">
                          <Lock className="w-2.5 h-2.5" /> Internal
                        </span>
                      )}
                      <span className="text-xs font-mono text-soc-subtle ml-auto">
                        {timeAgo(c.created_at)}
                      </span>
                    </div>
                    <p className="text-sm text-soc-text leading-relaxed">
                      {c.content}
                    </p>
                  </div>
                ))}
              </div>
              <form
                onSubmit={handleComment}
                className="p-4 border-t border-soc-border space-y-2"
              >
                <textarea
                  className="w-full bg-soc-surface border border-soc-border rounded px-3 py-2 text-sm text-soc-text font-body focus:outline-none focus:border-soc-accent/50 resize-none transition-colors"
                  rows={3}
                  placeholder="Add a comment…"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-xs font-mono text-soc-subtle cursor-pointer">
                    <input
                      type="checkbox"
                      className="accent-soc-yellow"
                      checked={internal}
                      onChange={(e) => setInternal(e.target.checked)}
                    />
                    <Lock className="w-3 h-3" /> Internal only
                  </label>
                  <button
                    type="submit"
                    disabled={posting || !comment.trim()}
                    className="ml-auto text-xs py-1.5 px-3 rounded bg-soc-accent text-soc-bg font-mono font-semibold hover:bg-soc-accent/90 disabled:opacity-40 transition-colors"
                  >
                    {posting ? "Posting…" : "Post Comment"}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right sidebar */}
          <div className="space-y-4">
            {/* Ticket Info */}
            <div className="bg-soc-panel border border-soc-border rounded-lg p-4 space-y-4">
              <p className="text-xs font-mono text-soc-subtle uppercase tracking-wider">
                Ticket Info
              </p>
              {[
                {
                  icon: <User className="w-3.5 h-3.5" />,
                  label: "Assignee",
                  val: ticket.assignee_name ?? "Unassigned",
                },
                {
                  icon: <Tag className="w-3.5 h-3.5" />,
                  label: "Category",
                  val: categoryLabel[ticket.category] ?? ticket.category,
                },
                {
                  icon: <Shield className="w-3.5 h-3.5" />,
                  label: "Reporter",
                  val: ticket.reporter_name,
                },
                {
                  icon: <UserCheck className="w-3.5 h-3.5" />,
                  label: "Assigned By",
                  val: ticket.assigned_by_name ?? "—",
                },
                {
                  icon: <Clock className="w-3.5 h-3.5" />,
                  label: "Updated",
                  val: timeAgo(ticket.updated_at),
                },
                {
                  icon: <Clock className="w-3.5 h-3.5" />,
                  label: "Created",
                  val: formatDate(ticket.created_at),
                },
                ...(ticket.resolved_at
                  ? [
                      {
                        icon: <CheckCircle2 className="w-3.5 h-3.5" />,
                        label: "Resolved",
                        val: formatDate(ticket.resolved_at),
                      },
                    ]
                  : []),
              ].map(({ icon, label, val }) => (
                <div key={label} className="flex items-center gap-2">
                  <span className="text-soc-subtle">{icon}</span>
                  <span className="text-xs font-mono text-soc-subtle w-24 shrink-0">
                    {label}
                  </span>
                  <span className="text-xs text-soc-text truncate">{val}</span>
                </div>
              ))}
            </div>

            {/* Extended Details */}
            <div className="bg-soc-panel border border-soc-border rounded-lg p-4 space-y-3">
              <p className="text-xs font-mono text-soc-subtle uppercase tracking-wider">
                Extended Details
              </p>
              <div className="flex items-center gap-2">
                <span className="text-soc-subtle">
                  <AlertTriangle className="w-3.5 h-3.5" />
                </span>
                <span className="text-xs font-mono text-soc-subtle w-24 shrink-0">
                  Triage
                </span>
                {triageOption ? (
                  <span className={`text-xs font-mono ${triageOption.color}`}>
                    {triageOption.label}
                  </span>
                ) : (
                  <span className="text-xs text-soc-subtle italic">
                    Not set
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-soc-subtle">
                  <XCircle className="w-3.5 h-3.5" />
                </span>
                <span className="text-xs font-mono text-soc-subtle w-24 shrink-0">
                  Closure
                </span>
                <span className="text-xs text-soc-text">
                  {closureOption?.label ?? "—"}
                </span>
              </div>
              {ticket.closed_by_name && (
                <div className="flex items-center gap-2">
                  <span className="text-soc-subtle">
                    <UserCheck className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-xs font-mono text-soc-subtle w-24 shrink-0">
                    Closed By
                  </span>
                  <span className="text-xs text-soc-text">
                    {ticket.closed_by_name}
                  </span>
                </div>
              )}
              {ticket.remarks && (
                <div className="flex items-start gap-2">
                  <span className="text-soc-subtle mt-0.5">
                    <FileText className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-xs font-mono text-soc-subtle w-24 shrink-0">
                    Remarks
                  </span>
                  <span className="text-xs text-soc-text break-words">
                    {ticket.remarks}
                  </span>
                </div>
              )}
            </div>

            {/* Status Flow */}
            <div className="bg-soc-panel border border-soc-border rounded-lg p-4">
              <p className="text-xs font-mono text-soc-subtle uppercase tracking-wider mb-3">
                Status Flow
              </p>
              <div className="space-y-2">
                {STATUS_FLOW.map((s, i) => {
                  const idx = STATUS_FLOW.indexOf(ticket.status);
                  const done = i < idx;
                  const current = i === idx;
                  return (
                    <div key={s} className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full shrink-0 ${current ? "bg-soc-accent" : done ? "bg-soc-green" : "bg-soc-muted"}`}
                      />
                      <span
                        className={`text-xs font-mono ${current ? "text-soc-accent" : done ? "text-soc-green" : "text-soc-subtle"}`}
                      >
                        {statusLabel[s]}
                      </span>
                      {current && (
                        <span className="text-xs font-mono text-soc-subtle ml-auto">
                          ← current
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-soc-panel border border-soc-border rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-soc-border">
            <p className="text-xs font-mono text-soc-subtle uppercase tracking-wider">
              Audit Log
            </p>
          </div>
          {ticket.audit_log.length === 0 ? (
            <p className="text-soc-subtle text-xs font-mono text-center py-8">
              No activity yet.
            </p>
          ) : (
            <div className="divide-y divide-soc-border">
              {[...ticket.audit_log].reverse().map((entry) => (
                <div
                  key={entry.id}
                  className="px-4 py-3 flex items-start gap-3"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-soc-accent mt-1.5 shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-soc-text">
                        {entry.user_name}
                      </span>
                      <span className="text-xs text-soc-subtle">
                        {entry.action}
                      </span>
                      {entry.field && (
                        <span className="text-xs font-mono text-soc-subtle">
                          <span className="text-soc-text">{entry.field}</span>:
                          {entry.old_value && (
                            <span className="text-soc-red line-through mx-1">
                              {entry.old_value}
                            </span>
                          )}
                          {entry.new_value && (
                            <span className="text-soc-green mx-1">
                              {entry.new_value}
                            </span>
                          )}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-mono text-soc-subtle mt-0.5">
                      {timeAgo(entry.created_at)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {editing && (
        <Modal title="Edit Ticket" onClose={() => setEditing(false)} size="lg">
          <TicketForm
            initial={ticket}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(false)}
            loading={saving}
          />
        </Modal>
      )}
    </div>
  );
}
