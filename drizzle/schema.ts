import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, decimal, json } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  businessName: text("businessName"),
  businessType: varchar("businessType", { length: 100 }), // hospital, school, sme, etc.
  phone: varchar("phone", { length: 20 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// AI Chat Agents table
export const agents = mysqlTable("agents", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  avatar: varchar("avatar", { length: 500 }),
  status: mysqlEnum("status", ["active", "inactive", "paused"]).default("active").notNull(),
  businessHoursStart: varchar("businessHoursStart", { length: 5 }), // HH:MM format
  businessHoursEnd: varchar("businessHoursEnd", { length: 5 }),
  businessDays: varchar("businessDays", { length: 50 }), // JSON array of days
  timezone: varchar("timezone", { length: 50 }).default("UTC"),
  welcomeMessage: text("welcomeMessage"),
  systemPrompt: text("systemPrompt"), // Custom system prompt for OpenAI
  whatsappEnabled: boolean("whatsappEnabled").default(false),
  whatsappPhoneId: varchar("whatsappPhoneId", { length: 255 }),
  emailEnabled: boolean("emailEnabled").default(false),
  emailAddress: varchar("emailAddress", { length: 320 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Agent = typeof agents.$inferSelect;
export type InsertAgent = typeof agents.$inferInsert;

// FAQs for agents
export const faqs = mysqlTable("faqs", {
  id: int("id").autoincrement().primaryKey(),
  agentId: int("agentId").notNull(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  category: varchar("category", { length: 100 }),
  order: int("order").default(0),
  active: boolean("active").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FAQ = typeof faqs.$inferSelect;
export type InsertFAQ = typeof faqs.$inferInsert;

// Clients/end users
export const clients = mysqlTable("clients", {
  id: int("id").autoincrement().primaryKey(),
  agentId: int("agentId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  whatsappNumber: varchar("whatsappNumber", { length: 20 }),
  lastInteraction: timestamp("lastInteraction"),
  totalChats: int("totalChats").default(0),
  satisfactionScore: int("satisfactionScore"), // 1-5 rating
  metadata: text("metadata"), // JSON for custom fields
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Client = typeof clients.$inferSelect;
export type InsertClient = typeof clients.$inferInsert;

// Chat messages
export const chats = mysqlTable("chats", {
  id: int("id").autoincrement().primaryKey(),
  agentId: int("agentId").notNull(),
  clientId: int("clientId").notNull(),
  message: text("message").notNull(),
  sender: mysqlEnum("sender", ["client", "agent", "system"]).notNull(),
  messageType: varchar("messageType", { length: 50 }).default("text"), // text, appointment_reminder, etc.
  isFromAI: boolean("isFromAI").default(false),
  metadata: text("metadata"), // JSON for additional data
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Chat = typeof chats.$inferSelect;
export type InsertChat = typeof chats.$inferInsert;

// Appointments
export const appointments = mysqlTable("appointments", {
  id: int("id").autoincrement().primaryKey(),
  agentId: int("agentId").notNull(),
  clientId: int("clientId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  startTime: timestamp("startTime").notNull(),
  endTime: timestamp("endTime").notNull(),
  status: mysqlEnum("status", ["scheduled", "confirmed", "completed", "cancelled", "no_show"]).default("scheduled").notNull(),
  reminderSent: boolean("reminderSent").default(false),
  reminderType: mysqlEnum("reminderType", ["email", "whatsapp", "both", "none"]).default("both"),
  location: varchar("location", { length: 500 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = typeof appointments.$inferInsert;

// Reminders sent
export const reminders = mysqlTable("reminders", {
  id: int("id").autoincrement().primaryKey(),
  appointmentId: int("appointmentId").notNull(),
  agentId: int("agentId").notNull(),
  clientId: int("clientId").notNull(),
  reminderType: mysqlEnum("reminderType", ["email", "whatsapp", "sms"]).notNull(),
  status: mysqlEnum("status", ["pending", "sent", "failed", "bounced"]).default("pending").notNull(),
  sentAt: timestamp("sentAt"),
  failureReason: text("failureReason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Reminder = typeof reminders.$inferSelect;
export type InsertReminder = typeof reminders.$inferInsert;

// Subscriptions
export const subscriptions = mysqlTable("subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  plan: mysqlEnum("plan", ["free", "starter", "professional", "enterprise"]).default("free").notNull(),
  status: mysqlEnum("status", ["active", "cancelled", "expired", "pending"]).default("active").notNull(),
  stripeCustomerId: varchar("stripeCustomerId", { length: 255 }),
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 255 }),
  paystackCustomerId: varchar("paystackCustomerId", { length: 255 }),
  paystackAuthorizationCode: varchar("paystackAuthorizationCode", { length: 255 }),
  currentPeriodStart: timestamp("currentPeriodStart"),
  currentPeriodEnd: timestamp("currentPeriodEnd"),
  cancelledAt: timestamp("cancelledAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = typeof subscriptions.$inferInsert;

// Payments
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  subscriptionId: int("subscriptionId"),
  amount: int("amount").notNull(), // in cents
  currency: varchar("currency", { length: 3 }).default("USD"),
  status: mysqlEnum("status", ["pending", "completed", "failed", "refunded"]).default("pending").notNull(),
  paymentMethod: mysqlEnum("paymentMethod", ["stripe", "paystack", "manual"]).notNull(),
  transactionId: varchar("transactionId", { length: 255 }),
  invoiceUrl: varchar("invoiceUrl", { length: 500 }),
  failureReason: text("failureReason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

// Analytics/Statistics
export const analytics = mysqlTable("analytics", {
  id: int("id").autoincrement().primaryKey(),
  agentId: int("agentId").notNull(),
  date: timestamp("date").notNull(),
  totalChats: int("totalChats").default(0),
  totalAppointments: int("totalAppointments").default(0),
  completedAppointments: int("completedAppointments").default(0),
  cancelledAppointments: int("cancelledAppointments").default(0),
  averageSatisfactionScore: decimal("averageSatisfactionScore", { precision: 3, scale: 2 }),
  totalClients: int("totalClients").default(0),
  newClients: int("newClients").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Analytics = typeof analytics.$inferSelect;
export type InsertAnalytics = typeof analytics.$inferInsert;

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  agents: many(agents),
  subscriptions: many(subscriptions),
  payments: many(payments),
}));

export const agentsRelations = relations(agents, ({ one, many }) => ({
  user: one(users, { fields: [agents.userId], references: [users.id] }),
  faqs: many(faqs),
  clients: many(clients),
  chats: many(chats),
  appointments: many(appointments),
  reminders: many(reminders),
  analytics: many(analytics),
}));

export const faqsRelations = relations(faqs, ({ one }) => ({
  agent: one(agents, { fields: [faqs.agentId], references: [agents.id] }),
}));

export const clientsRelations = relations(clients, ({ one, many }) => ({
  agent: one(agents, { fields: [clients.agentId], references: [agents.id] }),
  chats: many(chats),
  appointments: many(appointments),
  reminders: many(reminders),
}));

export const chatsRelations = relations(chats, ({ one }) => ({
  agent: one(agents, { fields: [chats.agentId], references: [agents.id] }),
  client: one(clients, { fields: [chats.clientId], references: [clients.id] }),
}));

export const appointmentsRelations = relations(appointments, ({ one, many }) => ({
  agent: one(agents, { fields: [appointments.agentId], references: [agents.id] }),
  client: one(clients, { fields: [appointments.clientId], references: [clients.id] }),
  reminders: many(reminders),
}));

export const remindersRelations = relations(reminders, ({ one }) => ({
  appointment: one(appointments, { fields: [reminders.appointmentId], references: [appointments.id] }),
  agent: one(agents, { fields: [reminders.agentId], references: [agents.id] }),
  client: one(clients, { fields: [reminders.clientId], references: [clients.id] }),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one, many }) => ({
  user: one(users, { fields: [subscriptions.userId], references: [users.id] }),
  payments: many(payments),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  user: one(users, { fields: [payments.userId], references: [users.id] }),
  subscription: one(subscriptions, { fields: [payments.subscriptionId], references: [subscriptions.id] }),
}));

export const analyticsRelations = relations(analytics, ({ one }) => ({
  agent: one(agents, { fields: [analytics.agentId], references: [agents.id] }),
}));
