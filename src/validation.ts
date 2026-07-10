import { z } from "zod";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const makePasswordSchema = (msg: string) =>
  z
    .string()
    .min(8, msg)
    .max(16, msg)
    .refine((val) => /[A-Z]/.test(val) && /[^A-Za-z0-9]/.test(val), msg);

//Auth Signup Schema
export const signupSchema = z.object({
  name: z
    .string()
    .min(20, "Name must be between 20 and 60 characters")
    .max(60, "Name must be between 20 and 60 characters"),
  email: z.string().regex(emailRegex, "Invalid email address format"),
  address: z.string().max(400, "Address cannot exceed 400 characters"),
  password: makePasswordSchema(
    "Password must be 8-16 characters and contain at least one uppercase letter and one special character",
  ),
});

//Change Password Schema
export const changePasswordSchema = z.object({
  oldPassword: z.string().min(1, "Old password and new password are required"),
  newPassword: makePasswordSchema(
    "New password must be 8-16 characters and contain at least one uppercase letter and one special character",
  ),
});

//Admin Create User Schema
export const adminCreateUserSchema = z.object({
  name: z
    .string()
    .min(20, "Name must be between 20 and 60 characters")
    .max(60, "Name must be between 20 and 60 characters"),
  email: z.string().regex(emailRegex, "Invalid email format"),
  address: z.string().max(400, "Address cannot exceed 400 characters"),
  password: makePasswordSchema(
    "Password must be 8-16 characters and contain at least one uppercase letter and one special character",
  ),
  role: z.enum(["ADMIN", "USER", "STORE_OWNER"], {
    message: "Invalid user role",
  }),
});

//Admin Create Store Schema
export const adminCreateStoreSchema = z.object({
  name: z
    .string()
    .min(20, "Store Name must be between 20 and 60 characters")
    .max(60, "Store Name must be between 20 and 60 characters"),
  email: z.string().regex(emailRegex, "Invalid store email format"),
  address: z.string().max(400, "Store Address cannot exceed 400 characters"),
  ownerId: z.any().optional(),
});

//Rate Store Schema
export const rateStoreSchema = z.object({
  value: z.preprocess(
    (val) => {
      if (val === "" || val === null || val === undefined) return NaN;
      return Number(val);
    },
    z
      .number({ message: "Rating must be an integer between 1 and 5" })
      .int("Rating must be an integer between 1 and 5")
      .min(1, "Rating must be an integer between 1 and 5")
      .max(5, "Rating must be an integer between 1 and 5"),
  ),
});

//Validation Helper
export const validateRequest = (
  schema: z.ZodSchema,
  data: any,
): string | null => {
  const result = schema.safeParse(data);
  if (!result.success) {
    return result.error.issues[0].message;
  }
  return null;
};
