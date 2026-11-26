"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, Clock, MapPin, Receipt, CheckCircle, AlertCircle, Trash2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";
import { StoredBooking } from "@/lib/storage";

export default function Bookings() {
  const { user, isLoading: authLoading } = useAuth();
  const [bookings, setBookings] = useState<StoredBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReceipt, setSelectedReceipt] = useState<StoredBooking | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    async function loadBookings() {
      let serverBookings: StoredBooking[] = [];
      try {
        const res = await fetch(`/api/bookings?userId=${user?.id}`);
        if (res.ok) {
          const data = await res.json();
          serverBookings = data.bookings || [];
        }
      } catch (err) {
        console.error("Failed to load user bookings:", err);
      }

      // Merge with localStorage
      let clientBookings: StoredBooking[] = [];
      try {
        const local = JSON.parse(localStorage.getItem("playslot_my_bookings") || "[]");
        clientBookings = Array.isArray(local)
          ? local.filter((b: StoredBooking) => b.userId === user?.id || !b.userId)
          : [];
      } catch {
        // Ignore
      }

      const mergedMap = new Map<string, StoredBooking>();
      // Client bookings first
      for (const b of clientBookings) {
        mergedMap.set(b.id || b.receiptNumber, b);
      }
      // Server bookings overwrite with canonical status
      for (const b of serverBookings) {
        mergedMap.set(b.id || b.receiptNumber, b);
      }

      const combined = Array.from(mergedMap.values());
      setBookings(combined);
      setLoading(false);
    }

    loadBookings();
  }, [user]);

  async function handleCancelBooking(bookingId: string) {
    if (!user) return;
    if (!confirm("Are you sure you want to cancel this booking?")) return;

    setCancellingId(bookingId);
    try {
      const res = await fetch("/api/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId, userId: user.id }),
      });

      if (res.ok) {
        setBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? { ...b, status: "cancelled" } : b))
        );
      }
    } catch (err) {
      console.error("Error cancelling booking:", err);
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <main style={{ minHeight: "100vh", background: "#fbfcf8" }}>
      <Navbar />

      <section className="section" style={{ maxWidth: 860 }}>
        <div className="section-head">
          <div>
            <div className="eyebrow">Your activity</div>
            <h2>My bookings</h2>
          </div>
          <Link href="/grounds" className="btn btn-dark">
            Book another ground
          </Link>
        </div>

        {authLoading || loading ? (
          <div style={{ padding: 40, textAlign: "center", color: "#7a8272" }}>
            Loading your bookings...
          </div>
        ) : !user ? (
          <div
            style={{
              border: "1px dashed #d5dcca",
              borderRadius: 18,
              background: "white",
              padding: "48px 24px",
              textAlign: "center",
            }}
          >
            <AlertCircle size={42} color="#8a947d" style={{ margin: "0 auto 14px" }} />
            <h3 style={{ margin: "0 0 8px" }}>Please log in to view your bookings</h3>
            <p style={{ color: "#7a8272", margin: "0 0 20px", fontSize: 14 }}>
              Sign in to see your active game slots, stored tickets, and booking history.
            </p>
            <div style={{ display: "inline-flex", gap: 12 }}>
              <Link href="/login" className="btn btn-dark">
                Log in
              </Link>
              <Link href="/register" className="btn btn-light">
                Sign up
              </Link>
            </div>
          </div>
        ) : bookings.length === 0 ? (
          <div
            style={{
              border: "1px dashed #d5dcca",
              borderRadius: 18,
              background: "white",
              padding: "48px 24px",
              textAlign: "center",
            }}
          >
            <CalendarDays size={42} color="#719017" style={{ margin: "0 auto 14px" }} />
            <h3 style={{ margin: "0 0 8px" }}>No bookings found</h3>
            <p style={{ color: "#7a8272", margin: "0 0 20px", fontSize: 14 }}>
              You haven’t reserved any sports grounds yet. Explore available venues and book your slot!
            </p>
            <Link href="/grounds" className="btn btn-lime">
              Explore Grounds
            </Link>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 16 }}>
            {bookings.map((booking) => (
              <div
                key={booking.id}
                style={{
                  border: "1px solid #e7eadf",
                  borderRadius: 18,
                  background: "white",
                  padding: 22,
                  boxShadow: "0 4px 14px rgba(0,0,0,0.03)",
                }}
              >
                <div style={{ display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap" }}>
                  <div
                    style={{
                      width: 92,
                      height: 92,
                      borderRadius: 14,
                      background: `url('${booking.groundImage}') center/cover`,
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <span
                        style={{
                          fontSize: 11,
                          color: booking.status === "confirmed" ? "#3b7a12" : "#991b1b",
                          background: booking.status === "confirmed" ? "#edf7e4" : "#fee2e2",
                          padding: "2px 8px",
                          borderRadius: 6,
                          fontWeight: 900,
                          textTransform: "uppercase",
                        }}
                      >
                        {booking.status}
                      </span>
                      <span style={{ fontSize: 12, color: "#8b9483" }}>
                        Ref: {booking.receiptNumber}
                      </span>
                    </div>
                    <h3 style={{ margin: "4px 0 6px", fontSize: 19 }}>{booking.groundName}</h3>
                    <p style={{ margin: "0 0 4px", color: "#68715f", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
                      <CalendarDays size={14} />
                      {booking.date} · {booking.timeSlot}
                    </p>
                    <p style={{ margin: 0, color: "#8c9484", fontSize: 12, display: "flex", alignItems: "center", gap: 5 }}>
                      <MapPin size={13} />
                      {booking.location} · {booking.sport}
                    </p>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
                    <strong style={{ fontSize: 18, color: "#1c2415" }}>{booking.price}</strong>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        className="btn btn-light"
                        style={{ minHeight: 36, padding: "0 12px", fontSize: 12 }}
                        onClick={() => setSelectedReceipt(booking)}
                      >
                        <Receipt size={14} />
                        Receipt
                      </button>
                      {booking.status === "confirmed" && (
                        <button
                          className="btn btn-light"
                          style={{ minHeight: 36, padding: "0 10px", fontSize: 12, color: "#b91c1c" }}
                          disabled={cancellingId === booking.id}
                          onClick={() => handleCancelBooking(booking.id)}
                          title="Cancel booking"
                        >
                          <Trash2 size={13} />
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Receipt Modal */}
      {selectedReceipt && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            backdropFilter: "blur(4px)",
            display: "grid",
            placeItems: "center",
            padding: 20,
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: "white",
              borderRadius: 20,
              padding: 28,
              maxWidth: 440,
              width: "100%",
              boxShadow: "0 25px 50px rgba(0,0,0,0.25)",
            }}
          >
            <div style={{ textAlign: "center", borderBottom: "1px dashed #e2e6dc", paddingBottom: 18, marginBottom: 18 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: "#eaf5d5",
                  color: "#4e7011",
                  display: "grid",
                  placeItems: "center",
                  margin: "0 auto 10px",
                }}
              >
                <CheckCircle size={24} />
              </div>
              <h3 style={{ margin: "0 0 4px", fontSize: 20 }}>PlaySlot Receipt</h3>
              <p style={{ margin: 0, color: "#8a9482", fontSize: 12 }}>
                Booking Receipt: {selectedReceipt.receiptNumber}
              </p>
            </div>

            <div style={{ display: "grid", gap: 10, fontSize: 13, marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#77806f" }}>Player</span>
                <strong>{selectedReceipt.userName}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#77806f" }}>Venue</span>
                <strong>{selectedReceipt.groundName}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#77806f" }}>Sport</span>
                <span>{selectedReceipt.sport}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#77806f" }}>Date & Time</span>
                <span>{selectedReceipt.date} · {selectedReceipt.timeSlot}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#77806f" }}>Status</span>
                <strong style={{ color: selectedReceipt.status === "confirmed" ? "#2e7d32" : "#c62828" }}>
                  {selectedReceipt.status.toUpperCase()}
                </strong>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  borderTop: "1px solid #e7eadf",
                  paddingTop: 10,
                  marginTop: 6,
                  fontSize: 16,
                }}
              >
                <b>Total Paid</b>
                <b style={{ color: "#212b16" }}>{selectedReceipt.price}</b>
              </div>
            </div>

            <button
              onClick={() => setSelectedReceipt(null)}
              className="btn btn-dark"
              style={{ width: "100%", height: 44 }}
            >
              Close Receipt
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
