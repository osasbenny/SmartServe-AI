import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, InsertAgent, Agent, InsertFAQ, FAQ, InsertClient, Client, InsertChat, Chat, InsertAppointment, Appointment, InsertSubscription, Subscription, InsertPayment, Payment, InsertReminder, Reminder, InsertAnalytics, Analytics, agents, faqs, clients, chats, appointments, subscriptions, payments, reminders, analytics } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Agent queries
export async function createAgent(data: InsertAgent) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(agents).values(data);
  return result;
}

export async function getAgentsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(agents).where(eq(agents.userId, userId));
}

export async function getAgentById(agentId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(agents).where(eq(agents.id, agentId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateAgent(agentId: number, data: Partial<InsertAgent>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(agents).set(data).where(eq(agents.id, agentId));
}

export async function deleteAgent(agentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.delete(agents).where(eq(agents.id, agentId));
}

// FAQ queries
export async function createFAQ(data: InsertFAQ) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(faqs).values(data);
}

export async function getFAQsByAgentId(agentId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(faqs).where(eq(faqs.agentId, agentId));
}

export async function updateFAQ(faqId: number, data: Partial<InsertFAQ>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(faqs).set(data).where(eq(faqs.id, faqId));
}

export async function deleteFAQ(faqId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.delete(faqs).where(eq(faqs.id, faqId));
}

// Client queries
export async function createClient(data: InsertClient) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(clients).values(data);
}

export async function getClientsByAgentId(agentId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(clients).where(eq(clients.agentId, agentId));
}

export async function getClientById(clientId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(clients).where(eq(clients.id, clientId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateClient(clientId: number, data: Partial<InsertClient>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(clients).set(data).where(eq(clients.id, clientId));
}

// Chat queries
export async function createChat(data: InsertChat) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(chats).values(data);
}

export async function getChatsByAgentId(agentId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(chats).where(eq(chats.agentId, agentId)).limit(limit);
}

export async function getChatsByClientId(clientId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(chats).where(eq(chats.clientId, clientId));
}

// Appointment queries
export async function createAppointment(data: InsertAppointment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(appointments).values(data);
}

export async function getAppointmentsByAgentId(agentId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(appointments).where(eq(appointments.agentId, agentId));
}

export async function getAppointmentById(appointmentId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(appointments).where(eq(appointments.id, appointmentId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateAppointment(appointmentId: number, data: Partial<InsertAppointment>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(appointments).set(data).where(eq(appointments.id, appointmentId));
}

export async function deleteAppointment(appointmentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.delete(appointments).where(eq(appointments.id, appointmentId));
}

// Subscription queries
export async function getSubscriptionByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createSubscription(data: InsertSubscription) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(subscriptions).values(data);
}

export async function updateSubscription(subscriptionId: number, data: Partial<InsertSubscription>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(subscriptions).set(data).where(eq(subscriptions.id, subscriptionId));
}

// Payment queries
export async function createPayment(data: InsertPayment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(payments).values(data);
}

export async function getPaymentsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(payments).where(eq(payments.userId, userId));
}

export async function updatePayment(paymentId: number, data: Partial<InsertPayment>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(payments).set(data).where(eq(payments.id, paymentId));
}

// Reminder queries
export async function createReminder(data: InsertReminder) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(reminders).values(data);
}

export async function getRemindersByAgentId(agentId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(reminders).where(eq(reminders.agentId, agentId));
}

export async function updateReminder(reminderId: number, data: Partial<InsertReminder>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(reminders).set(data).where(eq(reminders.id, reminderId));
}

// Analytics queries
export async function createAnalytics(data: InsertAnalytics) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(analytics).values(data);
}

export async function getAnalyticsByAgentId(agentId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(analytics).where(eq(analytics.agentId, agentId));
}


