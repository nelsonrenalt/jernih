import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/** Menyegarkan sesi Supabase untuk halaman perangkat desa. */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (daftar) => {
        daftar.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        daftar.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getUser();
  if (!data.user && request.nextUrl.pathname.startsWith("/dasbor")) {
    return NextResponse.redirect(new URL("/masuk", request.url));
  }
  // /masuk tidak dialihkan diam-diam: halaman itu sendiri menjelaskan bahwa sesi
  // masih aktif dan memberi pilihan lanjut ke dasbor atau keluar.
  return response;
}

export const config = {
  matcher: ["/dasbor/:path*", "/masuk"],
};
