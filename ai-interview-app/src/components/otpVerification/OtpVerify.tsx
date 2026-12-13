"use client"

import { getApiErrorMessage, sendOtpToEmail, verifyOtp } from "@/api"
import { Button } from "@/components/ui/button"
import React, { useRef, useState, useEffect } from "react"
import { useRouter } from "next/navigation"

function VerifyOtp() {
  const router = useRouter()
  const digits = 5
  
  const [otp, setOtp] = useState(
    new Array(digits).fill("")
  )
  const [resendCooldown, setResendCooldown] = useState(60)
  const [isResending, setIsResending] = useState(false)
  const [requestError, setRequestError] = useState("")

  const digitRef = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    digitRef.current[0]?.focus()
  }, [])

  useEffect(() => {
    if (resendCooldown === 0) return

    const timeout = window.setTimeout(() => {
      setResendCooldown((seconds) => Math.max(0, seconds - 1))
    }, 1000)

    return () => window.clearTimeout(timeout)
  }, [resendCooldown])

  const handleText = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return

    const newDigits = [...otp]
    newDigits[index] = value.slice(-1)
    setOtp(newDigits)

    value && digitRef.current[index + 1]?.focus()
  }

  const handleOnKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === "Backspace") {
      !e.currentTarget.value &&
        digitRef.current[index - 1]?.focus()
    }
  }

  const handleOtpVerify = async () => {
    setRequestError("")

    try {
      const finalOtp = otp.join("")
      const res = await verifyOtp(finalOtp)
      if (res.status === 200) {
        router.push("/dashboard")
      }
    } catch (error: unknown) {
      setRequestError(
        getApiErrorMessage(error, "Unable to verify the code. Please try again.")
      )
    }
  }

  const handleResend = async () => {
    if (resendCooldown > 0 || isResending) return

    setIsResending(true)
    setRequestError("")

    try {
      await sendOtpToEmail()
      setResendCooldown(60)
    } catch (error: unknown) {
      setRequestError(
        getApiErrorMessage(error, "Unable to resend the code. Please try again.")
      )
    } finally {
      setIsResending(false)
    }
  }

  const isComplete = otp.every((digit) => digit !== "")

  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-background px-4 py-6">
      <div className="w-full max-w-md rounded-3xl border border-border bg-card p-5 shadow-2xl sm:p-8">

        {/* Header */}
        <div className="text-center space-y-3">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center">
            <svg
              className="h-7 w-7 text-primary"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M12 17v.01" />
              <path d="M7 10V7a5 5 0 0 1 10 0v3" />
              <rect x="5" y="10" width="14" height="10" rx="2" />
            </svg>
          </div>

          <h1 className="text-2xl font-bold text-foreground">
            OTP Verification
          </h1>

          <p className="text-sm text-muted-foreground leading-relaxed">
            Enter the 5 digit verification code sent to your email.
          </p>
        </div>

        {/* OTP Inputs */}
        <div className="mt-8 flex justify-center gap-2 sm:gap-3">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                digitRef.current[index] = el
              }}
              value={otp[index]}
              onChange={(e) =>
                handleText(index, e.target.value)
              }
              onKeyDown={(e) =>
                handleOnKeyDown(e, index)
              }
              maxLength={1}
              type="text"
              className="size-[clamp(2.5rem,12vw,3rem)] rounded-2xl border border-border bg-background text-center text-xl font-semibold text-foreground outline-none transition-all duration-200 focus:border-primary focus:ring-4 focus:ring-primary/15 sm:size-14 sm:text-2xl"
            />
          ))}
        </div>

        {/* Progress */}
        <div className="flex justify-center gap-2 mt-5">
          {otp.map((digit, index) => (
            <div
              key={index}
              className={`h-2 rounded-full transition-all duration-300 ${
                digit
                  ? "w-6 bg-primary"
                  : "w-2 bg-muted"
              }`}
            />
          ))}
        </div>

        {/* Verify Button */}
        <Button
          disabled={!isComplete}
          className={`mt-8 w-full h-12 rounded-3xl
            font-medium text-sm
            transition-all duration-200
            ${
              isComplete
                ? "bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.98]"
                : "bg-muted text-muted-foreground cursor-not-allowed"
            }
          `}
          onClick={()=> handleOtpVerify()}
        >
          Verify Code
        </Button>

        {/* Footer */}
        <div className="mt-6 text-center text-sm flex justify-center text-muted-foreground">
          Didn&apos;t receive code?{" "}
          <button
            type="button"
            disabled={resendCooldown > 0 || isResending}
            className={`font-medium ${
              resendCooldown === 0 && !isResending
                ? "text-primary hover:underline"
                : "cursor-not-allowed text-muted-foreground"
            }`}
            onClick={handleResend}
          >
            {isResending
              ? "Sending..."
              : resendCooldown > 0
                ? `Resend in 00:${String(resendCooldown).padStart(2, "0")}`
                : "Resend"}
          </button>
        </div>
        {requestError && (
          <p role="alert" className="mt-3 text-center text-sm text-destructive">
            {requestError}
          </p>
        )}
      </div>
    </div>
  )
}

export default VerifyOtp