export const BASE_URL = "http://localhost:3000";

export const API_ROUTES = {
  auth: {
    signup: "/api/auth/signup",
    login: "/api/auth/login",
    changePassword: "/api/auth/change-password",
  },
  user: {
    stores: "/api/user/stores",
    rateStore: (id: string | number) => `/api/user/stores/${id}/rate`,
  },
  storeOwner: {
    dashboard: "/api/store-owner/dashboard",
  },
  admin: {
    dashboard: "/api/admin/dashboard",
    users: "/api/admin/users",
    userDetail: (id: string | number) => `/api/admin/users/${id}`,
    stores: "/api/admin/stores",
    ownersWithoutStores: "/api/admin/owners-without-stores",
  },
} as const;
