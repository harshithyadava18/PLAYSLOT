"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  MapPin,
  Trophy,
  Users,
  CalendarDays,
  Package,
  Headphones,
  DollarSign,
  ArrowLeft,
  Shield,
  UserCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { SafeUser, StoredBooking } from "@/lib/storage";

export default function Admin() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalBookings: 0,
    totalRevenue: "₹0",
    activeGrounds: 26,
    openSupport: 0,
  });
  const [usersList, setUsersList] = useState<SafeUser[]>([]);
  const [bookingsList, setBookingsList] = useState<StoredBooking[]>([]);
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "bookings">("overview");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAdminData() {
      try {
        const res = await fetch("/api/admin/stats");
        if (res.ok) {
          const data = await res.json();
          setStats(data.stats);
          setUsersList(data.users || []);
          setBookingsList(data.bookings || []);
        }
      } catch (err) {
        console.error("Admin stats fetch error:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchAdminData();
  }, []);

  const statCards = [
    [LayoutDashboard, "Total Bookings", stats.totalBookings.toString()],
    [Users, "Registered Users", stats.totalUsers.toString()],
    [DollarSign, "Total Revenue", stats.totalRevenue],
    [Trophy, "Sports & grounds", stats.activeGrounds.toString()],
  ];

  return (
    <main style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "240px 1fr", background: "#f4f6ef" }}>
      <aside style={{ background: "#172017", color: "white", padding: "24px 18px", display: "flex", flexDirection: "column" }}>
        <Link href="/" className="logo" style={{ textDecoration: "none", color: "inherit", marginBottom: 30 }}>
          <span className="logo-mark">
            <Trophy size={20} />
          </span>
          PlaySlot
        </Link>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
          <button
            onClick={() => setActiveTab("overview")}
            style={{
              width: "100%",
              height: 42,
              border: 0,
              borderRadius: 9,
              padding: "0 12px",
              textAlign: "left",
              background: activeTab === "overview" ? "#b8f23a" : "transparent",
              color: activeTab === "overview" ? "#172017" : "#cdd4c6",
              fontWeight: 800,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <LayoutDashboard size={16} /> Overview
          </button>

          <button
            onClick={() => setActiveTab("users")}
            style={{
              width: "100%",
              height: 42,
              border: 0,
              borderRadius: 9,
              padding: "0 12px",
              textAlign: "left",
              background: activeTab === "users" ? "#b8f23a" : "transparent",
              color: activeTab === "users" ? "#172017" : "#cdd4c6",
              fontWeight: 800,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <Users size={16} /> Stored Users ({usersList.length})
          </button>

          <button
            onClick={() => setActiveTab("bookings")}
            style={{
              width: "100%",
              height: 42,
              border: 0,
              borderRadius: 9,
              padding: "0 12px",
              textAlign: "left",
              background: activeTab === "bookings" ? "#b8f23a" : "transparent",
              color: activeTab === "bookings" ? "#172017" : "#cdd4c6",
              fontWeight: 800,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <CalendarDays size={16} /> All Bookings ({bookingsList.length})
          </button>
        </div>

        <div style={{ borderTop: "1px solid #283526", paddingTop: 16 }}>
          <Link
            href="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              color: "#97a891",
              textDecoration: "none",
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            <ArrowLeft size={16} /> Back to website
          </Link>
        </div>
      </aside>

      <section style={{ padding: "28px 34px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <p style={{ margin: 0, color: "#899280", fontSize: 13 }}>PlaySlot Management Console</p>
            <h1 style={{ margin: "5px 0", letterSpacing: -1 }}>Admin Dashboard</h1>
          </div>
          <Link href="/grounds" className="btn btn-dark">
            View ground listings
          </Link>
        </div>

        {/* Overview Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginTop: 24 }}>
          {statCards.map(([Icon, label, value]) => {
            const I = Icon as typeof LayoutDashboard;
            return (
              <article key={label as string} style={{ background: "white", border: "1px solid #e4e8dd", borderRadius: 16, padding: 18 }}>
                <I size={20} color="#7d941d" />
                <p style={{ color: "#8a9282", fontSize: 12, margin: "14px 0 5px" }}>{label as string}</p>
                <strong style={{ fontSize: 24 }}>{value as string}</strong>
              </article>
            );
          })}
        </div>

        {/* Tab 1: Overview & Recent Bookings */}
        {activeTab === "overview" && (
          <article style={{ marginTop: 20, background: "white", border: "1px solid #e4e8dd", borderRadius: 16, padding: 22 }}>
            <h3 style={{ marginTop: 0, marginBottom: 16 }}>Recent Bookings</h3>
            {bookingsList.length === 0 ? (
              <p style={{ color: "#899280", fontSize: 14 }}>No bookings recorded yet.</p>
            ) : (
              bookingsList.map((b) => (
                <div
                  key={b.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "14px 0",
                    borderTop: "1px solid #eef0ea",
                  }}
                >
                  <div>
                    <b>{b.userName}</b>
                    <span style={{ color: "#7a8272", fontSize: 13, marginLeft: 8 }}>({b.userEmail})</span>
                    <div style={{ fontSize: 12, color: "#8c9483", marginTop: 2 }}>
                      {b.groundName} · {b.date} ({b.timeSlot})
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <strong>{b.price}</strong>
                    <div
                      style={{
                        fontSize: 11,
                        color: b.status === "confirmed" ? "#718c18" : "#b91c1c",
                        fontWeight: 900,
                        textTransform: "uppercase",
                      }}
                    >
                      {b.status}
                    </div>
                  </div>
                </div>
              ))
            )}
          </article>
        )}

        {/* Tab 2: Users List */}
        {activeTab === "users" && (
          <article style={{ marginTop: 20, background: "white", border: "1px solid #e4e8dd", borderRadius: 16, padding: 22 }}>
            <h3 style={{ marginTop: 0, marginBottom: 16 }}>Registered & Stored Users</h3>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid #eef0ea", color: "#7a8272" }}>
                    <th style={{ padding: "10px 8px" }}>Name</th>
                    <th style={{ padding: "10px 8px" }}>Email</th>
                    <th style={{ padding: "10px 8px" }}>Phone</th>
                    <th style={{ padding: "10px 8px" }}>Role</th>
                    <th style={{ padding: "10px 8px" }}>Created At</th>
                  </tr>
                </thead>
                <tbody>
                  {usersList.map((u) => (
                    <tr key={u.id} style={{ borderBottom: "1px solid #f2f4ee" }}>
                      <td style={{ padding: "12px 8px", fontWeight: 700 }}>{u.name}</td>
                      <td style={{ padding: "12px 8px", color: "#545d4d" }}>{u.email}</td>
                      <td style={{ padding: "12px 8px", color: "#77806f" }}>{u.phone || "—"}</td>
                      <td style={{ padding: "12px 8px" }}>
                        <span
                          style={{
                            background: u.role === "admin" ? "#eef6d8" : "#f1f3ee",
                            color: u.role === "admin" ? "#44590c" : "#5d6756",
                            padding: "3px 8px",
                            borderRadius: 6,
                            fontSize: 11,
                            fontWeight: 800,
                            textTransform: "uppercase",
                          }}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td style={{ padding: "12px 8px", color: "#8a9282" }}>
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        )}

        {/* Tab 3: Bookings List */}
        {activeTab === "bookings" && (
          <article style={{ marginTop: 20, background: "white", border: "1px solid #e4e8dd", borderRadius: 16, padding: 22 }}>
            <h3 style={{ marginTop: 0, marginBottom: 16 }}>All System Bookings</h3>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid #eef0ea", color: "#7a8272" }}>
                    <th style={{ padding: "10px 8px" }}>Receipt</th>
                    <th style={{ padding: "10px 8px" }}>Player</th>
                    <th style={{ padding: "10px 8px" }}>Ground</th>
                    <th style={{ padding: "10px 8px" }}>Date & Time</th>
                    <th style={{ padding: "10px 8px" }}>Price</th>
                    <th style={{ padding: "10px 8px" }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookingsList.map((b) => (
                    <tr key={b.id} style={{ borderBottom: "1px solid #f2f4ee" }}>
                      <td style={{ padding: "12px 8px", fontWeight: 700 }}>{b.receiptNumber}</td>
                      <td style={{ padding: "12px 8px" }}>
                        {b.userName}
                        <div style={{ fontSize: 11, color: "#8a9282" }}>{b.userEmail}</div>
                      </td>
                      <td style={{ padding: "12px 8px" }}>{b.groundName}</td>
                      <td style={{ padding: "12px 8px" }}>{b.date} · {b.timeSlot}</td>
                      <td style={{ padding: "12px 8px", fontWeight: 700 }}>{b.price}</td>
                      <td style={{ padding: "12px 8px" }}>
                        <span
                          style={{
                            background: b.status === "confirmed" ? "#edf7e4" : "#fee2e2",
                            color: b.status === "confirmed" ? "#3b7a12" : "#991b1b",
                            padding: "3px 8px",
                            borderRadius: 6,
                            fontSize: 11,
                            fontWeight: 800,
                            textTransform: "uppercase",
                          }}
                        >
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        )}
      </section>
    </main>
  );
}
