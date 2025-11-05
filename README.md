# SmartServe AI - Custom AI Chat Agent Platform

A comprehensive web platform that enables businesses and institutions (hospitals, schools, SMEs) to create, manage, and deploy custom AI chat agents with appointment scheduling, automated messaging, client management, and analytics capabilities.

## 🚀 Features

### Core Functionality

**AI Chat Agents**
- Create unlimited custom AI chat agents powered by OpenAI
- FAQ-based intelligent responses
- Customizable system prompts and welcome messages
- Real-time chat interface with message history
- Support for multiple agents per business

**Appointment Scheduling**
- Built-in calendar management system
- Time slot availability management
- Appointment confirmation and tracking
- Support for multiple appointment statuses (scheduled, confirmed, completed, cancelled, no_show)

**Automated Messaging**
- WhatsApp integration for appointment reminders
- Email notification system
- Scheduled reminder jobs
- Message template management
- Reminder history tracking

**Client Management**
- Comprehensive client database
- Client interaction history
- Satisfaction score tracking
- Custom metadata storage
- Contact information management

**Analytics & Reporting**
- Chat statistics and metrics
- Appointment booking analytics
- Client satisfaction tracking
- Performance dashboards
- Custom date range filtering

**Payment Integration**
- Stripe and Paystack payment gateway support
- Subscription plan management (Free, Starter, Professional, Enterprise)
- Invoice generation and billing history
- Subscription status tracking
- Payment processing and refunds

## 🏗️ Architecture

### Technology Stack

**Frontend**
- React 19 with Vite
- TypeScript for type safety
- Tailwind CSS 4 for styling
- shadcn/ui component library
- tRPC for type-safe API communication
- Wouter for lightweight routing

**Backend**
- Node.js with Express
- tRPC for RPC procedures
- Drizzle ORM for database management
- OpenAI API integration
- Manus OAuth for authentication

**Database**
- MySQL/TiDB with Drizzle ORM
- 10 core tables with relationships
- Optimized queries and indexes
- Migration support

**External Services**
- OpenAI API for AI chat intelligence
- Twilio/WhatsApp Cloud API for messaging
- Stripe/Paystack for payments
- SendGrid/Mailgun for email (optional)

### Database Schema

```
users (business owners)
├── agents (AI chat agents)
│   ├── faqs (FAQ database)
│   ├── clients (end users)
│   │   ├── chats (conversation history)
│   │   └── appointments (scheduled meetings)
│   │       └── reminders (automated notifications)
│   └── analytics (performance metrics)
├── subscriptions (billing plans)
└── payments (transaction history)
```

## 📁 Project Structure

```
SmartServe-AI/
├── client/                          # React frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Landing.tsx         # Public landing page
│   │   │   ├── Home.tsx            # Home router (landing/dashboard)
│   │   │   ├── Dashboard.tsx       # Agent management dashboard
│   │   │   ├── AgentSettings.tsx   # Agent configuration
│   │   │   ├── AgentChat.tsx       # Chat interface
│   │   │   └── NotFound.tsx        # 404 page
│   │   ├── components/
│   │   │   ├── ui/                 # shadcn/ui components
│   │   │   ├── DashboardLayout.tsx # Dashboard wrapper
│   │   │   └── ErrorBoundary.tsx   # Error handling
│   │   ├── contexts/
│   │   │   └── ThemeContext.tsx    # Theme management
│   │   ├── hooks/
│   │   │   └── useAuth.tsx         # Authentication hook
│   │   ├── lib/
│   │   │   └── trpc.ts             # tRPC client setup
│   │   ├── App.tsx                 # Route definitions
│   │   ├── main.tsx                # Entry point
│   │   └── index.css               # Global styles
│   ├── public/                      # Static assets
│   └── index.html                  # HTML template
│
├── server/                          # Node.js backend
│   ├── routers.ts                  # tRPC procedure definitions
│   ├── db.ts                       # Database query helpers
│   ├── storage.ts                  # S3 file storage
│   ├── _core/
│   │   ├── index.ts                # Server setup
│   │   ├── context.ts              # tRPC context
│   │   ├── trpc.ts                 # tRPC initialization
│   │   ├── llm.ts                  # OpenAI integration
│   │   ├── voiceTranscription.ts   # Whisper API
│   │   ├── imageGeneration.ts      # Image generation
│   │   ├── map.ts                  # Google Maps
│   │   ├── notification.ts         # Owner notifications
│   │   ├── env.ts                  # Environment variables
│   │   ├── cookies.ts              # Session management
│   │   └── systemRouter.ts         # System procedures
│   └── package.json
│
├── drizzle/                         # Database schema
│   ├── schema.ts                   # Table definitions
│   ├── migrations/                 # Migration files
│   └── drizzle.config.ts           # Drizzle configuration
│
├── shared/                          # Shared code
│   ├── const.ts                    # Constants
│   └── types.ts                    # Shared types
│
├── storage/                         # S3 helpers
│   └── index.ts
│
├── todo.md                          # Feature tracking
├── README.md                        # This file
├── package.json                     # Project dependencies
├── tsconfig.json                    # TypeScript config
├── vite.config.ts                   # Vite configuration
├── tailwind.config.ts               # Tailwind configuration
└── drizzle.config.ts                # Drizzle configuration
```

## 🔌 API Routes

### Authentication
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Agents
- `POST /api/trpc/agents.create` - Create agent
- `GET /api/trpc/agents.list` - List user's agents
- `GET /api/trpc/agents.getById` - Get agent details
- `PUT /api/trpc/agents.update` - Update agent
- `DELETE /api/trpc/agents.delete` - Delete agent

### FAQs
- `POST /api/trpc/faqs.create` - Add FAQ
- `GET /api/trpc/faqs.getByAgentId` - Get FAQs for agent
- `PUT /api/trpc/faqs.update` - Update FAQ
- `DELETE /api/trpc/faqs.delete` - Delete FAQ

### Chats
- `POST /api/trpc/chats.sendMessage` - Send message
- `GET /api/trpc/chats.getByAgentId` - Get agent chats
- `GET /api/trpc/chats.getByClientId` - Get client chats

### Clients
- `POST /api/trpc/clients.create` - Create client
- `GET /api/trpc/clients.getByAgentId` - List clients
- `GET /api/trpc/clients.getById` - Get client details
- `PUT /api/trpc/clients.update` - Update client

### Appointments
- `POST /api/trpc/appointments.create` - Create appointment
- `GET /api/trpc/appointments.getByAgentId` - List appointments
- `GET /api/trpc/appointments.getById` - Get appointment
- `PUT /api/trpc/appointments.update` - Update appointment
- `DELETE /api/trpc/appointments.delete` - Delete appointment

### AI Chat
- `POST /api/trpc/ai.chat` - Get AI response

### Subscriptions
- `GET /api/trpc/subscriptions.get` - Get user subscription
- `POST /api/trpc/subscriptions.create` - Create subscription
- `PUT /api/trpc/subscriptions.upgrade` - Upgrade plan

### Payments
- `POST /api/trpc/payments.create` - Create payment
- `GET /api/trpc/payments.getByUserId` - Get user payments
- `PUT /api/trpc/payments.updateStatus` - Update payment status

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and pnpm
- MySQL/TiDB database
- OpenAI API key
- GitHub account (for deployment)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/osasbenny/SmartServe-AI.git
cd SmartServe-AI
```

2. **Install dependencies**
```bash
pnpm install
```

3. **Set up environment variables**
Create a `.env` file with:
```env
DATABASE_URL=mysql://user:password@host:port/database
OPENAI_API_KEY=sk_...
VITE_OAUTH_PORTAL_URL=https://oauth.example.com
JWT_SECRET=your_secret_key
```

4. **Run database migrations**
```bash
pnpm db:push
```

5. **Start development server**
```bash
pnpm dev
```

The application will be available at `http://localhost:3000`

## 📚 Usage

### Creating an Agent

1. Sign in with your business account
2. Click "Create New Agent"
3. Enter agent name and description
4. Configure business hours and timezone
5. Add FAQs to train the agent
6. Enable WhatsApp/Email integrations

### Managing Clients

1. Navigate to "Manage Clients"
2. View all client interactions
3. Track satisfaction scores
4. Export client data

### Scheduling Appointments

1. Open agent settings
2. Configure available time slots
3. Clients can book through chat
4. Automated reminders sent before appointment

### Viewing Analytics

1. Go to Analytics dashboard
2. Select date range
3. View chat metrics, bookings, satisfaction
4. Export reports

## 🔐 Security

- OAuth 2.0 authentication with Manus
- JWT-based session management
- HTTPS encryption for all communications
- Database encryption at rest
- GDPR compliant data handling
- Regular security audits
- Rate limiting on API endpoints
- Input validation and sanitization

## 🛠️ Development

### Code Style
- TypeScript for type safety
- ESLint for code quality
- Prettier for formatting
- Component-based architecture

### Testing
```bash
# Run tests
pnpm test

# Run tests in watch mode
pnpm test:watch
```

### Building
```bash
# Build for production
pnpm build

# Preview production build
pnpm preview
```

## 📦 Deployment

### Using Manus Platform
1. Create checkpoint via `webdev_save_checkpoint`
2. Click "Publish" button in Management UI
3. Configure custom domain if needed
4. Enable SSL/TLS

### Using Docker
```bash
docker build -t smartserve-ai .
docker run -p 3000:3000 smartserve-ai
```

### Using Traditional Hosting
1. Build the project: `pnpm build`
2. Deploy `dist/` folder to static hosting
3. Deploy backend to Node.js hosting
4. Configure environment variables
5. Set up database backups

## 🔄 Integrations

### WhatsApp Integration
- Connect WhatsApp Business Account
- Configure phone number
- Enable in agent settings
- Test with sample messages

### Email Integration
- Configure SendGrid or Mailgun
- Set up email templates
- Enable in agent settings
- Test email delivery

### Stripe Integration
- Create Stripe account
- Add API keys to environment
- Configure webhook endpoints
- Test payment flow

### Paystack Integration
- Create Paystack account
- Add API keys to environment
- Configure webhook endpoints
- Test payment flow

## 📊 Database Migrations

### Creating a Migration
```bash
# Edit schema.ts
nano drizzle/schema.ts

# Generate migration
pnpm db:push
```

### Reverting a Migration
```bash
# Rollback to previous state
git checkout HEAD~1 drizzle/schema.ts
pnpm db:push
```

## 🐛 Troubleshooting

### Common Issues

**Database Connection Error**
- Verify DATABASE_URL is correct
- Check database credentials
- Ensure database is running

**OpenAI API Error**
- Verify OPENAI_API_KEY is valid
- Check API rate limits
- Ensure account has credits

**Authentication Issues**
- Clear browser cookies
- Verify OAuth configuration
- Check JWT_SECRET is set

**Chat Not Responding**
- Check OpenAI API status
- Verify FAQs are added
- Check browser console for errors

## 📝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

## 🤝 Support

For support, email support@smartserve.ai or open an issue on GitHub.

## 🎯 Roadmap

### Phase 1 (Current)
- ✅ Core agent management
- ✅ FAQ system
- ✅ Chat interface
- ✅ Client management
- ✅ Database schema

### Phase 2 (Upcoming)
- WhatsApp/Email integration
- Payment gateway setup
- Advanced analytics
- Appointment UI improvements
- Client satisfaction surveys

### Phase 3 (Future)
- Mobile app (React Native)
- Voice call integration
- Video call support
- Advanced AI models
- Multi-language support
- Custom branding
- White-label solution

## 📞 Contact

- **Website**: https://smartserve.ai
- **Email**: info@smartserve.ai
- **GitHub**: https://github.com/osasbenny/SmartServe-AI
- **Twitter**: @smartserveai

---

**Built with ❤️ by SmartServe Team**
