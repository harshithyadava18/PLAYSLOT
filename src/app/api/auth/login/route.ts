import { NextResponse } from "next/server";
import { verifyUserCredentials, findUserByEmail } from "@/lib/storage";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    // Try Supabase auth if configured
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: supaAuth, error: supaErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password.trim(),
        });
        if (!supaErr && supaAuth?.user) {
          // Find or sync with local storage
          let local = findUserByEmail(email);
          const safeUser = local
            ? { id: local.id, name: local.name, email: local.email, phone: local.phone, role: local.role, createdAt: local.createdAt }
            : {
                id: supaAuth.user.id,
                name: (supaAuth.user.user_metadata?.full_name as string) || "Player",
                email: supaAuth.user.email || email,
                phone: (supaAuth.user.user_metadata?.phone as string) || "",
                role: "customer" as const,
                createdAt: supaAuth.user.created_at,
              };

          const response = NextResponse.json({ success: true, user: safeUser });
          response.cookies.set("playslot_session", JSON.stringify(safeUser), {
            path: "/",
            maxAge: 60 * 60 * 24 * 7,
            sameSite: "lax",
          });
          return response;
        }
      } catch (err) {
        console.warn("Supabase login failed, checking local database:", err);
      }
    }

    // Verify against local persistent database
    const verifyResult = verifyUserCredentials(email, password);
    if (verifyResult.error || !verifyResult.user) {
      return NextResponse.json(
        { error: verifyResult.error || "Invalid email or password." },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      success: true,
      user: verifyResult.user,
      message: "Login successful!",
    });

    response.cookies.set("playslot_session", JSON.stringify(verifyResult.user), {
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      sameSite: "lax",
    });

    return response;
  } catch (err) {
    console.error("Login API error:", err);
    return NextResponse.json(
      { error: "Internal server error during login." },
      { status: 500 }
    );
  }
}
