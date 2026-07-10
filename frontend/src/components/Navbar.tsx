import type { User } from "../store/authSlice";
import { Button } from "./ui/button";
export default function Navbar({
  user,
  onLogout,
  activeTab,
  setActiveTab,
}: {
  user: User;
  onLogout: () => void;
  activeTab: string;
  setActiveTab: (t: string) => void;
}) {
  return (
    <nav className="sticky top-0 z-50 bg-gray-950/80 backdrop-blur-md border-b border-white/5 py-4">
      <div className="container mx-auto px-4 max-w-7xl flex items-center justify-between">
        <a
          href="#"
          className="flex items-center gap-2 text-2xl font-bold bg-linear-to-r from-indigo-300 to-indigo-500 bg-clip-text text-transparent"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab("dashboard");
          }}
        >
          <span className="text-2xl">🏬</span>
          <span>
            Roxiler
            <span className="font-normal text-gray-400 text-lg ml-1">
              Ratings
            </span>
          </span>
        </a>

        <div className="flex items-center gap-6">
          {user.role !== "ADMIN" && (
            <div className="flex gap-2">
              <Button
                variant={activeTab === "dashboard" ? "default" : "outline"}
                size="sm"
                className={`h-8 text-xs font-semibold ${
                  activeTab === "dashboard"
                    ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                    : "border-white/10 text-gray-300 hover:bg-white/5"
                }`}
                onClick={() => setActiveTab("dashboard")}
              >
                Dashboard
              </Button>
              <Button
                variant={activeTab === "password" ? "default" : "outline"}
                size="sm"
                className={`h-8 text-xs font-semibold ${
                  activeTab === "password"
                    ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                    : "border-white/10 text-gray-300 hover:bg-white/5"
                }`}
                onClick={() => setActiveTab("password")}
              >
                Change Password
              </Button>
            </div>
          )}

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="font-medium text-sm text-gray-200 truncate max-w-[150px]">
                {user.name}
              </div>
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border mt-0.5 ${
                  user.role === "ADMIN"
                    ? "bg-red-500/10 text-red-400 border-red-500/20"
                    : user.role === "STORE_OWNER"
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      : "bg-blue-500/10 text-blue-400 border-blue-500/20"
                }`}
              >
                {user.role.replace("_", " ")}
              </span>
            </div>
            <Button
              variant="destructive"
              size="sm"
              className="h-8 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-400 border border-red-500/20 text-xs font-semibold px-3"
              onClick={onLogout}
            >
              Logout
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
