import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  useGetAdminDashboardQuery,
  useGetAdminUsersQuery,
  useGetAdminUserDetailQuery,
  useCreateAdminUserMutation,
  useGetAdminStoresQuery,
  useCreateAdminStoreMutation,
  useGetOwnersWithoutStoresQuery,
} from "../store/apiSlice";
import {
  adminCreateUserSchema,
  adminCreateStoreSchema,
  type AdminCreateUserFormValues,
  type AdminCreateStoreFormValues,
} from "../lib/validation";

// Shadcn imports
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";

export default function AdminDashboard({
  token: _token,
  setAlert: _setAlert,
}: {
  token: string;
  setAlert?: (
    a: { type: "success" | "danger"; message: string } | null,
  ) => void;
}) {
  const [adminTab, setAdminTab] = useState<
    "users" | "stores" | "addUser" | "addStore"
  >("users");

  // Filter States
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

  // Sort States
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Detailed Modal State
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  // Queries & Mutations
  const { data: stats } = useGetAdminDashboardQuery();

  const { data: usersList = [], isFetching: isUsersFetching } =
    useGetAdminUsersQuery(
      { search, role: roleFilter, sortBy, sortOrder },
      { skip: adminTab !== "users" },
    );

  const { data: storesList = [], isFetching: isStoresFetching } =
    useGetAdminStoresQuery(
      { search, sortBy, sortOrder },
      { skip: adminTab !== "stores" },
    );

  const { data: ownersWithoutStores = [] } = useGetOwnersWithoutStoresQuery(
    undefined,
    {
      skip: adminTab !== "addStore",
    },
  );

  const { data: selectedUser, isLoading: isUserDetailLoading } =
    useGetAdminUserDetailQuery(selectedUserId!, {
      skip: selectedUserId === null,
    });

  const [createUser, { isLoading: isCreateUserLoading }] =
    useCreateAdminUserMutation();
  const [createStore, { isLoading: isCreateStoreLoading }] =
    useCreateAdminStoreMutation();

  // Add User Form Setup
  const {
    register: registerUser,
    handleSubmit: handleUserSubmit,
    formState: { errors: userErrors },
    reset: resetUserForm,
  } = useForm<AdminCreateUserFormValues>({
    resolver: zodResolver(adminCreateUserSchema),
    defaultValues: {
      role: "USER",
    },
  });

  // Add Store Form Setup
  const {
    register: registerStore,
    handleSubmit: handleStoreSubmit,
    formState: { errors: storeErrors },
    reset: resetStoreForm,
  } = useForm<AdminCreateStoreFormValues>({
    resolver: zodResolver(adminCreateStoreSchema),
    defaultValues: {
      ownerId: "",
    },
  });

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  const handleCreateUser = async (data: AdminCreateUserFormValues) => {
    try {
      await createUser(data).unwrap();
      toast.success(
        `Successfully created ${data.role.toLowerCase().replace("_", " ")} user!`,
      );
      resetUserForm();
      setAdminTab("users");
    } catch (err: any) {
      toast.error(
        err.data?.error || "Failed to create user. Please try again.",
      );
    }
  };

  const handleCreateStore = async (data: AdminCreateStoreFormValues) => {
    try {
      const payload = {
        ...data,
        ownerId: data.ownerId ? Number(data.ownerId) : null,
      };
      await createStore(payload).unwrap();
      toast.success("Store created successfully!");
      resetStoreForm();
      setAdminTab("stores");
    } catch (err: any) {
      toast.error(
        err.data?.error || "Failed to create store. Please try again.",
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Admin stats widgets */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Card className="bg-gray-900/60 backdrop-blur-md border border-white/10 shadow-lg rounded-xl p-6 flex items-center gap-5">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center text-2xl">
              👤
            </div>
            <div>
              <div className="text-3xl font-extrabold text-gray-100">
                {stats.totalUsers}
              </div>
              <div className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mt-1">
                Total Users
              </div>
            </div>
          </Card>

          <Card className="bg-gray-900/60 backdrop-blur-md border border-white/10 shadow-lg rounded-xl p-6 flex items-center gap-5">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-2xl">
              🏬
            </div>
            <div>
              <div className="text-3xl font-extrabold text-gray-100">
                {stats.totalStores}
              </div>
              <div className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mt-1">
                Total Stores
              </div>
            </div>
          </Card>

          <Card className="bg-gray-900/60 backdrop-blur-md border border-white/10 shadow-lg rounded-xl p-6 flex items-center gap-5">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-2xl">
              ★
            </div>
            <div>
              <div className="text-3xl font-extrabold text-gray-100">
                {stats.totalRatings}
              </div>
              <div className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mt-1">
                Ratings Submitted
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Main Admin Section */}
      <Card className="bg-gray-900/60 backdrop-blur-md border border-white/10 shadow-xl rounded-2xl p-6">
        <div className="flex border-b border-white/5 pb-1 mb-6 overflow-x-auto gap-2">
          {[
            { id: "users", label: "Manage Users" },
            { id: "stores", label: "Manage Stores" },
            { id: "addUser", label: "+ Add User" },
            { id: "addStore", label: "+ Add Store" },
          ].map((tab) => (
            <button
              key={tab.id}
              className={`px-4 py-3 font-semibold text-sm transition-all relative whitespace-nowrap focus:outline-none ${
                adminTab === tab.id
                  ? "text-indigo-400 border-b-2 border-indigo-500 -mb-px"
                  : "text-gray-400 hover:text-gray-200"
              }`}
              onClick={() => {
                setAdminTab(tab.id as any);
                setSearch("");
                setSortBy("name");
                setRoleFilter("");
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Users List */}
        {adminTab === "users" && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
              <div className="relative flex-1 max-w-md">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none select-none">
                  🔍
                </span>
                <Input
                  type="text"
                  className="pl-9 bg-gray-800/40 border-white/10 text-white focus-visible:border-b-indigo-500 h-10 w-full"
                  placeholder="Search users by name, email, address..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-2">
                <label className="text-sm font-semibold text-gray-300 whitespace-nowrap">
                  Role:
                </label>
                <select
                  className="bg-gray-800/40 border border-white/10 text-white rounded-lg h-10 px-3 outline-none text-sm focus:border-indigo-500 transition-colors"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                  <option className="bg-gray-900 text-white" value="">
                    All Roles
                  </option>
                  <option className="bg-gray-900 text-white" value="ADMIN">
                    Admin
                  </option>
                  <option className="bg-gray-900 text-white" value="USER">
                    Normal User
                  </option>
                  <option
                    className="bg-gray-900 text-white"
                    value="STORE_OWNER"
                  >
                    Store Owner
                  </option>
                </select>
              </div>
            </div>

            <div className="overflow-hidden border border-white/5 bg-gray-950/20 rounded-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-800/40 text-gray-400 border-b border-white/5">
                      <th
                        className="px-6 py-3.5 font-semibold cursor-pointer hover:bg-gray-800/60 hover:text-gray-200 transition-colors select-none"
                        onClick={() => handleSort("name")}
                      >
                        Name{" "}
                        {sortBy === "name" && (sortOrder === "asc" ? "▲" : "▼")}
                      </th>
                      <th
                        className="px-6 py-3.5 font-semibold cursor-pointer hover:bg-gray-800/60 hover:text-gray-200 transition-colors select-none"
                        onClick={() => handleSort("email")}
                      >
                        Email{" "}
                        {sortBy === "email" &&
                          (sortOrder === "asc" ? "▲" : "▼")}
                      </th>
                      <th
                        className="px-6 py-3.5 font-semibold cursor-pointer hover:bg-gray-800/60 hover:text-gray-200 transition-colors select-none"
                        onClick={() => handleSort("address")}
                      >
                        Address{" "}
                        {sortBy === "address" &&
                          (sortOrder === "asc" ? "▲" : "▼")}
                      </th>
                      <th
                        className="px-6 py-3.5 font-semibold cursor-pointer hover:bg-gray-800/60 hover:text-gray-200 transition-colors select-none"
                        onClick={() => handleSort("role")}
                      >
                        Role{" "}
                        {sortBy === "role" && (sortOrder === "asc" ? "▲" : "▼")}
                      </th>
                      <th className="px-6 py-3.5 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {usersList.length === 0 && !isUsersFetching ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-6 py-12 text-center text-gray-500"
                        >
                          No users match the search filters.
                        </td>
                      </tr>
                    ) : (
                      usersList.map((u) => (
                        <tr
                          key={u.id}
                          className="hover:bg-white/2 transition-colors duration-150"
                        >
                          <td className="px-6 py-4 font-semibold text-gray-200">
                            {u.name}
                          </td>
                          <td className="px-6 py-4 text-gray-400">{u.email}</td>
                          <td
                            className="px-6 py-4 text-gray-400 max-w-[200px] truncate"
                            title={u.address}
                          >
                            {u.address}
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border ${
                                u.role === "ADMIN"
                                  ? "bg-red-500/10 text-red-400 border-red-500/20"
                                  : u.role === "STORE_OWNER"
                                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                    : "bg-blue-500/10 text-blue-400 border-blue-500/20"
                              }`}
                            >
                              {u.role.replace("_", " ")}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 border-white/10 hover:bg-white/5 text-gray-300 text-xs px-3 rounded-lg"
                              onClick={() => setSelectedUserId(u.id)}
                            >
                              View Profile
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Stores List */}
        {adminTab === "stores" && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
              <div className="relative flex-1 max-w-md">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none select-none">
                  🔍
                </span>
                <Input
                  type="text"
                  className="pl-9 bg-gray-800/40 border-white/10 text-white focus-visible:border-b-indigo-500 h-10 w-full"
                  placeholder="Search stores by name, email, address..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="overflow-hidden border border-white/5 bg-gray-950/20 rounded-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-800/40 text-gray-400 border-b border-white/5">
                      <th
                        className="px-6 py-3.5 font-semibold cursor-pointer hover:bg-gray-800/60 hover:text-gray-200 transition-colors select-none"
                        onClick={() => handleSort("name")}
                      >
                        Store Name{" "}
                        {sortBy === "name" && (sortOrder === "asc" ? "▲" : "▼")}
                      </th>
                      <th
                        className="px-6 py-3.5 font-semibold cursor-pointer hover:bg-gray-800/60 hover:text-gray-200 transition-colors select-none"
                        onClick={() => handleSort("email")}
                      >
                        Email{" "}
                        {sortBy === "email" &&
                          (sortOrder === "asc" ? "▲" : "▼")}
                      </th>
                      <th
                        className="px-6 py-3.5 font-semibold cursor-pointer hover:bg-gray-800/60 hover:text-gray-200 transition-colors select-none"
                        onClick={() => handleSort("address")}
                      >
                        Address{" "}
                        {sortBy === "address" &&
                          (sortOrder === "asc" ? "▲" : "▼")}
                      </th>
                      <th
                        className="px-6 py-3.5 font-semibold cursor-pointer hover:bg-gray-800/60 hover:text-gray-200 transition-colors select-none"
                        onClick={() => handleSort("rating")}
                      >
                        Overall Rating{" "}
                        {sortBy === "rating" &&
                          (sortOrder === "asc" ? "▲" : "▼")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {storesList.length === 0 && !isStoresFetching ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-6 py-12 text-center text-gray-500"
                        >
                          No stores registered on the platform.
                        </td>
                      </tr>
                    ) : (
                      storesList.map((s) => (
                        <tr
                          key={s.id}
                          className="hover:bg-white/2 transition-colors duration-150"
                        >
                          <td className="px-6 py-4 font-semibold text-gray-200">
                            {s.name}
                          </td>
                          <td className="px-6 py-4 text-gray-400">{s.email}</td>
                          <td
                            className="px-6 py-4 text-gray-400 max-w-[250px] truncate"
                            title={s.address}
                          >
                            {s.address}
                          </td>
                          <td className="px-6 py-4">
                            {s.rating > 0 ? (
                              <span className="inline-flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold px-2 py-0.5 rounded-md">
                                ★ {s.rating}
                              </span>
                            ) : (
                              <span className="text-[10px] text-gray-500 italic">
                                No ratings
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Create User */}
        {adminTab === "addUser" && (
          <form
            onSubmit={handleUserSubmit(handleCreateUser)}
            className="space-y-5 max-w-2xl"
            noValidate
          >
            <h3 className="text-xl font-bold text-gray-100 mb-4">
              Add New User
            </h3>

            <Field>
              <FieldLabel className="text-gray-300">Full Name</FieldLabel>
              <Input
                type="text"
                placeholder="Must be between 20 and 60 characters"
                className="bg-gray-800/40 border-white/10 text-white focus-visible:border-b-indigo-500 h-10 px-3"
                {...registerUser("name")}
              />
              {userErrors.name && (
                <FieldError className="text-red-400 mt-1">
                  ⚠ {userErrors.name.message}
                </FieldError>
              )}
            </Field>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field>
                <FieldLabel className="text-gray-300">Email Address</FieldLabel>
                <Input
                  type="email"
                  placeholder="name@roxiler.com"
                  className="bg-gray-800/40 border-white/10 text-white focus-visible:border-b-indigo-500 h-10 px-3"
                  {...registerUser("email")}
                />
                {userErrors.email && (
                  <FieldError className="text-red-400 mt-1">
                    ⚠ {userErrors.email.message}
                  </FieldError>
                )}
              </Field>

              <Field>
                <FieldLabel className="text-gray-300">User Role</FieldLabel>
                <select
                  className="bg-gray-800/40 border border-white/10 text-white rounded-lg h-10 px-3 outline-none text-sm focus:border-indigo-500 transition-colors w-full"
                  {...registerUser("role")}
                >
                  <option className="bg-gray-900 text-white" value="USER">
                    Normal User
                  </option>
                  <option className="bg-gray-900 text-white" value="ADMIN">
                    System Administrator
                  </option>
                  <option
                    className="bg-gray-900 text-white"
                    value="STORE_OWNER"
                  >
                    Store Owner
                  </option>
                </select>
              </Field>
            </div>

            <Field>
              <FieldLabel className="text-gray-300">Password</FieldLabel>
              <Input
                type="password"
                placeholder="8-16 chars, 1+ uppercase, 1+ special"
                className="bg-gray-800/40 border-white/10 text-white focus-visible:border-b-indigo-500 h-10 px-3"
                {...registerUser("password")}
              />
              {userErrors.password && (
                <FieldError className="text-red-400 mt-1">
                  ⚠ {userErrors.password.message}
                </FieldError>
              )}
            </Field>

            <Field>
              <FieldLabel className="text-gray-300">Address</FieldLabel>
              <Textarea
                placeholder="Address details (Max 400 characters)"
                className="bg-gray-800/40 border-white/10 text-white focus-visible:border-b-indigo-500 min-h-24 px-3"
                {...registerUser("address")}
              />
              {userErrors.address && (
                <FieldError className="text-red-400 mt-1">
                  ⚠ {userErrors.address.message}
                </FieldError>
              )}
            </Field>

            <Button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white h-10 px-6 font-medium mt-2"
              disabled={isCreateUserLoading}
            >
              {isCreateUserLoading ? (
                <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
              ) : (
                "Save User Info"
              )}
            </Button>
          </form>
        )}

        {/* Tab 4: Create Store */}
        {adminTab === "addStore" && (
          <form
            onSubmit={handleStoreSubmit(handleCreateStore)}
            className="space-y-5 max-w-2xl"
            noValidate
          >
            <h3 className="text-xl font-bold text-gray-100 mb-4">
              Register New Store
            </h3>

            <Field>
              <FieldLabel className="text-gray-300">Store Name</FieldLabel>
              <Input
                type="text"
                placeholder="Must be between 20 and 60 characters"
                className="bg-gray-800/40 border-white/10 text-white focus-visible:border-b-indigo-500 h-10 px-3"
                {...registerStore("name")}
              />
              {storeErrors.name && (
                <FieldError className="text-red-400 mt-1">
                  ⚠ {storeErrors.name.message}
                </FieldError>
              )}
            </Field>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field>
                <FieldLabel className="text-gray-300">Store Email</FieldLabel>
                <Input
                  type="email"
                  placeholder="storesupport@company.com"
                  className="bg-gray-800/40 border-white/10 text-white focus-visible:border-b-indigo-500 h-10 px-3"
                  {...registerStore("email")}
                />
                {storeErrors.email && (
                  <FieldError className="text-red-400 mt-1">
                    ⚠ {storeErrors.email.message}
                  </FieldError>
                )}
              </Field>

              <Field>
                <FieldLabel className="text-gray-300">
                  Assign Store Owner (Optional)
                </FieldLabel>
                <select
                  className="bg-gray-800/40 border border-white/10 text-white rounded-lg h-10 px-3 outline-none text-sm focus:border-indigo-500 transition-colors w-full"
                  {...registerStore("ownerId")}
                >
                  <option className="bg-gray-900 text-white" value="">
                    -- No Owner Assigned --
                  </option>
                  {ownersWithoutStores.map((o) => (
                    <option
                      key={o.id}
                      className="bg-gray-900 text-white"
                      value={o.id}
                    >
                      {o.name} ({o.email})
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field>
              <FieldLabel className="text-gray-300">Store Address</FieldLabel>
              <Textarea
                placeholder="Physical address of the store (Max 400 characters)"
                className="bg-gray-800/40 border-white/10 text-white focus-visible:border-b-indigo-500 min-h-24 px-3"
                {...registerStore("address")}
              />
              {storeErrors.address && (
                <FieldError className="text-red-400 mt-1">
                  ⚠ {storeErrors.address.message}
                </FieldError>
              )}
            </Field>

            <Button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white h-10 px-6 font-medium mt-2"
              disabled={isCreateStoreLoading}
            >
              {isCreateStoreLoading ? (
                <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
              ) : (
                "Save Store Details"
              )}
            </Button>
          </form>
        )}
      </Card>

      {/* User Details Modal Popup */}
      {selectedUserId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="w-full max-w-[540px] bg-gray-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
              <h3 className="text-lg font-bold text-gray-100">
                User Profile Details
              </h3>
              <button
                type="button"
                className="text-gray-500 hover:text-gray-200 text-2xl font-light hover:rotate-90 transition-all duration-150"
                onClick={() => setSelectedUserId(null)}
              >
                ×
              </button>
            </div>

            <div className="p-6">
              {isUserDetailLoading ? (
                <div className="flex flex-col items-center justify-center py-12 gap-4">
                  <span className="animate-spin rounded-full h-6 w-6 border-2 border-indigo-500 border-t-transparent" />
                  <span className="text-gray-400 text-xs">
                    Loading user profile details...
                  </span>
                </div>
              ) : selectedUser ? (
                <div className="space-y-4">
                  <div className="flex justify-between border-b border-white/5 pb-2 text-sm">
                    <span className="text-gray-400 font-semibold">Name</span>
                    <span className="text-gray-100 font-medium">
                      {selectedUser.name}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2 text-sm">
                    <span className="text-gray-400 font-semibold">
                      Email Address
                    </span>
                    <span className="text-gray-100 font-medium">
                      {selectedUser.email}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2 text-sm items-center">
                    <span className="text-gray-400 font-semibold">
                      User Role
                    </span>
                    <span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border ${
                          selectedUser.role === "ADMIN"
                            ? "bg-red-500/10 text-red-400 border-red-500/20"
                            : selectedUser.role === "STORE_OWNER"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                              : "bg-blue-500/10 text-blue-400 border-blue-500/20"
                        }`}
                      >
                        {selectedUser.role.replace("_", " ")}
                      </span>
                    </span>
                  </div>
                  <div className="flex flex-col border-b border-white/5 pb-2 text-sm gap-1">
                    <span className="text-gray-400 font-semibold">
                      Physical Address
                    </span>
                    <span className="text-gray-200 leading-relaxed text-xs">
                      {selectedUser.address}
                    </span>
                  </div>
                  {selectedUser.role === "STORE_OWNER" && (
                    <>
                      <div className="flex justify-between border-b border-white/5 pb-2 text-sm">
                        <span className="text-gray-400 font-semibold">
                          Owned Store
                        </span>
                        <span className="text-gray-100 font-medium">
                          {selectedUser.storeName || (
                            <span className="text-gray-500 italic">
                              None assigned
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between border-b border-white/5 pb-2 text-sm items-center">
                        <span className="text-gray-400 font-semibold">
                          Store Avg Rating
                        </span>
                        <span>
                          {selectedUser.rating !== null &&
                          selectedUser.rating !== undefined ? (
                            <span className="inline-flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold px-2 py-0.5 rounded-md">
                              ★ {selectedUser.rating}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-500 italic">
                              No ratings
                            </span>
                          )}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="text-center py-6 text-red-400">
                  Failed to load user information.
                </div>
              )}
            </div>

            <div className="flex justify-end px-6 py-4 bg-gray-950/20 border-t border-white/5">
              <Button
                variant="outline"
                className="border-white/10 hover:bg-white/5 text-gray-300 h-9"
                onClick={() => setSelectedUserId(null)}
              >
                Close Window
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
