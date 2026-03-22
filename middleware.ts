import { getToken } from 'next-auth/jwt'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })
  const { pathname } = req.nextUrl

  console.log('Middleware:', { pathname, hasToken: !!token, role: token?.role })

  // Admin routes: require admin role
  if (pathname.startsWith('/admin')) {
    // Skip middleware for the login page itself to avoid redirect loops
    if (pathname.startsWith('/admin/login')) {
      return NextResponse.next()
    }

    if (!token || token.role !== 'admin') {
      console.log('Redirecting to /admin/login from:', pathname)
      const url = new URL('/admin/login', req.url)
      // Add the current path as a callback if it's not already login
      if (pathname !== '/admin') {
        url.searchParams.set('callbackUrl', pathname)
      }
      return NextResponse.redirect(url)
    }
  }

  // Booking: requires any logged-in user
  if (pathname.startsWith('/booking')) {
    if (!token) {
      const url = new URL('/login', req.url)
      url.searchParams.set('next', pathname)
      return NextResponse.redirect(url)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/booking/:path*'],
}
