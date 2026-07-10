import { useState } from "react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import {
  logOut,
  setCredentials,
  selectCurrentToken,
  selectCurrentUser,
  type User,
} from "./store/authSlice";

import AdminDashboard from "./components/AdminDashboard";
import UserDashboard from "./components/UserDashboard";
import StoreOwnerDashboardComponent from "./components/StoreOwnerDashboard";
import Navbar from "./components/Navbar";
import AuthContainer from "./components/AuthContainer";

export default function App() {
  const dispatch = useAppDispatch();
  const token = useAppSelector(selectCurrentToken);
  const currentUser = useAppSelector(selectCurrentUser);

  // Navigation State
  const [activeTab, setActiveTab] = useState<string>("dashboard");

  const handleLogout = () => {
    dispatch(logOut());
    setActiveTab("dashboard");
    toast.success("Logged out successfully");
  };

  const handleLoginSuccess = (newToken: string, user: User) => {
    dispatch(setCredentials({ token: newToken, user }));
    toast.success(`Welcome back, ${user.name}!`);
  };

  // If not logged in, show Auth
  if (!token || !currentUser) {
    return <AuthContainer onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#0b0f19] text-gray-100 font-sans">
      <Navbar
        user={currentUser}
        onLogout={handleLogout}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <main className="container mx-auto px-4 py-8 max-w-7xl flex-1">
        {currentUser.role === "ADMIN" && (
          <AdminDashboard token={token} setAlert={() => {}} />
        )}

        {currentUser.role === "USER" && (
          <UserDashboard
            token={token}
            activeTab={activeTab}
            setAlert={() => {}}
          />
        )}

        {currentUser.role === "STORE_OWNER" && (
          <StoreOwnerDashboardComponent
            token={token}
            activeTab={activeTab}
            setAlert={() => {}}
          />
        )}
      </main>

      <footer className="py-6 text-center border-t border-white/5 text-gray-500 text-xs mt-auto">
        © 2026 Roxiler Systems | Store Rating Portal | All rights reserved.
      </footer>
    </div>
  );
}
