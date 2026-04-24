import { Router } from "express";
import { get, run } from "../db/init.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+()\-\s\d]{7,20}$/;

function validate(body) {
  const payload = {
    eventId: String(body?.eventId ?? "").trim(),
    name: String(body?.name ?? "").trim(),
    email: String(body?.email ?? "").trim().toLowerCase(),
    phone: String(body?.phone ?? "").trim(),
  };

  if (!payload.eventId || !payload.name || !payload.email || !payload.phone) {
    return { error: "eventId, name, email and phone are required", payload: null };
  }
  if (!EMAIL_RE.test(payload.email)) {
    return { error: "Invalid email format", payload: null };
  }
  if (!PHONE_RE.test(payload.phone)) {
    return { error: "Invalid phone format", payload: null };
  }
  return { error: null, payload };
}

export function registrationsRouter(db) {
  const router = Router();

  router.post("/", async (req, res) => {
    try {
      const { error, payload } = validate(req.body);
      if (error) return res.status(400).json({ error });

      const event = await get(db, "SELECT id, title, is_active FROM events WHERE id = ?", [payload.eventId]);
      if (!event || event.is_active !== 1) {
        return res.status(404).json({ error: "Event not found or unavailable" });
      }

      const result = await run(
        db,
        "INSERT INTO registrations (event_id, name, email, phone) VALUES (?, ?, ?, ?)",
        [payload.eventId, payload.name, payload.email, payload.phone],
      );

      return res.status(201).json({
        id: result.lastID,
        eventId: payload.eventId,
        eventTitle: event.title,
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
      });
    } catch (error) {
      return res.status(500).json({ error: "Failed to process registration" });
    }
  });

  return router;
}
