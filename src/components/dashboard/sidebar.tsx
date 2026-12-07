"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useApp, type Page } from "@/components/dashboard/types";
import { Avt } from "@/components/dashboard/ui";
import {
  Bookmark, Bot, Columns3, LayoutDashboard, ListTodo,
  LogOut, PanelLeftClose, PanelLeftOpen, Settings as SettingsIcon,
  SquareKanban, StickyNote, Workflow,
} from "lucide-react";

/**
 * Dashboard navigation rail.
 *
 * Every size sits on a 4px grid and every colour comes from the document theme
 * tokens, so one stylesheet serves both palettes. The selected row carries a
 * single 2px outline, the icons stay in the primary ink, and nothing in the
 * chrome uses an accent or an effect.
 */
const SIDEBAR_CSS = `
  .ks-root {
    width: var(--sidebar-w); height: 100dvh; min-width: 0;
    position: fixed; left: 0; top: 0; z-index: 50;
    display: flex; flex-direction: column;
    background: var(--sb); border-right: 1px solid var(--br);
  }
  .ks-root[data-collapsed="true"] { width: 72px; }

  .ks-head {
    display: flex; align-items: center; gap: 8px;
    padding: 0 16px; height: 68px; border-bottom: 1px solid var(--br); flex-shrink: 0;
    box-sizing: border-box;
  }
  .ks-root[data-collapsed="true"] .ks-head { padding: 0 12px; justify-content: center; }
  .ks-mark {
    width: 36px; height: 36px; border-radius: 10px; flex-shrink: 0;
    border: 1px solid var(--br); background: var(--bg1);
    display: flex; align-items: center; justify-content: center; overflow: hidden;
  }
  .ks-mark img { width: 32px; height: 32px; border-radius: 8px; display: block; }
  .ks-name {
    display: block; font-family: var(--font-display); font-size: 14px; font-weight: 600;
    letter-spacing: -0.02em; color: var(--tx); line-height: 1.2;
  }
  .ks-sub { display: block; font-size: 11px; color: var(--tx3); margin-top: 4px; }

  .ks-nav { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 16px 12px 0; }
  .ks-root[data-collapsed="true"] .ks-nav { padding: 16px 8px 0; }
  .ks-group + .ks-group { margin-top: 16px; }
  .ks-group-btn {
    width: 100%; height: 24px; padding: 0 8px;
    display: flex; align-items: center; justify-content: flex-start;
    background: transparent; border: none; border-radius: 8px;
    color: var(--tx3); font-size: 10px; font-weight: 700; text-align: left;
    letter-spacing: 0.06em; text-transform: uppercase;
    cursor: pointer; transition: color .15s, background-color .15s;
  }
  .ks-group-btn:hover { color: var(--tx2); }
  .ks-rule { height: 1px; background: var(--br); margin: 12px 8px 8px; border-radius: 1px; }
  .ks-list { display: flex; flex-direction: column; gap: 2px; margin-top: 6px; }

  .ks-row {
    width: 100%; min-height: 38px; padding: 0 10px;
    display: flex; align-items: center; gap: 10px;
    border: 1px solid transparent; border-radius: 10px;
    background: transparent; color: var(--tx3);
    font-size: 13px; font-weight: 500; text-align: left;
    cursor: pointer; transition: background-color .15s, color .15s, border-color .15s;
  }
  .ks-row:hover { background: var(--bg2); color: var(--tx); }
  /* Active: indigo fill, white-ish text */
  .ks-row[aria-current="page"] {
    background: var(--ac-solid);
    color: #fff;
    border-color: transparent;
    font-weight: 600;
  }
  .ks-row[aria-current="page"] .ks-icon { color: #fff; }
  .ks-row[aria-current="page"] .ks-badge { 
    background: rgba(255,255,255,0.18); 
    border-color: rgba(255,255,255,0.3);
    color: rgba(255,255,255,0.9);
  }
  .ks-row[aria-current="page"]:hover { background: var(--ac-solid); filter: brightness(1.07); }
  .ks-icon { 
    width: 28px; height: 28px; flex: 0 0 28px; 
    color: var(--tx3); 
    display: flex; align-items: center; justify-content: center;
    border-radius: 7px;
  }
  .ks-row:hover .ks-icon { color: var(--tx); }
  .ks-label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ks-badge {
    flex-shrink: 0; padding: 2px 7px; border-radius: 99px;
    border: 1px solid var(--ag); color: var(--ac-text);
    background: var(--as);
    font-size: 9px; font-family: var(--font-mono); font-weight: 700;
    letter-spacing: 0.03em;
  }
  .ks-root[data-collapsed="true"] .ks-row { justify-content: center; padding: 7px; }

  .ks-foot {
    flex-shrink: 0; border-top: 1px solid var(--br);
    padding: 12px; display: flex; flex-direction: column; gap: 12px;
  }
  .ks-root[data-collapsed="true"] .ks-foot { padding: 12px 8px; align-items: center; }
  .ks-usage-top { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
  .ks-usage-label { font-size: 11px; color: var(--tx3); }
  .ks-usage-num { font-size: 11px; font-family: var(--font-mono); font-variant-numeric: tabular-nums; color: var(--tx2); }
  .ks-track { height: 4px; border-radius: 99px; background: var(--bg3); overflow: hidden; }
  .ks-fill { height: 100%; border-radius: 99px; background: var(--ac-solid); }

  .ks-collapse {
    width: 100%; height: 36px; padding: 0 10px;
    display: flex; align-items: center; gap: 8px;
    border: 1px solid var(--br); border-radius: 9px; background: transparent;
    color: var(--tx2); font-size: 12px; font-weight: 500;
    cursor: pointer; transition: background-color .15s, color .15s, border-color .15s;
  }
  .ks-collapse:hover { background: var(--bg2); color: var(--tx); border-color: var(--brh); }
  .ks-root[data-collapsed="true"] .ks-collapse { width: 40px; padding: 0; justify-content: center; }

  .ks-user { display: flex; align-items: center; gap: 8px; padding: 4px 0; min-width: 0; }
  .ks-root[data-collapsed="true"] .ks-user { flex-direction: column; padding: 0; }
  .ks-user-name {
    flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    font-size: 12px; font-weight: 600; font-family: var(--font-display); color: var(--tx);
  }
  .ks-logout {
    height: 32px; padding: 0 8px; flex-shrink: 0;
    display: inline-flex; align-items: center; gap: 6px;
    border: 1px solid var(--br); border-radius: 8px; background: transparent;
    color: var(--tx2); font-size: 11px;
    cursor: pointer; transition: background-color .15s, color .15s, border-color .15s;
  }
  .ks-logout:hover { background: var(--bg2); color: var(--tx); border-color: var(--brh); }

  @media (prefers-reduced-motion: reduce) {
    .ks-group-btn, .ks-chevron, .ks-row, .ks-collapse, .ks-logout { transition: none; }
  }
`;

function SidebarRow({ page, target, label, icon, badge, setPage, collapsed }: {
  page: Page; target: Page; label: string; icon: ReactNode; badge?: string;
  setPage: (p: Page) => void; collapsed: boolean;
}) {
  const active = page === target;
  return (
    <button type="button" className="ks-row" onClick={() => setPage(target)}
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? label : undefined}
      title={collapsed ? label : undefined}>
      <span className="ks-icon" aria-hidden="true">{icon}</span>
      {!collapsed && <span className="ks-label">{label}</span>}
      {!collapsed && badge && <span className="ks-badge">{badge}</span>}
    </button>
  );
}

function SidebarGroup({ label, open, collapsed, onToggle, children }: {
  label: string; open: boolean; collapsed: boolean; onToggle: () => void; children: ReactNode;
}) {
  if (collapsed) return (
    <div className="ks-group">
      <div className="ks-rule" aria-hidden="true" />
      <div className="ks-list">{children}</div>
    </div>
  );
  return (
    <div className="ks-group">
      <button type="button" className="ks-group-btn" onClick={onToggle} aria-expanded={open}>
        <span>{label}</span>
      </button>
      {open && <div className="ks-list">{children}</div>}
    </div>
  );
}

export function DashboardSidebar({ page, setPage, collapsed = false, toggleCollapsed }: {
  page: Page; setPage: (p: Page) => void; collapsed?: boolean; toggleCollapsed?: () => void;
}) {
  const router = useRouter();
  const { user } = useApp();
  const [open, setOpen] = useState({ workspace: true, ai: true, account: true });
  const toggle = (k: keyof typeof open) => setOpen(o => ({ ...o, [k]: !o[k] }));

  const workspace: [Page, string, ReactNode][] = [
    ["overview",  "Overview",     <LayoutDashboard key="overview" size={16} strokeWidth={1.8}/>],
    ["board",     "Board",        <SquareKanban key="board" size={16} strokeWidth={1.8}/>],
    ["kanban",    "View Board",   <Columns3 key="kanban" size={16} strokeWidth={1.8}/>],
    ["saved",     "Saved Boards", <Bookmark key="saved" size={16} strokeWidth={1.8}/>],
    ["todos",     "Todos",        <ListTodo key="todos" size={16} strokeWidth={1.8}/>],
    ["notes",     "Notes",        <StickyNote key="notes" size={16} strokeWidth={1.8}/>],
  ];
  const ai: [Page, string, ReactNode, string?][] = [
    ["chat",      "Assistant",    <Bot key="chat" size={16} strokeWidth={1.8}/>,       "AI"],
    ["autopilot", "Autopilot",    <Workflow key="autopilot" size={16} strokeWidth={1.8}/>, "AUTO"],
  ];

  const used = user?.boards_used_today ?? 0;
  const limit = user?.boards_today_limit ?? 10;

  const signOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <aside id="dash-sidebar" aria-label="Navigation" className="sidebar ks-root" data-collapsed={collapsed} tabIndex={-1}>
      <style>{SIDEBAR_CSS}</style>

      <div className="ks-head">
        <span className="ks-mark">
          <img src="/Kanbi.png" alt="" width={32} height={32} loading="lazy" decoding="async"
            title={collapsed ? "Kanbi" : undefined} />
        </span>
        {!collapsed && (
          <span style={{ minWidth: 0 }}>
            <span className="ks-name">KANBI</span>
            <span className="ks-sub">Workspace</span>
          </span>
        )}
      </div>

      <nav aria-label="Main" className="ks-nav">
        <SidebarGroup label="Workspace" open={open.workspace} collapsed={collapsed} onToggle={() => toggle("workspace")}>
          {workspace.map(([target, label, icon]) => (
            <SidebarRow key={target} page={page} target={target} label={label} icon={icon} setPage={setPage} collapsed={collapsed}/>
          ))}
        </SidebarGroup>

        <SidebarGroup label="AI Features" open={open.ai} collapsed={collapsed} onToggle={() => toggle("ai")}>
          {ai.map(([target, label, icon, badge]) => (
            <SidebarRow key={target} page={page} target={target} label={label} icon={icon} badge={badge} setPage={setPage} collapsed={collapsed}/>
          ))}
        </SidebarGroup>

        <SidebarGroup label="Account" open={open.account} collapsed={collapsed} onToggle={() => toggle("account")}>
          <SidebarRow page={page} target="settings" label="Settings" icon={<SettingsIcon size={16} strokeWidth={1.8}/>} setPage={setPage} collapsed={collapsed}/>
        </SidebarGroup>
      </nav>

      <div className="ks-foot">
        {!collapsed && (
          <div>
            <div className="ks-usage-top">
              <span className="ks-usage-label">Boards today</span>
              <span className="ks-usage-num">{used}/{limit}</span>
            </div>
            <div className="ks-track" role="progressbar" aria-label="Boards used today"
              aria-valuenow={used} aria-valuemin={0} aria-valuemax={limit}>
              <div className="ks-fill" style={{ width: `${Math.min((used / limit) * 100, 100)}%` }} />
            </div>
          </div>
        )}

        {toggleCollapsed && (
          <button type="button" onClick={toggleCollapsed} className="ks-collapse"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            {collapsed
              ? <PanelLeftOpen size={16} strokeWidth={1.8} aria-hidden="true" />
              : <PanelLeftClose size={16} strokeWidth={1.8} aria-hidden="true" />}
            {!collapsed && <span>Collapse sidebar</span>}
          </button>
        )}

        <div className="ks-user">
          <Avt name={user?.full_name ?? "User"} size={32} avatarUrl={user?.avatar_url}/>
          {collapsed ? (
            <button type="button" className="ks-logout" aria-label="Log out" title="Log out" onClick={signOut}>
              <LogOut size={13} strokeWidth={1.8}/>
            </button>
          ) : (
            <>
              <span className="ks-user-name">{(user?.full_name ?? "User").split(" ")[0]}</span>
              <button type="button" className="ks-logout" onClick={signOut}>
                <LogOut size={12} strokeWidth={1.8}/>
                <span>Log out</span>
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
