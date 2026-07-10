import { z } from "zod";

export const passwordValidation = z
  .string()
  .min(1, "Password is required")
  .refine(
    (val) =>
      val.length >= 8 &&
      val.length <= 16 &&
      /[A-Z]/.test(val) &&
      /[^A-Za-z0-9]/.test(val),
    "Password must be 8-16 characters and contain at least one uppercase letter and one special character"
  );

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Must be a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const signupSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .min(20, "Name must be between 20 and 60 characters")
    .max(60, "Name must be between 20 and 60 characters"),
  email: z
    .string()
    .min(1, "Email is required")
    .email("Must be a valid email address"),
  address: z
    .string()
    .min(1, "Address is required")
    .max(400, "Address cannot exceed 400 characters"),
  password: passwordValidation,
});

export const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(1, "Current password is required"),
    newPassword: passwordValidation,
    confirmPassword: z.string().min(1, "Confirm password is required"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New password and confirmation password do not match",
    path: ["confirmPassword"],
  });

export const adminCreateUserSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .min(20, "Name must be between 20 and 60 characters")
    .max(60, "Name must be between 20 and 60 characters"),
  email: z
    .string()
    .min(1, "Email is required")
    .email("Must be a valid email address"),
  role: z.enum(["USER", "ADMIN", "STORE_OWNER"]),
  password: passwordValidation,
  address: z
    .string()
    .min(1, "Address is required")
    .max(400, "Address cannot exceed 400 characters"),
});

export const adminCreateStoreSchema = z.object({
  name: z
    .string()
    .min(1, "Store Name is required")
    .min(20, "Store Name must be between 20 and 60 characters")
    .max(60, "Store Name must be between 20 and 60 characters"),
  email: z
    .string()
    .min(1, "Store Email is required")
    .email("Must be a valid email address"),
  address: z
    .string()
    .min(1, "Store Address is required")
    .max(400, "Store Address cannot exceed 400 characters"),
  ownerId: z.string().optional(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type SignupFormValues = z.infer<typeof signupSchema>;
export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
export type AdminCreateUserFormValues = z.infer<typeof adminCreateUserSchema>;
export type AdminCreateStoreFormValues = z.infer<typeof adminCreateStoreSchema>;
