import { NextResponse } from "next/server";
import { getAllUsers, getAllBookings } from "@/lib/storage";

export async function GET() {
  try {
    const users = getAllUsers();
    const bookings = getAllBookings();

    const safeUsers = users.map(({ passwordHash: _, ...u }) => u);

    // Calculate revenue
    let totalRevenue = 0;
    for (const b of bookings) {
      if (b.status === "confirmed") {
        const num = parseInt(b.price.replace(/[^\d]/g, ""), 10);
        if (!isNaN(num)) totalRevenue += num;
      }
    }

    return NextResponse.json({
      stats: {
        totalUsers: users.length,
        totalBookings: bookings.length,
        totalRevenue: `₹${totalRevenue.toLocaleString("en-IN")}`,
        activeGrounds: 26,
        openSupport: 0,
      },
      users: safeUsers,
      bookings: bookings.slice(0, 10),
    });
  } catch (err) {
    console.error("Admin stats error:", err);
    return NextResponse.json({ error: "Failed to load admin stats" }, { status: 500 });
  }
}
