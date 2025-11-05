# SmartServe AI - API Documentation

Complete API reference for SmartServe AI platform using tRPC.

## Overview

SmartServe AI uses **tRPC** for type-safe RPC communication. All API routes are accessible via `/api/trpc/{procedure}` endpoints.

## Authentication

All protected endpoints require authentication via Manus OAuth. The authentication token is automatically handled via session cookies.

### Public Procedures
- `ai.chat` - Get AI responses (public)
- `auth.me` - Get current user (public)

### Protected Procedures
All other procedures require authentication. The system will throw a `FORBIDDEN` error if the user is not authenticated.

## Data Types

### User
```typescript
{
  id: number;
  openId: string;
  name: string | null;
  email: string | null;
  loginMethod: string | null;
  role: "user" | "admin";
  businessName: string | null;
  businessType: string | null;
  phone: string | null;
  createdAt: Date;
  updatedAt: Date;
  lastSignedIn: Date;
}
```

### Agent
```typescript
{
  id: number;
  userId: number;
  name: string;
  description: string | null;
  avatar: string | null;
  status: "active" | "inactive" | "paused";
  businessHoursStart: string | null; // HH:MM format
  businessHoursEnd: string | null;
  businessDays: string | null; // JSON array
  timezone: string;
  welcomeMessage: string | null;
  systemPrompt: string | null;
  whatsappEnabled: boolean;
  whatsappPhoneId: string | null;
  emailEnabled: boolean;
  emailAddress: string | null;
  createdAt: Date;
  updatedAt: Date;
}
```

### FAQ
```typescript
{
  id: number;
  agentId: number;
  question: string;
  answer: string;
  category: string | null;
  order: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### Client
```typescript
{
  id: number;
  agentId: number;
  name: string;
  email: string | null;
  phone: string | null;
  whatsappNumber: string | null;
  lastInteraction: Date | null;
  totalChats: number;
  satisfactionScore: number | null;
  metadata: string | null; // JSON
  createdAt: Date;
  updatedAt: Date;
}
```

### Chat
```typescript
{
  id: number;
  agentId: number;
  clientId: number;
  message: string;
  sender: "client" | "agent" | "system";
  messageType: string;
  isFromAI: boolean;
  metadata: string | null; // JSON
  createdAt: Date;
}
```

### Appointment
```typescript
{
  id: number;
  agentId: number;
  clientId: number;
  title: string;
  description: string | null;
  startTime: Date;
  endTime: Date;
  status: "scheduled" | "confirmed" | "completed" | "cancelled" | "no_show";
  reminderSent: boolean;
  reminderType: "email" | "whatsapp" | "both" | "none";
  location: string | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}
```

### Subscription
```typescript
{
  id: number;
  userId: number;
  plan: "free" | "starter" | "professional" | "enterprise";
  status: "active" | "cancelled" | "expired" | "pending";
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  paystackCustomerId: string | null;
  paystackAuthorizationCode: string | null;
  currentPeriodStart: Date | null;
  currentPeriodEnd: Date | null;
  cancelledAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
```

### Payment
```typescript
{
  id: number;
  userId: number;
  subscriptionId: number | null;
  amount: number; // in cents
  currency: string;
  status: "pending" | "completed" | "failed" | "refunded";
  paymentMethod: "stripe" | "paystack" | "manual";
  transactionId: string | null;
  invoiceUrl: string | null;
  failureReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}
```

## API Endpoints

### Authentication

#### Get Current User
```
GET /api/trpc/auth.me
```

**Response:**
```json
{
  "result": {
    "data": { /* User object */ }
  }
}
```

#### Logout
```
POST /api/trpc/auth.logout
```

**Response:**
```json
{
  "result": {
    "data": { "success": true }
  }
}
```

---

### Agents

#### Create Agent
```
POST /api/trpc/agents.create
```

**Input:**
```typescript
{
  name: string;
  description?: string;
  avatar?: string;
  welcomeMessage?: string;
  systemPrompt?: string;
  businessHoursStart?: string;
  businessHoursEnd?: string;
  businessDays?: string;
  timezone?: string;
}
```

**Example:**
```bash
curl -X POST http://localhost:3000/api/trpc/agents.create \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Customer Support Bot",
    "description": "Handles customer inquiries",
    "welcomeMessage": "Hello! How can I help you today?"
  }'
```

**Response:**
```json
{
  "result": {
    "data": { /* Agent object */ }
  }
}
```

#### List Agents
```
GET /api/trpc/agents.list
```

**Response:**
```json
{
  "result": {
    "data": [ /* Array of Agent objects */ ]
  }
}
```

#### Get Agent by ID
```
GET /api/trpc/agents.getById?input={"agentId":1}
```

**Response:**
```json
{
  "result": {
    "data": { /* Agent object */ }
  }
}
```

#### Update Agent
```
POST /api/trpc/agents.update
```

**Input:**
```typescript
{
  agentId: number;
  name?: string;
  description?: string;
  avatar?: string;
  status?: "active" | "inactive" | "paused";
  welcomeMessage?: string;
  systemPrompt?: string;
  businessHoursStart?: string;
  businessHoursEnd?: string;
  businessDays?: string;
  timezone?: string;
  whatsappEnabled?: boolean;
  whatsappPhoneId?: string;
  emailEnabled?: boolean;
  emailAddress?: string;
}
```

#### Delete Agent
```
POST /api/trpc/agents.delete
```

**Input:**
```typescript
{
  agentId: number;
}
```

---

### FAQs

#### Create FAQ
```
POST /api/trpc/faqs.create
```

**Input:**
```typescript
{
  agentId: number;
  question: string;
  answer: string;
  category?: string;
}
```

#### Get FAQs by Agent
```
GET /api/trpc/faqs.getByAgentId?input={"agentId":1}
```

#### Update FAQ
```
POST /api/trpc/faqs.update
```

**Input:**
```typescript
{
  faqId: number;
  agentId: number;
  question?: string;
  answer?: string;
  category?: string;
  active?: boolean;
}
```

#### Delete FAQ
```
POST /api/trpc/faqs.delete
```

**Input:**
```typescript
{
  faqId: number;
  agentId: number;
}
```

---

### Chats

#### Send Message
```
POST /api/trpc/chats.sendMessage
```

**Input:**
```typescript
{
  agentId: number;
  clientId: number;
  message: string;
  sender: "client" | "agent" | "system";
}
```

#### Get Chats by Agent
```
GET /api/trpc/chats.getByAgentId?input={"agentId":1,"limit":50}
```

#### Get Chats by Client
```
GET /api/trpc/chats.getByClientId?input={"clientId":1,"agentId":1}
```

---

### Clients

#### Create Client
```
POST /api/trpc/clients.create
```

**Input:**
```typescript
{
  agentId: number;
  name: string;
  email?: string;
  phone?: string;
  whatsappNumber?: string;
}
```

#### Get Clients by Agent
```
GET /api/trpc/clients.getByAgentId?input={"agentId":1}
```

#### Get Client by ID
```
GET /api/trpc/clients.getById?input={"clientId":1,"agentId":1}
```

#### Update Client
```
POST /api/trpc/clients.update
```

**Input:**
```typescript
{
  clientId: number;
  agentId: number;
  name?: string;
  email?: string;
  phone?: string;
  whatsappNumber?: string;
  satisfactionScore?: number;
}
```

---

### Appointments

#### Create Appointment
```
POST /api/trpc/appointments.create
```

**Input:**
```typescript
{
  agentId: number;
  clientId: number;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  location?: string;
  reminderType?: "email" | "whatsapp" | "both" | "none";
}
```

#### Get Appointments by Agent
```
GET /api/trpc/appointments.getByAgentId?input={"agentId":1}
```

#### Get Appointment by ID
```
GET /api/trpc/appointments.getById?input={"appointmentId":1,"agentId":1}
```

#### Update Appointment
```
POST /api/trpc/appointments.update
```

**Input:**
```typescript
{
  appointmentId: number;
  agentId: number;
  title?: string;
  description?: string;
  startTime?: Date;
  endTime?: Date;
  status?: "scheduled" | "confirmed" | "completed" | "cancelled" | "no_show";
  location?: string;
  reminderSent?: boolean;
}
```

#### Delete Appointment
```
POST /api/trpc/appointments.delete
```

**Input:**
```typescript
{
  appointmentId: number;
  agentId: number;
}
```

---

### Subscriptions

#### Get Subscription
```
GET /api/trpc/subscriptions.get
```

#### Create Subscription
```
POST /api/trpc/subscriptions.create
```

**Input:**
```typescript
{
  plan: "free" | "starter" | "professional" | "enterprise";
  paymentMethod: "stripe" | "paystack";
}
```

#### Upgrade Subscription
```
POST /api/trpc/subscriptions.upgrade
```

**Input:**
```typescript
{
  plan: "free" | "starter" | "professional" | "enterprise";
}
```

---

### Payments

#### Create Payment
```
POST /api/trpc/payments.create
```

**Input:**
```typescript
{
  subscriptionId?: number;
  amount: number;
  currency?: string;
  paymentMethod: "stripe" | "paystack";
}
```

#### Get Payments by User
```
GET /api/trpc/payments.getByUserId
```

#### Update Payment Status
```
POST /api/trpc/payments.updateStatus
```

**Input:**
```typescript
{
  paymentId: number;
  status: "pending" | "completed" | "failed" | "refunded";
  transactionId?: string;
}
```

---

### Analytics

#### Get Analytics by Agent
```
GET /api/trpc/analytics.getByAgentId?input={"agentId":1}
```

#### Create Analytics Record
```
POST /api/trpc/analytics.create
```

**Input:**
```typescript
{
  agentId: number;
  totalChats?: number;
  totalAppointments?: number;
  completedAppointments?: number;
  averageSatisfactionScore?: number;
}
```

---

### AI Chat

#### Get AI Response
```
POST /api/trpc/ai.chat
```

**Input:**
```typescript
{
  agentId: number;
  message: string;
  conversationHistory?: Array<{
    role: string;
    content: string;
  }>;
}
```

**Response:**
```json
{
  "result": {
    "data": {
      "success": true,
      "message": "AI response text"
    }
  }
}
```

---

## Error Handling

All errors follow the tRPC error format:

```json
{
  "error": {
    "json": {
      "code": "UNAUTHORIZED",
      "message": "User not authenticated"
    }
  }
}
```

### Common Error Codes
- `UNAUTHORIZED` - User not authenticated
- `FORBIDDEN` - User lacks permission
- `NOT_FOUND` - Resource not found
- `BAD_REQUEST` - Invalid input
- `INTERNAL_SERVER_ERROR` - Server error

## Rate Limiting

- **Free Plan**: 100 requests/minute
- **Starter Plan**: 1,000 requests/minute
- **Professional Plan**: 10,000 requests/minute
- **Enterprise Plan**: Unlimited

## Pagination

For list endpoints, use `limit` parameter:

```
GET /api/trpc/agents.list?input={"limit":10}
```

## Webhooks

Webhook endpoints for:
- Payment confirmations
- Appointment reminders
- Chat notifications
- Subscription updates

Configure in Settings → Webhooks

## Code Examples

### JavaScript/TypeScript
```typescript
import { trpc } from '@/lib/trpc';

// Create agent
const agent = await trpc.agents.create.mutate({
  name: 'Support Bot',
  description: 'Customer support'
});

// Get agents
const agents = await trpc.agents.list.query();

// Send message
const chat = await trpc.chats.sendMessage.mutate({
  agentId: 1,
  clientId: 1,
  message: 'Hello!',
  sender: 'client'
});
```

### cURL
```bash
# Get agents
curl http://localhost:3000/api/trpc/agents.list

# Create agent
curl -X POST http://localhost:3000/api/trpc/agents.create \
  -H "Content-Type: application/json" \
  -d '{"name":"Support Bot"}'

# Send message
curl -X POST http://localhost:3000/api/trpc/chats.sendMessage \
  -H "Content-Type: application/json" \
  -d '{
    "agentId": 1,
    "clientId": 1,
    "message": "Hello!",
    "sender": "client"
  }'
```

## Support

For API support, email api-support@smartserve.ai or visit https://docs.smartserve.ai
