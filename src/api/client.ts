import {
  CareerGuide,
  CommunityPoll,
  FeedbackItem,
  Lesson,
  MacroArticle,
  MentorMessage,
  PublicLeaderboardEntry,
  StockSymbol,
  TechPortfolioProject,
  UserProfile,
} from '../types/nexora';

export interface BootstrapPayload {
  lessons: Lesson[];
  stocks: StockSymbol[];
  articles: MacroArticle[];
  polls: CommunityPoll[];
  feedback: FeedbackItem[];
  techProjects: TechPortfolioProject[];
  careerGuides: CareerGuide[];
  adminConfigured: boolean;
}

let inMemoryToken: string | null = null;

export function setSessionToken(token: string | null) {
  inMemoryToken = token;
}

export function getSessionToken(): string | null {
  return inMemoryToken;
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'NEXORA-Client',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (inMemoryToken) {
    headers.Authorization = `Bearer ${inMemoryToken}`;
  }

  const res = await fetch(path, {
    ...options,
    credentials: 'include',
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export function fetchBootstrap(): Promise<BootstrapPayload> {
  return apiRequest<BootstrapPayload>('/api/bootstrap');
}

export function fetchSessionStatus(): Promise<{ authenticated: boolean; user: UserProfile | null }> {
  return apiRequest<{ authenticated: boolean; user: UserProfile | null }>('/api/auth/session');
}

export function registerAccount(payload: {
  name: string;
  email: string;
  password: string;
  rememberMe?: boolean;
}) {
  return apiRequest<{ token: string; user: UserProfile }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function loginAccount(payload: { email: string; password: string; rememberMe?: boolean }) {
  return apiRequest<{ token: string; user: UserProfile }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function startDemoSession() {
  return apiRequest<{ token: string; user: UserProfile }>('/api/auth/demo', {
    method: 'POST',
  });
}

export function logoutAccount(everywhere = false): Promise<{ ok: boolean }> {
  return apiRequest<{ ok: boolean }>('/api/auth/logout', {
    method: 'POST',
    body: JSON.stringify({ everywhere }),
  });
}

export function changePassword(payload: { currentPassword: string; newPassword: string }) {
  return apiRequest<{ token: string; user: UserProfile }>('/api/auth/change-password', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function requestPasswordReset(email: string) {
  return apiRequest<{ message: string; verificationCodePreview?: string }>('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function confirmPasswordReset(payload: { email: string; code: string; newPassword: string }) {
  return apiRequest<{ token: string; user: UserProfile }>('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function sendMentorMessage(payload: { message: string; contextModule?: string }) {
  return apiRequest<{ user: UserProfile; reply: MentorMessage }>('/api/mentor/chat', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function clearMentorChat() {
  return apiRequest<{ user: UserProfile }>('/api/mentor/chat', {
    method: 'DELETE',
  });
}

export async function downloadCareerGuidePdf(guideId: string, slug: string): Promise<void> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'NEXORA-Client',
  };
  if (inMemoryToken) {
    headers.Authorization = `Bearer ${inMemoryToken}`;
  }
  const res = await fetch(`/api/careers/guides/${encodeURIComponent(guideId)}/pdf`, {
    method: 'GET',
    credentials: 'include',
    headers,
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || `Unable to download PDF (${res.status})`);
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `NEXORA-${slug}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function fetchLeaderboard() {
  return apiRequest<{ leaderboard: PublicLeaderboardEntry[] }>('/api/leaderboard');
}
