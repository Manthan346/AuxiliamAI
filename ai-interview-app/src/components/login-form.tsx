"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { Mail } from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import axios from "axios"

import { Button } from "@/components/ui/button"

import { Input } from "@/components/ui/input"

import {
  SignupType,
  signupSchema,
} from "@/lib/zod/user-validation"
import { getApiErrorMessage, getUserEmail, sendOtpToEmail, signUps } from "@/api"
  
export function LoginForm() {
  const [mode, setMode] = useState<"signup" | "signin">("signup")
  const [requestError, setRequestError] = useState("")
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const router = useRouter()

  useEffect(() => {
    let active = true

    getUserEmail()
      .then(() => {
        if (!active) return

        const next = new URLSearchParams(window.location.search).get("next")
        let destination = "/dashboard"

        if (next) {
          try {
            const target = new URL(next, window.location.origin)
            if (target.origin === window.location.origin) {
              destination = `${target.pathname}${target.search}${target.hash}`
            }
          } catch (error) {
            console.error("Invalid post-login redirect path:", error)
          }
        }

        router.replace(destination)
      })
      .catch((error: unknown) => {
        if (!active) return

        if (!axios.isAxiosError(error) || error.response?.status !== 401) {
          console.error("Failed to check the current session:", error)
        }

        setIsCheckingSession(false)
      })

    return () => {
      active = false
    }
  }, [router])

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<SignupType>({
    resolver: zodResolver(signupSchema as any),
    defaultValues: {
      email: "",
    },
  })

  const isSignIn = mode === "signin"

  if (isCheckingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground" role="status">
        Checking your session...
      </div>
    )
  }

  const onSubmit = async (data: SignupType) => {
    setRequestError("")

    try {
      await signUps(data)
      await sendOtpToEmail()
      router.push("/verify")
      reset()
    } catch (error: unknown) {
      setRequestError(
        getApiErrorMessage(
          error,
          "Unable to send the verification code. Please try again."
        )
      )
    }
  }

  return (
    <section className="min-h-screen bg-background p-4 md:p-6">
      <div className="grid min-h-[95vh] overflow-hidden rounded-4xl border bg-card">
        {/* Left */}
        <div className="relative flex flex-col bg-background px-6 py-8 md:px-10">
          

          <div className="flex flex-1 items-center justify-center">
            <div className="w-full max-w-sm space-y-6">
              <div className="space-y-3 text-center">
                <img
                  src="/logo/AuxiliamAI.png"
                  alt="Auxiliam AI logo"
                  width={96}
                  height={96}
                  className="mx-auto size-24 object-contain"
                />

                <h1 className="text-3xl font-semibold tracking-tight">
                  {isSignIn ? "Welcome Back" : "Welcome to Auxiliam AI"}
                </h1>

                <p className="text-sm leading-6 text-muted-foreground">
                  {isSignIn
                    ? "Sign in and continue your training."
                    : "Create your account"}
                </p>
              </div>

              <div className="text-center text-sm text-muted-foreground">
                or
              </div>

              {/* Form */}
              <form method="post"
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <div className="space-y-1">
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                    <Input
                      type="email"
                      placeholder="Enter email address"
                      className="h-12 rounded-xl bg-background pl-11"
                      {...register("email")}
                    />
                  </div>

                  {errors.email && (
                    <p className="text-sm text-red-500">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-12 w-full rounded-xl text-base font-medium"
                >
                  {isSubmitting
                    ? "Please wait..."
                    : isSignIn
                      ? "Sign In"
                      : "Continue"}
                </Button>

                {requestError && (
                  <p role="alert" className="text-sm text-destructive">
                    {requestError}
                  </p>
                )}
              </form>

              <p className="text-center text-xs leading-5 text-muted-foreground">
                By continuing, you agree to our{" "}
                <Link
                  href="/terms"
                  className="underline underline-offset-4 hover:text-foreground"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  className="underline underline-offset-4 hover:text-foreground"
                >
                  Privacy Policy
                </Link>
                .
              </p>

              <p className="text-center text-sm text-muted-foreground">
                {isSignIn
                  ? "New here?"
                  : "Already have an account?"}{" "}
                <button
                  type="button"
                  onClick={() =>
                    {
                      setRequestError("")
                      setMode(isSignIn ? "signup" : "signin")
                    }
                  }
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  {isSignIn ? "Sign up" : "Sign in"}
                </button>
              </p>
            </div>
          </div>
        </div>

        {/* Right */}
       
      </div>
    </section>
  )
}