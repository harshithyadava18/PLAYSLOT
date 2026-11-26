"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Trophy, CheckCircle2, User, ShieldCheck } from "lucide-react";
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

export default function Login() {
  const router = useRouter();
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");

  function fillDemoAccount(email: string, pass: string) {
    setEmailInput(email);
    setPasswordInput(pass);
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!emailInput || !passwordInput) {
      setError("Please enter both email and password.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await login(emailInput, passwordInput);

      if (!res.success) {
        setError(res.error || "Invalid credentials. Please verify your email and password.");
        return;
      }

      setSuccess("Logged in successfully! Redirecting...");
      setTimeout(() => {
        if (emailInput.toLowerCase().includes("admin")) {
          router.replace("/admin");
        } else {
          router.replace("/bookings");
        }
      }, 600);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to log in. Please try again."
      );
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
          maxWidth: 440,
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
          Welcome back
        </h1>
        <p style={{ color: "#7a8272", margin: "0 0 20px", fontSize: 14 }}>
          Log in to manage your bookings and games.
        </p>

        {/* Quick Demo Accounts */}
        <div
          style={{
            background: "#f7f9f2",
            border: "1px dashed #d5ddca",
            borderRadius: 12,
            padding: "12px 14px",
            marginBottom: 20,
          }}
        >
          <p style={{ margin: "0 0 8px", fontSize: 11, fontWeight: 800, color: "#687352", textTransform: "uppercase", letterSpacing: 0.5 }}>
            Quick Demo Accounts (Click to autofill)
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => fillDemoAccount("alex@example.com", "password123")}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                background: "white",
                border: "1px solid #d4dec3",
                borderRadius: 8,
                padding: "6px 10px",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                color: "#2f381f",
              }}
            >
              <User size={13} />
              Player: Alex
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount("admin@playslot.com", "admin123")}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                background: "white",
                border: "1px solid #d4dec3",
                borderRadius: 8,
                padding: "6px 10px",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                color: "#2f381f",
              }}
            >
              <ShieldCheck size={13} />
              Admin: Manager
            </button>
          </div>
        </div>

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
            <span style={{ fontSize: 13, fontWeight: 700 }}>Email</span>
            <input
              required
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              style={fieldStyle}
            />
          </label>
          <label>
            <span style={{ fontSize: 13, fontWeight: 700 }}>Password</span>
            <input
              required
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Your password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              style={fieldStyle}
            />
          </label>
          <button
            type="submit"
            className="btn btn-dark"
            style={{ marginTop: 8 }}
            disabled={isLoading}
          >
            {isLoading ? "Logging in..." : "Log in"}
          </button>
        </form>
        <p style={{ textAlign: "center", color: "#777f70", fontSize: 14, marginTop: 22 }}>
          New to PlaySlot?{" "}
          <Link href="/register" style={{ color: "#546e0e", fontWeight: 700, textDecoration: "none" }}>
            Create account
          </Link>
        </p>
      </div>
    </main>
  );
}
