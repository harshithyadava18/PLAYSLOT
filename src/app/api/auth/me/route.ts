import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { findUserById } from "@/lib/storage";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("playslot_session");

    if (!sessionCookie?.value) {
      return NextResponse.json({ user: null });
    }

    const sessionData = JSON.parse(sessionCookie.value);
    const user = findUserById(sessionData.id);

    if (!user) {
      return NextResponse.json({ user: null });
    }

    const { passwordHash: _, ...safeUser } = user;
    return NextResponse.json({ user: safeUser });
  } catch {
    return NextResponse.json({ user: null });
  }
}
