import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useChangePasswordMutation } from "../store/apiSlice";
import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from "../lib/validation";

// Shadcn imports
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";

export default function ChangePasswordWidget({
  token: _token,
  setAlert: _setAlert,
}: {
  token: string;
  setAlert?: (a: { type: "success" | "danger"; message: string } | null) => void;
}) {
  const [changePassword, { isLoading }] = useChangePasswordMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSubmit = async (data: ChangePasswordFormValues) => {
    try {
      const response = await changePassword({
        oldPassword: data.oldPassword,
        newPassword: data.newPassword,
      }).unwrap();

      toast.success(response.message || "Your password has been changed successfully!");
      reset();
    } catch (err: any) {
      toast.error(err.data?.error || "Failed to update password. Please try again.");
    }
  };

  return (
    <Card className="w-full max-w-[500px] mx-auto bg-gray-900/60 backdrop-blur-md border border-white/10 shadow-2xl rounded-2xl p-6 sm:p-8 mt-8">
      <CardHeader className="pb-6">
        <CardTitle className="text-2xl font-bold text-gray-100">
          Update Password
        </CardTitle>
        <CardDescription className="text-gray-400 text-sm mt-1">
          Change your password below. Make sure it adheres to password validation guidelines.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field>
            <FieldLabel className="text-gray-300">Current Password</FieldLabel>
            <Input
              type="password"
              className="bg-gray-800/40 border-white/10 text-white focus-visible:border-b-indigo-500 h-10 px-3"
              {...register("oldPassword")}
            />
            {errors.oldPassword && (
              <FieldError className="text-red-400 mt-1">
                ⚠ {errors.oldPassword.message}
              </FieldError>
            )}
          </Field>

          <Field>
            <FieldLabel className="text-gray-300">New Password</FieldLabel>
            <Input
              type="password"
              placeholder="8-16 chars, 1+ uppercase, 1+ special"
              className="bg-gray-800/40 border-white/10 text-white focus-visible:border-b-indigo-500 h-10 px-3"
              {...register("newPassword")}
            />
            {errors.newPassword && (
              <FieldError className="text-red-400 mt-1">
                ⚠ {errors.newPassword.message}
              </FieldError>
            )}
          </Field>

          <Field>
            <FieldLabel className="text-gray-300">Confirm New Password</FieldLabel>
            <Input
              type="password"
              className="bg-gray-800/40 border-white/10 text-white focus-visible:border-b-indigo-500 h-10 px-3"
              {...register("confirmPassword")}
            />
            {errors.confirmPassword && (
              <FieldError className="text-red-400 mt-1">
                ⚠ {errors.confirmPassword.message}
              </FieldError>
            )}
          </Field>

          <Button
            type="submit"
            className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white transition-all duration-200 h-10 flex items-center justify-center font-medium"
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
            ) : (
              "Change Password"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
