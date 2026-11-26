import fs from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "customer" | "admin";
  passwordHash: string;
  createdAt: string;
}

export type SafeUser = Omit<StoredUser, "passwordHash">;

export interface StoredBooking {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  groundName: string;
  groundImage: string;
  location: string;
  sport: string;
  date: string;
  timeSlot: string;
  price: string;
  status: "confirmed" | "cancelled" | "pending";
  receiptNumber: string;
  createdAt: string;
}

// Find base directory reliably
function findProjectRoot(): string {
  let current = process.cwd();
  // If current folder has package.json with name "app", we are good
  if (fs.existsSync(path.join(current, "package.json"))) {
    return current;
  }
  // Try checking subfolder 'app'
  if (fs.existsSync(path.join(current, "app", "package.json"))) {
    return path.join(current, "app");
  }
  return current;
}

const ROOT_DIR = findProjectRoot();
const DATA_DIR = path.join(ROOT_DIR, "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const BOOKINGS_FILE = path.join(DATA_DIR, "bookings.json");

// Backup location in OS temp in case workspace folder is locked by Windows/antivirus/indexing
const BACKUP_DIR = path.join(os.tmpdir(), "playslot_data");
const BACKUP_USERS_FILE = path.join(BACKUP_DIR, "users.json");
const BACKUP_BOOKINGS_FILE = path.join(BACKUP_DIR, "bookings.json");

// Global in-memory cache to ensure instant, non-blocking operations across Next.js requests
declare global {
  // eslint-disable-next-line no-var
  var __PLAYSLOT_USERS__: StoredUser[] | undefined;
  // eslint-disable-next-line no-var
  var __PLAYSLOT_BOOKINGS__: StoredBooking[] | undefined;
}

export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password.trim()).digest("hex");
}

function ensureDir(dir: string) {
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  } catch (err) {
    console.warn(`Could not create directory ${dir}:`, err);
  }
}

// Safe write with retry and backup fallback to handle Windows EBUSY / EPERM file locking
function safeWriteJsonFile(filePath: string, backupPath: string, data: unknown): boolean {
  const content = JSON.stringify(data, null, 2);
  let written = false;

  // 1. Try primary file (with retry for transient Windows file locks)
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      ensureDir(path.dirname(filePath));
      fs.writeFileSync(filePath, content, "utf8");
      written = true;
      break;
    } catch {
      // Small busy-wait for Windows NTFS file lock to release
      const end = Date.now() + 50;
      while (Date.now() < end) {
        /* wait */
      }
    }
  }

  // 2. Also save to backup location in OS temp so data is never lost
  try {
    ensureDir(path.dirname(backupPath));
    fs.writeFileSync(backupPath, content, "utf8");
    written = true;
  } catch (err) {
    console.warn(`Backup write failed to ${backupPath}:`, err);
  }

  return written;
}

function getInitialUsers(): StoredUser[] {
  return [
    {
      id: "usr_customer_demo",
      name: "Alex Mercer",
      email: "alex@example.com",
      phone: "+91 98765 43210",
      role: "customer",
      passwordHash: hashPassword("password123"),
      createdAt: new Date().toISOString(),
    },
    {
      id: "usr_admin_demo",
      name: "Admin Manager",
      email: "admin@playslot.com",
      phone: "+91 98765 00000",
      role: "admin",
      passwordHash: hashPassword("admin123"),
      createdAt: new Date().toISOString(),
    },
    {
      id: "usr_yaswanth_demo",
      name: "Yaswanth Ram",
      email: "hi@gmail.com",
      phone: "9000789205",
      role: "customer",
      passwordHash: hashPassword("password123"),
      createdAt: new Date().toISOString(),
    },
  ];
}

function getInitialBookings(): StoredBooking[] {
  return [
    {
      id: "bkg_arena_demo_01",
      userId: "usr_customer_demo",
      userName: "Alex Mercer",
      userEmail: "alex@example.com",
      groundName: "The Arena Sports Hub",
      groundImage: "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=700&q=80",
      location: "Banjara Hills, Hyderabad",
      sport: "Football · 7-a-side",
      date: "2026-11-25",
      timeSlot: "5:00 PM – 6:00 PM",
      price: "₹1,200",
      status: "confirmed",
      receiptNumber: "REC-2026-0891",
      createdAt: new Date().toISOString(),
    },
  ];
}

// Load data into in-memory store
function loadUsers(): StoredUser[] {
  if (globalThis.__PLAYSLOT_USERS__ && globalThis.__PLAYSLOT_USERS__.length > 0) {
    return globalThis.__PLAYSLOT_USERS__;
  }

  let users: StoredUser[] = [];

  // 1. Try reading from primary file
  try {
    if (fs.existsSync(USERS_FILE)) {
      const text = fs.readFileSync(USERS_FILE, "utf8");
      users = JSON.parse(text);
    }
  } catch (err) {
    console.warn("Could not read primary users file, trying backup:", err);
  }

  // 2. Try reading from backup if primary was empty
  if (users.length === 0) {
    try {
      if (fs.existsSync(BACKUP_USERS_FILE)) {
        const text = fs.readFileSync(BACKUP_USERS_FILE, "utf8");
        users = JSON.parse(text);
      }
    } catch {
      // Ignore
    }
  }

  // 3. If still empty, use defaults and save
  if (users.length === 0) {
    users = getInitialUsers();
    safeWriteJsonFile(USERS_FILE, BACKUP_USERS_FILE, users);
  }

  globalThis.__PLAYSLOT_USERS__ = users;
  return users;
}

function loadBookings(): StoredBooking[] {
  if (globalThis.__PLAYSLOT_BOOKINGS__ && globalThis.__PLAYSLOT_BOOKINGS__.length > 0) {
    return globalThis.__PLAYSLOT_BOOKINGS__;
  }

  let bookings: StoredBooking[] = [];

  // 1. Try primary file
  try {
    if (fs.existsSync(BOOKINGS_FILE)) {
      const text = fs.readFileSync(BOOKINGS_FILE, "utf8");
      bookings = JSON.parse(text);
    }
  } catch (err) {
    console.warn("Could not read primary bookings file, trying backup:", err);
  }

  // 2. Try backup
  if (bookings.length === 0) {
    try {
      if (fs.existsSync(BACKUP_BOOKINGS_FILE)) {
        const text = fs.readFileSync(BACKUP_BOOKINGS_FILE, "utf8");
        bookings = JSON.parse(text);
      }
    } catch {
      // Ignore
    }
  }

  // 3. Fallback defaults
  if (bookings.length === 0) {
    bookings = getInitialBookings();
    safeWriteJsonFile(BOOKINGS_FILE, BACKUP_BOOKINGS_FILE, bookings);
  }

  globalThis.__PLAYSLOT_BOOKINGS__ = bookings;
  return bookings;
}

// User operations
export function getAllUsers(): StoredUser[] {
  return loadUsers();
}

export function findUserByEmail(email: string): StoredUser | undefined {
  const users = loadUsers();
  return users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
}

export function findUserById(id: string): StoredUser | undefined {
  const users = loadUsers();
  return users.find((u) => u.id === id);
}

export function createUser(data: {
  name: string;
  email: string;
  phone?: string;
  password: string;
  role?: "customer" | "admin";
}): { user?: SafeUser; error?: string } {
  const existing = findUserByEmail(data.email);
  if (existing) {
    return { error: "An account with this email already exists." };
  }

  const users = loadUsers();
  const newUser: StoredUser = {
    id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    name: data.name.trim(),
    email: data.email.trim().toLowerCase(),
    phone: data.phone?.trim() || "",
    role: data.role || "customer",
    passwordHash: hashPassword(data.password),
    createdAt: new Date().toISOString(),
  };

  // Add to in-memory store immediately
  users.push(newUser);
  globalThis.__PLAYSLOT_USERS__ = users;

  // Persist to disk safely in background/non-blocking
  safeWriteJsonFile(USERS_FILE, BACKUP_USERS_FILE, users);

  const { passwordHash: _, ...safeUser } = newUser;
  return { user: safeUser };
}

export function verifyUserCredentials(
  email: string,
  password: string
): { user?: SafeUser; error?: string } {
  const user = findUserByEmail(email);
  if (!user) {
    return { error: "Invalid email or password." };
  }

  const hash = hashPassword(password);
  if (user.passwordHash !== hash) {
    return { error: "Invalid email or password." };
  }

  const { passwordHash: _, ...safeUser } = user;
  return { user: safeUser };
}

// Booking operations
export function getAllBookings(): StoredBooking[] {
  return loadBookings();
}

export function getBookingsForUser(userId: string): StoredBooking[] {
  const bookings = loadBookings();
  return bookings.filter((b) => b.userId === userId);
}

export function createBooking(data: {
  userId: string;
  userName: string;
  userEmail: string;
  groundName: string;
  groundImage?: string;
  location: string;
  sport: string;
  date: string;
  timeSlot: string;
  price: string;
}): { booking?: StoredBooking; error?: string } {
  const bookings = loadBookings();
  const newBooking: StoredBooking = {
    id: `bkg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    userId: data.userId,
    userName: data.userName,
    userEmail: data.userEmail,
    groundName: data.groundName,
    groundImage:
      data.groundImage ||
      "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=700&q=80",
    location: data.location,
    sport: data.sport,
    date: data.date,
    timeSlot: data.timeSlot,
    price: data.price,
    status: "confirmed",
    receiptNumber: `REC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    createdAt: new Date().toISOString(),
  };

  // Add to in-memory store immediately so it's instantly available
  bookings.unshift(newBooking);
  globalThis.__PLAYSLOT_BOOKINGS__ = bookings;

  // Persist to disk safely
  safeWriteJsonFile(BOOKINGS_FILE, BACKUP_BOOKINGS_FILE, bookings);

  return { booking: newBooking };
}

export function cancelBooking(bookingId: string, userId: string): boolean {
  const bookings = loadBookings();
  const index = bookings.findIndex((b) => b.id === bookingId && (b.userId === userId || userId === "admin"));
  if (index === -1) return false;

  bookings[index].status = "cancelled";
  globalThis.__PLAYSLOT_BOOKINGS__ = bookings;

  safeWriteJsonFile(BOOKINGS_FILE, BACKUP_BOOKINGS_FILE, bookings);
  return true;
}
