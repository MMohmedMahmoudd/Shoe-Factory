import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isSupabaseConfigured, SUPABASE_ANON_KEY, SUPABASE_URL } from '@/shared/lib/supabase/env';

/** Refreshes the Supabase session cookie and keeps signed-out visitors on /login. */
export async function proxy(request: NextRequest) {
    if (!isSupabaseConfigured) return NextResponse.next();

    let response = NextResponse.next({ request });
    const client = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        cookies: {
            getAll: () => request.cookies.getAll(),
            setAll: (cookiesToSet) => {
                cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
                response = NextResponse.next({ request });
                cookiesToSet.forEach(({ name, value, options }) =>
                    response.cookies.set(name, value, options),
                );
            },
        },
    });

    const {
        data: { user },
    } = await client.auth.getUser();
    const isLogin = request.nextUrl.pathname === '/login';

    if (user ? !isLogin : isLogin) return response;

    const redirect = NextResponse.redirect(new URL(user ? '/' : '/login', request.url));
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
}

export const config = {
    matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp)$).*)'],
};
