// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import { useState, useEffect, useRef, lazy, Suspense } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  Navigate,
  useNavigate,
  useLocation,
  useParams,
} from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Toaster, toast } from "sonner";
import {
  LayoutDashboard,
  Folder,
  ScanLine,
  FileText,
  BookOpen,
  Settings,
  ChevronDown,
  ChevronsUpDown,
  ChevronRight,
  ArrowUpRight,
  ArrowRight,
  Plus,
  Search,
  Bell,
  Command,
  X,
  CircleCheck,
  CircleAlert,
  TriangleAlert,
  Clock3,
  ArrowDownToLine,
  SlidersHorizontal,
  LayoutGrid,
  List,
  MoreHorizontal,
  Check,
  PanelLeftClose,
  PanelLeftOpen,
  HelpCircle,
  LogOut,
  Sun,
  Moon,
  Ruler,
  TrendingUp,
  Building2,
  Layers,
  ShieldCheck,
  Mail,
  LockKeyhole,
  Loader2,
  CalendarDays,
  ExternalLink,
  RefreshCw,
  Activity,
  Users,
  FileCheck2,
  CircleDot,
  Download,
  ArrowLeft,
  Maximize2,
  SquareArrowOutUpRight,
  CheckCheck,
} from "lucide-react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { motion } from "./motion/tokens";
import { api, APP_NAME, label, relativeDate } from "./lib/api";
import ErrorBoundary from "./components/ErrorBoundary";
import { RouteFrame } from "./components/AttributionCredit";
import WorkflowVideo from "./components/anumati/WorkflowVideo";
import NotFound from "./pages/NotFound";
const ProjectWorkspace = lazy(() => import("./pages/ProjectWorkspace"));
gsap.registerPlugin(useGSAP);

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link
      to="/"
      className={`brand ${light ? "brand-light" : ""}`}
      aria-label={`${APP_NAME} home`}
    >
      <svg viewBox="0 0 36 40" aria-hidden="true">
        <path d="M4 30 17 5h2l13 25M10 21h16M18 5v25" />
        <path className="brand-measure" d="M2 36h32M2 33v6m32-6v6" />
      </svg>
      <span>
        {APP_NAME}
        <small>THE PLAN-CHECK COPILOT</small>
      </span>
    </Link>
  );
}
export function Status({
  status,
  children,
}: {
  status: string;
  children?: React.ReactNode;
}) {
  const I = [
    "ready",
    "approved",
    "pass",
    "present",
    "valid",
    "complete",
  ].includes(status)
    ? CircleCheck
    : ["needs_fixes", "fail", "expired"].includes(status)
      ? CircleAlert
      : status === "warning" || status === "query"
        ? TriangleAlert
        : status === "checking"
          ? ScanLine
          : CircleDot;
  return (
    <span className={`pill status-${status}`}>
      <I size={12} />
      {children || label(status)}
    </span>
  );
}
function Loading() {
  return (
    <div className="loading-page" aria-live="polite">
      <div className="skeleton skeleton-title" />
      <div className="stats-grid">
        {[1, 2, 3, 4].map(i => (
          <div className="skeleton skeleton-kpi" key={i} />
        ))}
      </div>
      <div className="skeleton skeleton-content" />
    </div>
  );
}
function Disclaimer() {
  return (
    <div className="legal-note">
      <ShieldCheck size={15} />
      <span>
        A pre-check, not an approval. Sample rule packs must be verified against
        current notified bylaws. The authority’s decision is final.
      </span>
      <span className="mono">SAMPLE PACK v1.0</span>
    </div>
  );
}

function AppContent() {
  const qc = useQueryClient(),
    navigate = useNavigate(),
    loc = useLocation();
  const [authenticated, setAuthenticated] = useState(false),
    [authChecked, setAuthChecked] = useState(false),
    [collapsed, setCollapsed] = useState(false),
    [banner, setBanner] = useState(true),
    [command, setCommand] = useState(false),
    [notifications, setNotifications] = useState(false),
    [userMenu, setUserMenu] = useState(false),
    [units, setUnits] = useState(
      () => localStorage.getItem("anumati-units") || "m"
    ),
    [dark, setDark] = useState(
      () => localStorage.getItem("anumati-theme") === "dark"
    ),
    [newProject, setNewProject] = useState(false),
    [search, setSearch] = useState("");
  useEffect(() => {
    api("/auth/me")
      .then(r => {
        setAuthenticated(!!(r.user || r.email || r.id));
        setAuthChecked(true);
      })
      .catch(() => setAuthChecked(true));
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("anumati-theme", dark ? "dark" : "light");
  }, [dark]);
  useEffect(() => {
    localStorage.setItem("anumati-units", units);
  }, [units]);
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setCommand(v => !v);
      }
      if (e.key === "Escape") {
        setCommand(false);
        setNotifications(false);
        setUserMenu(false);
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, []);
  useEffect(() => {
    setCommand(false);
    setNotifications(false);
    setUserMenu(false);
    window.scrollTo(0, 0);
  }, [loc.pathname]);
  const {
    data: raw,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["workspace", authenticated],
    queryFn: () => api(authenticated ? "/workspace" : "/demo"),
    enabled: authChecked && !["/", "/about"].includes(loc.pathname),
  });
  const data = raw ? { ...raw, isDemo: !authenticated } : null;
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["workspace"] });
    qc.invalidateQueries({ queryKey: ["project"] });
  };
  const onLogin = () => navigate("/login");
  const canCreate =
    !data ||
    data.isDemo ||
    ["owner", "architect", "drafter"].includes(data.user?.role);
  const onNew = () =>
    authenticated ? setNewProject(true) : navigate("/login?next=new-project");
  const publicAuth = [
    "/login",
    "/signup",
    "/forgot-password",
    "/reset-password",
  ].includes(loc.pathname);
  if (publicAuth)
    return (
      <RouteFrame>
        <AuthPage
          onSuccess={() => {
            setAuthenticated(true);
            refresh();
            navigate("/app");
          }}
        />
        <Toaster position="bottom-right" richColors />
      </RouteFrame>
    );
  if (loc.pathname.startsWith("/r/"))
    return (
      <RouteFrame>
        <Routes>
          <Route path="/r/:token" element={<SharedReport />} />
        </Routes>
        <Toaster position="bottom-right" richColors />
      </RouteFrame>
    );
  if (loc.pathname === "/404")
    return (
      <RouteFrame>
        <NotFound />
      </RouteFrame>
    );
  if (loc.pathname === "/about") return <Navigate to="/" replace />;
  if (loc.pathname === "/")
    return (
      <RouteFrame>
        <Landing />
      </RouteFrame>
    );
  const nav = [
    { to: "/app", name: "Dashboard", icon: LayoutDashboard },
    {
      to: "/app/projects",
      name: "Projects",
      icon: Folder,
      count: data?.stats?.active,
    },
    { to: "/app/checks", name: "Checks", icon: ScanLine },
    { to: "/app/reports", name: "Reports", icon: FileText },
    { to: "/app/rule-packs", name: "Rule packs", icon: BookOpen },
  ];
  const section =
    loc.pathname === "/app"
      ? "Dashboard"
      : loc.pathname.includes("/projects")
        ? "Projects"
        : loc.pathname.includes("rule-packs")
          ? "Rule packs"
          : loc.pathname.includes("design-system")
            ? "Design system"
            : loc.pathname.includes("activity")
              ? "Activity"
              : loc.pathname.includes("settings")
                ? "Settings"
                : loc.pathname.includes("reports")
                  ? "Reports"
                  : "Checks";
  return (
    <RouteFrame className="route-frame--app">
      <div className={`app-layout ${collapsed ? "sidebar-collapsed" : ""}`}>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <aside className="sidebar">
        <div className="sidebar-brand">
          <Brand />
          <button
            className="icon-btn collapse-button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen size={16} />
            ) : (
              <PanelLeftClose size={16} />
            )}
          </button>
        </div>
        <button
          className="workspace-switch"
          onClick={() => navigate("/login")}
          title="Switch workspace by signing in to another demo firm"
        >
          <span className="firm-mark">
            R<span>·</span>
          </span>
          <span className="workspace-copy">
            <strong>{data?.org?.name || "Rangoli Architects"}</strong>
            <small>Demo workspace</small>
          </span>
          <ChevronsUpDown size={14} />
        </button>
        <div className="nav-label">WORKSPACE</div>
        <nav className="main-nav">
          {nav.map(n => (
            <NavLink
              key={n.to}
              to={n.to}
              aria-label={n.name}
              end={n.to === "/app"}
              className={({ isActive }) =>
                `nav-item ${isActive ? "active" : ""}`
              }
            >
              <n.icon size={19} />
              <span>{n.name}</span>
              {n.count != null && <small>{n.count}</small>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-rule" />
        <NavLink to="/app/activity" aria-label="Activity" className="nav-item">
          <Activity size={19} />
          <span>Activity</span>
        </NavLink>
        <NavLink to="/app/settings" aria-label="Settings" className="nav-item">
          <Settings size={19} />
          <span>Settings</span>
        </NavLink>
        <div className="sidebar-bottom">
          <div className="demo-plan">
            <div>
              <span className="tiny-dot" />
              Demo plan <span className="muted">· no billing</span>
            </div>
            <div className="usage-divider" />
            <small>
              {data?.checks?.length || 0} recent checks in your workspace
            </small>
          </div>
          <Link to="/" className="nav-item help-link">
            <HelpCircle size={18} />
            <span>A little guidance?</span>
            <ArrowUpRight size={15} />
          </Link>
          <button
            className="sidebar-profile"
            onClick={() => setUserMenu(!userMenu)}
          >
            <span className="avatar">
              {authenticated
                ? (data?.user?.name || "AK")
                    .split(" ")
                    .map((n: string) => n[0])
                    .slice(0, 2)
                    .join("")
                : "DV"}
            </span>
            <span>
              <strong>{data?.user?.name || "Ananya Rao"}</strong>
              <small>
                {authenticated
                  ? label(data?.user?.role || "owner")
                  : "Explore the demo"}
              </small>
            </span>
            <ChevronsUpDown size={14} />
          </button>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumbs">
            <span className="desktop-crumb">Workspace</span>
            <ChevronRight size={14} />
            <strong>{section}</strong>
          </div>
          <div className="topbar-actions">
            <button
              className="search-trigger"
              aria-label="Search workspace"
              onClick={() => setCommand(true)}
            >
              <Search size={16} />
              <span>Search anything...</span>
              <kbd>⌘ K</kbd>
            </button>
            <div className="top-divider" />
            <button
              className="unit-toggle"
              onClick={() => setUnits(units === "m" ? "ft" : "m")}
              title="Toggle project table display units"
            >
              <Ruler size={15} />
              {units}
              <ChevronDown size={12} />
            </button>
            <button
              className="icon-btn"
              onClick={() => setDark(!dark)}
              aria-label={dark ? "Use light theme" : "Use dark theme"}
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button
              className={`icon-btn notification-trigger ${notifications ? "selected" : ""}`}
              onClick={() => setNotifications(!notifications)}
              aria-label="Notifications"
            >
              <Bell size={18} />
              <i />
            </button>
            <button
              className="avatar top-avatar"
              onClick={() => setUserMenu(!userMenu)}
              aria-label="Open account menu"
            >
              {(data?.user?.name || "Demo visitor")
                .split(" ")
                .map((n: string) => n[0])
                .slice(0, 2)
                .join("")}
            </button>
          </div>
          {notifications && (
            <div className="header-popover notification-panel">
              <div className="panel-header">
                <h3>Notifications</h3>
                <span className="muted">
                  {data?.needs?.length || 0} to review
                </span>
              </div>
              {data?.needs?.slice(0, 4).map((n: any) => (
                <Link
                  to={`/app/projects/${n.projectId}`}
                  className="notification-row"
                  key={n.id}
                >
                  <CircleAlert size={16} />
                  <span>
                    <strong>{n.title}</strong>
                    <small>{n.projectName}</small>
                  </span>
                  <ChevronRight size={14} />
                </Link>
              ))}
              {!data?.needs?.length && (
                <p className="empty">You’re all caught up.</p>
              )}
            </div>
          )}
          {userMenu && (
            <div className="header-popover account-menu">
              <strong>{data?.user?.name || "Demo visitor"}</strong>
              <small>{data?.user?.email || "Sign in to make changes"}</small>
              <button onClick={() => navigate("/app/settings")}>
                <Settings size={16} />
                Account settings
              </button>
              <button
                onClick={async () => {
                  if (authenticated) {
                    await api("/auth/logout", { method: "POST" });
                    setAuthenticated(false);
                    refresh();
                    toast.success("Signed out securely");
                  } else navigate("/login");
                  setUserMenu(false);
                }}
              >
                <LogOut size={16} />
                {authenticated ? "Sign out" : "Sign in to workspace"}
              </button>
            </div>
          )}
        </header>
        {banner && (
          <div className="demo-banner">
            <span>
              <span className="demo-tag">DEMO</span>You’re in a demo workspace.
              A little room to explore, without the paperwork.
              <Link to="/app/settings?tab=data">
                Workspace data <ArrowUpRight size={12} />
              </Link>
            </span>
            <button
              className="icon-btn"
              onClick={() => setBanner(false)}
              aria-label="Dismiss demo banner"
            >
              <X size={14} />
            </button>
          </div>
        )}
        <main id="main" className="main-content">
          {isLoading || !authChecked ? (
            <Loading />
          ) : error ? (
            <div className="empty error-state">
              <CircleAlert />
              <h2>Couldn’t open your workspace</h2>
              <p>{(error as Error).message}</p>
              <button className="btn" onClick={() => refetch()}>
                <RefreshCw size={16} />
                Try again
              </button>
            </div>
          ) : data ? (
            <Routes>
              <Route
                path="/app"
                element={
                  <Dashboard
                    data={data}
                    onNew={canCreate ? onNew : undefined}
                    units={units}
                  />
                }
              />
              <Route
                path="/app/projects"
                element={
                  <Projects
                    data={data}
                    onNew={canCreate ? onNew : undefined}
                    units={units}
                  />
                }
              />
              <Route
                path="/app/projects/new"
                element={
                  <Projects
                    data={data}
                    onNew={canCreate ? onNew : undefined}
                    units={units}
                  />
                }
              />
              <Route
                path="/app/projects/:id/*"
                element={
                  <ProjectRoute
                    data={data}
                    onRefresh={refresh}
                    onLogin={onLogin}
                  />
                }
              />
              <Route path="/app/checks/*" element={<Checks data={data} />} />
              <Route
                path="/app/reports/*"
                element={<Reports data={data} onLogin={onLogin} />}
              />
              <Route
                path="/app/rule-packs/*"
                element={<RulePacks data={data} />}
              />
              <Route path="/rule-packs" element={<RulePacks data={data} />} />
              <Route
                path="/app/settings/*"
                element={
                  <SettingsPage
                    data={data}
                    dark={dark}
                    setDark={setDark}
                    units={units}
                    setUnits={setUnits}
                    onLogin={onLogin}
                  />
                }
              />
              <Route
                path="/app/activity"
                element={<ActivityPage data={data} />}
              />
              <Route path="/app/design-system" element={<DesignSystem />} />
              <Route
                path="*"
                element={
                  <div className="empty">
                    <Ruler />
                    <h1>This page is outside the plot.</h1>
                    <p>Let’s get you back to your workspace.</p>
                    <Link to="/app" className="btn btn-primary">
                      Back to dashboard
                    </Link>
                  </div>
                }
              />
            </Routes>
          ) : null}
          <Disclaimer />
        </main>
      </div>
      {command && (
        <Modal
          title="Find your next step"
          onClose={() => {
            setCommand(false);
            setSearch("");
          }}
          className="command-dialog"
        >
          <div className="command-input">
            <Search size={20} />
            <input
              autoFocus
              aria-label="Search projects, pages or actions"
              placeholder="Search projects, pages or actions..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <kbd>ESC</kbd>
          </div>
          <div className="command-results">
            <p className="eyebrow">PROJECTS</p>
            {data?.projects
              ?.filter((p: any) =>
                `${p.name} ${p.clientName}`
                  .toLowerCase()
                  .includes(search.toLowerCase())
              )
              .slice(0, 6)
              .map((p: any) => (
                <Link to={`/app/projects/${p.id}`} key={p.id}>
                  <Folder size={17} />
                  <span>
                    {p.name}
                    <small>{p.clientName}</small>
                  </span>
                  <ArrowRight size={16} />
                </Link>
              ))}
            <p className="eyebrow">QUICK ACTIONS</p>
            <button
              onClick={() => {
                setCommand(false);
                onNew();
              }}
            >
              <Plus size={17} />
              Create a new project
            </button>
            <Link to="/app/rule-packs">
              <BookOpen size={17} />
              Explore rule packs
            </Link>
          </div>
        </Modal>
      )}
      {newProject && (
        <NewProject
          onClose={() => setNewProject(false)}
          onCreated={(id: string) => {
            setNewProject(false);
            refresh();
            navigate(`/app/projects/${id}`);
          }}
        />
      )}
      <Toaster position="bottom-right" richColors />
      </div>
    </RouteFrame>
  );
}
function ProjectRoute(props: any) {
  const { id } = useParams();
  return (
    <Suspense fallback={<Loading />}>
      <ProjectWorkspace id={id!} {...props} />
    </Suspense>
  );
}

function PageTitle({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1 className="page-title">{title}</h1>
        {description && <p className="page-description">{description}</p>}
      </div>
      <div className="page-actions">{actions}</div>
    </div>
  );
}
function DimensionDivider() {
  return (
    <div className="dimension-divider">
      <i />
      <span />
      <i />
    </div>
  );
}
function Dashboard({ data, onNew, units }: any) {
  const ref = useRef<HTMLDivElement>(null);
  const projects = data.projects || [],
    needs = data.needs || [],
    checks = data.checks || [],
    s = data.stats || {};
  useGSAP(
    () => {
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        gsap.from(".entry", {
          opacity: 0,
          y: motion.distance,
          duration: motion.dur.md,
          stagger: motion.stagger,
          ease: motion.ease.enter,
        });
    },
    { scope: ref }
  );
  const first =
    projects.find((p: any) => /30.*40|indiranagar/i.test(p.name)) ||
    projects.find((p: any) => p.status === "needs_fixes") ||
    projects[0];
  return (
    <div ref={ref} className="dashboard">
      <PageTitle
        eyebrow="YOUR WORKSPACE, AT A GLANCE"
        title={`A little closer to permission.`}
        description="Here’s what’s moving — and what needs a nudge."
        actions={
          <>
            <span className="date-label">
              <CalendarDays size={15} />
              {new Date().toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </span>
            <button
              className="btn btn-primary"
              onClick={onNew}
              disabled={!onNew}
              title={
                !onNew ? "Your role cannot create projects" : "Create a project"
              }
            >
              <Plus size={17} />
              New project
            </button>
          </>
        }
      />
      <DimensionDivider />
      <div className="stats-grid entry">
        <Kpi
          title="Active projects"
          value={s.active ?? projects.length}
          icon={Folder}
          detail="Plans in progress"
          trend="Across your workspace"
        />
        <Kpi
          title="Ready to submit"
          value={s.ready ?? 0}
          icon={CircleCheck}
          detail="All checks, checked."
          tone="pass"
          trend="Your next green lights"
        />
        <Kpi
          title="Open fails"
          value={s.openFails ?? 0}
          icon={CircleAlert}
          detail="A few details to get right"
          tone="fail"
          trend="Across active projects"
        />
        <Kpi
          title="First-time-right rate"
          value={`${s.firstTimeRight ?? 0}%`}
          icon={TrendingUp}
          detail="Approved without a query"
          tone="primary"
          trend="Of decided submissions"
        />
      </div>
      <div className="dashboard-main-grid entry">
        <section className="panel needs-panel">
          <div className="panel-header">
            <div className="section-title">
              <span className="attention-dot" />
              <h2>Needs you</h2>
              <span className="count-badge">{needs.length}</span>
            </div>
            <Link to="/app/projects?view=attention" className="text-link">
              View all <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="attention-list">
            {needs.slice(0, 4).map((n: any, i: number) => {
              const I = n.type?.includes("query")
                ? Mail
                : n.type?.includes("document")
                  ? FileText
                  : n.type?.includes("report")
                    ? FileCheck2
                    : CircleAlert;
              return (
                <Link
                  className="attention-row"
                  to={`/app/projects/${n.projectId}`}
                  key={n.id}
                >
                  <div
                    className={`attention-icon ${n.type?.includes("query") ? "warning" : n.type?.includes("document") ? "warning" : n.type?.includes("report") ? "primary" : "fail"}`}
                  >
                    <I size={18} />
                  </div>
                  <div className="attention-copy">
                    <strong>{n.title}</strong>
                    <span>
                      {n.projectName} <b>·</b>{" "}
                      {n.detail || "Review the latest check"}
                    </span>
                  </div>
                  <span className={`attention-due ${i === 0 ? "fail" : ""}`}>
                    {n.due || "Review"}
                  </span>
                  <ChevronRight size={16} />
                </Link>
              );
            })}
            {!needs.length && (
              <div className="empty">
                <CircleCheck />
                <p>All caught up. Your plans are moving.</p>
              </div>
            )}
          </div>
          <div className="panel-foot">
            <ShieldCheck size={14} />
            <span>Small fixes now. Fewer surprises later.</span>
          </div>
        </section>
        <section className="panel continue-panel">
          <div className="panel-header">
            <h2>Back to the drawing board</h2>
            <span className="mono meta-label">REV {first?.revision || 1}</span>
          </div>
          <Link to={`/app/projects/${first?.id}`} className="drawing-preview">
            <MiniPlan />
            <span className="drawing-overlay-label">
              <span className="tiny-dot" />
              Rear setback · needs a look
            </span>
            <span className="drawing-open">
              <Maximize2 size={14} />
            </span>
          </Link>
          <div className="continue-bottom">
            <div>
              <strong>{first?.name || "Your next project"}</strong>
              <span>
                {first?.location || "Bengaluru"} <b>·</b> Last opened recently
              </span>
            </div>
            <Link
              to={`/app/projects/${first?.id}`}
              className="icon-btn"
              aria-label="Continue project"
            >
              <ArrowUpRight size={20} />
            </Link>
          </div>
        </section>
      </div>
      <div className="dashboard-secondary-grid entry">
        <section className="panel project-table-panel">
          <div className="panel-header">
            <div className="section-title">
              <h2>Projects on your desk</h2>
              <span className="count-badge">{projects.length}</span>
            </div>
            <Link className="text-link" to="/app/projects">
              All projects <ArrowUpRight size={14} />
            </Link>
          </div>
          <ProjectTable projects={projects.slice(0, 5)} compact units={units} />
        </section>
        <section className="panel status-panel">
          <div className="panel-header">
            <h2>The bigger picture</h2>
            <Link
              to="/app/projects"
              className="icon-btn"
              aria-label="View project statuses"
            >
              <ArrowUpRight size={17} />
            </Link>
          </div>
          <StatusChart projects={projects} />
          <div className="status-legend">
            {[
              "needs_fixes",
              "ready",
              "submitted",
              "query",
              "approved",
              "draft",
            ].map((key: string) => {
              const c = projects.filter((p: any) => p.status === key).length;
              return (
                c > 0 && (
                  <Link to={`/app/projects?status=${key}`} key={key}>
                    <span className={`legend-dot legend-${key}`} />
                    <span>{label(key)}</span>
                    <strong>{c}</strong>
                  </Link>
                )
              );
            })}
          </div>
        </section>
      </div>
      <section className="panel recent-panel entry">
        <div className="panel-header">
          <h2>Fresh off the checker</h2>
          <Link className="text-link" to="/app/checks">
            All checks <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="recent-checks">
          {checks.slice(0, 3).map((c: any) => (
            <Link
              to={`/app/projects/${c.projectId}?tab=checks`}
              className="recent-check"
              key={c.id}
            >
              <span className="check-file">
                <ScanLine size={19} />
              </span>
              <div>
                <strong>{c.projectName}</strong>
                <span>
                  Revision {c.revision} <b>·</b> {relativeDate(c.ranAt)}
                </span>
                <div className="check-numbers">
                  <span className="pass">
                    <CircleCheck size={12} />
                    {c.pass} pass
                  </span>
                  <span className="fail">
                    <CircleAlert size={12} />
                    {c.fail} fail
                  </span>
                  <span className="warning">
                    <TriangleAlert size={12} />
                    {c.warning} warning
                  </span>
                </div>
              </div>
              <ChevronRight size={15} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
function Kpi({ title, value, icon: Icon, detail, tone = "", trend }: any) {
  return (
    <section className={`kpi ${tone}`}>
      <div className="kpi-label">
        <span>{title}</span>
        <Icon size={18} />
      </div>
      <div className="kpi-figure">
        {value}
        <span className={`kpi-mini ${tone}`}>
          <span className="tiny-dot" />
          {detail}
        </span>
      </div>
      <div className="kpi-trend">{trend}</div>
    </section>
  );
}
export function MiniPlan() {
  return (
    <svg
      className="mini-plan"
      viewBox="0 0 430 210"
      role="img"
      aria-label="Illustrative sample floor plan, not a project survey; rear setback flagged in red"
    >
      <defs>
        <pattern
          id="drawing-grid"
          width="12"
          height="12"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M12 0H0V12"
            fill="none"
            stroke="var(--line)"
            strokeWidth="0.35"
          />
        </pattern>
        <pattern
          id="hatch"
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <path d="M0 0v4" stroke="var(--ink-2)" strokeWidth="0.8" />
        </pattern>
      </defs>
      <rect width="430" height="210" fill="url(#drawing-grid)" />
      <text
        x="12"
        y="201"
        fontSize="7"
        fill="var(--ink-2)"
        fontFamily="var(--font-mono)"
      >
        ILLUSTRATIVE SAMPLE · NTS
      </text>
      <g fill="none" stroke="var(--ink-2)" strokeWidth="0.7">
        <path d="M99 29h222v156H99z" strokeDasharray="5 3" />
        <path
          d="M115 43h191v125H115z"
          stroke="var(--primary)"
          strokeDasharray="4 3"
        />
        <path d="M131 39h159v119H131z" stroke="var(--ink)" strokeWidth="2.8" />
        <path
          d="M131 104h159m-82-65v65m34 0v54M131 65h77m-50 39v54"
          stroke="var(--ink)"
          strokeWidth="2"
        />
        <path d="M159 120v27h32v-27zM135 108h18v45h-18zM212 44h16v25h-16zM230 43v29h55V43M246 111h36v39h-36z" />
        <path d="M160 65v17h26V65m-10 39v17m-17-17a17 17 0 0 0 17 17M242 126h-16m16-16a16 16 0 0 0-16 16M208 80h-16m16-16a16 16 0 0 0-16 16" />
        <path
          d="M143 161h25m9 0h24m62 0h17M134 48v10m0 16v21m154-39v21"
          stroke="var(--primary)"
          strokeWidth="3"
        />
        <path d="M131 39h159" stroke="var(--fail)" strokeWidth="3" />
        <path d="M298 29h35m-17 0v10m-18 0h35" stroke="var(--fail)" />
        <path d="M99 18h222m-222-4v8m222-8v8M83 29v156m-4-156h8m-8 156h8" />
        <path d="M168 185v7h84v-7" />
        <path d="M345 152v-24m-4 6 4-6 4 6" stroke="var(--ink)" />
      </g>
      <g
        fontFamily="var(--font-mono)"
        fontSize="7"
        fill="var(--ink-2)"
        textAnchor="middle"
      >
        <text x="210" y="14">
          9.14 m
        </text>
        <text x="75" y="110" transform="rotate(-90 75 110)">
          12.19 m
        </text>
        <text x="170" y="56">
          KITCHEN
        </text>
        <text x="169" y="92">
          LIVING / DINING
        </text>
        <text x="251" y="91">
          BEDROOM 01
        </text>
        <text x="270" y="136">
          BED 02
        </text>
        <text x="199" y="140">
          LOBBY
        </text>
        <text x="210" y="202">
          9.00 m WIDE ROAD
        </text>
        <text x="345" y="163">
          N
        </text>
        <text x="353" y="37" fill="var(--fail)">
          1.15 m
        </text>
      </g>
    </svg>
  );
}
function StatusChart({ projects }: any) {
  const keys = [
    "needs_fixes",
    "ready",
    "submitted",
    "query",
    "approved",
    "draft",
    "checking",
  ];
  const colors = [
    "var(--fail)",
    "var(--pass)",
    "var(--primary)",
    "var(--warn)",
    "var(--needs)",
    "var(--line)",
    "var(--ink-2)",
  ];
  let offset = 0;
  return (
    <div className="status-chart">
      <svg
        viewBox="0 0 160 160"
        role="img"
        aria-label={`${projects.length} projects by status`}
      >
        <circle
          cx="80"
          cy="80"
          r="59"
          fill="none"
          stroke="var(--line)"
          strokeWidth="16"
        />
        {keys.map((key, i) => {
          const count = projects.filter((p: any) => p.status === key).length;
          const len = (count / Math.max(projects.length, 1)) * 370.7;
          const el = (
            <circle
              key={key}
              cx="80"
              cy="80"
              r="59"
              fill="none"
              stroke={colors[i]}
              strokeWidth="16"
              strokeDasharray={`${Math.max(0, len - 3)} ${370.7 - Math.max(0, len - 3)}`}
              strokeDashoffset={-offset}
              transform="rotate(-90 80 80)"
            />
          );
          offset += len;
          return el;
        })}
      </svg>
      <div>
        <strong>{projects.length}</strong>
        <span>total projects</span>
      </div>
    </div>
  );
}
function ProjectTable({ projects, compact = false, units = "m" }: any) {
  return (
    <div className="table-wrap">
      <table className={`data-table ${compact ? "compact" : ""}`}>
        <thead>
          <tr>
            <th scope="col">Project</th>
            {!compact && <th scope="col">Client</th>}
            <th scope="col">Status</th>
            <th scope="col" className="number">
              Plot area
            </th>
            <th scope="col">Lead</th>
            <th aria-label="Open project" />
          </tr>
        </thead>
        <tbody>
          {projects.map((p: any, i: number) => (
            <tr key={p.id}>
              <td>
                <Link className="project-name" to={`/app/projects/${p.id}`}>
                  <span className={`plan-icon plan-icon-${i % 3}`}>
                    <Building2 size={18} />
                  </span>
                  <span>
                    <strong>{p.name}</strong>
                    <small>
                      {p.location || "Bengaluru"} <b>·</b> Rev {p.revision || 1}
                    </small>
                  </span>
                </Link>
              </td>
              {!compact && <td>{p.clientName}</td>}
              <td>
                <Status status={p.status} />
              </td>
              <td className="number mono">
                {units === "m"
                  ? Number(p.plotArea || 0).toFixed(1)
                  : Math.round(
                      Number(p.plotArea || 0) * 10.7639
                    ).toLocaleString()}{" "}
                <span className="muted">{units === "m" ? "m²" : "sq ft"}</span>
              </td>
              <td>
                <span
                  className={`avatar avatar-small avatar-${i % 3}`}
                  title={p.lead || "Ananya Rao"}
                >
                  {(p.lead || "Ananya Rao")
                    .split(" ")
                    .map((s: string) => s[0])
                    .slice(0, 2)
                    .join("")}
                </span>
              </td>
              <td>
                <Link
                  to={`/app/projects/${p.id}`}
                  className="icon-btn"
                  aria-label={`Open ${p.name}`}
                >
                  <ChevronRight size={16} />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!projects.length && (
        <div className="empty">
          <Folder />
          <h3>No projects match</h3>
          <p>Try a different name or clear your filters.</p>
        </div>
      )}
    </div>
  );
}
function Projects({ data, onNew, units }: any) {
  const loc = useLocation();
  const [search, setSearch] = useState(""),
    [status, setStatus] = useState(
      new URLSearchParams(loc.search).get("status") || "all"
    ),
    [view, setView] = useState("table");
  const projects = (data.projects || []).filter(
    (p: any) =>
      (status === "all" || p.status === status) &&
      `${p.name} ${p.clientName} ${p.location}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );
  const exportCsv = () => {
    const cell = (v: any) =>
      `"${String(v ?? "")
        .replace(/^[=+@-]/, "'")
        .replaceAll('"', '""')}"`;
    const csv = [
      "Project,Client,Status,Plot area (m²)",
      ...projects.map((p: any) =>
        [p.name, p.clientName, label(p.status), p.plotArea].map(cell).join(",")
      ),
    ].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "anumati-projects.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Project list exported");
  };
  return (
    <>
      <PageTitle
        eyebrow="THE WORK IN PROGRESS"
        title="Your projects"
        description="From the first drawing to the final decision. Every detail, in one place."
        actions={
          <>
            <button className="btn" onClick={exportCsv}>
              <Download size={16} />
              Export
            </button>
            <button
              className="btn btn-primary"
              onClick={onNew}
              disabled={!onNew}
              title={
                !onNew ? "Your role cannot create projects" : "Create a project"
              }
            >
              <Plus size={17} />
              New project
            </button>
          </>
        }
      />
      <DimensionDivider />
      <div className="filter-bar">
        <div className="search-field">
          <Search size={17} />
          <input
            placeholder="Search projects or clients..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          className="filter-select"
          value={status}
          onChange={e => setStatus(e.target.value)}
          aria-label="Filter by project status"
        >
          <option value="all">All statuses</option>
          {Object.entries({
            draft: 1,
            needs_fixes: 1,
            ready: 1,
            submitted: 1,
            query: 1,
            approved: 1,
            checking: 1,
          }).map(([key]) => (
            <option key={key} value={key}>
              {label(key)}
            </option>
          ))}
        </select>
        <span className="muted result-count">{projects.length} projects</span>
        <div className="view-toggle">
          <button
            className={view === "table" ? "selected" : ""}
            onClick={() => setView("table")}
            aria-label="Table view"
          >
            <List size={17} />
          </button>
          <button
            className={view === "board" ? "selected" : ""}
            onClick={() => setView("board")}
            aria-label="Board view"
          >
            <LayoutGrid size={17} />
          </button>
        </div>
      </div>
      {view === "table" ? (
        <section className="panel">
          <ProjectTable projects={projects} units={units} />
        </section>
      ) : (
        <div className="project-board">
          {[
            "draft",
            "needs_fixes",
            "ready",
            "submitted",
            "query",
            "approved",
          ].map(key => (
            <section className="board-column" key={key}>
              <h3>
                <Status status={key} />
                <span>
                  {projects.filter((p: any) => p.status === key).length}
                </span>
              </h3>
              {projects
                .filter((p: any) => p.status === key)
                .map((p: any) => (
                  <Link
                    to={`/app/projects/${p.id}`}
                    className="board-card"
                    key={p.id}
                  >
                    <span className="mono muted">REV {p.revision || 1}</span>
                    <h3>{p.name}</h3>
                    <p>{p.clientName}</p>
                    <div>
                      <span>{p.plotArea} m²</span>
                      <ArrowUpRight size={16} />
                    </div>
                  </Link>
                ))}
            </section>
          ))}
        </div>
      )}
    </>
  );
}
function Checks({ data }: any) {
  const [filter, setFilter] = useState("all");
  const checks = (data.checks || []).filter(
    (c: any) =>
      filter === "all" || (filter === "fails" ? c.fail > 0 : c.fail === 0)
  );
  return (
    <>
      <PageTitle
        eyebrow="EVERY MILLIMETRE MATTERS"
        title="Plan checks"
        description="Deterministic checks. Clear clauses. A precise next step."
      />
      <DimensionDivider />
      <div className="filter-bar">
        <div className="segmented">
          {[
            ["all", "All checks"],
            ["fails", "With fails"],
            ["clear", "No fails"],
          ].map(([v, l]) => (
            <button
              className={filter === v ? "selected" : ""}
              key={v}
              onClick={() => setFilter(v)}
            >
              {l}
            </button>
          ))}
        </div>
        <span className="muted">Sample pack v1.0 · illustrative values</span>
      </div>
      <section className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Project / revision</th>
                <th scope="col">Outcome</th>
                <th scope="col" className="number">
                  Pass
                </th>
                <th scope="col" className="number">
                  Fail
                </th>
                <th scope="col" className="number">
                  Warnings
                </th>
                <th scope="col">Checked</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {checks.map((c: any) => (
                <tr key={c.id}>
                  <td>
                    <Link
                      className="project-name"
                      to={`/app/projects/${c.projectId}?tab=checks`}
                    >
                      <ScanLine size={19} />
                      <span>
                        <strong>{c.projectName}</strong>
                        <small>Revision {c.revision} · Sample v1.0</small>
                      </span>
                    </Link>
                  </td>
                  <td>
                    <Status status={c.fail ? "needs_fixes" : "pass"} />
                  </td>
                  <td className="number pass">{c.pass}</td>
                  <td className="number fail">{c.fail}</td>
                  <td className="number warning">{c.warning}</td>
                  <td className="muted">{relativeDate(c.ranAt)}</td>
                  <td>
                    <Link
                      to={`/app/projects/${c.projectId}?tab=checks`}
                      className="icon-btn"
                      aria-label="Open check"
                    >
                      <ArrowUpRight size={16} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
function Reports({ data, onLogin }: any) {
  const reportId = useLocation().pathname.split("/")[3];
  const reports = data.reports || [];
  const selected = reports.find((r: any) => r.id === reportId);
  if (selected)
    return <ReportDetail report={selected} data={data} onLogin={onLogin} />;
  return (
    <>
      <PageTitle
        eyebrow="A CLEARER PICTURE, SHARED"
        title="Reports"
        description="Pre-submission reports for your team and your clients. Always a pre-check, never an approval."
      />
      <DimensionDivider />
      <div className="report-grid">
        {reports.map((r: any) => (
          <Link
            to={`/app/reports/${r.id}`}
            className="panel report-card"
            key={r.id}
          >
            <div className="report-paper">
              <div className="report-paper-brand">
                {APP_NAME}
                <Ruler size={18} />
              </div>
              <span className="eyebrow">PRE-SUBMISSION CHECK</span>
              <h3>{r.projectName}</h3>
              <div className="report-lines">
                <i />
                <i />
                <i />
              </div>
              <MiniPlan />
              <Status status={r.status} />
            </div>
            <div className="report-card-bottom">
              <div>
                <strong>{r.projectName}</strong>
                <small>
                  Revision {r.revision} · Sample pack v{r.packVersion}
                </small>
              </div>
              <ArrowUpRight size={18} />
            </div>
          </Link>
        ))}
      </div>
      {!reports.length && (
        <div className="panel empty">
          <FileText />
          <h3>A report starts with a check.</h3>
          <p>Open a project and run its plan check to prepare your report.</p>
          <Link to="/app/projects" className="btn btn-primary">
            View projects
          </Link>
        </div>
      )}
    </>
  );
}
function ReportDetail({ report, data, onLogin }: any) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(""),
    [share, setShare] = useState("");
  const {
    data: project,
    error,
    isLoading,
  } = useQuery({
    queryKey: ["report-project", report.id, data.isDemo],
    queryFn: () =>
      api(`${data.isDemo ? "/demo" : ""}/projects/${report.projectId}`),
  });
  const canReview = ["owner", "architect", "reviewer"].includes(
    data.user?.role
  );
  async function act(action: string) {
    if (data.isDemo) {
      onLogin();
      return;
    }
    setBusy(action);
    try {
      const r = await api(`/reports/${report.id}/${action}`, {
        method: "POST",
        body: JSON.stringify(action === "share" ? { expiresInDays: 7 } : {}),
      });
      if (action === "share") {
        const token = (r.url || r.shareUrl || "").split("/").pop();
        setShare(`${window.location.origin}/r/${token}`);
        toast.success("Private link created. Expires in 7 days.");
      } else {
        toast.success(
          action === "revoke"
            ? "Existing report links revoked"
            : "Report approved for sharing"
        );
        qc.invalidateQueries({ queryKey: ["workspace"] });
      }
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy("");
    }
  }
  return (
    <>
      <Link to="/app/reports" className="back-link report-back">
        <ArrowLeft size={14} />
        All reports
      </Link>
      <PageTitle
        eyebrow="PRE-SUBMISSION REPORT"
        title={report.projectName}
        description={`Revision ${report.revision} · Sample pack v${report.packVersion} · ${data.org.name}`}
        actions={
          <>
            <Status status={report.status} />
            <button
              className="btn"
              onClick={() =>
                data.isDemo
                  ? onLogin()
                  : window.open(
                      `/api/v1/reports/${report.id}/pdf`,
                      "_blank",
                      "noopener"
                    )
              }
            >
              <Download size={16} />
              Download PDF
            </button>
            {(data.isDemo || canReview) && report.status !== "approved" && (
              <button
                className="btn"
                disabled={!!busy}
                onClick={() => act("approve")}
              >
                <Check size={16} />
                Approve report
              </button>
            )}
            {(data.isDemo || canReview) && (
              <button
                className="btn btn-primary"
                disabled={!!busy}
                onClick={() => act("share")}
              >
                <SquareArrowOutUpRight size={16} />
                Share private link
              </button>
            )}
            {!data.isDemo && canReview && report.status === "approved" && (
              <button
                className="btn"
                disabled={!!busy}
                onClick={() => {
                  if (
                    window.confirm(
                      "Revoke every existing private link for this report?"
                    )
                  )
                    void act("revoke");
                }}
              >
                <LockKeyhole size={16} />
                Revoke links
              </button>
            )}
          </>
        }
      />
      <DimensionDivider />
      {share && (
        <div className="sample-notice">
          <LockKeyhole size={17} />
          <div>
            <strong>Private report link · expires in 7 days</strong>
            <a
              className="text-link"
              href={share}
              target="_blank"
              rel="noreferrer"
            >
              {share} <ExternalLink size={14} />
            </a>
          </div>
          <button
            className="btn"
            onClick={() => {
              navigator.clipboard.writeText(share);
              toast.success("Link copied");
            }}
          >
            Copy link
          </button>
        </div>
      )}
      <div className="sample-notice">
        <ShieldCheck size={18} />
        <p>
          Illustrative values for the demo. Verify against current notified
          bylaws. This is a pre-check, not an approval. The authority’s decision
          is final.
        </p>
      </div>
      {isLoading ? (
        <Loading />
      ) : error ? (
        <div className="empty">
          <p>Unable to load report context.</p>
        </div>
      ) : (
        <div className="report-detail-grid">
          <section className="panel">
            <div className="panel-header">
              <h2>Plan reference</h2>
              <span className="mono">SCHEMATIC · NTS</span>
            </div>
            <MiniPlan />
            <div className="report-detail-summary">
              <h2>Application summary</h2>
              <dl className="detail-list">
                <div>
                  <dt>Client</dt>
                  <dd>{project?.clientName}</dd>
                </div>
                <div>
                  <dt>Site</dt>
                  <dd>{project?.location}</dd>
                </div>
                <div>
                  <dt>Plot area</dt>
                  <dd className="mono">
                    {Number(project?.plan?.plotArea || 0).toFixed(2)} m²
                  </dd>
                </div>
                <div>
                  <dt>Rule pack</dt>
                  <dd className="mono">Sample v{report.packVersion}</dd>
                </div>
              </dl>
              <Link
                className="text-link"
                to={`/app/projects/${report.projectId}?tab=checks`}
              >
                Review report findings in project <ArrowUpRight size={15} />
              </Link>
            </div>
          </section>
          <section className="panel">
            <div className="panel-header">
              <h2>Document checklist</h2>
              <FileCheck2 size={17} />
            </div>
            {project?.documents?.map((doc: any) => (
              <div className="report-document-row" key={doc.id}>
                <FileText size={17} />
                <span>{doc.name}</span>
                <Status status={doc.status} />
              </div>
            ))}
          </section>
        </div>
      )}
    </>
  );
}
function RulePacks({ data }: any) {
  const [q, setQ] = useState(""),
    [selected, setSelected] = useState<any>(null);
  const packs = data.rulePacks || [];
  return (
    <>
      <PageTitle
        eyebrow="KNOW THE RULES YOU’RE CHECKING"
        title="Rule packs"
        description="Versioned rules, referenced clauses and transparent limits. No black boxes."
      />
      <DimensionDivider />
      <div className="sample-notice">
        <BookOpen size={18} />
        <div>
          <strong>Sample packs. Real clarity.</strong>
          <p>
            Illustrative values for the demo. Verify against the current
            notified bylaws before relying on them.
          </p>
        </div>
        <span className="pill">Sample</span>
      </div>
      <div className="filter-bar">
        <div className="search-field">
          <Search size={16} />
          <input
            placeholder="Find a jurisdiction or rule pack..."
            value={q}
            onChange={e => setQ(e.target.value)}
          />
        </div>
        <span className="muted">Read-only for firm members</span>
      </div>
      <div className="rule-pack-grid">
        {packs
          .filter((p: any) =>
            `${p.name} ${p.jurisdiction}`
              .toLowerCase()
              .includes(q.toLowerCase())
          )
          .map((p: any) => (
            <button
              className="panel rule-pack-card"
              key={p.id}
              onClick={() => setSelected(p)}
            >
              <div className="rule-pack-icon">
                <BookOpen size={24} />
                <span className="pill">Sample</span>
              </div>
              <h2>{p.name || p.jurisdiction}</h2>
              <p>Residential · New building</p>
              <div className="rule-pack-meta">
                <span className="mono">v{p.version || "1.0"}</span>
                <span>{p.ruleCount || 7} deterministic rules</span>
                <ArrowUpRight size={18} />
              </div>
            </button>
          ))}
      </div>
      {selected && (
        <Modal
          title={selected.name || "Rule pack"}
          onClose={() => setSelected(null)}
        >
          <div className="sample-notice">
            <ShieldCheck size={18} />
            <p>
              Sample v{selected.version || "1.0"}. Not a notified bylaw. The
              authority’s decision is final.
            </p>
          </div>
          <p>
            Residential new-building checks cover FAR, coverage, setbacks,
            height, parking and rainwater harvesting. Each finding records the
            sample clause and the pack version.
          </p>
          <dl className="detail-list">
            <div>
              <dt>Jurisdiction</dt>
              <dd>{selected.jurisdiction || selected.name}</dd>
            </div>
            <div>
              <dt>Version</dt>
              <dd className="mono">{selected.version || "1.0"}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>Sample · Read-only</dd>
            </div>
            <div>
              <dt>Effective from</dt>
              <dd>
                {selected.effectiveFrom
                  ? new Date(selected.effectiveFrom).toLocaleDateString()
                  : "Illustrative demo pack"}
              </dd>
            </div>
          </dl>
          <button className="btn btn-primary" onClick={() => setSelected(null)}>
            Understood
          </button>
        </Modal>
      )}
    </>
  );
}
function ActivityPage({ data }: any) {
  return (
    <>
      <PageTitle
        eyebrow="THE PAPER TRAIL, WITHOUT THE PAPER"
        title="Workspace activity"
        description="A shared record of the work that moves each project forward."
      />
      <DimensionDivider />
      <section className="panel activity-list">
        {data.activity?.map((a: any) => (
          <div className="activity-row" key={a.id}>
            <span className="activity-icon">
              <Activity size={17} />
            </span>
            <div>
              <strong>{a.title}</strong>
              <p>{a.detail}</p>
            </div>
            <time>{relativeDate(a.createdAt)}</time>
          </div>
        ))}
        {!data.activity?.length && (
          <div className="empty">
            <Activity />
            <p>No activity yet. Create your first project to begin.</p>
          </div>
        )}
      </section>
    </>
  );
}
function SettingsPage({ data, dark, setDark, units, setUnits, onLogin }: any) {
  const [tab, setTab] = useState(
    new URLSearchParams(window.location.search).get("tab") || "firm"
  );
  return (
    <>
      <PageTitle
        eyebrow="MAKE ROOM FOR YOUR WAY OF WORKING"
        title="Workspace settings"
        description="Your firm, your preferences, your drafting table."
      />
      <DimensionDivider />
      <div className="settings-layout">
        <nav className="settings-nav">
          {[
            ["firm", "Firm details"],
            ["preferences", "Preferences"],
            ["team", "Team & permissions"],
            ["integrations", "Integrations"],
            ["data", "Workspace data"],
            ["account", "Your account"],
          ].map(([v, l]) => (
            <button
              key={v}
              className={tab === v ? "active" : ""}
              onClick={() => setTab(v)}
            >
              {l}
              <ChevronRight size={14} />
            </button>
          ))}
        </nav>
        <section className="panel settings-panel">
          {tab === "firm" ? (
            <>
              <h2>Firm details</h2>
              <p className="muted">The practice behind every plan.</p>
              <div className="firm-logo-large">
                R<span>·</span>
              </div>
              <label className="field">
                Firm name
                <input value={data.org.name} readOnly />
              </label>
              <label className="field">
                Default jurisdiction
                <input
                  value={data.org.jurisdiction || "Not specified"}
                  readOnly
                />
              </label>
              <p className="helper">
                Read-only firm profile. Owner profile editing is not exposed in
                this build.
              </p>
              {data.isDemo && (
                <button className="btn btn-primary" onClick={onLogin}>
                  Sign in to your workspace <ArrowRight size={16} />
                </button>
              )}
            </>
          ) : tab === "preferences" ? (
            <>
              <h2>Your drafting preferences</h2>
              <div className="setting-row">
                <div>
                  <strong>Appearance</strong>
                  <p>Choose the paper that’s easier on your eyes.</p>
                </div>
                <div className="segmented">
                  <button
                    onClick={() => setDark(false)}
                    className={!dark ? "selected" : ""}
                  >
                    <Sun size={16} />
                    Light
                  </button>
                  <button
                    onClick={() => setDark(true)}
                    className={dark ? "selected" : ""}
                  >
                    <Moon size={16} />
                    Dark
                  </button>
                </div>
              </div>
              <div className="setting-row">
                <div>
                  <strong>Display units</strong>
                  <p>Geometry is stored in integer millimetres.</p>
                </div>
                <select
                  className="filter-select"
                  value={units}
                  onChange={e => setUnits(e.target.value)}
                >
                  <option value="m">Metres (m)</option>
                  <option value="ft">Feet (ft)</option>
                </select>
              </div>
              <Link className="text-link" to="/app/design-system">
                Explore the design system <ArrowUpRight size={15} />
              </Link>
            </>
          ) : tab === "team" ? (
            <>
              <h2>Role reference</h2>
              <p className="muted">
                Server-enforced roles protect your workspace.
              </p>
              {["Owner", "Architect", "Drafter", "Reviewer"].map((role, i) => (
                <div className="setting-row" key={role}>
                  <span className={`avatar avatar-${i % 3}`}>
                    {role.slice(0, 2)}
                  </span>
                  <div className="flex-1">
                    <strong>{role}</strong>
                    <p>
                      {role === "Drafter"
                        ? "Create projects and run checks"
                        : role === "Reviewer"
                          ? "Review findings and approve reports"
                          : "Manage projects and plan checks"}
                    </p>
                  </div>
                  <Status status="pass">{role}</Status>
                </div>
              ))}
            </>
          ) : tab === "integrations" ? (
            <>
              <h2>Connected, without sending.</h2>
              <p className="muted">
                These demo channels never contact an authority or send a real
                message.
              </p>
              {["Authority portal", "e-Khata lookup", "Email", "WhatsApp"].map(
                name => (
                  <div className="setting-row" key={name}>
                    <Building2 size={20} />
                    <div className="flex-1">
                      <strong>{name}</strong>
                      <p>Not connected. No external service is contacted.</p>
                    </div>
                    <span className="pill">Simulated</span>
                  </div>
                )
              )}
            </>
          ) : tab === "data" ? (
            <>
              <h2>Your workspace data</h2>
              <p className="muted">
                Projects, checks and findings are stored in the Manus-managed
                database.
              </p>
              <div className="setting-row">
                <div>
                  <strong>Demo workspace</strong>
                  <p>{data.projects.length} projects · Demo plan, no billing</p>
                </div>
                <span className="pill">Seeded</span>
              </div>
              <div className="sample-notice">
                <ShieldCheck size={19} />
                <p>
                  Reset is not exposed in this build. Your changes are preserved
                  across sessions; no records are silently overwritten.
                </p>
              </div>
              <button
                className="btn"
                onClick={() => {
                  const a = document.createElement("a");
                  a.href = URL.createObjectURL(
                    new Blob(
                      [
                        JSON.stringify(
                          { organization: data.org, projects: data.projects },
                          null,
                          2
                        ),
                      ],
                      { type: "application/json" }
                    )
                  );
                  a.download = "anumati-workspace-export.json";
                  a.click();
                  URL.revokeObjectURL(a.href);
                  toast.success("Workspace snapshot exported");
                }}
              >
                <Download size={16} />
                Export workspace snapshot
              </button>
            </>
          ) : (
            <>
              <h2>Your account</h2>
              <label className="field">
                Name
                <input readOnly value={data.user?.name || "Demo visitor"} />
              </label>
              <label className="field">
                Email
                <input
                  readOnly
                  value={data.user?.email || "Sign in to view account"}
                />
              </label>
              <div className="sample-notice">
                <LockKeyhole size={18} />
                <p>
                  Your password is hashed. Sessions are stored securely and
                  expire after 14 days.
                </p>
              </div>
              <button className="btn" onClick={onLogin}>
                Go to sign in <ArrowRight size={16} />
              </button>
            </>
          )}
        </section>
      </div>
    </>
  );
}
function DesignSystem() {
  return (
    <>
      <PageTitle
        eyebrow="A PRECISE, SHARED LANGUAGE"
        title="The drafting table"
        description="The colours, type and components behind a clearer plan check."
      />
      <DimensionDivider />
      <section className="panel design-section">
        <h2>Paper, graphite and a checker’s pen</h2>
        <div className="swatch-grid">
          {[
            "paper",
            "surface",
            "surface-2",
            "line",
            "ink",
            "ink-2",
            "primary",
            "primary-wash",
            "pass",
            "warn",
            "fail",
            "needs",
          ].map(t => (
            <div key={t}>
              <span className="swatch" style={{ background: `var(--${t})` }} />
              <code>--{t}</code>
            </div>
          ))}
        </div>
      </section>
      <section className="panel design-section">
        <h2>Type with purpose</h2>
        <h1 className="page-title">Archivo for the work.</h1>
        <p>Clear language for complex plans. Body · 15 / 24</p>
        <p className="mono">Clause 4.2 · 1.15 m / 1.50 m · IBM Plex Mono</p>
      </section>
      <section className="panel design-section">
        <h2>A word with every status</h2>
        <div className="component-row">
          {["pass", "fail", "warning", "needs_info", "ready", "draft"].map(
            s => (
              <Status status={s} key={s} />
            )
          )}
        </div>
        <div className="component-row">
          <button
            className="btn btn-primary"
            onClick={() => toast.success("A precise next step.")}
          >
            <Plus size={16} />
            Primary action
          </button>
          <button
            className="btn"
            onClick={() => toast("A quiet secondary action.")}
          >
            Secondary action
          </button>
          <button className="btn" disabled title="Disabled example">
            Unavailable
          </button>
        </div>
      </section>
      <section className="panel design-section">
        <h2>Dimension-line signature</h2>
        <DimensionDivider />
        <MiniPlan />
      </section>
    </>
  );
}
export function Modal({ title, onClose, children, className = "" }: any) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement;
    const handle = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const items = ref.current?.querySelectorAll<HTMLElement>(
          "button,input,select,textarea,a[href]"
        );
        if (!items?.length) return;
        const first = items[0],
          last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handle);
    document.body.style.overflow = "hidden";
    ref.current?.querySelector<HTMLElement>("input,button")?.focus();
    return () => {
      document.removeEventListener("keydown", handle);
      document.body.style.overflow = "";
      prev?.focus();
    };
  }, []);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={ref}
        className={`modal ${className}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="modal-header">
          <h2>{title}</h2>
          <button
            className="icon-btn"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={20} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
function NewProject({ onClose, onCreated }: any) {
  const [form, setForm] = useState({
      name: "",
      clientName: "",
      location: "Bengaluru",
      plotArea: 111.48,
      roadWidth: 9,
      use: "residential",
      jurisdiction: "Bengaluru",
    }),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await api("/projects", {
        method: "POST",
        body: JSON.stringify(form),
      });
      toast.success("Project created. Your drafting table is ready.");
      onCreated(r.id || r.project?.id);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal title="Make room for a new project" onClose={onClose}>
      <p className="muted">
        Start with the site. You can add drawings and refine the details later.
      </p>
      <form onSubmit={submit} className="project-form">
        <label className="field">
          Project name
          <input
            required
            minLength={3}
            maxLength={160}
            autoFocus
            placeholder="e.g. The courtyard house"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
          />
        </label>
        <label className="field">
          Client name
          <input
            required
            maxLength={120}
            placeholder="e.g. Kavitha Rao"
            value={form.clientName}
            onChange={e => setForm({ ...form, clientName: e.target.value })}
          />
        </label>
        <div className="form-grid">
          <label className="field">
            Jurisdiction
            <select
              value={form.jurisdiction}
              onChange={e =>
                setForm({
                  ...form,
                  jurisdiction: e.target.value,
                  location: e.target.value,
                })
              }
            >
              <option>Bengaluru</option>
              <option>Mysuru</option>
              <option>Hassan</option>
            </select>
          </label>
          <label className="field">
            Application type
            <select>
              <option>Residential · New building</option>
            </select>
          </label>
          <label className="field">
            Plot area (m²)
            <input
              type="number"
              required
              min="20"
              step="0.01"
              value={form.plotArea}
              onChange={e =>
                setForm({ ...form, plotArea: Number(e.target.value) })
              }
            />
          </label>
          <label className="field">
            Road width (m)
            <input
              required
              type="number"
              min="1"
              step="0.1"
              value={form.roadWidth}
              onChange={e =>
                setForm({ ...form, roadWidth: Number(e.target.value) })
              }
            />
          </label>
        </div>
        <div className="sample-notice">
          <BookOpen size={18} />
          <p>
            Pinned to Sample pack v1.0. Illustrative rules, not notified bylaws.
          </p>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? <Loader2 className="spin" size={16} /> : <Plus size={16} />}
            Create project
          </button>
        </div>
      </form>
    </Modal>
  );
}
function AuthPage({ onSuccess }: any) {
  const loc = useLocation(),
    signup = loc.pathname === "/signup",
    forgot = loc.pathname === "/forgot-password",
    reset = loc.pathname === "/reset-password";
  const [resetLink, setResetLink] = useState("");
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [name, setName] = useState(""),
    [firm, setFirm] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await api(
        signup
          ? "/auth/signup"
          : forgot
            ? "/auth/forgot-password"
            : reset
              ? "/auth/reset-password"
              : "/auth/login",
        {
          method: "POST",
          body: JSON.stringify({
            email,
            password,
            name,
            organizationName: firm,
            jurisdiction: "Bengaluru",
            token: new URLSearchParams(loc.search).get("token"),
          }),
        }
      );
      if (forgot) {
        setSent(true);
        setResetLink(result.demoResetUrl || result.resetUrl || "");
        toast.success("Reset request processed.");
      } else if (reset) {
        toast.success("Password updated. Sign in with your new password.");
        window.location.assign("/login");
      } else {
        toast.success("Your workspace is ready.");
        onSuccess();
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <div className="auth-main">
        <Brand />
        <Link to="/" className="back-link">
          <ArrowLeft size={15} />
          Back to the landing page
        </Link>
        <div className="auth-form-wrap">
          <span className="eyebrow">A CLEARER PATH TO PERMISSION</span>
          <h1>
            {signup
              ? "A home for your next plan."
              : reset
                ? "A fresh start, securely."
                : forgot
                  ? "Let’s get you back in."
                  : "Good plans start here."}
          </h1>
          <p className="muted">
            {signup
              ? "Create your firm’s workspace. No billing, no API keys."
              : reset
                ? "Choose a password with at least 8 characters, a letter and a number."
                : forgot
                  ? "Enter your workspace email to request a password reset."
                  : "Sign in to your drafting table."}
          </p>
          <form onSubmit={submit}>
            {signup && (
              <>
                <label className="field">
                  Your name
                  <input
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                  />
                </label>
                <label className="field">
                  Firm name
                  <input
                    required
                    value={firm}
                    onChange={e => setFirm(e.target.value)}
                  />
                </label>
              </>
            )}
            {!reset && (
              <label className="field">
                Email address
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  placeholder="you@yourpractice.in"
                  onChange={e => setEmail(e.target.value)}
                />
              </label>
            )}
            {!forgot && (
              <label className="field">
                Password
                <input
                  type="password"
                  autoComplete={
                    signup || reset ? "new-password" : "current-password"
                  }
                  minLength={8}
                  required
                  value={password}
                  placeholder="Your password"
                  onChange={e => setPassword(e.target.value)}
                />
              </label>
            )}
            {!signup && !forgot && !reset && (
              <Link className="text-link forgot-link" to="/forgot-password">
                Forgot password?
              </Link>
            )}
            {error && (
              <p className="form-error" role="alert">
                <CircleAlert size={16} />
                {error}
              </p>
            )}
            <button className="btn btn-primary auth-submit" disabled={busy}>
              {busy ? (
                <Loader2 className="spin" size={18} />
              ) : (
                <>
                  {signup
                    ? "Create workspace"
                    : reset
                      ? "Update password"
                      : forgot
                        ? "Request reset"
                        : "Sign in"}
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>
          {sent && (
            <div className="sample-notice">
              <Mail size={18} />
              <div>
                <strong>Reset request received</strong>
                <p>
                  If the account exists, its reset request has been recorded. No
                  real email is sent in this demo.
                </p>
                {resetLink && (
                  <Link className="text-link" to={resetLink}>
                    Demo mode: this link would be emailed{" "}
                    <ArrowUpRight size={14} />
                  </Link>
                )}
              </div>
            </div>
          )}
          {!signup && !forgot && !reset && (
            <>
              <div className="auth-or">
                <span />
                Or, take a look around
                <span />
              </div>
              <h3>Try a demo account</h3>
              <p className="helper">
                Choose a role. We’ll fill in the details.
              </p>
              <div className="demo-account-chips">
                {["owner", "architect", "drafter", "reviewer"].map(role => (
                  <button
                    key={role}
                    onClick={() => {
                      setEmail(`${role}@rangoli.demo`);
                      setPassword("Demo@12345");
                      setError("");
                    }}
                  >
                    {role.charAt(0).toUpperCase() + role.slice(1)}
                    <ArrowUpRight size={12} />
                  </button>
                ))}
              </div>
              <div className="demo-firm-chips">
                {[
                  ["Kalasa", "owner@kalasa.demo"],
                  ["Nirmaan", "owner@nirmaan.demo"],
                  ["Platform admin", "admin@anumati.demo"],
                ].map(([l, e]) => (
                  <button
                    key={e}
                    onClick={() => {
                      setEmail(e);
                      setPassword("Demo@12345");
                    }}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </>
          )}
          <p className="auth-bottom">
            {signup ? "Already have a workspace?" : "New to the table?"}{" "}
            <Link to={signup ? "/login" : "/signup"}>
              {signup ? "Sign in" : "Create a workspace"}{" "}
              <ArrowRight size={13} />
            </Link>
          </p>
        </div>
        <p className="auth-legal">
          A pre-check, never an approval. No real authority submissions.
        </p>
      </div>
      <aside className="auth-art">
        <div className="eyebrow">FROM PLOT TO PERMIT</div>
        <h2>
          A little precision.
          <br />A lot less back-and-forth.
        </h2>
        <div className="auth-plan">
          <MiniPlan />
        </div>
        <div className="auth-dimension">
          <i />
          <span>Every millimetre matters.</span>
          <i />
        </div>
        <p>
          Measure the plan. Know the clause.
          <br />
          Make the fix before you submit.
        </p>
        <span className="auth-art-bottom">
          {APP_NAME} <span>ಅನುಮತಿ / अनुमति</span>
        </span>
      </aside>
    </div>
  );
}
function SharedReport() {
  const { token } = useParams();
  const { data, error, isLoading } = useQuery({
    queryKey: ["shared", token],
    queryFn: () => api(`/share/${token}`),
  });
  if (isLoading) return <Loading />;
  return (
    <div className="shared-page">
      <Brand />
      {error ? (
        <div className="empty">
          <LockKeyhole />
          <h1>This report is private.</h1>
          <p>
            The link may have expired or been revoked. Ask the practice for a
            new link.
          </p>
        </div>
      ) : (
        <>
          <div className="eyebrow">PRIVATE PRE-SUBMISSION REPORT</div>
          <h1>
            {data?.project?.name || data?.projectName || "Plan-check report"}
          </h1>
          <p className="muted">
            Prepared by {data?.org?.name || "Architect practice"} · Sample pack
            v{data?.report?.packVersion || data?.project?.packVersion || "1.0"}
          </p>
          <a
            className="btn btn-primary shared-download"
            href={data?.pdfUrl}
            target="_blank"
            rel="noreferrer"
          >
            <Download size={16} />
            Download report (PDF)
          </a>
          <MiniPlan />
          <section className="panel">
            {(data?.findings || data?.project?.findings || []).map((f: any) => (
              <div className="shared-finding" key={f.id || f.clause || f.title}>
                <Status status={f.status} />
                <h3>{f.title}</h3>
                <p>{f.explanation}</p>
                <span className="mono">{f.clause}</span>
                <p>{f.fix}</p>
              </div>
            ))}
          </section>
          <Disclaimer />
        </>
      )}
    </div>
  );
}
function Landing() {
  return (
    <div className="landing">
      <header>
        <Brand />
        <nav>
          <Link to="/app/rule-packs">The rule packs</Link>
          <Link to="/login">
            Sign in <ArrowUpRight size={14} />
          </Link>
          <Link to="/app" className="btn btn-primary">
            Try the demo <ArrowRight size={16} />
          </Link>
        </nav>
      </header>
      <main>
        <section className="landing-hero">
          <div>
            <span className="eyebrow">FOR THE PEOPLE BEHIND THE PLANS</span>
            <h1>
              Get it right
              <br />
              before you submit.
            </h1>
            <p>
              A permit and plan-check copilot for architects and builders.
              Measure your plan, check the clauses and fix the small things
              before they become long delays.
            </p>
            <div className="component-row">
              <Link to="/app" className="btn btn-primary">
                Try the demo <ArrowRight size={16} />
              </Link>
              <Link to="/app/projects" className="btn">
                Check a sample plan <ScanLine size={16} />
              </Link>
            </div>
            <span className="helper">
              No billing. No API keys. No real submissions.
            </span>
          </div>
          <div className="hero-drawing">
            <MiniPlan />
            <div className="hero-finding">
              <CircleAlert size={18} />
              <div>
                <strong>Rear setback needs 0.35 m more.</strong>
                <span>Measured 1.15 m · Required 1.50 m · Clause BDA 5.4</span>
              </div>
              <ArrowUpRight size={17} />
            </div>
          </div>
        </section>
        <WorkflowVideo />
        <section className="landing-promise">
          <span className="eyebrow">THE ANUMATI PROMISE</span>
          <h2>
            A pre-check.
            <br />
            Never an approval.
          </h2>
          <p>
            Every finding shows its measurement, its clause and an exact fix.
            Sample packs must be checked against the current notified bylaws.
            The authority’s decision is always final.
          </p>
          <Link className="text-link" to="/app/rule-packs">
            Know the rules you’re checking <ArrowUpRight size={16} />
          </Link>
        </section>
      </main>
      <footer>
        <Brand />
        <p>Built for careful people. And better-prepared plans.</p>
        <Link to="/app">
          Open the workspace <ArrowRight size={16} />
        </Link>
      </footer>
    </div>
  );
}
export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </ErrorBoundary>
  );
}
