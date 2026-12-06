import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

const COOKIE = "md_admin";
const MAX_AGE_SECONDS = 60 * 60 * 12;

type SessionPayload = { uid: string; exp: number; pv: number };

function secret(): string {
  const value = process.env.AUTH_SECRET ?? "";
  if (value.length < 32) throw new Error("AUTH_SECRET ontbreekt of is korter dan 32 tekens");
  return value;
}

function sign(body: string): string {
  return createHmac("sha256", secret()).update(body).digest("base64url");
}

function encode(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

function decode(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const expected = Buffer.from(sign(body));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
    if (typeof payload.uid !== "string" || typeof payload.exp !== "number" || typeof payload.pv !== "number") return null;
    return payload.exp > Date.now() ? payload : null;
  } catch {
    return null;
  }
}

export async function createSession(user: { id: string; passwordChangedAt: Date }): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE, encode({ uid: user.id, exp: Date.now() + MAX_AGE_SECONDS * 1000, pv: user.passwordChangedAt.getTime() }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function destroySession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export type Admin = { id: string; email: string };

/** De ingelogde beheerder, of null. Een wachtwoordwijziging maakt oude sessies ongeldig. */
export async function getAdmin(): Promise<Admin | null> {
  let payload: SessionPayload | null;
  try {
    payload = decode((await cookies()).get(COOKIE)?.value);
  } catch {
    return null;
  }
  if (!payload) return null;
  const user = await prisma.adminUser.findUnique({ where: { id: payload.uid } });
  if (!user || user.passwordChangedAt.getTime() !== payload.pv) return null;
  return { id: user.id, email: user.email };
}

/** Voor beheerpagina's én elke beheer-actie: zonder login terug naar het inlogscherm. */
export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
