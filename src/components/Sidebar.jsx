import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Bell,
  Users,
  Settings,
  LogOut,
  Shield,
  Activity,
  AlertTriangle,
  Folder,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import clsx from "clsx";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/tickets", icon: Bell, label: "Alerts" },
  { to: "/cases", icon: Folder, label: "Cases" },
  { to: "/activity", icon: Activity, label: "Activity" },
  { to: "/users", icon: Users, label: "Team" },
  { to: "/settings", icon: Settings, label: "Settings" },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-16 lg:w-56 bg-soc-surface border-r border-soc-border flex flex-col z-40">
      {/* Logo */}
      <div className="h-16 flex items-center justify-center lg:justify-start lg:px-4 border-b border-soc-border shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative w-8 h-8 flex items-center justify-center">
            <Shield className="w-8 h-8 text-soc-accent" strokeWidth={1.5} />
            <div className="absolute inset-0 bg-soc-accent/10 rounded-full blur-sm" />
          </div>
          <span className="hidden lg:block font-display font-bold text-sm text-soc-text tracking-widest uppercase">
            SOC<span className="text-soc-accent">·HQ</span>
          </span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 space-y-1 px-2">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              clsx(
                "flex items-center gap-3 px-2 lg:px-3 py-2.5 rounded transition-all duration-150 group",
                isActive
                  ? "bg-soc-accent/10 text-soc-accent border border-soc-accent/20"
                  : "text-soc-subtle hover:text-soc-text hover:bg-soc-muted border border-transparent",
              )
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="hidden lg:block text-sm font-body font-medium">
              {label}
            </span>
          </NavLink>
        ))}
      </nav>

      <div className="mx-2 mb-2 hidden lg:block">
        <div className="bg-soc-panel border border-soc-border rounded-lg p-3 flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-soc-orange shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-soc-subtle font-mono truncate">
              Active Alerts
            </p>
            <p className="text-xs text-soc-orange font-mono font-semibold">
              3 Critical
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-soc-border p-2">
        <div className="flex items-center gap-2 px-1 py-1.5">
          <div className="w-7 h-7 rounded bg-soc-accent/20 border border-soc-accent/30 flex items-center justify-center shrink-0">
            <span className="text-xs font-mono font-bold text-soc-accent">
              {user?.avatar_initials ?? "U"}
            </span>
          </div>
          <div className="hidden lg:block flex-1 min-w-0">
            <p className="text-xs font-medium text-soc-text truncate">
              {user?.full_name}
            </p>
            <p className="text-xs text-soc-subtle font-mono truncate capitalize">
              {user?.role?.replace("_", " ")}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="hidden lg:block p-1 rounded hover:bg-soc-muted text-soc-subtle hover:text-soc-red transition-colors"
            title="Logout"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
