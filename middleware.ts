import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Routes réservées par préfixe -> rôles autorisés
const PROTECTED_ROUTES: { prefix: string; roles: string[] }[] = [
  { prefix: "/eleve", roles: ["eleve", "admin"] },
  { prefix: "/admin", roles: ["admin"] },
];

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  if (path === "/formateur" || path.startsWith("/formateur/")) {
    const url = request.nextUrl.clone();
    url.pathname = path.replace(/^\/formateur/, "/admin");
    return NextResponse.redirect(url);
  }

  const match = PROTECTED_ROUTES.find((r) => path.startsWith(r.prefix));

  if (match) {
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("next", path);
      return NextResponse.redirect(url);
    }

    // Le rôle vient de la table profiles, pas des métadonnées client
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_blocked")
      .eq("id", user.id)
      .single();

    if (!profile || profile.is_blocked) {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }

    if (!match.roles.includes(profile.role)) {
      // Connecté mais mauvais rôle -> redirigé vers son propre espace
      const url = request.nextUrl.clone();
      url.pathname = `/${profile.role}`;
      return NextResponse.redirect(url);
    }
  }

  return response;
}

export const config = {
  matcher: ["/eleve/:path*", "/formateur/:path*", "/admin/:path*"],
};
