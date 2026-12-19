import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { isAdminPath } from '@/lib/admin/paths'

export const config = { matcher: ['/admin/:path*'] }

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request })
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) {
    if (!isAdminPath(request.nextUrl.pathname)) return response
    return NextResponse.redirect(new URL('/admin/login', request.url))
  }
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
      },
    },
  })
  const { data } = await supabase.auth.getUser()
  if (!data.user && isAdminPath(request.nextUrl.pathname)) {
    return NextResponse.redirect(new URL('/admin/login', request.url))
  }
  return response
}
