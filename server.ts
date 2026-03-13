import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { db, initDB } from "./src/db/index";
import { sendAccessRequestNotification, sendInvitationEmail } from "./src/services/emailService";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "localbiz-secret-key-123";

// Initialize Database lazily for serverless compatibility
let dbInitialized = false;
app.use(async (req, res, next) => {
  if (!dbInitialized) {
    try {
      await initDB();
      dbInitialized = true;
    } catch (err) {
      console.error("Failed to initialize database:", err);
    }
  }
  next();
});

app.use(express.json());
app.use(cookieParser());

// --- Middleware ---

const authenticate = (req: any, res: any, next: any) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};

const isAdmin = (req: any, res: any, next: any) => {
  if (req.user?.role !== "admin") return res.status(403).json({ error: "Forbidden" });
  next();
};

// --- Auth Routes ---

app.post("/api/auth/login", async (req, res) => {
  const { password } = req.body;
  const email = req.body.email?.toLowerCase();
  const user = await db.get("SELECT * FROM users WHERE email = ?", email) as any;

  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "7d" });
  res.cookie("token", token, { httpOnly: true, secure: true, sameSite: "none", maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.json({ id: user.id, email: user.email, role: user.role });
});

app.post("/api/auth/register", async (req, res) => {
  const { password, invitationToken } = req.body;
  const email = req.body.email?.toLowerCase();

  // Check invitation
  const invitation = await db.get("SELECT * FROM invitations WHERE token = ? AND used = 0", invitationToken) as any;
  if (!invitation) return res.status(400).json({ error: "Invalid or used invitation token" });

  try {
    const id = crypto.randomUUID();
    const hashedPassword = bcrypt.hashSync(password, 10);
    await db.run("INSERT INTO users (id, email, password) VALUES (?, ?, ?)", id, email, hashedPassword);
    await db.run("UPDATE invitations SET used = 1 WHERE id = ?", invitation.id);

    const token = jwt.sign({ id, email, role: "user" }, JWT_SECRET, { expiresIn: "7d" });
    res.cookie("token", token, { httpOnly: true, secure: true, sameSite: "none", maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.json({ id, email, role: "user" });
  } catch (err) {
    res.status(400).json({ error: "Email already exists" });
  }
});

app.get("/api/auth/me", authenticate, async (req: any, res) => {
  res.json(req.user);
});

app.post("/api/auth/logout", async (req, res) => {
  res.clearCookie("token");
  res.json({ success: true });
});

// --- Admin Routes ---

app.post("/api/admin/invite", authenticate, isAdmin, async (req, res) => {
  const { email } = req.body;
  const token = crypto.randomBytes(16).toString("hex");
  const id = crypto.randomUUID();
  try {
    await db.run("INSERT INTO invitations (id, token, email) VALUES (?, ?, ?)", id, token, email);
    
    // Send invitation email asynchronously
    sendInvitationEmail(email, token).catch(console.error);
    
    res.json({ token });
  } catch (err) {
    res.status(400).json({ error: "Failed to create invitation" });
  }
});

app.get("/api/admin/invitations", authenticate, isAdmin, async (req, res) => {
  const invitations = await db.all("SELECT * FROM invitations ORDER BY created_at DESC", );
  res.json(invitations);
});

// --- Access Request Routes ---

app.post("/api/requests", async (req, res) => {
  const { email, name, businessName, message } = req.body;
  const id = crypto.randomUUID();
  try {
    await db.run("INSERT INTO access_requests (id, email, name, business_name, message) VALUES (?, ?, ?, ?, ?)", id, email, name, businessName, message);
    
    // Send email notification asynchronously
    sendAccessRequestNotification({ email, name, businessName, message }).catch(console.error);
    
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: "Request already submitted or invalid data" });
  }
});

app.get("/api/admin/requests", authenticate, isAdmin, async (req, res) => {
  const requests = await db.all("SELECT * FROM access_requests ORDER BY created_at DESC", );
  res.json(requests);
});

app.delete("/api/admin/requests/all", authenticate, isAdmin, async (req, res) => {
  console.log("Admin deleting all access requests");
  await db.run("DELETE FROM access_requests", );
  res.json({ success: true });
});

app.delete("/api/admin/requests/:id", authenticate, isAdmin, async (req, res) => {
  console.log(`Admin deleting access request: ${req.params.id}`);
  await db.run("DELETE FROM access_requests WHERE id = ?", req.params.id);
  res.json({ success: true });
});

// --- Secret Export Route ---
app.get("/api/export/signups", async (req, res) => {
  if (req.query.secret !== "export123") {
    return res.status(403).send("Unauthorized. Add ?secret=export123 to the URL.");
  }

  const requests = await db.all('SELECT * FROM access_requests ORDER BY created_at DESC', );
  const users = await db.all('SELECT * FROM users ORDER BY created_at DESC', );

  let csvContent = 'Type,Name,Email,Business Name,Message,Status,Date\n';

  requests.forEach((req: any) => {
    const date = new Date(req.created_at * 1000).toLocaleString();
    const name = `"${(req.name || '').replace(/"/g, '""')}"`;
    const email = `"${(req.email || '').replace(/"/g, '""')}"`;
    const business = `"${(req.business_name || '').replace(/"/g, '""')}"`;
    const message = `"${(req.message || '').replace(/"/g, '""')}"`;
    const status = `"${(req.status || '').replace(/"/g, '""')}"`;
    const dateStr = `"${date}"`;
    
    csvContent += `Landing Page Form,${name},${email},${business},${message},${status},${dateStr}\n`;
  });

  users.forEach((user: any) => {
    const date = new Date(user.created_at * 1000).toLocaleString();
    const email = `"${(user.email || '').replace(/"/g, '""')}"`;
    const role = `"${(user.role || '').replace(/"/g, '""')}"`;
    const dateStr = `"${date}"`;
    
    csvContent += `Registered Account,N/A,${email},N/A,N/A,${role},${dateStr}\n`;
  });

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="signups_export.csv"');
  res.send(csvContent);
});

// --- Leads Routes ---

app.get("/api/leads", authenticate, async (req: any, res) => {
  const leads = await db.all("SELECT * FROM leads WHERE user_id = ? ORDER BY saved_at DESC", req.user.id) as any[];
  const formattedLeads = leads.map(l => ({
    ...l,
    healthScore: JSON.parse(l.health_score),
    missingFeatures: JSON.parse(l.missing_features),
    socialMedia: JSON.parse(l.social_media),
    competitorGap: JSON.parse(l.competitor_gap),
    isPayingAds: l.is_paying_ads === 1
  }));
  res.json(formattedLeads);
});

app.post("/api/leads", authenticate, async (req: any, res) => {
  const lead = req.body;
  const id = crypto.randomUUID();
  await db.run(`
    INSERT INTO leads (
      id, user_id, name, phone, email, website, address, rating, reviews, 
      health_score, missing_features, is_paying_ads, social_media, competitor_gap, status, saved_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `,
    id, req.user.id, lead.name, lead.phone, lead.email, lead.website, lead.address, lead.rating, lead.reviews,
    JSON.stringify(lead.healthScore), JSON.stringify(lead.missingFeatures), lead.isPayingAds ? 1 : 0,
    JSON.stringify(lead.socialMedia), JSON.stringify(lead.competitorGap), lead.status || "New", Date.now()
  );
  res.json({ id, ...lead });
});

app.put("/api/leads/:id", authenticate, async (req: any, res) => {
  const { status } = req.body;
  await db.run("UPDATE leads SET status = ? WHERE id = ? AND user_id = ?", status, req.params.id, req.user.id);
  res.json({ success: true });
});

app.delete("/api/leads/:id", authenticate, async (req: any, res) => {
  await db.run("DELETE FROM leads WHERE id = ? AND user_id = ?", req.params.id, req.user.id);
  res.json({ success: true });
});

// --- Admin Setup (One-time) ---
// If no users exist, the first one to register with a special token becomes admin
app.post("/api/admin/setup", async (req, res) => {
  const { password, setupToken } = req.body;
  const email = req.body.email?.toLowerCase();
  const ADMIN_SETUP_TOKEN = process.env.ADMIN_PASSWORD || "admin-setup-123";

  if (setupToken !== ADMIN_SETUP_TOKEN) return res.status(403).json({ error: "Invalid setup token" });

  const adminCount = await db.get("SELECT COUNT(*) as count FROM users WHERE role = 'admin'", ) as any;
  if (adminCount.count > 0) return res.status(400).json({ error: "Admin already exists" });

  const id = crypto.randomUUID();
  const hashedPassword = bcrypt.hashSync(password, 10);
  await db.run("INSERT INTO users (id, email, password, role) VALUES (?, ?, ?, ?)", id, email, hashedPassword, "admin");

  const token = jwt.sign({ id, email, role: "admin" }, JWT_SECRET, { expiresIn: "7d" });
  res.cookie("token", token, { httpOnly: true, secure: true, sameSite: "none", maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.json({ id, email, role: "admin" });
});

// --- Vite Middleware ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", async (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  if (!process.env.VERCEL) {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  }
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;
