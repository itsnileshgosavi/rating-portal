import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { BASE_URL, API_ROUTES } from "../constants/api";
import { type User } from "./authSlice";

export interface Store {
  id: number;
  name: string;
  address: string;
  overallRating: number;
  myRating: number | null;
}

export interface CustomerRating {
  ratingId: number;
  value: number;
  createdAt: string;
  userName: string;
  userEmail: string;
}

export interface StoreOwnerDashboard {
  hasStore: boolean;
  storeName?: string;
  averageRating?: number;
  ratings?: CustomerRating[];
  message?: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
}

export interface AdminStore {
  id: number;
  name: string;
  email: string;
  address: string;
  rating: number;
}

export interface OwnerWithoutStore {
  id: number;
  name: string;
  email: string;
}

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as { auth: { token: string } }).auth.token;
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: [
    "Stores",
    "AdminUsers",
    "AdminStores",
    "StoreOwnerDashboard",
    "AdminStats",
    "OwnersWithoutStores",
    "UserDetail",
  ],
  endpoints: (builder) => ({
    // Auth Endpoints
    login: builder.mutation<
      { token: string; user: User },
      Record<string, string>
    >({
      query: (credentials) => ({
        url: API_ROUTES.auth.login,
        method: "POST",
        body: credentials,
      }),
    }),
    signup: builder.mutation<User, Record<string, string>>({
      query: (userData) => ({
        url: API_ROUTES.auth.signup,
        method: "POST",
        body: userData,
      }),
    }),
    changePassword: builder.mutation<{ message: string }, Record<string, string>>({
      query: (passwords) => ({
        url: API_ROUTES.auth.changePassword,
        method: "POST",
        body: passwords,
      }),
    }),

    // User Dashboard Endpoints
    getUserStores: builder.query<
      Store[],
      { search?: string; sortBy?: string; sortOrder?: string }
    >({
      query: ({ search = "", sortBy = "name", sortOrder = "asc" }) => ({
        url: `${API_ROUTES.user.stores}?search=${encodeURIComponent(search)}&sortBy=${sortBy}&sortOrder=${sortOrder}`,
      }),
      providesTags: ["Stores"],
    }),
    rateStore: builder.mutation<any, { id: number; value: number }>({
      query: ({ id, value }) => ({
        url: API_ROUTES.user.rateStore(id),
        method: "POST",
        body: { value },
      }),
      invalidatesTags: ["Stores"],
    }),

    // Store Owner Dashboard Endpoints
    getStoreOwnerDashboard: builder.query<
      StoreOwnerDashboard,
      { sortBy?: string; sortOrder?: string }
    >({
      query: ({ sortBy = "userName", sortOrder = "asc" }) => ({
        url: `${API_ROUTES.storeOwner.dashboard}?sortBy=${sortBy}&sortOrder=${sortOrder}`,
      }),
      providesTags: ["StoreOwnerDashboard"],
    }),

    // Admin Dashboard Endpoints
    getAdminDashboard: builder.query<DashboardStats, void>({
      query: () => API_ROUTES.admin.dashboard,
      providesTags: ["AdminStats"],
    }),
    getAdminUsers: builder.query<
      User[],
      { search?: string; role?: string; sortBy?: string; sortOrder?: string }
    >({
      query: ({ search = "", role = "", sortBy = "name", sortOrder = "asc" }) => ({
        url: `${API_ROUTES.admin.users}?search=${encodeURIComponent(search)}&role=${role}&sortBy=${sortBy}&sortOrder=${sortOrder}`,
      }),
      providesTags: ["AdminUsers"],
    }),
    getAdminUserDetail: builder.query<User, number>({
      query: (id) => API_ROUTES.admin.userDetail(id),
      providesTags: (_result, _error, id) => [{ type: "UserDetail", id }],
    }),
    createAdminUser: builder.mutation<User, any>({
      query: (userData) => ({
        url: API_ROUTES.admin.users,
        method: "POST",
        body: userData,
      }),
      invalidatesTags: ["AdminUsers", "AdminStats"],
    }),
    getAdminStores: builder.query<
      AdminStore[],
      { search?: string; sortBy?: string; sortOrder?: string }
    >({
      query: ({ search = "", sortBy = "name", sortOrder = "asc" }) => ({
        url: `${API_ROUTES.admin.stores}?search=${encodeURIComponent(search)}&sortBy=${sortBy}&sortOrder=${sortOrder}`,
      }),
      providesTags: ["AdminStores"],
    }),
    createAdminStore: builder.mutation<any, any>({
      query: (storeData) => ({
        url: API_ROUTES.admin.stores,
        method: "POST",
        body: storeData,
      }),
      invalidatesTags: ["AdminStores", "AdminStats", "OwnersWithoutStores"],
    }),
    getOwnersWithoutStores: builder.query<OwnerWithoutStore[], void>({
      query: () => API_ROUTES.admin.ownersWithoutStores,
      providesTags: ["OwnersWithoutStores"],
    }),
  }),
});

export const {
  useLoginMutation,
  useSignupMutation,
  useChangePasswordMutation,
  useGetUserStoresQuery,
  useRateStoreMutation,
  useGetStoreOwnerDashboardQuery,
  useGetAdminDashboardQuery,
  useGetAdminUsersQuery,
  useGetAdminUserDetailQuery,
  useCreateAdminUserMutation,
  useGetAdminStoresQuery,
  useCreateAdminStoreMutation,
  useGetOwnersWithoutStoresQuery,
} = apiSlice;
