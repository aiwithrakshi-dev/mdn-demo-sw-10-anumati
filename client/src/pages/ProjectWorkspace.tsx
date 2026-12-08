// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Download,
  Clock3,
  Copy,
  FileCheck2,
  FileText,
  Gauge,
  History,
  Layers3,
  Loader2,
  LockKeyhole,
  MapPin,
  Maximize2,
  Minus,
  Move,
  PanelRight,
  Plus,
  RefreshCw,
  Ruler,
  Send,
  MessageSquare,
  ShieldAlert,
  TriangleAlert,
  Upload,
  WandSparkles,
  XCircle,
} from "lucide-react";
import { lazy, Suspense, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./ProjectWorkspace.css";

const EnvelopeScene = lazy(() => import("../components/anumati/EnvelopeScene"));

type ProjectWorkspaceProps = {
  id: string;
  data: any;
  onRefresh: () => void;
  onLogin: () => void;
};

type Plan = {
  plotArea?: number | string;
  groundFootprint?: number | string;
  totalArea?: number | string;
  rearSetback?: number | string;
  frontSetback?: number | string;
  leftSetback?: number | string;
  rightSetback?: number | string;
  height?: number | string;
  floors?: number | string;
  parking?: number | string;
  rwh?: number | string;
  [key: string]: unknown;
};

type Finding = {
  id?: string;
  title?: string;
  status?: string;
  measured?: number | string;
  allowed?: number | string;
  unit?: string;
  difference?: number | string;
  clause?: string;
  explanation?: string;
  fix?: string;
  location?: { edge?: string; layer?: string };
  resolution?: string;
  note?: string;
};

type DocumentItem = {
  hasFile?: boolean;
  id?: string;
  name?: string;
  type?: string;
  status?: string;
  required?: boolean;
  expiresAt?: string;
};

type WorkspaceProject = {
  id: string;
  name?: string;
  clientName?: string;
  client_name?: string;
  address?: string;
  location?: string;
  zone?: string;
  roadWidth?: number | string;
  road_width?: number | string;
  surveyOrKhataNo?: string;
  survey_or_khata_no?: string;
  applicationType?: string;
  application_type?: string;
  use?: string;
  status?: string;
  isDemo?: boolean;
  jurisdiction?: string | { name?: string; authority?: string };
  rulePack?: { name?: string; version?: string; status?: string };
  pack?: { name?: string; version?: string; status?: string };
  packVersion?: string;
  plan?: Plan;
  findings?: Finding[];
  documents?: DocumentItem[];
  revisions?: any[];
  submissions?: any[];
  reports?: any[];
  activity?: any[];
  checks?: any[];
  latestCheck?: any;
  viewerRole?: string;
  queries?: any[];
  authorityQueries?: any[];
  asBuilt?: Plan;
  sanctionedPlan?: Plan;
  deviationCheck?: any;
  deviation?: any;
  [key: string]: unknown;
};

type TabKey =
  | "overview"
  | "drawings"
  | "plan"
  | "checks"
  | "envelope"
  | "documents"
  | "revisions"
  | "submission"
  | "queries"
  | "deviation"
  | "activity";

const planWriteRoles = new Set(["owner", "architect", "drafter"]);
const reviewRoles = new Set(["owner", "architect", "reviewer"]);
const submissionRoles = new Set(["owner", "architect"]);

function roleName(role: unknown) {
  return typeof role === "string" ? role.toLowerCase() : "";
}

function permissionState(project: WorkspaceProject, viewerRole?: string) {
  const role = roleName(viewerRole ?? project.viewerRole);
  const isDemo = Boolean(project.isDemo);
  const signedIn = Boolean(role);
  const reason = isDemo
    ? "This public demo is read-only. Sign in to make protected changes."
    : !signedIn
      ? "Sign in to make protected changes."
      : `Your ${labelize(role)} role can view this workspace but cannot perform this action.`;
  return {
    role,
    canWrite: !isDemo && planWriteRoles.has(role),
    canReview: !isDemo && reviewRoles.has(role),
    canSubmit: !isDemo && submissionRoles.has(role),
    reason,
  };
}

function planPayload(values: Plan) {
  return Object.fromEntries(
    planFields.map(field => [String(field.key), Number(values[field.key])])
  ) as Plan;
}

const tabs: Array<{ id: TabKey; label: string; icon: typeof Building2 }> = [
  { id: "overview", label: "Overview", icon: Building2 },
  { id: "drawings", label: "Drawings", icon: Layers3 },
  { id: "plan", label: "Plan data", icon: Ruler },
  { id: "checks", label: "Checks", icon: ClipboardCheck },
  { id: "envelope", label: "Envelope", icon: Maximize2 },
  { id: "documents", label: "Documents", icon: FileText },
  { id: "revisions", label: "Revisions", icon: History },
  { id: "submission", label: "Submission", icon: Send },
  { id: "queries", label: "Queries", icon: MessageSquare },
  { id: "deviation", label: "Deviation", icon: TriangleAlert },
  { id: "activity", label: "Activity", icon: Clock3 },
];

const planFields: Array<{
  key: keyof Plan;
  label: string;
  unit: string;
  step?: string;
}> = [
  { key: "plotArea", label: "Plot area", unit: "m²", step: "0.01" },
  {
    key: "groundFootprint",
    label: "Ground footprint",
    unit: "m²",
    step: "0.01",
  },
  { key: "totalArea", label: "Total counted area", unit: "m²", step: "0.01" },
  { key: "frontSetback", label: "Front setback", unit: "m", step: "0.01" },
  { key: "rearSetback", label: "Rear setback", unit: "m", step: "0.01" },
  { key: "leftSetback", label: "Left setback", unit: "m", step: "0.01" },
  { key: "rightSetback", label: "Right setback", unit: "m", step: "0.01" },
  { key: "height", label: "Building height", unit: "m", step: "0.01" },
  { key: "floors", label: "Floors", unit: "no.", step: "1" },
  { key: "parking", label: "Parking spaces", unit: "no.", step: "1" },
  { key: "rwh", label: "RWH capacity", unit: "L", step: "1" },
];

function apiUrl(id: string, isDemo: boolean) {
  return `/api/v1/${isDemo ? "demo/" : ""}projects/${encodeURIComponent(id)}`;
}

async function requestJson<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const method = (init.method ?? "GET").toUpperCase();
  const isFormData =
    typeof FormData !== "undefined" && init.body instanceof FormData;
  const response = await fetch(path, {
    credentials: "include",
    ...init,
    headers: {
      Accept: "application/json",
      "X-Requested-With": "XMLHttpRequest",
      ...(method !== "GET" && !isFormData
        ? { "Content-Type": "application/json" }
        : {}),
      ...(init.headers ?? {}),
    },
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      payload?.error?.message ??
        payload?.message ??
        `Request failed (${response.status})`
    );
  }
  return payload as T;
}

function asProject(payload: any, fallback: WorkspaceProject): WorkspaceProject {
  return {
    ...fallback,
    ...(payload?.project ?? payload?.data ?? payload ?? {}),
  } as WorkspaceProject;
}

function numberValue(value: unknown, fallback = 0) {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function metric(value: unknown, unit = "m") {
  if (value === null || value === undefined || value === "") return "—";
  return `${numberValue(value).toFixed(2)} ${unit}`;
}

function area(value: unknown) {
  return metric(value, "m²");
}

function labelize(value: unknown) {
  return String(value ?? "—")
    .replace(/_/g, " ")
    .replace(/\b\w/g, char => char.toUpperCase());
}

function statusMeta(status: unknown) {
  const normalized = String(status ?? "needs_info").toLowerCase();
  if (
    ["pass", "passed", "ready", "approved", "complete", "resolved"].includes(
      normalized
    )
  ) {
    return {
      label: normalized === "pass" ? "Pass" : labelize(normalized),
      tone: "pass",
      icon: CheckCircle2,
    };
  }
  if (["fail", "failed", "rejected", "blocked"].includes(normalized)) {
    return {
      label: normalized === "fail" ? "Fail" : labelize(normalized),
      tone: "fail",
      icon: XCircle,
    };
  }
  if (["warning", "warn", "query", "expiring"].includes(normalized)) {
    return {
      label: normalized === "warning" ? "Warning" : labelize(normalized),
      tone: "warn",
      icon: AlertTriangle,
    };
  }
  return { label: labelize(normalized), tone: "needs", icon: TriangleAlert };
}

function StatusPill({
  status,
  children,
}: {
  status?: string;
  children?: React.ReactNode;
}) {
  const meta = statusMeta(status);
  const Icon = meta.icon;
  return (
    <span className={`pill workspace-status workspace-status-${meta.tone}`}>
      <Icon size={13} aria-hidden="true" /> {children ?? meta.label}
    </span>
  );
}

function Disclaimer({
  compact = false,
  packVersion,
}: {
  compact?: boolean;
  packVersion?: string;
}) {
  return (
    <div
      className={`workspace-disclaimer ${compact ? "workspace-disclaimer-compact" : ""}`}
    >
      <ShieldAlert size={15} aria-hidden="true" />
      <span>
        Checks use illustrative Sample pack
        {packVersion ? ` ${packVersion}` : " returned by the API"}. Verify
        against the current notified bylaws; the authority's decision is final.
      </span>
    </div>
  );
}

function EmptyState({
  icon: Icon = FileText,
  title,
  detail,
}: {
  icon?: typeof FileText;
  title: string;
  detail: string;
}) {
  return (
    <div className="empty workspace-empty">
      <Icon size={20} aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        <p>{detail}</p>
      </div>
    </div>
  );
}

function ActionButton({
  children,
  onClick,
  busy,
  disabled,
  quiet = false,
  icon: Icon,
  type = "button",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  busy?: boolean;
  disabled?: boolean;
  quiet?: boolean;
  icon?: typeof RefreshCw;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      className={`btn ${quiet ? "btn-quiet" : "btn-primary"}`}
      onClick={onClick}
      disabled={disabled || busy}
    >
      {busy ? (
        <Loader2 size={15} className="workspace-spin" aria-hidden="true" />
      ) : Icon ? (
        <Icon size={15} aria-hidden="true" />
      ) : null}
      {children}
    </button>
  );
}

export function ArchitecturalPlan({
  plan = {},
  findings = [],
  compact = false,
  focus,
}: {
  plan?: Plan;
  findings?: Finding[];
  compact?: boolean;
  focus?: Finding;
}) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const plotArea = Math.max(numberValue(plan.plotArea, 120), 36);
  const buildingArea = Math.max(
    numberValue(plan.groundFootprint, plotArea * 0.42),
    16
  );
  const footprintRatio = Math.min(
    0.76,
    Math.max(0.28, Math.sqrt(buildingArea / plotArea))
  );
  const plotW = 520;
  const plotH = 310;
  const houseW = plotW * footprintRatio;
  const houseH = plotH * Math.min(0.72, footprintRatio * 0.95);
  const houseX = (plotW - houseW) / 2;
  const houseY = (plotH - houseH) / 2 + 14;
  const rear = numberValue(plan.rearSetback, 1.15);
  const rearFail = findings.some(
    item =>
      item.status?.toLowerCase() === "fail" &&
      /rear/i.test(`${item.title} ${item.location?.edge}`)
  );
  const highlighted =
    focus && /rear/i.test(`${focus.title} ${focus.location?.edge}`);
  const strokeWidth = compact ? 1.8 : 2;
  const viewTransform = `translate(${pan.x} ${pan.y}) translate(${plotW / 2} ${plotH / 2}) scale(${zoom}) translate(${-plotW / 2} ${-plotH / 2})`;
  const rearLabel = `${rear.toFixed(2)} m`;

  return (
    <div
      className={`architectural-plan ${compact ? "architectural-plan-compact" : ""}`}
    >
      <div className="architectural-plan-toolbar" aria-label="Drawing controls">
        <span className="mono workspace-drawing-label">
          SITE / GF · SCHEMATIC NTS
        </span>
        <span className="workspace-toolbar-spacer" />
        <button
          type="button"
          className="icon-btn"
          onClick={() => setZoom(value => Math.min(1.8, value + 0.15))}
          aria-label="Zoom in"
        >
          <Plus size={15} />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => setZoom(value => Math.max(0.75, value - 0.15))}
          aria-label="Zoom out"
        >
          <Minus size={15} />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
          }}
          aria-label="Fit drawing"
        >
          <Maximize2 size={15} />
        </button>
      </div>
      <div className="architectural-plan-canvas">
        <svg
          viewBox={`0 0 ${plotW} ${plotH}`}
          role="img"
          aria-label="Architectural site and ground-floor plan with plot boundary, building footprint, dimensions and rear setback"
        >
          <defs>
            <pattern
              id="plan-grid"
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 20 0 L 0 0 0 20"
                fill="none"
                stroke="var(--line)"
                strokeWidth="0.55"
                opacity="0.7"
              />
            </pattern>
            <marker
              id="arrow-start"
              markerWidth="7"
              markerHeight="7"
              refX="1"
              refY="3.5"
              orient="auto"
            >
              <path
                d="M 7 0 L 0 3.5 L 7 7"
                fill="none"
                stroke="var(--ink-2)"
                strokeWidth="1"
              />
            </marker>
            <marker
              id="arrow-end"
              markerWidth="7"
              markerHeight="7"
              refX="6"
              refY="3.5"
              orient="auto"
            >
              <path
                d="M 0 0 L 7 3.5 L 0 7"
                fill="none"
                stroke="var(--ink-2)"
                strokeWidth="1"
              />
            </marker>
          </defs>
          <rect width={plotW} height={plotH} fill="url(#plan-grid)" />
          <g transform={viewTransform}>
            <rect
              x="18"
              y="18"
              width={plotW - 36}
              height={plotH - 36}
              fill="var(--primary-wash)"
              fillOpacity="0.32"
              stroke="var(--ink)"
              strokeWidth={strokeWidth}
            />
            <line
              x1="18"
              y1="18"
              x2={plotW - 18}
              y2="18"
              stroke={rearFail || highlighted ? "var(--fail)" : "var(--ink)"}
              strokeWidth={rearFail || highlighted ? 5 : strokeWidth}
            />
            <line
              x1="18"
              y1="20"
              x2={plotW - 18}
              y2="20"
              stroke={rearFail || highlighted ? "var(--fail)" : "var(--ink-2)"}
              strokeWidth="1"
              strokeDasharray="2 4"
              opacity="0.75"
            />
            <rect
              x={houseX}
              y={houseY}
              width={houseW}
              height={houseH}
              fill="var(--surface)"
              stroke="var(--primary)"
              strokeWidth={strokeWidth + 0.4}
            />
            <line
              x1={houseX + houseW * 0.5}
              y1={houseY}
              x2={houseX + houseW * 0.5}
              y2={houseY + houseH}
              stroke="var(--line)"
              strokeWidth="1.2"
            />
            <line
              x1={houseX}
              y1={houseY + houseH * 0.52}
              x2={houseX + houseW}
              y2={houseY + houseH * 0.52}
              stroke="var(--line)"
              strokeWidth="1.2"
            />
            <rect
              x={houseX + houseW * 0.08}
              y={houseY + houseH * 0.62}
              width={houseW * 0.2}
              height={houseH * 0.26}
              fill="var(--primary-wash)"
              stroke="var(--primary)"
              strokeWidth="1"
            />
            <rect
              x={houseX + houseW * 0.68}
              y={houseY + houseH * 0.14}
              width={houseW * 0.2}
              height={houseH * 0.22}
              fill="var(--primary-wash)"
              stroke="var(--primary)"
              strokeWidth="1"
            />
            <path
              d={`M ${houseX + houseW / 2 - 15} ${houseY + houseH} L ${houseX + houseW / 2 - 15} ${houseY + houseH + 19} L ${houseX + houseW / 2 + 15} ${houseY + houseH + 19} L ${houseX + houseW / 2 + 15} ${houseY + houseH}`}
              fill="none"
              stroke="var(--ink-2)"
              strokeWidth="1.2"
            />
            <text
              x={houseX + houseW / 2}
              y={houseY + houseH / 2 + 4}
              textAnchor="middle"
              className="svg-label svg-label-strong"
            >
              BUILDING FOOTPRINT
            </text>
            <text
              x={houseX + houseW / 2}
              y={houseY + houseH / 2 + 19}
              textAnchor="middle"
              className="svg-label"
            >
              GROUND FLOOR
            </text>
            <line
              x1={houseX}
              y1={houseY - 21}
              x2={houseX + houseW}
              y2={houseY - 21}
              stroke="var(--ink-2)"
              strokeWidth="1"
              markerStart="url(#arrow-start)"
              markerEnd="url(#arrow-end)"
            />
            <text
              x={houseX + houseW / 2}
              y={houseY - 27}
              textAnchor="middle"
              className="svg-measure"
            >
              {numberValue(plan.groundFootprint).toFixed(2)} m² FOOTPRINT
            </text>
            <line
              x1={houseX - 24}
              y1={houseY}
              x2={houseX - 24}
              y2={houseY + houseH}
              stroke="var(--ink-2)"
              strokeWidth="1"
              markerStart="url(#arrow-start)"
              markerEnd="url(#arrow-end)"
            />
            <text
              x={houseX - 31}
              y={houseY + houseH / 2}
              textAnchor="middle"
              className="svg-measure"
              transform={`rotate(-90 ${houseX - 31} ${houseY + houseH / 2})`}
            >
              SCHEMATIC / NTS
            </text>
            <line
              x1={plotW - 31}
              y1="20"
              x2={plotW - 31}
              y2={houseY}
              stroke={rearFail || highlighted ? "var(--fail)" : "var(--ink-2)"}
              strokeWidth="1"
              markerStart="url(#arrow-start)"
              markerEnd="url(#arrow-end)"
            />
            <text
              x={plotW - 38}
              y={(20 + houseY) / 2}
              textAnchor="middle"
              className={`svg-measure ${rearFail || highlighted ? "svg-measure-fail" : ""}`}
              transform={`rotate(-90 ${plotW - 38} ${(20 + houseY) / 2})`}
            >
              {rearLabel} REAR
            </text>
            <text
              x={plotW / 2}
              y="12"
              textAnchor="middle"
              className="svg-label svg-label-muted"
            >
              REAR / NORTH
            </text>
            <text
              x={plotW / 2}
              y={plotH - 8}
              textAnchor="middle"
              className="svg-label svg-label-muted"
            >
              ROAD / FRONT
            </text>
            {(rearFail || highlighted) && (
              <g className="svg-finding-marker">
                <circle cx={plotW - 58} cy="20" r="7" fill="var(--fail)" />
                <path
                  d={`M ${plotW - 61} 20 L ${plotW - 55} 20 M ${plotW - 58} 17 L ${plotW - 58} 23`}
                  stroke="var(--surface)"
                  strokeWidth="1.4"
                />
              </g>
            )}
          </g>
        </svg>
        {!compact && (
          <div className="architectural-plan-legend">
            <span>
              <i className="legend-line legend-blue" />
              Allowed / measured outline
            </span>
            <span>
              <i className="legend-line legend-red" />
              Flagged edge
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function WorkspaceHeader({
  project,
  tab,
  onRunCheck,
  checking,
  onRefresh,
  refreshing,
  canRunCheck,
  restriction,
}: {
  project: WorkspaceProject;
  tab: TabKey;
  onRunCheck: () => void;
  checking: boolean;
  onRefresh: () => void;
  refreshing: boolean;
  canRunCheck: boolean;
  restriction: string;
}) {
  const pack = project.rulePack ??
    project.pack ?? {
      name: "Sample pack",
      version: project.packVersion ?? "1.0",
    };
  const projectStatus = statusMeta(project.status ?? "needs_info");
  return (
    <header className="workspace-header">
      <div className="workspace-breadcrumbs">
        <Link to="/app/projects" className="workspace-backlink">
          <ArrowLeft size={15} /> Projects
        </Link>
        <span>/</span>
        <span className="mono">{project.id}</span>
      </div>
      <div className="workspace-title-row">
        <div>
          <div className="eyebrow">Project workspace / {labelize(tab)}</div>
          <h1 className="page-title">{project.name || "Untitled project"}</h1>
          <div className="workspace-subtitle">
            <MapPin size={14} />{" "}
            {project.address || project.location || "Location not provided"}{" "}
            <span className="workspace-dot">·</span>{" "}
            {project.clientName || project.client_name || "Client not provided"}
          </div>
        </div>
        <div className="workspace-header-actions">
          <StatusPill status={project.status}>{projectStatus.label}</StatusPill>
          {pack && (
            <span className="pill workspace-pack-pill">
              <BadgeCheck size={13} /> {pack.name || "Sample pack"}{" "}
              {pack.version ? `· v${pack.version}` : ""}
            </span>
          )}
          <button
            className="icon-btn"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Refresh project"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "workspace-spin" : ""}
            />
          </button>
          <ActionButton
            onClick={onRunCheck}
            busy={checking}
            disabled={!canRunCheck && !project.isDemo}
            icon={canRunCheck || project.isDemo ? ClipboardCheck : LockKeyhole}
          >
            Run check
          </ActionButton>
        </div>
      </div>
      <div className="workspace-dimension-rule">
        <span />
      </div>
    </header>
  );
}

function OverviewTab({
  project,
  onRunCheck,
  checking,
  onLogin,
  onRefresh,
  canWrite,
  canReview,
  restriction,
  setTab,
}: {
  project: WorkspaceProject;
  onRunCheck: () => void;
  checking: boolean;
  onLogin: () => void;
  onRefresh: () => void;
  canWrite: boolean;
  canReview: boolean;
  restriction: string;
  setTab: (tab: TabKey) => void;
}) {
  const findings = project.findings ?? [];
  const docs = project.documents ?? [];
  const fails = findings.filter(
    item => item.status?.toLowerCase() === "fail"
  ).length;
  const warnings = findings.filter(item =>
    ["warning", "warn"].includes(item.status?.toLowerCase() ?? "")
  ).length;
  const passes = findings.filter(item =>
    ["pass", "passed"].includes(item.status?.toLowerCase() ?? "")
  ).length;
  const requiredDocs = docs.filter(item => item.required);
  const presentDocs = requiredDocs.filter(
    item =>
      !["missing", "required", "expired"].includes(
        item.status?.toLowerCase() ?? "missing"
      )
  );
  const projectStatus = statusMeta(project.status);
  const primaryFinding =
    findings.find(item => item.status?.toLowerCase() === "fail") ??
    findings.find(item => item.status?.toLowerCase() === "warning");
  return (
    <>
      {project.isDemo && (
        <div className="workspace-demo-banner">
          <WandSparkles size={16} />
          <div>
            <strong>Demo workspace</strong>
            <span>
              Read-only sample data. Sign in to edit the plan, run checks,
              generate reports or record submissions.
            </span>
          </div>
          <button className="btn btn-quiet" onClick={onLogin}>
            Sign in to edit <ArrowUpRight size={14} />
          </button>
        </div>
      )}
      <Disclaimer
        packVersion={
          project.packVersion ??
          project.rulePack?.version ??
          project.pack?.version
        }
      />
      <div className="workspace-overview-grid">
        <section className="panel workspace-hero-panel">
          <div className="panel-header">
            <div>
              <div className="eyebrow">Site reading</div>
              <h2>Built around the plot</h2>
            </div>
            <span className="mono workspace-revision">
              REV{" "}
              {String(
                project.revisions?.[0]?.number ?? project.revision ?? 1
              ).padStart(2, "0")}
            </span>
          </div>
          <div className="workspace-hero-drawing">
            <ArchitecturalPlan
              plan={project.plan}
              findings={findings}
              compact
            />
          </div>
          <div className="workspace-site-facts">
            <div>
              <span>Jurisdiction</span>
              <strong>
                {typeof project.jurisdiction === "object"
                  ? project.jurisdiction?.name
                  : project.jurisdiction || "—"}
              </strong>
            </div>
            <div>
              <span>Zone / use</span>
              <strong>
                {project.zone || "—"} <em>·</em>{" "}
                {project.use ||
                  project.applicationType ||
                  project.application_type ||
                  "—"}
              </strong>
            </div>
            <div>
              <span>Road width</span>
              <strong>{metric(project.roadWidth ?? project.road_width)}</strong>
            </div>
            <div>
              <span>Survey / khata</span>
              <strong className="mono">
                {project.surveyOrKhataNo || project.survey_or_khata_no || "—"}
              </strong>
            </div>
          </div>
        </section>
        <section className="workspace-kpi-stack">
          <div className="panel workspace-status-card">
            <div className="eyebrow">Latest check</div>
            <div className="workspace-big-status">
              <StatusPill status={projectStatus.label}>
                {projectStatus.label}
              </StatusPill>
              <strong>
                {fails} open fail{fails === 1 ? "" : "s"}
              </strong>
            </div>
            <div className="workspace-check-counts">
              <span className="workspace-count-pass">
                <CheckCircle2 size={14} /> {passes} pass
              </span>
              <span className="workspace-count-warn">
                <AlertTriangle size={14} /> {warnings} warning
              </span>
              <span className="workspace-count-fail">
                <XCircle size={14} /> {fails} fail
              </span>
            </div>
            <button
              className="workspace-text-link"
              onClick={() => setTab("checks")}
            >
              Review findings <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="panel workspace-next-card">
            <div className="panel-header">
              <div>
                <div className="eyebrow">Needs you</div>
                <h3>
                  {primaryFinding
                    ? "Review a flagged edge"
                    : requiredDocs.length &&
                        presentDocs.length < requiredDocs.length
                      ? "Complete the checklist"
                      : "Run the next check"}
                </h3>
              </div>
              <Gauge size={18} className="workspace-primary-icon" />
            </div>
            <p>
              {primaryFinding?.fix ||
                (requiredDocs.length && presentDocs.length < requiredDocs.length
                  ? `${requiredDocs.length - presentDocs.length} required document${requiredDocs.length - presentDocs.length === 1 ? "" : "s"} still need attention.`
                  : canWrite
                    ? "A check records the current rule-pack result against this revision."
                    : restriction)}
            </p>
            <ActionButton
              onClick={primaryFinding ? () => setTab("checks") : onRunCheck}
              busy={checking}
              disabled={!primaryFinding && !canWrite && !project.isDemo}
              icon={
                primaryFinding
                  ? ArrowUpRight
                  : canWrite || project.isDemo
                    ? ClipboardCheck
                    : LockKeyhole
              }
            >
              {primaryFinding ? "Open checks" : "Run check"}
            </ActionButton>
          </div>
          <div className="panel workspace-progress-card">
            <div className="panel-header">
              <h3>Document readiness</h3>
              <span className="mono">
                {presentDocs.length}/{requiredDocs.length || 0}
              </span>
            </div>
            <div className="workspace-progress">
              <span
                style={{
                  width: `${requiredDocs.length ? Math.round((presentDocs.length / requiredDocs.length) * 100) : 0}%`,
                }}
              />
            </div>
            <p>
              {requiredDocs.length
                ? `${presentDocs.length} of ${requiredDocs.length} required documents present`
                : "No checklist returned for this project."}
            </p>
            <button
              className="workspace-text-link"
              onClick={() => setTab("documents")}
            >
              Open documents <ArrowUpRight size={14} />
            </button>
          </div>
        </section>
      </div>
      <section className="panel workspace-overview-lower">
        <div className="panel-header">
          <div>
            <div className="eyebrow">Plan data snapshot</div>
            <h2>Key dimensions</h2>
          </div>
          <button
            className="workspace-text-link"
            onClick={() => setTab("plan")}
          >
            Edit plan data <ArrowUpRight size={14} />
          </button>
        </div>
        <div className="workspace-measure-grid">
          {planFields.slice(0, 8).map(field => (
            <div className="workspace-measure" key={String(field.key)}>
              <span>{field.label}</span>
              <strong className="mono">
                {field.unit === "m²"
                  ? area(project.plan?.[field.key])
                  : metric(project.plan?.[field.key], field.unit)}
              </strong>
            </div>
          ))}
        </div>
      </section>
      <ReportsTab
        project={project}
        isDemo={Boolean(project.isDemo)}
        onLogin={onLogin}
        onRefresh={onRefresh}
        canReview={canReview}
        restriction={restriction}
      />
    </>
  );
}

function DrawingsTab({
  project,
  setTab,
  isDemo,
  onLogin,
  onRefresh,
  canWrite,
  restriction,
}: {
  project: WorkspaceProject;
  setTab: (tab: TabKey) => void;
  isDemo: boolean;
  onLogin: () => void;
  onRefresh: () => void;
  canWrite: boolean;
  restriction: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const upload = async (file?: File) => {
    if (!file) return;
    if (isDemo) {
      onLogin();
      return;
    }
    if (!canWrite) {
      setMessage(restriction);
      return;
    }
    const body = new FormData();
    body.append("file", file);
    setBusy(true);
    setMessage(null);
    try {
      await requestJson(
        `/api/v1/projects/${encodeURIComponent(project.id)}/drawings`,
        { method: "POST", body }
      );
      setMessage(`${file.name} uploaded and parsed.`);
      onRefresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not upload the drawing."
      );
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };
  return (
    <section className="workspace-tab-stack">
      <div className="workspace-tab-intro">
        <div>
          <div className="eyebrow">Drawing set</div>
          <h2>Read the geometry before the rule</h2>
          <p>
            Upload a closed-polyline DXF and inspect its measured plan data. PDF
            calibration and tracing are not supported in this build.
          </p>
        </div>
        <div className="workspace-form-actions">
          {message && (
            <span className="workspace-inline-message">{message}</span>
          )}
          <input
            ref={inputRef}
            className="workspace-visually-hidden"
            type="file"
            accept=".dxf"
            aria-label="DXF drawing file"
            tabIndex={-1}
            onChange={event => void upload(event.target.files?.[0])}
          />
          <ActionButton
            onClick={() => {
              if (isDemo) onLogin();
              else inputRef.current?.click();
            }}
            busy={busy}
            disabled={!canWrite && !isDemo}
            icon={isDemo || !canWrite ? LockKeyhole : Upload}
          >
            Upload drawing
          </ActionButton>
          <a
            className="btn btn-quiet"
            href="/samples/courtyard-house.dxf"
            download
          >
            <Download size={15} /> Sample DXF
          </a>
        </div>
      </div>
      {(isDemo || !canWrite) && (
        <div className="workspace-readonly-callout">
          <LockKeyhole size={15} />
          <span>{restriction}</span>
          {isDemo && (
            <button className="workspace-text-link" onClick={onLogin}>
              Sign in <ArrowUpRight size={14} />
            </button>
          )}
        </div>
      )}
      <div className="panel workspace-drawing-panel">
        <ArchitecturalPlan plan={project.plan} findings={project.findings} />
      </div>
      <div className="workspace-drawing-notes">
        <div className="panel workspace-note">
          <Ruler size={18} />
          <div>
            <h3>Measured geometry</h3>
            <p>
              Plot, ground footprint and setbacks are displayed from the project
              plan values. Values entered here are not inferred from pixels.
            </p>
            <button
              className="workspace-text-link"
              onClick={() => setTab("plan")}
            >
              Open plan data <ArrowUpRight size={14} />
            </button>
          </div>
        </div>
        <div className="panel workspace-note">
          <Move size={18} />
          <div>
            <h3>Focus a finding</h3>
            <p>
              {project.findings?.length
                ? "Open Checks to focus the drawing on a clause-backed finding."
                : "No findings are available to focus yet."}
            </p>
            <button
              className="workspace-text-link"
              onClick={() => setTab("checks")}
            >
              Open checks <ArrowUpRight size={14} />
            </button>
          </div>
        </div>
      </div>
      <div className="workspace-source-note">
        <FileCheck2 size={15} />
        <span>
          Source provenance: project plan values and any geometry returned by
          the drawing parser. Preview is schematic and NTS until a parsed
          drawing supplies dimensions.
        </span>
      </div>
    </section>
  );
}

function PlanTab({
  project,
  isDemo,
  onLogin,
  onRefresh,
  canWrite,
  restriction,
}: {
  project: WorkspaceProject;
  isDemo: boolean;
  onLogin: () => void;
  onRefresh: () => void;
  canWrite: boolean;
  restriction: string;
}) {
  const [values, setValues] = useState<Plan>(() => ({
    ...(project.plan ?? {}),
  }));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const update = (key: keyof Plan, value: string) =>
    setValues(current => ({ ...current, [key]: value }));
  const save = async () => {
    if (isDemo) {
      onLogin();
      return;
    }
    if (!canWrite) {
      setMessage(restriction);
      return;
    }
    const numericPlan = planPayload(values);
    if (
      Object.values(numericPlan).some(value => !Number.isFinite(Number(value)))
    ) {
      setMessage("Enter a number for every plan field before saving.");
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      await requestJson(
        `/api/v1/projects/${encodeURIComponent(project.id)}/plan`,
        { method: "PUT", body: JSON.stringify({ plan: numericPlan }) }
      );
      setMessage("Plan data saved to this project.");
      onRefresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not save plan data."
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <section className="workspace-tab-stack">
      <div className="workspace-tab-intro">
        <div>
          <div className="eyebrow">Source: plan data sheet</div>
          <h2>Plan inputs</h2>
          <p>
            These values drive deterministic checks. Enter dimensions in metres,
            areas in square metres and capacity in litres.
          </p>
        </div>
        <div className="workspace-form-actions">
          {message && (
            <span className="workspace-inline-message">{message}</span>
          )}
          <ActionButton
            onClick={save}
            busy={saving}
            disabled={!canWrite && !isDemo}
            icon={isDemo || !canWrite ? LockKeyhole : Check}
          >
            Save plan data
          </ActionButton>
        </div>
      </div>
      {(isDemo || !canWrite) && (
        <div className="workspace-readonly-callout">
          <LockKeyhole size={15} />
          <span>{restriction}</span>
          {isDemo && (
            <button className="workspace-text-link" onClick={onLogin}>
              Sign in <ArrowUpRight size={14} />
            </button>
          )}
        </div>
      )}
      <div className="panel workspace-plan-form">
        <div className="workspace-form-grid">
          {planFields.map(field => (
            <label className="field workspace-field" key={String(field.key)}>
              <span>
                {field.label}
                <small>{field.unit}</small>
              </span>
              <input
                type="number"
                step={field.step}
                value={
                  values[field.key] === undefined || values[field.key] === null
                    ? ""
                    : String(values[field.key])
                }
                onChange={event => update(field.key, event.target.value)}
                disabled={isDemo || !canWrite}
                placeholder="Not entered"
              />
            </label>
          ))}
        </div>
      </div>
      <div className="workspace-source-note">
        <FileCheck2 size={15} />
        <span>
          Source badges are supplied by the API. Values shown here are project
          data, not an approval or a survey substitute.
        </span>
      </div>
    </section>
  );
}

function ChecksTab({
  project,
  isDemo,
  onLogin,
  onRefresh,
  canWrite,
  canReview,
  restriction,
}: {
  project: WorkspaceProject;
  isDemo: boolean;
  onLogin: () => void;
  onRefresh: () => void;
  canWrite: boolean;
  canReview: boolean;
  restriction: string;
}) {
  const [checking, setChecking] = useState(false);
  const [focused, setFocused] = useState<Finding | undefined>();
  const [message, setMessage] = useState<string | null>(null);
  const findings = project.findings ?? [];
  const runCheck = async () => {
    if (isDemo) {
      onLogin();
      return;
    }
    if (!canWrite) {
      setMessage(restriction);
      return;
    }
    setChecking(true);
    setMessage(null);
    try {
      await requestJson(
        `/api/v1/projects/${encodeURIComponent(project.id)}/checks`,
        { method: "POST", body: JSON.stringify({}) }
      );
      setMessage("Check completed and the project data was refreshed.");
      onRefresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not run the check."
      );
    } finally {
      setChecking(false);
    }
  };
  return (
    <section className="workspace-tab-stack">
      <div className="workspace-tab-intro">
        <div>
          <div className="eyebrow">Deterministic review</div>
          <h2>Findings from the latest check</h2>
          <p>
            Every fail or warning should carry a measured value, allowed value,
            clause and a concrete fix.
          </p>
        </div>
        <div className="workspace-form-actions">
          {message && (
            <span className="workspace-inline-message">{message}</span>
          )}
          <ActionButton
            onClick={runCheck}
            busy={checking}
            disabled={!canWrite && !isDemo}
            icon={isDemo || !canWrite ? LockKeyhole : RefreshCw}
          >
            Re-run check
          </ActionButton>
        </div>
      </div>
      {(isDemo || !canWrite) && (
        <div className="workspace-readonly-callout">
          <LockKeyhole size={15} />
          <span>
            {isDemo
              ? "Demo checks are read-only. Sign in to run a check against an editable revision."
              : restriction}
          </span>
          {isDemo && (
            <button className="workspace-text-link" onClick={onLogin}>
              Sign in <ArrowUpRight size={14} />
            </button>
          )}
        </div>
      )}
      <div className="workspace-check-summary">
        <div>
          <span>Findings</span>
          <strong>{findings.length}</strong>
        </div>
        <div className="workspace-summary-pass">
          <CheckCircle2 size={16} />
          <span>Pass</span>
          <strong>
            {
              findings.filter(item => item.status?.toLowerCase() === "pass")
                .length
            }
          </strong>
        </div>
        <div className="workspace-summary-warn">
          <AlertTriangle size={16} />
          <span>Warning</span>
          <strong>
            {
              findings.filter(item =>
                ["warning", "warn"].includes(item.status?.toLowerCase() ?? "")
              ).length
            }
          </strong>
        </div>
        <div className="workspace-summary-fail">
          <XCircle size={16} />
          <span>Fail</span>
          <strong>
            {
              findings.filter(item => item.status?.toLowerCase() === "fail")
                .length
            }
          </strong>
        </div>
      </div>
      <div className="workspace-findings-layout">
        <div className="workspace-findings-list">
          {findings.length ? (
            findings.map((finding, index) => (
              <FindingCard
                key={finding.id ?? `${finding.title}-${index}`}
                finding={finding}
                focused={focused?.id === finding.id}
                onFocus={() => setFocused(finding)}
                canAccept={canReview && !isDemo}
                onRefresh={onRefresh}
              />
            ))
          ) : (
            <EmptyState
              icon={ClipboardCheck}
              title="No check results returned"
              detail="Run a check once a revision and plan data are available."
            />
          )}
        </div>
        <div className="panel workspace-focused-drawing">
          <div className="panel-header">
            <div>
              <div className="eyebrow">Focused geometry</div>
              <h3>{focused?.title || "Select a finding"}</h3>
            </div>
            <span className="mono">{focused?.location?.edge || "—"}</span>
          </div>
          <ArchitecturalPlan
            plan={project.plan}
            findings={findings}
            focus={focused}
            compact
          />
          {focused && (
            <div className="workspace-focus-fix">
              <strong>Fix</strong>
              <span>{focused.fix || "No fix instruction returned."}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function FindingCard({
  finding,
  focused,
  onFocus,
  canAccept,
  onRefresh,
}: {
  finding: Finding;
  focused: boolean;
  onFocus: () => void;
  canAccept: boolean;
  onRefresh: () => void;
}) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [accepted, setAccepted] = useState(false);
  async function accept(e: React.FormEvent) {
    e.preventDefault();
    if (note.trim().length < 3) return;
    setBusy(true);
    setError("");
    try {
      await requestJson(`/api/v1/findings/${finding.id}/accept`, {
        method: "POST",
        body: JSON.stringify({ note }),
      });
      setAccepted(true);
      onRefresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const meta = statusMeta(finding.status);
  const Icon = meta.icon;
  return (
    <article
      className={`panel workspace-finding-card ${focused ? "workspace-finding-focused" : ""}`}
    >
      <div className="workspace-finding-heading">
        <div className={`workspace-finding-icon workspace-status-${meta.tone}`}>
          <Icon size={16} />
        </div>
        <div>
          <h3>{finding.title || "Untitled finding"}</h3>
          <div className="workspace-finding-meta">
            <StatusPill status={finding.status} />
            {finding.clause && (
              <span className="mono">Clause {finding.clause}</span>
            )}
          </div>
        </div>
        <button
          className="btn btn-quiet workspace-show-button"
          onClick={onFocus}
        >
          <ArrowUpRight size={14} /> Focus schematic
        </button>
      </div>
      <div className="workspace-finding-values">
        <div>
          <span>Measured</span>
          <strong className="mono">
            {metric(finding.measured, finding.unit || "m")}
          </strong>
        </div>
        <div>
          <span>Allowed</span>
          <strong className="mono">
            {metric(finding.allowed, finding.unit || "m")}
          </strong>
        </div>
        <div>
          <span>Difference</span>
          <strong
            className={`mono ${meta.tone === "fail" ? "workspace-fail-text" : ""}`}
          >
            {metric(finding.difference, finding.unit || "m")}
          </strong>
        </div>
      </div>
      <p>{finding.explanation || "No explanation returned by the check."}</p>
      {finding.status === "warning" &&
      (accepted || finding.resolution === "accepted_with_note") ? (
        <p className="workspace-source-note">
          <Check size={15} />
          Accepted with note: {finding.note || note}
        </p>
      ) : finding.status === "warning" && canAccept ? (
        <form className="workspace-warning-accept" onSubmit={accept}>
          <label className="field">
            Review note
            <input
              required
              minLength={3}
              maxLength={1000}
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Explain why this warning is accepted"
            />
          </label>
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
          <button className="btn" disabled={busy || note.trim().length < 3}>
            {busy ? (
              <Loader2 size={15} className="workspace-spin" />
            ) : (
              <Check size={15} />
            )}
            Accept warning with note
          </button>
        </form>
      ) : null}
      {finding.fix && (
        <div className="workspace-fix">
          <WandSparkles size={14} />
          <span>
            <strong>Fix:</strong> {finding.fix}
          </span>
        </div>
      )}
    </article>
  );
}

function EnvelopeTab({ project }: { project: WorkspaceProject }) {
  const plan = project.plan ?? {};
  return (
    <section className="workspace-tab-stack">
      <div className="workspace-tab-intro">
        <div>
          <div className="eyebrow">Envelope review</div>
          <h2>Computed envelope with 2D fallback</h2>
          <p>
            The scene uses the returned plan data to show the allowed setback
            envelope. When WebGL, reduced motion or device conditions prevent
            3D, the component falls back to a 2D plan-and-section view.
          </p>
        </div>
        <span className="pill workspace-pack-pill">
          <Maximize2 size={13} /> Derived · NTS
        </span>
      </div>
      <Suspense
        fallback={
          <div className="panel workspace-envelope-loading">
            <Loader2 size={18} className="workspace-spin" /> Loading envelope
            view…
          </div>
        }
      >
        <EnvelopeScene plan={plan} />
      </Suspense>
      <div className="workspace-envelope-grid">
        <div className="panel">
          <div className="panel-header">
            <h3>Setback envelope · plan</h3>
            <span className="mono">SCHEMATIC / NTS</span>
          </div>
          <ArchitecturalPlan plan={plan} findings={project.findings} />
        </div>
        <div className="panel workspace-section-panel">
          <div className="panel-header">
            <h3>Height section</h3>
            <span className="mono">SECTION A-A · NTS</span>
          </div>
          <div className="workspace-section-drawing">
            <svg
              viewBox="0 0 500 300"
              role="img"
              aria-label="2D building height section showing plot, height limit and building floors"
            >
              <line
                x1="55"
                y1="244"
                x2="456"
                y2="244"
                stroke="var(--ink)"
                strokeWidth="2"
              />
              <line
                x1="96"
                y1="244"
                x2="96"
                y2="54"
                stroke="var(--primary)"
                strokeWidth="2"
                strokeDasharray="5 5"
              />
              <line
                x1="388"
                y1="244"
                x2="388"
                y2="54"
                stroke="var(--primary)"
                strokeWidth="2"
                strokeDasharray="5 5"
              />
              <rect
                x="145"
                y="118"
                width="194"
                height="126"
                fill="var(--primary-wash)"
                stroke="var(--primary)"
                strokeWidth="2"
              />
              <line
                x1="145"
                y1="160"
                x2="339"
                y2="160"
                stroke="var(--primary)"
                strokeWidth="1"
              />
              <line
                x1="145"
                y1="202"
                x2="339"
                y2="202"
                stroke="var(--primary)"
                strokeWidth="1"
              />
              <line
                x1="372"
                y1="70"
                x2="372"
                y2="244"
                stroke="var(--fail)"
                strokeWidth="1"
                markerStart="url(#arrow-start)"
                markerEnd="url(#arrow-end)"
              />
              <text
                x="381"
                y="160"
                className="svg-measure svg-measure-fail"
                transform="rotate(-90 381 160)"
              >
                {metric(plan.height, "m")} MEASURED
              </text>
              <text x="242" y="140" textAnchor="middle" className="svg-label">
                UPPER FLOOR
              </text>
              <text x="242" y="182" textAnchor="middle" className="svg-label">
                FLOOR 2
              </text>
              <text x="242" y="224" textAnchor="middle" className="svg-label">
                GROUND
              </text>
              <text
                x="242"
                y="270"
                textAnchor="middle"
                className="svg-label svg-label-muted"
              >
                SECTION A-A · 2D REFERENCE
              </text>
            </svg>
          </div>
          <div className="workspace-section-facts">
            <span>
              <strong>{numberValue(plan.floors, 1)}</strong> floors
            </span>
            <span>
              <strong>{metric(plan.height, "m")}</strong> height
            </span>
          </div>
        </div>
      </div>
      <div className="workspace-source-note">
        <Maximize2 size={15} />
        <span>
          Provenance: derived from entered plan data, not survey geometry or an
          authority-approved 3D model. All views are NTS unless a parsed drawing
          supplies dimensions.
        </span>
      </div>
    </section>
  );
}

function DocumentsTab({
  project,
  isDemo,
  onLogin,
  onRefresh,
  canWrite,
  restriction,
}: {
  project: WorkspaceProject;
  isDemo: boolean;
  onLogin: () => void;
  onRefresh: () => void;
  canWrite: boolean;
  restriction: string;
}) {
  const docs = project.documents ?? [];
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [documentId, setDocumentId] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const upload = async (file?: File) => {
    if (!file) return;
    if (isDemo) {
      onLogin();
      return;
    }
    if (!canWrite) {
      setMessage(restriction);
      return;
    }
    const body = new FormData();
    body.append("file", file);
    if (documentId) body.append("documentId", documentId);
    setBusy(true);
    setMessage(null);
    try {
      await requestJson(
        `/api/v1/projects/${encodeURIComponent(project.id)}/documents`,
        { method: "POST", body }
      );
      setMessage(`${file.name} uploaded.`);
      onRefresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not upload the document."
      );
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };
  return (
    <section className="workspace-tab-stack">
      <div className="workspace-tab-intro">
        <div>
          <div className="eyebrow">Checklist</div>
          <h2>Documents for this application</h2>
          <p>
            Required and expiry states come from the project API. Upload a PDF,
            JPG or PNG directly to this project.
          </p>
        </div>
        <div className="workspace-form-actions">
          {message && (
            <span className="workspace-inline-message">{message}</span>
          )}
          <input
            ref={inputRef}
            className="workspace-visually-hidden"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            aria-label="Checklist document file"
            tabIndex={-1}
            onChange={event => void upload(event.target.files?.[0])}
          />
          <label className="workspace-checklist-select">
            <span className="helper">Attach to checklist item</span>
            <select
              aria-label="Checklist item for upload"
              value={documentId}
              onChange={e => setDocumentId(e.target.value)}
            >
              <option value="">Additional document</option>
              {docs
                .filter(d => d.required)
                .map(d => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
            </select>
          </label>
          <ActionButton
            onClick={() => {
              if (isDemo) onLogin();
              else inputRef.current?.click();
            }}
            busy={busy}
            disabled={!canWrite && !isDemo}
            icon={isDemo || !canWrite ? LockKeyhole : Upload}
          >
            Upload document
          </ActionButton>
        </div>
      </div>
      {(isDemo || !canWrite) && (
        <div className="workspace-readonly-callout">
          <LockKeyhole size={15} />
          <span>{restriction}</span>
          {isDemo && (
            <button className="workspace-text-link" onClick={onLogin}>
              Sign in <ArrowUpRight size={14} />
            </button>
          )}
        </div>
      )}
      <div
        className="panel table-wrap"
        role="region"
        aria-label="Scrollable project table"
        tabIndex={0}
      >
        <table className="data-table workspace-doc-table">
          <thead>
            <tr>
              <th>Document</th>
              <th>Requirement</th>
              <th>Status</th>
              <th>Expiry</th>
            </tr>
          </thead>
          <tbody>
            {docs.length ? (
              docs.map((doc, index) => {
                const meta = statusMeta(doc.status);
                return (
                  <tr key={doc.id ?? `${doc.name}-${index}`}>
                    <td>
                      <div className="workspace-doc-name">
                        <FileText size={16} />
                        <div>
                          <strong>
                            {doc.name || doc.type || "Untitled document"}
                          </strong>
                          {doc.hasFile && !isDemo && (
                            <a
                              className="text-link"
                              href={`/api/v1/documents/${doc.id}/file`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <Download size={14} />
                              Open stored file
                            </a>
                          )}
                          <span className="muted">
                            {doc.type || "Document"}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      {doc.required ? (
                        <span className="mono">Required</span>
                      ) : (
                        <span className="muted">Optional</span>
                      )}
                    </td>
                    <td>
                      <StatusPill status={doc.status}>{meta.label}</StatusPill>
                    </td>
                    <td className="mono">
                      {doc.expiresAt
                        ? new Date(doc.expiresAt).toLocaleDateString(
                            undefined,
                            { year: "numeric", month: "short", day: "numeric" }
                          )
                        : "No expiry"}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={4}>
                  <EmptyState
                    icon={FileText}
                    title="No documents returned"
                    detail="The API did not return a checklist for this project."
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="workspace-source-note">
        <Upload size={15} />
        <span>
          Files are stored privately. Choose the required checklist item before
          uploading to attach a document to that requirement. Seed checklist
          examples without files are metadata only.
        </span>
      </div>
    </section>
  );
}

function RevisionsTab({ project }: { project: WorkspaceProject }) {
  const revisions = project.revisions ?? [];
  return (
    <section className="workspace-tab-stack">
      <div className="workspace-tab-intro">
        <div>
          <div className="eyebrow">Version history</div>
          <h2>Revisions</h2>
          <p>
            Compare the notes and sanctioned state returned for each project
            revision. A new revision is created by the drawing workflow, not by
            this overview.
          </p>
        </div>
        <span className="pill workspace-pack-pill">
          <History size={13} /> {revisions.length} revision
          {revisions.length === 1 ? "" : "s"}
        </span>
      </div>
      <div
        className="panel table-wrap"
        role="region"
        aria-label="Scrollable project table"
        tabIndex={0}
      >
        <table className="data-table">
          <thead>
            <tr>
              <th>Revision</th>
              <th>Note</th>
              <th>Created</th>
              <th>State</th>
              <th>Check</th>
            </tr>
          </thead>
          <tbody>
            {revisions.length ? (
              revisions.map((revision, index) => (
                <tr key={revision.id ?? index}>
                  <td className="mono">
                    REV {String(revision.number ?? index + 1).padStart(2, "0")}
                  </td>
                  <td>{revision.note || "No revision note returned."}</td>
                  <td className="mono">
                    {revision.createdAt
                      ? new Date(revision.createdAt).toLocaleDateString()
                      : "—"}
                  </td>
                  <td>
                    {revision.sanctioned ? (
                      <StatusPill status="approved">Sanctioned</StatusPill>
                    ) : (
                      <StatusPill status="needs_info">Working</StatusPill>
                    )}
                  </td>
                  <td className="mono">
                    {revision.checkId || revision.latestCheckId || "—"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5}>
                  <EmptyState
                    icon={History}
                    title="No revisions returned"
                    detail="Revision history will appear after the project has more than its initial working state."
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function SubmissionTab({
  project,
  isDemo,
  onLogin,
  onRefresh,
  canSubmit,
  restriction,
}: {
  project: WorkspaceProject;
  isDemo: boolean;
  onLogin: () => void;
  onRefresh: () => void;
  canSubmit: boolean;
  restriction: string;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const submissions = project.submissions ?? [];
  const latest = submissions[0];
  const submit = async () => {
    if (isDemo) {
      onLogin();
      return;
    }
    if (!canSubmit) {
      setMessage(restriction);
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      await requestJson(
        `/api/v1/projects/${encodeURIComponent(project.id)}/submissions`,
        { method: "POST", body: JSON.stringify({}) }
      );
      setMessage("Submission record created by the API.");
      onRefresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not create submission record."
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="workspace-tab-stack">
      <div className="workspace-tab-intro">
        <div>
          <div className="eyebrow">Delivery record</div>
          <h2>Submission timeline</h2>
          <p>
            This records a simulated submission in the workspace. It does not
            connect to or submit anything to a government portal.
          </p>
        </div>
        <div className="workspace-form-actions">
          {message && (
            <span className="workspace-inline-message">{message}</span>
          )}
          <ActionButton
            onClick={submit}
            busy={busy}
            disabled={!canSubmit && !isDemo}
            icon={isDemo || !canSubmit ? LockKeyhole : Send}
          >
            Record submission
          </ActionButton>
        </div>
      </div>
      {(isDemo || !canSubmit) && (
        <div className="workspace-readonly-callout">
          <LockKeyhole size={15} />
          <span>
            {isDemo
              ? "No workflow success is faked in demo mode. Sign in to create a submission record."
              : restriction}
          </span>
          {isDemo && (
            <button className="workspace-text-link" onClick={onLogin}>
              Sign in <ArrowUpRight size={14} />
            </button>
          )}
        </div>
      )}
      <div className="panel workspace-timeline">
        {latest ? (
          <div className="workspace-timeline-item">
            <div className="workspace-timeline-dot">
              <Check size={14} />
            </div>
            <div>
              <strong>
                {labelize(latest.outcome || latest.status || "Submitted")}
              </strong>
              <span>
                {latest.referenceNo ||
                  latest.reference ||
                  "Reference not returned"}{" "}
                ·{" "}
                {latest.submittedAt
                  ? new Date(latest.submittedAt).toLocaleString()
                  : "Date not returned"}
              </span>
              <p>
                Simulated record only. Authority outcome remains outside
                Anumati.
              </p>
            </div>
          </div>
        ) : (
          <EmptyState
            icon={Send}
            title="No submission recorded"
            detail="Record a submission only after the check and required document review are complete."
          />
        )}
      </div>
    </section>
  );
}

function DeviationTab({ project }: { project: WorkspaceProject }) {
  const sanctioned = project.sanctionedPlan ?? project.plan ?? {};
  const seeded = project.asBuilt ?? (project.deviation as any)?.asBuilt ?? {};
  const [values, setValues] = useState<Plan>(() => ({ ...seeded }));
  const comparison = useMemo(
    () =>
      planFields.map(field => {
        const sanctionedValue = numberValue(sanctioned[field.key], 0);
        const asBuiltValue = numberValue(values[field.key], 0);
        const difference = asBuiltValue - sanctionedValue;
        const percent = sanctionedValue
          ? (difference / sanctionedValue) * 100
          : null;
        return { ...field, sanctionedValue, asBuiltValue, difference, percent };
      }),
    [sanctioned, values]
  );
  const hasInput = Object.values(values).some(
    value => value !== undefined && value !== ""
  );
  return (
    <section className="workspace-tab-stack">
      <div className="workspace-tab-intro">
        <div>
          <div className="eyebrow">As-built comparison</div>
          <h2>Deviation</h2>
          <p>
            Enter as-built values to compare them with the current working plan
            as a reference (not a sanctioned baseline). This calculator is local
            to this view because no deviation persistence endpoint is exposed by
            the current API.
          </p>
        </div>
        <span className="pill workspace-pack-pill">
          <TriangleAlert size={13} /> 5 % review band
        </span>
      </div>
      <div className="panel workspace-deviation-card">
        <div className="panel-header">
          <div>
            <h3>As-built inputs</h3>
            <p>Nothing is saved or submitted from this tab.</p>
          </div>
          <span className="mono">REFERENCE → AS-BUILT</span>
        </div>
        <div className="workspace-form-grid workspace-deviation-form">
          {planFields.map(field => (
            <label className="field workspace-field" key={String(field.key)}>
              <span>
                {field.label}
                <small>{field.unit}</small>
              </span>
              <input
                type="number"
                step={field.step}
                value={
                  values[field.key] === undefined || values[field.key] === null
                    ? ""
                    : String(values[field.key])
                }
                onChange={event =>
                  setValues(current => ({
                    ...current,
                    [field.key]: event.target.value,
                  }))
                }
                placeholder="Not entered"
              />
            </label>
          ))}
        </div>
      </div>
      {hasInput ? (
        <div
          className="panel table-wrap"
          role="region"
          aria-label="Scrollable project table"
          tabIndex={0}
        >
          <table className="data-table">
            <thead>
              <tr>
                <th>Value</th>
                <th>Reference</th>
                <th>As-built</th>
                <th>Difference</th>
                <th>Review</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map(item => {
                const flagged =
                  item.percent !== null && Math.abs(item.percent) > 5;
                return (
                  <tr key={String(item.key)}>
                    <td>{item.label}</td>
                    <td className="mono">
                      {item.unit === "m²"
                        ? area(item.sanctionedValue)
                        : metric(item.sanctionedValue, item.unit)}
                    </td>
                    <td className="mono">
                      {item.unit === "m²"
                        ? area(item.asBuiltValue)
                        : metric(item.asBuiltValue, item.unit)}
                    </td>
                    <td className="mono">
                      {item.unit === "m²"
                        ? area(item.difference)
                        : metric(item.difference, item.unit)}
                    </td>
                    <td>
                      <StatusPill status={flagged ? "fail" : "pass"}>
                        {item.percent === null
                          ? "Needs info"
                          : `${item.percent.toFixed(1)} %`}
                      </StatusPill>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon={TriangleAlert}
          title="Enter an as-built value to begin"
          detail="The sanctioned values are shown only after you provide a comparison input. No construction change is inferred."
        />
      )}
    </section>
  );
}

function QueriesTab({ project }: { project: WorkspaceProject }) {
  const queries = project.queries ?? project.authorityQueries ?? [];
  return (
    <section className="workspace-tab-stack">
      <div className="workspace-tab-intro">
        <div>
          <div className="eyebrow">Authority follow-up</div>
          <h2>Queries</h2>
          <p>
            Authority questions are shown only when returned by the project API.
            Anumati does not send or receive real authority messages.
          </p>
        </div>
        <span className="pill workspace-pack-pill">
          <MessageSquare size={13} /> Simulated channel
        </span>
      </div>
      <div className="panel workspace-activity-list">
        {queries.length ? (
          queries.map((query: any, index: number) => (
            <div className="workspace-activity-item" key={query.id ?? index}>
              <div className="workspace-activity-icon">
                <MessageSquare size={15} />
              </div>
              <div>
                <strong>
                  {query.title || query.text || "Authority query"}
                </strong>
                <span>
                  {query.status || "Open"} ·{" "}
                  {query.dueOn || query.dueAt
                    ? new Date(query.dueOn || query.dueAt).toLocaleDateString()
                    : "No due date returned"}
                </span>
                <p>
                  {query.response || query.detail || "No response recorded."}
                </p>
              </div>
            </div>
          ))
        ) : (
          <EmptyState
            icon={MessageSquare}
            title="No authority queries returned"
            detail="Queries will appear here if the backend records them for this project."
          />
        )}
      </div>
    </section>
  );
}

function ActivityTab({ project }: { project: WorkspaceProject }) {
  const activity = project.activity ?? [];
  return (
    <section className="workspace-tab-stack">
      <div className="workspace-tab-intro">
        <div>
          <div className="eyebrow">Audit trail</div>
          <h2>Activity</h2>
          <p>
            Events shown here are returned by the workspace API; this page never
            invents activity entries.
          </p>
        </div>
      </div>
      <div className="panel workspace-activity-list">
        {activity.length ? (
          activity.map((event, index) => (
            <div className="workspace-activity-item" key={event.id ?? index}>
              <div className="workspace-activity-icon">
                <Clock3 size={15} />
              </div>
              <div>
                <strong>
                  {event.title || event.action || "Project updated"}
                </strong>
                <span>
                  {event.actorName || event.actor || "Workspace actor"} ·{" "}
                  {event.createdAt
                    ? new Date(event.createdAt).toLocaleString()
                    : "Time not returned"}
                </span>
                <p>
                  {event.description ||
                    event.entity ||
                    "No further event detail returned."}
                </p>
              </div>
            </div>
          ))
        ) : (
          <EmptyState
            icon={Clock3}
            title="No activity returned"
            detail="API audit events will appear here as the project changes."
          />
        )}
      </div>
    </section>
  );
}

function ReportsTab({
  project,
  isDemo,
  onLogin,
  onRefresh,
  canReview,
  restriction,
}: {
  project: WorkspaceProject;
  isDemo: boolean;
  onLogin: () => void;
  onRefresh: () => void;
  canReview: boolean;
  restriction: string;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [shareBusy, setShareBusy] = useState<string | null>(null);
  const [shareUrls, setShareUrls] = useState<Record<string, string>>({});
  const reports = project.reports ?? [];
  const generate = async () => {
    if (isDemo) {
      onLogin();
      return;
    }
    if (!canReview) {
      setMessage(restriction);
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const result = await requestJson<any>(
        `/api/v1/projects/${encodeURIComponent(project.id)}/reports`,
        { method: "POST", body: JSON.stringify({}) }
      );
      setMessage(
        result?.report?.id
          ? `Report ${result.report.id} generated.`
          : "Report generated by the API."
      );
      onRefresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not generate report."
      );
    } finally {
      setBusy(false);
    }
  };
  const approve = async (reportId: string) => {
    if (isDemo) {
      onLogin();
      return;
    }
    if (!canReview) {
      setMessage(restriction);
      return;
    }
    setShareBusy(reportId);
    try {
      await requestJson(
        `/api/v1/reports/${encodeURIComponent(reportId)}/approve`,
        { method: "POST", body: JSON.stringify({}) }
      );
      setMessage(
        "Report approved for private sharing. This is not authority approval."
      );
      onRefresh();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not approve report.");
    } finally {
      setShareBusy(null);
    }
  };
  const share = async (reportId: string) => {
    if (isDemo) {
      onLogin();
      return;
    }
    if (!canReview) {
      setMessage(restriction);
      return;
    }
    setShareBusy(reportId);
    setMessage(null);
    try {
      const result = await requestJson<{ url?: string }>(
        `/api/v1/reports/${encodeURIComponent(reportId)}/share`,
        { method: "POST", body: JSON.stringify({ expiresInDays: 7 }) }
      );
      if (result.url) {
        const token = result.url.split("/").pop();
        const url = `${window.location.origin}/r/${token}`;
        setShareUrls(current => ({ ...current, [reportId]: url }));
        await navigator.clipboard?.writeText(url);
        setMessage("Private share link created and copied.");
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not create a share link."
      );
    } finally {
      setShareBusy(null);
    }
  };
  return (
    <section className="workspace-tab-stack">
      <div className="workspace-tab-intro">
        <div>
          <div className="eyebrow">Reports</div>
          <h2>Pre-submission reports</h2>
          <p>
            Generate metadata through the reports endpoint, download the
            returned PDF, or create a private seven-day share link.
          </p>
        </div>
        <div className="workspace-form-actions">
          {message && (
            <span className="workspace-inline-message">{message}</span>
          )}
          <ActionButton
            onClick={generate}
            busy={busy}
            disabled={!canReview && !isDemo}
            icon={isDemo || !canReview ? LockKeyhole : FileText}
          >
            Generate report
          </ActionButton>
        </div>
      </div>
      {(isDemo || !canReview) && (
        <div className="workspace-readonly-callout">
          <LockKeyhole size={15} />
          <span>
            {isDemo
              ? "Reports are protected writes. Sign in to generate a report; no report success is fabricated here."
              : restriction}
          </span>
          {isDemo && (
            <button className="workspace-text-link" onClick={onLogin}>
              Sign in <ArrowUpRight size={14} />
            </button>
          )}
        </div>
      )}
      <div className="workspace-report-list">
        {reports.length ? (
          reports.map((report, index) => (
            <div
              className="panel workspace-report-card"
              key={report.id ?? index}
            >
              <div className="workspace-report-icon">
                <FileText size={18} />
              </div>
              <div>
                <strong>{report.name || `Report ${index + 1}`}</strong>
                <span className="mono">
                  {report.id || "No ID returned"} ·{" "}
                  {labelize(report.status || "generated")}
                </span>
                {report.createdAt && (
                  <span className="muted">
                    Created {new Date(report.createdAt).toLocaleString()}
                  </span>
                )}
              </div>
              <StatusPill status={report.status}>
                {labelize(report.status || "generated")}
              </StatusPill>
              <div className="workspace-report-actions">
                <Link
                  className="btn btn-quiet"
                  to={`/app/reports/${report.id}`}
                >
                  Review report
                </Link>
                {canReview && report.status !== "approved" && (
                  <button
                    className="btn"
                    disabled={Boolean(shareBusy)}
                    onClick={() => void approve(report.id)}
                  >
                    <Check size={14} />
                    Approve for sharing
                  </button>
                )}
                <a
                  className="icon-btn"
                  href={
                    isDemo
                      ? "/login"
                      : `/api/v1/reports/${encodeURIComponent(report.id)}/pdf`
                  }
                  target={isDemo ? undefined : "_blank"}
                  rel="noreferrer"
                  aria-label="Download report PDF"
                >
                  <Download size={15} />
                </a>
                <button
                  className="btn btn-quiet"
                  onClick={() => void share(report.id)}
                  disabled={Boolean(shareBusy) || (!canReview && !isDemo)}
                >
                  {shareBusy === report.id ? (
                    <Loader2 size={14} className="workspace-spin" />
                  ) : (
                    <Copy size={14} />
                  )}{" "}
                  Share
                </button>
                {shareUrls[report.id] && (
                  <button
                    className="workspace-share-url mono"
                    onClick={() =>
                      void navigator.clipboard?.writeText(shareUrls[report.id])
                    }
                  >
                    {shareUrls[report.id]}
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <EmptyState
            icon={FileText}
            title="No reports returned"
            detail="Generate a report after reviewing the latest check and document checklist."
          />
        )}
      </div>
    </section>
  );
}

function WorkspaceBody({
  project,
  tab,
  setTab,
  onRefresh,
  onLogin,
  checking,
  onRunCheck,
  permissions,
}: {
  project: WorkspaceProject;
  tab: TabKey;
  setTab: (tab: TabKey) => void;
  onRefresh: () => void;
  onLogin: () => void;
  checking: boolean;
  onRunCheck: () => void;
  permissions: ReturnType<typeof permissionState>;
}) {
  switch (tab) {
    case "drawings":
      return (
        <DrawingsTab
          project={project}
          setTab={setTab}
          isDemo={Boolean(project.isDemo)}
          onLogin={onLogin}
          onRefresh={onRefresh}
          canWrite={permissions.canWrite}
          restriction={permissions.reason}
        />
      );
    case "plan":
      return (
        <PlanTab
          project={project}
          isDemo={Boolean(project.isDemo)}
          onLogin={onLogin}
          onRefresh={onRefresh}
          canWrite={permissions.canWrite}
          restriction={permissions.reason}
        />
      );
    case "checks":
      return (
        <ChecksTab
          canReview={permissions.canReview}
          project={project}
          isDemo={Boolean(project.isDemo)}
          onLogin={onLogin}
          onRefresh={onRefresh}
          canWrite={permissions.canWrite}
          restriction={permissions.reason}
        />
      );
    case "envelope":
      return <EnvelopeTab project={project} />;
    case "documents":
      return (
        <DocumentsTab
          project={project}
          isDemo={Boolean(project.isDemo)}
          onLogin={onLogin}
          onRefresh={onRefresh}
          canWrite={permissions.canWrite}
          restriction={permissions.reason}
        />
      );
    case "revisions":
      return <RevisionsTab project={project} />;
    case "submission":
      return (
        <SubmissionTab
          project={project}
          isDemo={Boolean(project.isDemo)}
          onLogin={onLogin}
          onRefresh={onRefresh}
          canSubmit={permissions.canSubmit}
          restriction={permissions.reason}
        />
      );
    case "queries":
      return <QueriesTab project={project} />;
    case "deviation":
      return <DeviationTab project={project} />;
    case "activity":
      return <ActivityTab project={project} />;
    case "overview":
      return (
        <OverviewTab
          project={project}
          onRunCheck={onRunCheck}
          checking={checking}
          onLogin={onLogin}
          onRefresh={onRefresh}
          canWrite={permissions.canWrite}
          canReview={permissions.canReview}
          restriction={permissions.reason}
          setTab={setTab}
        />
      );
    default:
      return null;
  }
}

export default function ProjectWorkspace({
  id,
  data,
  onRefresh,
  onLogin,
}: ProjectWorkspaceProps) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const requestedTab =
    new URLSearchParams(location.search).get("tab") ??
    location.hash.replace(/^#/, "");
  const tab: TabKey = tabs.some(item => item.id === requestedTab)
    ? (requestedTab as TabKey)
    : "overview";
  const setTab = (next: TabKey) => navigate(`?tab=${next}`);
  const [checking, setChecking] = useState(false);
  const isDemo = Boolean(data?.isDemo);
  const query = useQuery({
    queryKey: ["project-workspace", id, isDemo],
    queryFn: async () =>
      asProject(await requestJson<any>(apiUrl(id, isDemo)), data),
    staleTime: 15_000,
  });
  const viewerRole = data?.user?.role ?? data?.viewer?.role ?? data?.role;
  const project = { ...((query.data ?? data) as WorkspaceProject), viewerRole };
  const permissions = permissionState(project, viewerRole);
  const refresh = () => {
    queryClient.invalidateQueries({
      queryKey: ["project-workspace", id, isDemo],
    });
    onRefresh();
  };
  const runCheck = async () => {
    if (project.isDemo) {
      onLogin();
      return;
    }
    if (!permissions.canWrite) return;
    setChecking(true);
    try {
      await requestJson(`/api/v1/projects/${encodeURIComponent(id)}/checks`, {
        method: "POST",
        body: JSON.stringify({}),
      });
      refresh();
      setTab("checks");
    } catch {
      /* ChecksTab presents detailed request errors for direct actions. */
    } finally {
      setChecking(false);
    }
  };
  const error = query.error as Error | null;
  const loading = query.isLoading;

  if (loading)
    return (
      <div className="project-workspace workspace-state">
        <Loader2 size={24} className="workspace-spin" />
        <p>Loading project workspace…</p>
      </div>
    );
  if (error && !query.data)
    return (
      <div className="project-workspace workspace-state">
        <XCircle size={24} />
        <h2>Could not load this project</h2>
        <p>{error.message}</p>
        <button className="btn btn-primary" onClick={() => query.refetch()}>
          <RefreshCw size={15} /> Try again
        </button>
      </div>
    );

  return (
    <section className="project-workspace" aria-label="Project workspace">
      <WorkspaceHeader
        project={project}
        tab={tab}
        onRunCheck={runCheck}
        checking={checking}
        onRefresh={refresh}
        refreshing={query.isFetching}
        canRunCheck={permissions.canWrite}
        restriction={permissions.reason}
      />
      <nav className="workspace-tabs" aria-label="Project sections">
        {tabs.map(({ id: tabId, label, icon: Icon }) => (
          <button
            key={tabId}
            className={`workspace-tab ${tab === tabId ? "workspace-tab-active" : ""}`}
            onClick={() => {
              setTab(tabId);
            }}
            aria-current={tab === tabId ? "page" : undefined}
          >
            <Icon size={15} /> <span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="workspace-content">
        <WorkspaceBody
          project={project}
          tab={tab}
          setTab={setTab}
          onRefresh={refresh}
          onLogin={onLogin}
          checking={checking}
          onRunCheck={runCheck}
          permissions={permissions}
        />
      </div>
    </section>
  );
}
