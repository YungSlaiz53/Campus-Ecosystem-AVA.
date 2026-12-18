/**
 * In-memory server session holder for privileged admin authentication.
 *
 * Security rule:
 * - Bearer session tokens are kept in JS memory ONLY (never stored in localStorage/sessionStorage).
 * - Reloading the browser cleanly requires re-authentication for privileged admin sessions.
 */

let adminSessionToken: string | null = null;

export interface AdminAuthStatus {
  envConfigured: boolean;
  claimed: boolean;
  setupRequired: boolean;
  sessionActive: boolean;
}

export interface ServerAuthUser {
  id: string;
  name: string;
  regNumber: string;
  role: 'admin' | 'student' | 'maintenance';
}

export function getAdminSessionToken(): string | null {
  return adminSessionToken;
}

export function clearAdminSessionToken(): void {
  adminSessionToken = null;
}

export function getAdminAuthHeaders(): Record<string, string> {
  if (!adminSessionToken) return {};
  return { Authorization: `Bearer ${adminSessionToken}` };
}

export async function fetchAdminAuthStatus(): Promise<AdminAuthStatus> {
  const res = await fetch('/api/auth/admin/status', {
    headers: getAdminAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error('Could not check administrator authentication status.');
  }
  return res.json();
}

export async function setupInitialAdminPassword(
  adminId: string,
  password: string
): Promise<{ user: ServerAuthUser }> {
  const res = await fetch('/api/auth/admin/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminId, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Failed to configure administrator password.');
  }
  if (data.token) {
    adminSessionToken = data.token;
  }
  return { user: data.user };
}

export async function loginAdminOnServer(
  adminId: string,
  password: string
): Promise<{ user: ServerAuthUser }> {
  const res = await fetch('/api/auth/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminId, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Administrator authentication failed.');
  }
  if (!data.token) {
    throw new Error('Server did not issue a session token.');
  }
  adminSessionToken = data.token;
  return { user: data.user };
}

export async function logoutServerSession(): Promise<void> {
  const token = adminSessionToken;
  adminSessionToken = null;
  if (!token) return;
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    // Token is already cleared in memory.
  }
}
