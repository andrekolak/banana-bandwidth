import { NextRequest, NextResponse } from 'next/server';
import { match } from '@formatjs/intl-localematcher';
import Negotiator from 'negotiator';

const locales = ['en', 'mn'] as const;
const defaultLocale = 'en';

function getLocale(request: NextRequest): 'en' | 'mn' {
  const negotiatorHeaders: Record<string, string> = {};
  request.headers.forEach((value, key) => (negotiatorHeaders[key] = value));
  const languages = new Negotiator({ headers: negotiatorHeaders }).languages();
  return match(languages, locales as unknown as string[], defaultLocale) as 'en' | 'mn';
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/_next') || pathname.startsWith('/api') || pathname === '/favicon.ico') {
    return;
  }

  if (pathname === '/en' || pathname === '/mn' || pathname.startsWith('/en/') || pathname.startsWith('/mn/')) {
    return;
  }

  const locale = getLocale(request);
  return NextResponse.redirect(new URL(`/${locale}${pathname}`, request.url));
}

export const config = { matcher: ['/((?!_next|api|favicon.ico).*)'] };
