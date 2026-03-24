import { Link, useNavigate } from "react-router-dom";
import { Menu, Search, Upload, Bell, User, LogOut } from "lucide-react";
import { useState } from "react";
import { useUiStore } from "@/store/uiStore";
import { useAuthStore } from "@/store/authStore";
import { useAuth } from "@/hooks/useAuth";
import Avatar from "@/components/ui/Avatar";

export default function Navbar() {
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const { user, isAuthenticated } = useAuthStore();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex h-14 items-center gap-4 bg-surface px-4 border-b border-white/[0.08]">
      {/* Left: hamburger + logo */}
      <div className="flex items-center gap-4 min-w-0">
        <button
          onClick={toggleSidebar}
          className="icon-btn"
          aria-label="Toggle sidebar"
        >
          <Menu size={20} />
        </button>
        <Link to="/" className="flex items-center gap-1.5 flex-shrink-0">
          <span className="text-brand-red font-black text-xl tracking-tight">
            EPS
          </span>
          <span className="text-white/80 text-sm font-medium hidden sm:block">
            Video
          </span>
        </Link>
      </div>

      {/* Center: search */}
      <form
        onSubmit={handleSearch}
        className="flex flex-1 max-w-xl mx-auto items-center"
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search"
          className="w-full bg-surface-elevated border border-white/[0.15] rounded-l-full px-4 py-1.5 text-sm text-white placeholder-white/40 focus:outline-none focus:border-blue-500"
        />
        <button
          type="submit"
          className="bg-surface-elevated border border-l-0 border-white/[0.15] rounded-r-full px-4 py-1.5 text-white/60 hover:text-white hover:bg-white/[0.08] transition"
          aria-label="Search"
        >
          <Search size={18} />
        </button>
      </form>

      {/* Right: actions */}
      <div className="flex items-center gap-2 ml-auto">
        {isAuthenticated ? (
          <>
            <Link to="/upload" className="icon-btn" aria-label="Upload">
              <Upload size={20} />
            </Link>
            <button className="icon-btn" aria-label="Notifications">
              <Bell size={20} />
            </button>

            {/* Avatar dropdown */}
            <div className="relative">
              <button
                onClick={() => setMenuOpen((p) => !p)}
                className="rounded-full focus:outline-none focus:ring-2 focus:ring-brand-red"
              >
                <Avatar
                  username={user?.username ?? ""}
                  avatarUrl={user?.avatar_url}
                  size={32}
                />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-surface-elevated border border-white/[0.1] rounded-lg shadow-xl py-1 z-50">
                  <Link
                    to={`/channel/${user?.id}`}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/80 hover:bg-white/[0.08] hover:text-white"
                  >
                    <User size={16} />
                    Your channel
                  </Link>
                  <hr className="border-white/[0.08] my-1" />
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      logout();
                    }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-white/80 hover:bg-white/[0.08] hover:text-white"
                  >
                    <LogOut size={16} />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <Link
            to="/login"
            className="flex items-center gap-2 border border-blue-500 text-blue-400 hover:bg-blue-500/10 rounded-full px-4 py-1.5 text-sm font-medium transition"
          >
            <User size={16} />
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
}
