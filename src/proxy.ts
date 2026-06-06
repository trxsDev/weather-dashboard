import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { fallbackLng, languages } from './app/i18n/settings';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if pathname starts with any supported language
  const pathnameHasLocale = languages.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  if (pathnameHasLocale) return;

  // Detect preferred locale
  const acceptLanguage = request.headers.get('accept-language');
  let detectedLocale = fallbackLng;

  if (acceptLanguage) {
    const preferredLanguage = acceptLanguage
      .split(',')
      .map((lang) => lang.split(';')[0].trim().substring(0, 2))
      .find((lang) => languages.includes(lang));
    if (preferredLanguage) {
      detectedLocale = preferredLanguage;
    }
  }

  request.nextUrl.pathname = `/${detectedLocale}${pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // Matcher ignoring public files, api routes, and static Next.js assets
  matcher: ['/((?!api|_next/static|_next/image|assets|favicon.ico|sw.js|locales).*)'],
};
