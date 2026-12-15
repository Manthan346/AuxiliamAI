
import { NextResponse, type NextRequest } from "next/server"

const ACCESS_COOKIE = "accessToken"
const REFRESH_COOKIE = "refreshToken"

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value
  const hasToken = Boolean(accessToken || refreshToken)

  // Public authentication route
  if (pathname === "/signups") {
    if (hasToken) {
      return NextResponse.redirect(
        new URL("/dashboard", request.url)
      )
    }

    return NextResponse.next()
  }
  
  // Homepage
  if (pathname === "/") {
    if (hasToken) {
      return NextResponse.redirect(
        new URL("/dashboard", request.url)
      )
    }

    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  // Dashboard API endpoints enforce auth; their host-only cookie is not visible here.
  matcher: ["/", "/signups"],
}
