// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Skip middleware for RSC requests and API routes/ static files
  if (
    request.nextUrl.searchParams.has('_rsc') || 
    request.nextUrl.pathname.startsWith('/api') ||
    request.nextUrl.pathname.startsWith('/_next/static') ||
    request.nextUrl.pathname.startsWith('/_next/image') ||
    request.nextUrl.pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  if (request.nextUrl.searchParams.has('_rsc') || request.nextUrl.pathname.startsWith('/api')) {
    return NextResponse.next();
  }

  const token = request.cookies.get('auth-token')?.value;
  const userRole = request.cookies.get('user-role')?.value;
  const { pathname, searchParams } = request.nextUrl;

  // Check if this is an OAuth callback (has code and state params)
  const isOAuthCallback = searchParams.has('code') && searchParams.has('state');
  if (isOAuthCallback) {
    return NextResponse.next();
  }

  // Public routes that don't require authentication
  const publicRoutes = ['/login', '/signup', '/'];
  const authRoutes = ['/login', '/signup'];

  // Role-based route mapping
  const roleRoutes = {
    brand: '/brand',
    influencer: '/influencer',
    user: '/user'
  };

  // Check if current path is public
  const isPublicRoute = publicRoutes.includes(pathname);
  const isAuthRoute = authRoutes.includes(pathname);

  // If user is not authenticated and trying to access protected route
  if (!token && !isPublicRoute) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // If user is authenticated and trying to access auth pages
  if (token && isAuthRoute) {
    const role = userRole || 'user';
    const redirectPath = roleRoutes[role as keyof typeof roleRoutes] || '/user';
    return NextResponse.redirect(new URL(redirectPath, request.url));
  }

  // If authenticated user is on root, redirect to their dashboard
  if (token && pathname === '/') {
    const role = userRole || 'user';
    const dashboardPath = roleRoutes[role as keyof typeof roleRoutes] || '/user';
    return NextResponse.redirect(new URL(dashboardPath, request.url));
  }

  // Role-based access control for authenticated users
  if (token && userRole) {
    // Check if this is a role-specific route
    const roleSpecificRoute = Object.keys(roleRoutes).find(role => 
      pathname.startsWith(`/${role}`)
    );

    if (roleSpecificRoute) {
      // If accessing a role route that's not their own, redirect
      if (roleSpecificRoute !== userRole) {
        const correctPath = roleRoutes[userRole as keyof typeof roleRoutes] || '/user';
        //////console.log(`Wrong role access: ${roleSpecificRoute} !== ${userRole}, redirecting to:`, correctPath);
        return NextResponse.redirect(new URL(correctPath, request.url));
      }
      // If it's their own role route, allow access
      //////console.log('Allowing access to role route:', pathname);
    }
  }

  //////console.log('Allowing request to:', pathname);
  return NextResponse.next();
}

export const config = {
/*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|public).*)',
  ],
};