import { useState } from "react";
import ChangePasswordWidget from "./ChangePassword";
import { useGetUserStoresQuery, useRateStoreMutation } from "../store/apiSlice";
import { toast } from "sonner";

// Shadcn imports
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface Store {
  id: number;
  name: string;
  address: string;
  email?: string;
  overallRating: number;
  myRating: number | null;
}

const StarIcon = ({
  filled,
  onClick,
}: {
  filled: boolean;
  onClick?: () => void;
}) => (
  <span
    onClick={onClick}
    style={{ cursor: onClick ? "pointer" : "default" }}
    className={`text-2xl transition-all duration-150 select-none ${
      filled
        ? "text-amber-400 scale-110 hover:scale-125"
        : "text-gray-600 hover:text-gray-400"
    }`}
  >
    ★
  </span>
);

export default function UserDashboard({
  token,
  activeTab,
  setAlert: _setAlert,
}: {
  token: string;
  activeTab: string;
  setAlert?: (a: { type: "success" | "danger"; message: string } | null) => void;
}) {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Rating Modal
  const [ratingStore, setRatingStore] = useState<Store | null>(null);
  const [ratingVal, setRatingVal] = useState<number>(0);

  // Queries & Mutations
  const { data: stores = [], isLoading, isFetching } = useGetUserStoresQuery(
    { search, sortBy, sortOrder },
    { skip: activeTab !== "dashboard" }
  );

  const [submitRating, { isLoading: isRatingSubmitting }] =
    useRateStoreMutation();

  const openRatingModal = (store: Store) => {
    setRatingStore(store);
    setRatingVal(store.myRating || 0);
  };

  const handleSubmitRating = async () => {
    if (!ratingStore || ratingVal < 1 || ratingVal > 5) return;

    try {
      await submitRating({ id: ratingStore.id, value: ratingVal }).unwrap();
      toast.success(
        `Submitted rating of ${ratingVal} stars for ${ratingStore.name}!`
      );
      setRatingStore(null);
    } catch (err: any) {
      toast.error(err.data?.error || "Failed to submit rating");
    }
  };

  if (activeTab === "password") {
    return <ChangePasswordWidget token={token} />;
  }

  return (
    <div className="space-y-6">
      <Card className="bg-gray-900/60 backdrop-blur-md border border-white/10 shadow-xl rounded-2xl p-6">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 gap-4">
          <div>
            <CardTitle className="text-2xl font-bold text-gray-100 flex items-center gap-2">
              Registered Stores
              {(isLoading || isFetching) && (
                <span className="animate-spin rounded-full h-4 w-4 border-2 border-indigo-500 border-t-transparent inline-block" />
              )}
            </CardTitle>
            <p className="text-gray-400 text-sm mt-1">
              Browse through stores, see average ratings, and submit your personal feedback.
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Filters and Searching */}
          <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
            <div className="relative flex-1 max-w-md">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 select-none pointer-events-none">
                🔍
              </span>
              <Input
                type="text"
                className="pl-9 bg-gray-800/40 border-white/10 text-white focus-visible:border-b-indigo-500 h-10 w-full"
                placeholder="Search stores by name or address..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm font-semibold text-gray-300 whitespace-nowrap">
                Sort by:
              </label>
              <select
                className="bg-gray-800/40 border border-white/10 text-white rounded-lg h-10 px-3 outline-none text-sm focus:border-indigo-500 transition-colors"
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [field, order] = e.target.value.split("-");
                  setSortBy(field);
                  setSortOrder(order as "asc" | "desc");
                }}
              >
                <option className="bg-gray-900 text-white" value="name-asc">Store Name (A-Z)</option>
                <option className="bg-gray-900 text-white" value="name-desc">Store Name (Z-A)</option>
                <option className="bg-gray-900 text-white" value="address-asc">Address (A-Z)</option>
                <option className="bg-gray-900 text-white" value="address-desc">Address (Z-A)</option>
                <option className="bg-gray-900 text-white" value="overallRating-desc">Overall Rating (High-Low)</option>
                <option className="bg-gray-900 text-white" value="overallRating-asc">Overall Rating (Low-High)</option>
                <option className="bg-gray-900 text-white" value="myRating-desc">My Rating (High-Low)</option>
                <option className="bg-gray-900 text-white" value="myRating-asc">My Rating (Low-High)</option>
              </select>
            </div>
          </div>

          {/* Grid of Stores */}
          {stores.length === 0 && !isLoading ? (
            <div className="text-center py-12 text-gray-500 border border-dashed border-white/5 rounded-xl">
              No stores matched your search queries.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {stores.map((s) => (
                <Card
                  key={s.id}
                  className="bg-gray-800/20 hover:bg-gray-800/40 border border-white/5 hover:border-white/10 transition-all duration-200 rounded-xl flex flex-col justify-between p-5 h-full group"
                >
                  <div>
                    <div className="flex justify-between items-start mb-2 gap-2">
                      <h3 className="font-bold text-lg text-gray-100 group-hover:text-indigo-400 transition-colors duration-200">
                        {s.name}
                      </h3>
                      {s.overallRating > 0 ? (
                        <span className="inline-flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold px-2 py-0.5 rounded-md">
                          ★ {s.overallRating}
                        </span>
                      ) : (
                        <span className="text-[10px] text-gray-500 italic">
                          No rating
                        </span>
                      )}
                    </div>
                    <p className="text-gray-400 text-xs line-clamp-2 leading-relaxed mb-4">
                      {s.address}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-auto">
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                        My Rating
                      </span>
                      <div className="flex items-center gap-1 mt-0.5 text-sm font-semibold">
                        {s.myRating !== null ? (
                          <>
                            <span className="text-amber-400">★</span>
                            <span className="text-gray-200">{s.myRating} / 5</span>
                          </>
                        ) : (
                          <span className="text-xs text-gray-500 font-normal">
                            Unrated
                          </span>
                        )}
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 border-white/10 hover:bg-white/5 text-gray-200 text-xs font-semibold px-3 rounded-lg"
                      onClick={() => openRatingModal(s)}
                    >
                      {s.myRating !== null ? "Modify Rating" : "Submit Rating"}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Star Selection Rating Modal */}
      {ratingStore && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="w-full max-w-[500px] bg-gray-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
              <h3 className="text-lg font-bold text-gray-100">Rate Store</h3>
              <button
                type="button"
                className="text-gray-500 hover:text-gray-200 text-2xl font-light hover:rotate-90 transition-all duration-150"
                onClick={() => setRatingStore(null)}
              >
                ×
              </button>
            </div>

            <div className="p-6 text-center">
              <p className="text-gray-300 text-sm">
                How would you rate your experience at{" "}
                <strong className="text-white font-semibold">
                  {ratingStore.name}
                </strong>
                ?
              </p>

              <div className="flex justify-center items-center gap-2 my-6">
                {[1, 2, 3, 4, 5].map((star) => (
                  <StarIcon
                    key={star}
                    filled={star <= ratingVal}
                    onClick={() => setRatingVal(star)}
                  />
                ))}
              </div>

              <div className="text-xs text-gray-400 font-medium">
                {ratingVal === 1 && "⭐ Poor"}
                {ratingVal === 2 && "⭐⭐ Fair"}
                {ratingVal === 3 && "⭐⭐⭐ Good"}
                {ratingVal === 4 && "⭐⭐⭐⭐ Very Good"}
                {ratingVal === 5 && "⭐⭐⭐⭐⭐ Excellent"}
                {ratingVal === 0 && "Select a star rating from 1 to 5"}
              </div>
            </div>

            <div className="flex justify-end gap-3 px-6 py-4 bg-gray-950/20 border-t border-white/5">
              <Button
                variant="outline"
                className="border-white/10 hover:bg-white/5 text-gray-300 h-9"
                onClick={() => setRatingStore(null)}
              >
                Cancel
              </Button>
              <Button
                className="bg-indigo-600 hover:bg-indigo-700 text-white h-9"
                onClick={handleSubmitRating}
                disabled={isRatingSubmitting || ratingVal === 0}
              >
                {isRatingSubmitting ? (
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                ) : (
                  "Save Rating"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
