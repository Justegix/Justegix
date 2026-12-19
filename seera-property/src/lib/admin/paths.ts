/** True for admin pages that require login (everything under /admin except the login page). */
export function isAdminPath(pathname: string): boolean {
  if (pathname === '/admin/login' || pathname.startsWith('/admin/login/')) return false
  return pathname === '/admin' || pathname.startsWith('/admin/')
}
