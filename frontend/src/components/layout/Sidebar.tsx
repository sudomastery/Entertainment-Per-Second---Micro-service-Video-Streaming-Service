import { NavLink } from "react-router-dom";
import { Home, TrendingUp, PlaySquare, ThumbsUp, History } from "lucide-react";
import { useUiStore } from "@/store/uiStore";
import { cn } from "@/utils/cn";

const mainLinks = [
  { to: "/", icon: Home, label: "Home", exact: true },
  { to: "/?section=trending", icon: TrendingUp, label: "Trending" },
];

const libraryLinks = [
  { to: "/?section=history", icon: History, label: "History" },
  { to: "/?section=liked", icon: ThumbsUp, label: "Liked videos" },
  { to: "/?section=your-videos", icon: PlaySquare, label: "Your videos" },
];

interface NavItemProps {
  to: string;
  icon: React.ElementType;
  label: string;
  collapsed: boolean;
  exact?: boolean;
}

function NavItem({ to, icon: Icon, label, collapsed }: NavItemProps) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          "flex items-center gap-4 rounded-lg px-3 py-2.5 text-sm font-medium transition hover:bg-white/[0.08]",
          collapsed ? "justify-center" : "",
          isActive ? "bg-white/[0.1] text-white" : "text-white/70"
        )
      }
      title={collapsed ? label : undefined}
    >
      <Icon size={20} className="flex-shrink-0" />
      {!collapsed && <span>{label}</span>}
    </NavLink>
  );
}

export default function Sidebar() {
  const { sidebarOpen, sidebarCollapsed } = useUiStore();

  // On mobile: slide-in overlay; on desktop: inline
  const collapsed = sidebarCollapsed;

  return (
    <>
      {/* Mobile overlay backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={() => useUiStore.getState().toggleSidebar()}
        />
      )}

      <aside
        className={cn(
          "fixed left-0 top-14 z-40 h-[calc(100vh-3.5rem)] bg-surface overflow-y-auto transition-all duration-200 flex-shrink-0",
          // Desktop: always visible, width toggles
          "hidden md:flex md:flex-col",
          collapsed ? "w-[72px]" : "w-60",
          // Mobile: slide in/out
          sidebarOpen
            ? "flex flex-col w-60 !block"
            : "md:flex"
        )}
      >
        <nav className="flex flex-col gap-0.5 px-2 py-2">
          {mainLinks.map((l) => (
            <NavItem key={l.to} {...l} collapsed={collapsed} />
          ))}

          {!collapsed && (
            <p className="mt-4 mb-1 px-3 text-xs font-semibold uppercase tracking-widest text-white/30">
              You
            </p>
          )}
          {collapsed && <hr className="my-3 border-white/[0.08]" />}

          {libraryLinks.map((l) => (
            <NavItem key={l.to} {...l} collapsed={collapsed} />
          ))}
        </nav>
      </aside>
    </>
  );
}
