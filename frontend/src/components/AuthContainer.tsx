import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useLoginMutation, useSignupMutation } from "../store/apiSlice";
import {
  loginSchema,
  signupSchema,
  type LoginFormValues,
  type SignupFormValues,
} from "../lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import type { User } from "../store/authSlice";

export default function AuthContainer({
  onLoginSuccess,
}: {
  onLoginSuccess: (token: string, user: User) => void;
}) {
  const [isLogin, setIsLogin] = useState(true);
  const [login, { isLoading: isLoginLoading }] = useLoginMutation();
  const [signup, { isLoading: isSignupLoading }] = useSignupMutation();

  // Login Form
  const {
    register: registerLogin,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors },
    reset: resetLoginForm,
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  // Signup Form
  const {
    register: registerSignup,
    handleSubmit: handleSignupSubmit,
    formState: { errors: signupErrors },
    reset: resetSignupForm,
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
  });

  const toggleAuthMode = () => {
    setIsLogin(!isLogin);
    resetLoginForm();
    resetSignupForm();
  };

  const onLogin = async (data: LoginFormValues) => {
    try {
      const res = await login(data).unwrap();
      onLoginSuccess(res.token, res.user);
    } catch (err: any) {
      toast.error(err.data?.error || "Login failed. Please try again.");
    }
  };

  const onSignup = async (data: SignupFormValues) => {
    try {
      await signup(data).unwrap();
      toast.success("Registration successful! Please sign in.");
      setIsLogin(true);
      resetSignupForm();
    } catch (err: any) {
      toast.error(err.data?.error || "Registration failed. Please try again.");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[radial-gradient(circle_at_50%_0%,#1e1b4b_0%,#0b0f19_80%)] px-4">
      <Card className="w-full max-w-[480px] bg-gray-900/60 backdrop-blur-md border border-white/10 shadow-2xl rounded-2xl overflow-hidden p-6 sm:p-8">
        <CardHeader className="text-center pb-6">
          <CardTitle className="text-3xl font-bold tracking-tight">
            <span className="bg-linear-to-r from-indigo-300 to-indigo-500 bg-clip-text text-transparent">
              {isLogin ? "Welcome Back" : "Create Account"}
            </span>
          </CardTitle>
          <CardDescription className="text-gray-400 mt-2 text-sm">
            {isLogin
              ? "Sign in to access your ratings portal"
              : "Register as a normal user to rate stores"}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {isLogin ? (
            <form onSubmit={handleLoginSubmit(onLogin)} className="space-y-4">
              <Field>
                <FieldLabel className="text-gray-300">Email Address</FieldLabel>
                <Input
                  type="email"
                  placeholder="email@example.com"
                  className="bg-gray-800/40 border-white/10 text-white focus-visible:border-b-indigo-500 h-10 px-3"
                  {...registerLogin("email")}
                />
                {loginErrors.email && (
                  <FieldError className="text-red-400 mt-1">
                    ⚠ {loginErrors.email.message}
                  </FieldError>
                )}
              </Field>

              <Field>
                <FieldLabel className="text-gray-300">Password</FieldLabel>
                <Input
                  type="password"
                  placeholder="Your password"
                  className="bg-gray-800/40 border-white/10 text-white focus-visible:border-b-indigo-500 h-10 px-3"
                  {...registerLogin("password")}
                />
                {loginErrors.password && (
                  <FieldError className="text-red-400 mt-1">
                    ⚠ {loginErrors.password.message}
                  </FieldError>
                )}
              </Field>

              <Button
                type="submit"
                className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white transition-all duration-200 h-10 flex items-center justify-center font-medium"
                disabled={isLoginLoading}
              >
                {isLoginLoading ? (
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleSignupSubmit(onSignup)} className="space-y-4">
              <Field>
                <FieldLabel className="text-gray-300">Full Name</FieldLabel>
                <Input
                  type="text"
                  placeholder="Min 20, max 60 characters"
                  className="bg-gray-800/40 border-white/10 text-white focus-visible:border-b-indigo-500 h-10 px-3"
                  {...registerSignup("name")}
                />
                {signupErrors.name && (
                  <FieldError className="text-red-400 mt-1">
                    ⚠ {signupErrors.name.message}
                  </FieldError>
                )}
              </Field>

              <Field>
                <FieldLabel className="text-gray-300">Email Address</FieldLabel>
                <Input
                  type="email"
                  placeholder="email@example.com"
                  className="bg-gray-800/40 border-white/10 text-white focus-visible:border-b-indigo-500 h-10 px-3"
                  {...registerSignup("email")}
                />
                {signupErrors.email && (
                  <FieldError className="text-red-400 mt-1">
                    ⚠ {signupErrors.email.message}
                  </FieldError>
                )}
              </Field>

              <Field>
                <FieldLabel className="text-gray-300">Address</FieldLabel>
                <Textarea
                  placeholder="Max 400 characters"
                  className="bg-gray-800/40 border-white/10 text-white focus-visible:border-b-indigo-500 min-h-16 px-3"
                  {...registerSignup("address")}
                />
                {signupErrors.address && (
                  <FieldError className="text-red-400 mt-1">
                    ⚠ {signupErrors.address.message}
                  </FieldError>
                )}
              </Field>

              <Field>
                <FieldLabel className="text-gray-300">Password</FieldLabel>
                <Input
                  type="password"
                  placeholder="8-16 chars, 1+ uppercase, 1+ special"
                  className="bg-gray-800/40 border-white/10 text-white focus-visible:border-b-indigo-500 h-10 px-3"
                  {...registerSignup("password")}
                />
                {signupErrors.password && (
                  <FieldError className="text-red-400 mt-1">
                    ⚠ {signupErrors.password.message}
                  </FieldError>
                )}
              </Field>

              <Button
                type="submit"
                className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white transition-all duration-200 h-10 flex items-center justify-center font-medium"
                disabled={isSignupLoading}
              >
                {isSignupLoading ? (
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                ) : (
                  "Register"
                )}
              </Button>
            </form>
          )}

          <div className="text-center mt-6 text-sm text-gray-400">
            {isLogin ? (
              <>
                Don't have an account?{" "}
                <button
                  type="button"
                  onClick={toggleAuthMode}
                  className="text-indigo-400 hover:text-indigo-300 font-semibold underline focus:outline-none"
                >
                  Sign Up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={toggleAuthMode}
                  className="text-indigo-400 hover:text-indigo-300 font-semibold underline focus:outline-none"
                >
                  Log In
                </button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
