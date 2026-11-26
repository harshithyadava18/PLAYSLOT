"use client";

import Link from "next/link";
import { useState } from "react";
import { Trophy, Menu, X, User, LogOut, Shield, CalendarCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export function Navbar() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="nav" style={{ position: "relative" }}>
      <Link href="/" className="logo" style={{ textDecoration: "none", color: "inherit" }}>
        <span className="logo-mark">
          <Trophy size={21} />
        </span>
        PlaySlot
      </Link>

      <div className="nav-links">
        <Link href="/grounds">Explore grounds</Link>
        <Link href="/#sports">Sports</Link>
        {user && <Link href="/bookings">My bookings</Link>}
        {user?.role === "admin" && (
          <Link href="/admin" style={{ color: "#719017", display: "inline-flex", alignItems: "center", gap: 4 }}>
            <Shield size={14} />
            Admin
          </Link>
        )}
      </div>

      <div className="nav-actions">
        {user ? (
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                background: "#f0f4ea",
                padding: "6px 14px",
                borderRadius: 20,
                fontSize: 13,
                fontWeight: 700,
                color: "#283416",
              }}
            >
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  background: "#719017",
                  color: "white",
                  display: "grid",
                  placeItems: "center",
                  fontSize: 11,
                  fontWeight: 900,
                }}
              >
                {user.name.charAt(0).toUpperCase()}
              </div>
              <span>{user.name.split(" ")[0]}</span>
              {user.role === "admin" && (
                <span
                  style={{
                    fontSize: 10,
                    textTransform: "uppercase",
                    background: "#283416",
                    color: "#b8f23a",
                    padding: "2px 6px",
                    borderRadius: 6,
                    fontWeight: 900,
                  }}
                >
                  Admin
                </span>
              )}
            </div>

            <button
              onClick={() => logout()}
              className="btn btn-light"
              style={{ minHeight: 38, padding: "0 12px", fontSize: 13 }}
              title="Sign out"
            >
              <LogOut size={15} />
              <span className="desktop-only">Logout</span>
            </button>
          </div>
        ) : (
          <>
            <Link className="btn btn-light" href="/login">
              Log in
            </Link>
            <Link className="btn btn-dark" href="/register">
              Sign up
            </Link>
          </>
        )}

        <button
          className="mobile-menu"
          aria-label="Open menu"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div
          style={{
            position: "absolute",
            top: 76,
            left: 0,
            right: 0,
            background: "white",
            borderBottom: "1px solid #e7eadf",
            boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
            padding: 20,
            zIndex: 100,
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <Link href="/grounds" onClick={() => setMobileMenuOpen(false)}>
            Explore grounds
          </Link>
          <Link href="/#sports" onClick={() => setMobileMenuOpen(false)}>
            Sports
          </Link>
          {user && (
            <Link href="/bookings" onClick={() => setMobileMenuOpen(false)}>
              My bookings
            </Link>
          )}
          {user?.role === "admin" && (
            <Link href="/admin" onClick={() => setMobileMenuOpen(false)} style={{ color: "#719017" }}>
              Admin dashboard
            </Link>
          )}
          {user ? (
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                logout();
              }}
              className="btn btn-light"
              style={{ justifyContent: "flex-start", marginTop: 10 }}
            >
              <LogOut size={16} /> Sign out ({user.name})
            </button>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 10 }}>
              <Link className="btn btn-light" href="/login" onClick={() => setMobileMenuOpen(false)}>
                Log in
              </Link>
              <Link className="btn btn-dark" href="/register" onClick={() => setMobileMenuOpen(false)}>
                Sign up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
