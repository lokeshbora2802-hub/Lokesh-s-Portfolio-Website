import { env } from 'cloudflare:workers';
import { headers } from 'next/headers';

/**
 * The edit tools are only for the site owner. On the live site that means
 * someone who signed in at /admin with the owner password (stored as the
 * ADMIN_PASSWORD secret). While developing on this computer, localhost is
 * trusted too.
 */

export const SESSION_COOKIE = 'lb_owner';
export const SESSION_DAYS = 30;

function adminPassword(): string {
  const value = (env as unknown as { ADMIN_PASSWORD?: string }).ADMIN_PASSWORD;
  return typeof value === 'string' ? value : '';
}

function toBase64Url(bytes: ArrayBuffer) {
  let binary = '';
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function sign(message: string, secret: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return toBase64Url(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message)));
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function checkPassword(candidate: string) {
  const password = adminPassword();
  if (!password || !candidate) return false;
  // Compare hashes so the comparison time does not depend on where they differ.
  const [a, b] = await Promise.all([sign(candidate, 'pw-check'), sign(password, 'pw-check')]);
  return safeEqual(a, b);
}

export async function createSessionToken() {
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const payload = `owner.${expires}`;
  return `${payload}.${await sign(payload, adminPassword())}`;
}

async function validSession(token: string | undefined) {
  const password = adminPassword();
  if (!token || !password) return false;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'owner') return false;
  const expires = Number(parts[1]);
  if (!Number.isFinite(expires) || expires < Date.now()) return false;
  return safeEqual(parts[2], await sign(`owner.${parts[1]}`, password));
}

function readCookie(header: string, name: string) {
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return undefined;
}

export async function isOwnerRequest() {
  const requestHeaders = await headers();
  const host = requestHeaders.get('host') ?? '';
  const isLocalDev = (import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV === true && (host.startsWith('localhost:') || host.startsWith('127.0.0.1:'));
  if (isLocalDev) return true;
  return validSession(readCookie(requestHeaders.get('cookie') ?? '', SESSION_COOKIE));
}
