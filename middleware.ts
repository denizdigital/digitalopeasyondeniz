import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // 1. Kullanıcının gitmek istediği yol
  const path = request.nextUrl.pathname

  // 2. Cookie kontrolü 
  // (Önceki adımda admin login action'ında 'admin_session' adını vermiştik)
  const isAuthenticated = request.cookies.has('admin_session')

  // 3. GÜVENLİK KURALI: Admin Paneli Koruması
  // Eğer yol '/admin' ile başlıyorsa VE tam olarak '/admin' (login sayfası) değilse...
  // Örn: /admin/dashboard, /admin/settings
  if (path.startsWith('/admin') && path !== '/admin') {
    // Ve kullanıcı giriş yapmamışsa -> Login sayfasına fırlat
    if (!isAuthenticated) {
      return NextResponse.redirect(new URL('/admin', request.url))
    }
  }

  // 4. UX KURALI: Zaten giriş yapmış kullanıcıyı Login'de bekletme
  if (path === '/admin' && isAuthenticated) {
    return NextResponse.redirect(new URL('/admin/dashboard', request.url))
  }

  return NextResponse.next()
}

// 5. CONFIG: Middleware nerelerde çalışsın?
export const config = {
  matcher: [
    /*
     * Aşağıdaki yollar haricindeki tüm request'lerde çalışır:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Ancak biz özellikle '/admin' rotalarını hedefliyoruz.
     */
    '/admin/:path*',
  ],
}