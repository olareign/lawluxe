// middleware.ts
import { getToken } from 'next-auth/jwt'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  try {
    // Admin routes — read admin cookie only
    if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
      const adminToken = await getToken({
        req,
        secret:     process.env.NEXTAUTH_SECRET_ADMIN || process.env.NEXTAUTH_SECRET,
        cookieName: 'lawluxe-admin-session',
      })
      if (!adminToken || adminToken.role !== 'admin') {
        const loginUrl = new URL('/admin/login', req.url)
        // Preserve the original URL so admin can be redirected back after login
        if (pathname !== '/admin') {
          loginUrl.searchParams.set('callbackUrl', pathname)
        }
        return NextResponse.redirect(loginUrl)
      }
    }

    // Customer-only routes
    const customerOnlyPaths = ['/booking', '/account']
    if (customerOnlyPaths.some((p) => pathname.startsWith(p))) {
      const customerToken = await getToken({
        req,
        secret:     process.env.NEXTAUTH_SECRET_CUSTOMER || process.env.NEXTAUTH_SECRET,
        cookieName: 'lawluxe-customer-session',
      })
      if (!customerToken) {
        const loginUrl = new URL('/login', req.url)
        loginUrl.searchParams.set('next', pathname)
        return NextResponse.redirect(loginUrl)
      }
    }
  } catch (err) {
    // If token verification fails (e.g. wrong secret), redirect to login
    console.error('[middleware] token error:', err)
    if (pathname.startsWith('/admin')) {
      return NextResponse.redirect(new URL('/admin/login', req.url))
    }
    return NextResponse.redirect(new URL('/login', req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/booking/:path*', '/account/:path*'],
}
