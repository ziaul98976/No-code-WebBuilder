import argon2 from "argon2"
import { randomBytes } from "crypto";
import { SignJWT, jwtVerify } from "jose";

export async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password);
}

export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  return argon2.verify(hash, password);
}

export function generateRandomToken(length: number = 32): string {
  return randomBytes(length).toString("hex");
}

export async function generateJwtToken(payload: object, secret: string, expiresIn: string = "1h"): Promise<string> {
  return new SignJWT({...payload})
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setExpirationTime(expiresIn)
    .sign(new TextEncoder().encode(secret));
}

export async function verifyJwtToken(token: string, secret: string): Promise<object | null> {
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
    return payload;
  } catch (error) {
    console.error("JWT verification failed:", error);
    return null;
  }
}