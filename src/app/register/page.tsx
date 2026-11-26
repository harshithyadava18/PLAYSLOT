"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Trophy, CheckCircle2, UserCheck, Shield } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const fieldStyle = {
  width: "100%",
  marginTop: 7,
  padding: "13px 15px",
  border: "1px solid #e3e7dc",
  borderRadius: 10,
  fontSize: 14,
  outline: "none",
};

export default function Register() {
  const router = useRouter();
  const { register } = useAuth();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [role, setRole] = useState<"customer" | "admin">("customer");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (!name) {
      setError("Please enter your full name.");
      return;
    }
    if (!email || !email.includes("@")) {
      setError("Please provide a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await register({
        name,
        email,
        phone,
        password,
        role,
      });

      if (!res.success) {
        setError(res.error || "Failed to create account. Please try again.");
        return;
      }

      setSuccess("Account created successfully! Redirecting...");
      setTimeout(() => {
        if (role === "admin") {
          router.replace("/admin");
        } else {
          router.replace("/bookings");
        }
      }, 800);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "32px 20px",
        background: "#eef1e7",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 480,
          background: "white",
          borderRadius: 22,
          padding: 34,
          boxShadow: "0 20px 60px rgba(30,45,20,.12)",
        }}
      >
        <Link
          href="/"
          className="logo"
          style={{ textDecoration: "none", color: "inherit", marginBottom: 24, display: "inline-flex" }}
        >
          <span className="logo-mark">
            <Trophy size={21} />
          </span>
          PlaySlot
        </Link>

        <h1 style={{ fontSize: 32, letterSpacing: -1.5, margin: "14px 0 6px" }}>
          Create an account
        </h1>
        <p style={{ color: "#7a8272", margin: "0 0 22px", fontSize: 14 }}>
          Join PlaySlot to store bookings, manage games, and explore grounds.
        </p>

        {error && (
          <div
            role="alert"
            style={{
              padding: "12px 14px",
              background: "#fef3f2",
              border: "1px solid #fee4e2",
              borderRadius: 10,
              color: "#b42318",
              fontSize: 13,
              marginBottom: 16,
            }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            style={{
              padding: "12px 14px",
              background: "#ecfdf3",
              border: "1px solid #d1fadf",
              borderRadius: 10,
              color: "#027a48",
              fontSize: 13,
              marginBottom: 16,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <CheckCircle2 size={16} />
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
          <label>
            <span style={{ fontSize: 13, fontWeight: 700 }}>Full name</span>
            <input
              required
              name="name"
              type="text"
              placeholder="e.g. Rahul Sharma"
              style={fieldStyle}
            />
          </label>

          <label>
            <span style={{ fontSize: 13, fontWeight: 700 }}>Email address</span>
            <input
              required
              name="email"
              type="email"
              placeholder="you@example.com"
              style={fieldStyle}
            />
          </label>

          <label>
            <span style={{ fontSize: 13, fontWeight: 700 }}>Phone number</span>
            <input
              name="phone"
              type="tel"
              placeholder="+91 98765 43210"
              style={fieldStyle}
            />
          </label>

          <div>
            <span style={{ fontSize: 13, fontWeight: 700, display: "block", marginBottom: 7 }}>
              Account type
            </span>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <button
                type="button"
                onClick={() => setRole("customer")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  padding: "11px",
                  borderRadius: 10,
                  border: role === "customer" ? "2px solid #719017" : "1px solid #e3e7dc",
                  background: role === "customer" ? "#f5f9eb" : "white",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 700,
                  color: role === "customer" ? "#44590c" : "#687083",
                }}
              >
                <UserCheck size={16} />
                Player
              </button>
              <button
                type="button"
                onClick={() => setRole("admin")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  padding: "11px",
                  borderRadius: 10,
                  border: role === "admin" ? "2px solid #719017" : "1px solid #e3e7dc",
                  background: role === "admin" ? "#f5f9eb" : "white",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 700,
                  color: role === "admin" ? "#44590c" : "#687083",
                }}
              >
                <Shield size={16} />
                Admin
              </button>
            </div>
          </div>

          <label>
            <span style={{ fontSize: 13, fontWeight: 700 }}>Password</span>
            <input
              required
              name="password"
              type="password"
              placeholder="At least 6 characters"
              style={fieldStyle}
            />
          </label>

          <label>
            <span style={{ fontSize: 13, fontWeight: 700 }}>Confirm password</span>
            <input
              required
              name="confirmPassword"
              type="password"
              placeholder="Re-enter password"
              style={fieldStyle}
            />
          </label>

          <button
            type="submit"
            className="btn btn-dark"
            style={{ marginTop: 10 }}
            disabled={isLoading}
          >
            {isLoading ? "Creating account..." : "Sign up"}
          </button>
        </form>

        <p style={{ textAlign: "center", color: "#777f70", fontSize: 14, marginTop: 22 }}>
          Already have an account?{" "}
          <Link href="/login" style={{ color: "#546e0e", fontWeight: 700, textDecoration: "none" }}>
            Log in here
          </Link>
        </p>
      </div>
    </main>
  );
}
