import { NextResponse } from "next/server";
import { getBookingsForUser, getAllBookings, createBooking, cancelBooking } from "@/lib/storage";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      // If no userId, return all bookings (for admin or overview)
      const all = getAllBookings();
      return NextResponse.json({ bookings: all });
    }

    const bookings = getBookingsForUser(userId);
    return NextResponse.json({ bookings });
  } catch (err) {
    console.error("Bookings GET error:", err);
    return NextResponse.json({ error: "Failed to load bookings" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, userName, userEmail, groundName, groundImage, location, sport, date, timeSlot, price } = body;

    if (!userId || !groundName || !date || !timeSlot) {
      return NextResponse.json({ error: "Missing required booking details." }, { status: 400 });
    }

    const result = createBooking({
      userId,
      userName: userName || "Player",
      userEmail: userEmail || "player@example.com",
      groundName,
      groundImage,
      location: location || "Hyderabad",
      sport: sport || "Football",
      date,
      timeSlot,
      price: price || "₹1,200",
    });

    if (result.error || !result.booking) {
      return NextResponse.json({ error: result.error || "Failed to create booking" }, { status: 500 });
    }

    return NextResponse.json({ success: true, booking: result.booking });
  } catch (err) {
    console.error("Bookings POST error:", err);
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { bookingId, userId } = body;

    if (!bookingId || !userId) {
      return NextResponse.json({ error: "Booking ID and user ID are required." }, { status: 400 });
    }

    const success = cancelBooking(bookingId, userId);
    if (!success) {
      return NextResponse.json({ error: "Booking not found or cannot be cancelled." }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Booking cancelled successfully." });
  } catch (err) {
    console.error("Bookings PATCH error:", err);
    return NextResponse.json({ error: "Failed to cancel booking" }, { status: 500 });
  }
}
