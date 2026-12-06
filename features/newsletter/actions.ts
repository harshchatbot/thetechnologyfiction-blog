"use server";

import { createHash } from "crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { getFirebaseAdminDb } from "@/lib/firebase/admin";
import { requireAdminUser } from "@/lib/firebase/auth";

const subscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  source: z.string().trim().max(60).default("site"),
  page: z.string().trim().max(300).optional(),
  // Honeypot: real visitors never see or fill this field.
  company: z.string().max(200).optional()
});

export type SubscribeResult = { ok: boolean; message: string };

export async function subscribeAction(input: {
  email: string;
  source?: string;
  page?: string;
  company?: string;
}): Promise<SubscribeResult> {
  const parsed = subscribeSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Please enter a valid email address." };
  }

  const { email, source, page, company } = parsed.data;
  // Pretend success for bots so they get no signal.
  if (company?.trim()) return { ok: true, message: "You're in. Watch your inbox." };

  const db = getFirebaseAdminDb();
  if (!db) {
    return {
      ok: false,
      message: "Signups are paused for a moment. Email hello@thetechnologyfiction.com and we'll add you."
    };
  }

  const id = createHash("sha256").update(email).digest("hex").slice(0, 32);
  const ref = db.collection("subscribers").doc(id);
  const existing = await ref.get();
  if (existing.exists) {
    return { ok: true, message: "You're already on the list. Thanks for being here." };
  }

  const requestHeaders = await headers();
  await ref.set({
    email,
    source,
    page: page || null,
    status: "active",
    userAgent: requestHeaders.get("user-agent")?.slice(0, 300) || null,
    createdAt: new Date().toISOString()
  });

  return { ok: true, message: "You're in. Watch your inbox." };
}

export type Subscriber = { id: string; email: string; source: string; page: string | null; createdAt: string };

export async function listSubscribersAdmin(): Promise<Subscriber[]> {
  await requireAdminUser();
  const db = getFirebaseAdminDb();
  if (!db) return [];
  const snapshot = await db.collection("subscribers").orderBy("createdAt", "desc").limit(2000).get();
  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      email: String(data.email || ""),
      source: String(data.source || ""),
      page: (data.page as string | null) ?? null,
      createdAt: String(data.createdAt || "")
    };
  });
}
