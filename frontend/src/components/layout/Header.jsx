import { Search, Bell, Command, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function Header({ title }) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const userInitial = user?.username
    ? user.username.charAt(0).toUpperCase()
    : "?";

  return (
    <header className="w-full flex items-center justify-between gap-4 flex-wrap border-b border-white/10 pb-6 mb-8">

      {/* Page Title */}
      <div>
        <p className="font-mono text-[10px] tracking-[0.3em] text-gray-500 mb-2">
          PHARMATRACK / WORKSPACE
        </p>

        <h1 className="font-serif italic text-3xl text-white">
          {title}
        </h1>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4 sm:gap-5">

        {/* Search shortcut visual */}
        <button
          type="button"
          onClick={() => navigate("/medicines")}
          title="Go to Medicines search"
          className="hidden sm:flex items-center gap-3 glass px-4 py-2.5 rounded-lg text-gray-400 hover:text-white transition"
        >
          <Search size={16} />
          <span className="font-mono text-xs">Search</span>
          <Command size={12} />
          <span className="font-mono text-xs">K</span>
        </button>

        {/* Alerts shortcut */}
        <button
          type="button"
          onClick={() => navigate("/")}
          aria-label="View inventory alerts on dashboard"
          title="View alerts on dashboard"
          className="relative p-2 text-gray-400 hover:text-white transition"
        >
          <Bell size={19} />
        </button>

        {/* Profile */}
        <div
          className="w-9 h-9 rounded-full border border-white/20 bg-white/10 flex items-center justify-center"
          title={user ? `${user.username} (${user.role})` : "Account"}
        >
          <span className="font-mono text-xs">{userInitial}</span>
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 transition"
          title="Sign out"
        >
          <LogOut size={16} />
          <span className="font-mono text-xs">Logout</span>
        </button>

      </div>
    </header>
  );
}

export default Header;
