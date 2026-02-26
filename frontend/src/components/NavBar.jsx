import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function NavBar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const links =
    user?.role === "admin"
      ? [
          { to: "/admin", label: "Dashboard" },
          { to: "/floor", label: "Floor Plan" },
        ]
      : [
          { to: "/dashboard", label: "Book Seat" },
          { to: "/my-bookings", label: "My Bookings" },
          { to: "/floor", label: "Floor Plan" },
        ];

  return (
    <nav className="bg-gray-800 border-b border-gray-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center h-14">
        <Link
          to={user?.role === "admin" ? "/admin" : "/dashboard"}
          className="text-yellow-400 font-mono text-lg font-bold tracking-widest"
        >
          SEAT/OS
        </Link>

        <div className="flex-1 flex space-x-4 ml-6">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="text-gray-400 hover:text-yellow-400 px-2 py-1 text-xs tracking-widest"
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-right">
            <div className="text-sm text-gray-200">{user?.name}</div>
            <div className="text-xs text-gray-500">
              {user?.role === "admin"
                ? "ADMIN"
                : `SQUAD ${user?.squad} · BATCH ${user?.batch} · SEAT #${user?.designatedSeat}`}
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="text-xs text-gray-400 hover:text-red-400 border border-gray-600 px-2 py-1 rounded"
          >
            SIGN OUT
          </button>
        </div>
      </div>
    </nav>
  );
}
