import { useState } from "react";
import ChangePasswordWidget from "./ChangePassword";
import { useGetStoreOwnerDashboardQuery } from "../store/apiSlice";

// Shadcn imports
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function StoreOwnerDashboardComponent({
  token,
  activeTab,
  setAlert: _setAlert,
}: {
  token: string;
  activeTab: string;
  setAlert?: (a: { type: "success" | "danger"; message: string } | null) => void;
}) {
  // Sorting Customer Reviews
  const [sortBy, setSortBy] = useState("userName");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const { data, isLoading, isFetching } = useGetStoreOwnerDashboardQuery(
    { sortBy, sortOrder },
    { skip: activeTab !== "dashboard" }
  );

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  if (activeTab === "password") {
    return <ChangePasswordWidget token={token} />;
  }

  if (isLoading) {
    return (
      <Card className="bg-gray-900/60 backdrop-blur-md border border-white/10 shadow-xl rounded-2xl p-12 text-center">
        <div className="flex flex-col items-center justify-center gap-4">
          <span className="animate-spin rounded-full h-8 w-8 border-4 border-indigo-500 border-t-transparent" />
          <p className="text-gray-400 text-sm">Loading dashboard details...</p>
        </div>
      </Card>
    );
  }

  if (!data || !data.hasStore) {
    return (
      <Card className="bg-gray-900/60 backdrop-blur-md border border-white/10 shadow-xl rounded-2xl p-8 text-center max-w-lg mx-auto mt-12">
        <CardContent className="flex flex-col items-center gap-4 py-8">
          <div className="text-5xl mb-2">🏬</div>
          <h2 className="text-2xl font-bold text-gray-100">No Store Assigned</h2>
          <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
            You have not been assigned to a store yet. Please contact the System
            Administrator to register your store on the platform.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-gray-900/60 backdrop-blur-md border border-white/10 shadow-lg rounded-xl p-6 flex items-center gap-5">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-2xl">
            🏬
          </div>
          <div>
            <div className="text-xl font-bold text-gray-100 leading-tight">
              {data.storeName}
            </div>
            <div className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mt-1">
              Store Name
            </div>
          </div>
        </Card>

        <Card className="bg-gray-900/60 backdrop-blur-md border border-white/10 shadow-lg rounded-xl p-6 flex items-center gap-5">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-2xl">
            ★
          </div>
          <div>
            <div className="text-2xl font-black text-gray-100 leading-tight">
              {data.averageRating !== undefined && data.averageRating > 0 ? (
                <>
                  ★ {data.averageRating}{" "}
                  <span className="text-xs font-normal text-gray-500">/ 5</span>
                </>
              ) : (
                "Unrated"
              )}
            </div>
            <div className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mt-1">
              Average Customer Rating
            </div>
          </div>
        </Card>
      </div>

      <Card className="bg-gray-900/60 backdrop-blur-md border border-white/10 shadow-xl rounded-2xl p-6">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl font-bold text-gray-100 flex items-center gap-2">
            Customer Reviews
            {isFetching && (
              <span className="animate-spin rounded-full h-4 w-4 border-2 border-indigo-500 border-t-transparent inline-block" />
            )}
          </CardTitle>
          <CardDescription className="text-gray-400 text-sm">
            List of users who have submitted ratings for your store.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="overflow-hidden border border-white/5 bg-gray-950/20 rounded-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-800/40 text-gray-400 border-b border-white/5">
                    <th
                      className="px-6 py-3.5 font-semibold cursor-pointer hover:bg-gray-800/60 hover:text-gray-200 transition-colors select-none"
                      onClick={() => handleSort("userName")}
                    >
                      Customer Name{" "}
                      {sortBy === "userName" && (sortOrder === "asc" ? "▲" : "▼")}
                    </th>
                    <th
                      className="px-6 py-3.5 font-semibold cursor-pointer hover:bg-gray-800/60 hover:text-gray-200 transition-colors select-none"
                      onClick={() => handleSort("userEmail")}
                    >
                      Email Address{" "}
                      {sortBy === "userEmail" && (sortOrder === "asc" ? "▲" : "▼")}
                    </th>
                    <th
                      className="px-6 py-3.5 font-semibold cursor-pointer hover:bg-gray-800/60 hover:text-gray-200 transition-colors select-none"
                      onClick={() => handleSort("value")}
                    >
                      Rating{" "}
                      {sortBy === "value" && (sortOrder === "asc" ? "▲" : "▼")}
                    </th>
                    <th
                      className="px-6 py-3.5 font-semibold cursor-pointer hover:bg-gray-800/60 hover:text-gray-200 transition-colors select-none"
                      onClick={() => handleSort("date")}
                    >
                      Submitted Date{" "}
                      {sortBy === "date" && (sortOrder === "asc" ? "▲" : "▼")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {!data.ratings || data.ratings.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                        No customers have submitted ratings for your store yet.
                      </td>
                    </tr>
                  ) : (
                    data.ratings.map((r) => (
                      <tr
                        key={r.ratingId}
                        className="hover:bg-white/2 transition-colors duration-150"
                      >
                        <td className="px-6 py-4 font-medium text-gray-200">
                          {r.userName}
                        </td>
                        <td className="px-6 py-4 text-gray-400">{r.userEmail}</td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold px-2 py-0.5 rounded-md">
                            ★ {r.value}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-400">
                          {new Date(r.createdAt).toLocaleDateString(undefined, {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
