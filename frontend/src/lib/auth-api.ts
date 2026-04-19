import { Capacitor } from "@capacitor/core";

type AuthPayload = {
  access_token: string;
  token_type: string;
  user: {
    id: number;
    full_name: string;
    email: string;
  };
};

type StoredUser = {
  id: number;
  full_name: string;
  email: string;
};

export type ReceivedMoneyEntry = {
  id: number;
  user_id: number;
  amount: number;
  received_from: string;
  payment_mode: "cash" | "online";
  received_on: string;
  note?: string | null;
};

export type FriendEntry = {
  id: number;
  user_id: number;
  name: string;
  email?: string | null;
};

export type FriendBalanceEntry = {
  friend_id: number;
  friend_name: string;
  you_owe: number;
  owed_to_you: number;
};

export type FriendHisabEntry = {
  id: number;
  user_id: number;
  friend_id: number;
  description: string;
  amount: number;
  category?: string | null;
  direction: "you_owe" | "owed_to_you";
  entry_date: string;
};

export type ExpenseEntry = {
  id: number;
  user_id: number;
  title: string;
  amount: number;
  category?: string | null;
  payment_mode: "cash" | "online";
  spent_on: string;
};

function resolveApiBaseUrl() {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL as string;
  }

  if (Capacitor.isNativePlatform()) {
    const mobileApiUrl = import.meta.env.VITE_MOBILE_API_URL as string | undefined;
    if (mobileApiUrl) {
      return mobileApiUrl;
    }

    if (Capacitor.getPlatform() === "android") {
      // Android emulator reaches host machine via 10.0.2.2.
      return "http://10.0.2.2:8000";
    }
  }

  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host && host !== "localhost" && host !== "127.0.0.1") {
      return `http://${host}:8000`;
    }
  }

  return "http://localhost:8000";
}

const API_BASE_URL = resolveApiBaseUrl();

async function request<T>(path: string, options: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });

  if (!response.ok) {
    let message = "Something went wrong. Please try again.";
    try {
      const data = (await response.json()) as { detail?: string };
      if (data.detail) {
        message = data.detail;
      }
    } catch {
      // Ignore JSON parse failures and use fallback message.
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function saveAuthSession(payload: AuthPayload) {
  localStorage.setItem("cashflow_token", payload.access_token);
  localStorage.setItem("cashflow_user", JSON.stringify(payload.user));
}

export function getStoredUser(): StoredUser | null {
  try {
    const raw = localStorage.getItem("cashflow_user");
    if (!raw) {
      return { id: 1, full_name: "Durva", email: "durva@cashflow.local" };
    }
    return JSON.parse(raw) as StoredUser;
  } catch {
    return { id: 1, full_name: "Durva", email: "durva@cashflow.local" };
  }
}

export async function signUp(fullName: string, email: string, password: string) {
  return request<AuthPayload>("/auth/sign-up", {
    method: "POST",
    body: JSON.stringify({ full_name: fullName, email, password }),
  });
}

export async function signIn(email: string, password: string) {
  return request<AuthPayload>("/auth/sign-in", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function addReceivedMoney(
  amount: number,
  receivedFrom: string,
  paymentMode: "cash" | "online",
  receivedOn: string,
  note?: string,
) {
  return request<ReceivedMoneyEntry>("/received-money", {
    method: "POST",
    body: JSON.stringify({
      amount,
      received_from: receivedFrom,
      payment_mode: paymentMode,
      received_on: receivedOn,
      note,
    }),
  });
}

export async function getReceivedMoney() {
  return request<ReceivedMoneyEntry[]>("/received-money", {
    method: "GET",
  });
}

export async function deleteReceivedMoney(entryId: number) {
  await request<unknown>(`/received-money/${entryId}`, {
    method: "DELETE",
  });
}

export async function addFriend(name: string, email?: string) {
  return request<FriendEntry>("/friends", {
    method: "POST",
    body: JSON.stringify({ name, email: email || null }),
  });
}

export async function getFriends() {
  return request<FriendEntry[]>("/friends", {
    method: "GET",
  });
}

export async function getFriendBalances() {
  return request<FriendBalanceEntry[]>("/friend-balances", {
    method: "GET",
  });
}

export async function addExpense(
  title: string,
  amount: number,
  category: string | undefined,
  paymentMode: "cash" | "online",
  spentOn: string,
) {
  return request<ExpenseEntry>("/expenses", {
    method: "POST",
    body: JSON.stringify({
      title,
      amount,
      category: category || null,
      payment_mode: paymentMode,
      spent_on: spentOn,
    }),
  });
}

export async function getExpenses() {
  return request<ExpenseEntry[]>("/expenses", {
    method: "GET",
  });
}

export async function deleteExpense(expenseId: number) {
  await request<unknown>(`/expenses/${expenseId}`, {
    method: "DELETE",
  });
}

export async function addFriendHisab(payload: {
  friend_id: number;
  description: string;
  amount: number;
  category?: string;
  direction: "you_owe" | "owed_to_you";
  entry_date: string;
}) {
  return request<FriendHisabEntry>("/friend-hisab", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getFriendHisab(friendId: number) {
  return request<FriendHisabEntry[]>(`/friend-hisab/${friendId}`, {
    method: "GET",
  });
}

export async function deleteFriendHisab(entryId: number) {
  await request<unknown>(`/friend-hisab/${entryId}`, {
    method: "DELETE",
  });
}
