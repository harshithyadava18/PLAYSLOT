import { NextResponse } from "next/server";
import { createUser, findUserByEmail } from "@/lib/storage";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, password, phone, role } = body;

    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    }

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    if (!password || typeof password !== "string" || password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existing = findUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email address already exists. Please log in instead." },
        { status: 409 }
      );
    }

    // Attempt Supabase auth sign-up if configured
    let supabaseUid: string | null = null;
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: supaData } = await supabase.auth.signUp({
          email: email.trim(),
          password: password.trim(),
          options: {
            data: { full_name: name.trim(), phone: phone || "" },
          },
        });
        if (supaData?.user?.id) {
          supabaseUid = supaData.user.id;
        }
      } catch (supaErr) {
        console.warn("Supabase signup sync failed, continuing with local storage:", supaErr);
      }
    }

    // Save to persistent storage
    const result = createUser({
      name: name.trim(),
      email: email.trim(),
      phone: phone?.trim(),
      password: password.trim(),
      role: role === "admin" ? "admin" : "customer",
    });

    if (result.error || !result.user) {
      return NextResponse.json({ error: result.error || "Failed to create user." }, { status: 500 });
    }

    const response = NextResponse.json({
      success: true,
      user: result.user,
      message: "Account created successfully!",
    });

    // Set cookie for session persistence
    response.cookies.set("playslot_session", JSON.stringify(result.user), {
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      sameSite: "lax",
    });

    return response;
  } catch (err) {
    console.error("Register API error:", err);
    return NextResponse.json(
      { error: "Internal server error during registration." },
      { status: 500 }
    );
  }
}
