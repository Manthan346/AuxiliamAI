import axios from "axios";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { getSession, useSession } from "next-auth/react";

import { SignupType } from "./lib/zod/user-validation";
import { PrepType } from "./lib/zod/prep-validation";
import { ParamValue } from "next/dist/server/request/params";

const backend = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3001",
  withCredentials: true,

})

export const getApiErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError<{ message?: unknown; error?: unknown }>(error)) {
    const responseData = error.response?.data
    const message = responseData?.message ?? responseData?.error

    if (typeof message === "string" && message.trim()) {
      if (/not verified|verify your email/i.test(message)) {
        return "Your email is not verified. Please verify your email to continue."
      }

      return message
    }

    return fallback
  }

  return error instanceof Error && error.message ? error.message : fallback
}


backend.interceptors.response.use(
  (res) => res,

  async (error) => {
    const originalRequest = error.config
    const requestUrl = originalRequest?.url ?? ""
    const responseMessage = error.response?.data?.message
    const isEmailVerificationError =
      typeof responseMessage === "string" &&
      /not verified|verify your email/i.test(responseMessage)
    const isRefreshRequest = requestUrl.includes("/api/v1/auth/refresh")

    if (
      error.response?.status === 401 &&
      !isEmailVerificationError &&
      !isRefreshRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true

      try {
        await backend.post("/api/v1/auth/refresh")

        return backend(originalRequest)
      } catch (err) {
        if (window.location.pathname !== "/signups") {
          const signIn = new URL("/signups", window.location.origin)
          signIn.searchParams.set(
            "next",
            `${window.location.pathname}${window.location.search}${window.location.hash}`
          )
          window.location.assign(signIn.toString())
        }

        return Promise.reject(err)
      }
    }

    return Promise.reject(error)
  }
)

//create user
export const signUps = (email: SignupType) => {
  return backend.post("/api/v1/user/register",
    email
  )

}

export const verifyOtp = (otp: string) => {
  return backend.post("/api/v1/user/verify-email", {
    otp
  })

}

export const sendOtpToEmail = () => {
  return backend.get("/api/v1/user/send-email")
}

export const createInterviewSession = (sessionDetail: PrepType) => {
  return backend.post("/api/v1/interview/create-interview", sessionDetail)
}

export const cancelInterview = (interviewId: string) => {
  return backend.patch(`/api/v1/interview/${interviewId}/cancel`)
}

export const interviewEvaluationById = (id: ParamValue) => {
  return backend.get(`api/v1/interview/evaluation/${id}`)

}

export const  getIntrviewQuestionEvaluation = (id: ParamValue) => {
  return backend.get(`api/v1/interview/questions/${id}`)

}

export const getAllInterviews = (page: number = 1, limit: number = 10) => {
  return backend.get(`api/v1/user/user-interviews?page=${page}&limit=${limit}`)
}

export const getUserEmail = () => {
  return backend.get("/api/v1/user/email")
}

export const signOutUser = () => {
  return backend.post("/api/v1/user/signout")
}

export const getInterviewOptions = () => {
  return backend.get('api/v1/interview/options')
}