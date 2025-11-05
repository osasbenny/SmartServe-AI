import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  createAgent,
  getAgentsByUserId,
  getAgentById,
  updateAgent,
  deleteAgent,
  createFAQ,
  getFAQsByAgentId,
  updateFAQ,
  deleteFAQ,
  createClient,
  getClientsByAgentId,
  getClientById,
  updateClient,
  createChat,
  getChatsByAgentId,
  getChatsByClientId,
  createAppointment,
  getAppointmentsByAgentId,
  getAppointmentById,
  updateAppointment,
  deleteAppointment,
  getSubscriptionByUserId,
  createSubscription,
  updateSubscription,
  createPayment,
  getPaymentsByUserId,
  updatePayment,
  createReminder,
  getRemindersByAgentId,
  updateReminder,
  createAnalytics,
  getAnalyticsByAgentId,
} from "./db";
import { invokeLLM } from "./_core/llm";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Agent Management Routes
  agents: router({
    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1),
          description: z.string().optional(),
          avatar: z.string().optional(),
          welcomeMessage: z.string().optional(),
          systemPrompt: z.string().optional(),
          businessHoursStart: z.string().optional(),
          businessHoursEnd: z.string().optional(),
          businessDays: z.string().optional(),
          timezone: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const agent = await createAgent({
          userId: ctx.user.id,
          name: input.name,
          description: input.description,
          avatar: input.avatar,
          welcomeMessage: input.welcomeMessage,
          systemPrompt: input.systemPrompt,
          businessHoursStart: input.businessHoursStart,
          businessHoursEnd: input.businessHoursEnd,
          businessDays: input.businessDays,
          timezone: input.timezone,
        });
        return agent;
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      return await getAgentsByUserId(ctx.user.id);
    }),

    getById: protectedProcedure
      .input(z.object({ agentId: z.number() }))
      .query(async ({ input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent) throw new TRPCError({ code: "NOT_FOUND" });
        return agent;
      }),

    update: protectedProcedure
      .input(
        z.object({
          agentId: z.number(),
          name: z.string().optional(),
          description: z.string().optional(),
          avatar: z.string().optional(),
          status: z.enum(["active", "inactive", "paused"]).optional(),
          welcomeMessage: z.string().optional(),
          systemPrompt: z.string().optional(),
          businessHoursStart: z.string().optional(),
          businessHoursEnd: z.string().optional(),
          businessDays: z.string().optional(),
          timezone: z.string().optional(),
          whatsappEnabled: z.boolean().optional(),
          whatsappPhoneId: z.string().optional(),
          emailEnabled: z.boolean().optional(),
          emailAddress: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        const { agentId, ...updateData } = input;
        await updateAgent(agentId, updateData);
        return await getAgentById(agentId);
      }),

    delete: protectedProcedure
      .input(z.object({ agentId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        await deleteAgent(input.agentId);
        return { success: true };
      }),
  }),

  // FAQ Routes
  faqs: router({
    create: protectedProcedure
      .input(
        z.object({
          agentId: z.number(),
          question: z.string().min(1),
          answer: z.string().min(1),
          category: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await createFAQ({
          agentId: input.agentId,
          question: input.question,
          answer: input.answer,
          category: input.category,
        });
      }),

    getByAgentId: protectedProcedure
      .input(z.object({ agentId: z.number() }))
      .query(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await getFAQsByAgentId(input.agentId);
      }),

    update: protectedProcedure
      .input(
        z.object({
          faqId: z.number(),
          agentId: z.number(),
          question: z.string().optional(),
          answer: z.string().optional(),
          category: z.string().optional(),
          active: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        const { faqId, agentId, ...updateData } = input;
        await updateFAQ(faqId, updateData);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ faqId: z.number(), agentId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        await deleteFAQ(input.faqId);
        return { success: true };
      }),
  }),

  // Chat Routes
  chats: router({
    sendMessage: protectedProcedure
      .input(
        z.object({
          agentId: z.number(),
          clientId: z.number(),
          message: z.string().min(1),
          sender: z.enum(["client", "agent", "system"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        const chat = await createChat({
          agentId: input.agentId,
          clientId: input.clientId,
          message: input.message,
          sender: input.sender,
          isFromAI: false,
        });

        return chat;
      }),

    getByAgentId: protectedProcedure
      .input(z.object({ agentId: z.number(), limit: z.number().optional() }))
      .query(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await getChatsByAgentId(input.agentId, input.limit || 50);
      }),

    getByClientId: protectedProcedure
      .input(z.object({ clientId: z.number(), agentId: z.number() }))
      .query(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await getChatsByClientId(input.clientId);
      }),
  }),

  // Client Routes
  clients: router({
    create: protectedProcedure
      .input(
        z.object({
          agentId: z.number(),
          name: z.string().min(1),
          email: z.string().email().optional(),
          phone: z.string().optional(),
          whatsappNumber: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await createClient({
          agentId: input.agentId,
          name: input.name,
          email: input.email,
          phone: input.phone,
          whatsappNumber: input.whatsappNumber,
        });
      }),

    getByAgentId: protectedProcedure
      .input(z.object({ agentId: z.number() }))
      .query(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await getClientsByAgentId(input.agentId);
      }),

    getById: protectedProcedure
      .input(z.object({ clientId: z.number(), agentId: z.number() }))
      .query(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await getClientById(input.clientId);
      }),

    update: protectedProcedure
      .input(
        z.object({
          clientId: z.number(),
          agentId: z.number(),
          name: z.string().optional(),
          email: z.string().email().optional(),
          phone: z.string().optional(),
          whatsappNumber: z.string().optional(),
          satisfactionScore: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        const { clientId, agentId, ...updateData } = input;
        await updateClient(clientId, updateData);
        return await getClientById(clientId);
      }),
  }),

  // Appointment Routes
  appointments: router({
    create: protectedProcedure
      .input(
        z.object({
          agentId: z.number(),
          clientId: z.number(),
          title: z.string().min(1),
          description: z.string().optional(),
          startTime: z.date(),
          endTime: z.date(),
          location: z.string().optional(),
          reminderType: z.enum(["email", "whatsapp", "both", "none"]).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await createAppointment({
          agentId: input.agentId,
          clientId: input.clientId,
          title: input.title,
          description: input.description,
          startTime: input.startTime,
          endTime: input.endTime,
          location: input.location,
          reminderType: input.reminderType || "both",
        });
      }),

    getByAgentId: protectedProcedure
      .input(z.object({ agentId: z.number() }))
      .query(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await getAppointmentsByAgentId(input.agentId);
      }),

    getById: protectedProcedure
      .input(z.object({ appointmentId: z.number(), agentId: z.number() }))
      .query(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await getAppointmentById(input.appointmentId);
      }),

    update: protectedProcedure
      .input(
        z.object({
          appointmentId: z.number(),
          agentId: z.number(),
          title: z.string().optional(),
          description: z.string().optional(),
          startTime: z.date().optional(),
          endTime: z.date().optional(),
          status: z.enum(["scheduled", "confirmed", "completed", "cancelled", "no_show"]).optional(),
          location: z.string().optional(),
          reminderSent: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        const { appointmentId, agentId, ...updateData } = input;
        await updateAppointment(appointmentId, updateData);
        return await getAppointmentById(appointmentId);
      }),

    delete: protectedProcedure
      .input(z.object({ appointmentId: z.number(), agentId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        await deleteAppointment(input.appointmentId);
        return { success: true };
      }),
  }),

  // Subscription Routes
  subscriptions: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return await getSubscriptionByUserId(ctx.user.id);
    }),

    create: protectedProcedure
      .input(
        z.object({
          plan: z.enum(["free", "starter", "professional", "enterprise"]),
          paymentMethod: z.enum(["stripe", "paystack"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const existingSubscription = await getSubscriptionByUserId(ctx.user.id);
        if (existingSubscription) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "User already has a subscription" });
        }
        return await createSubscription({
          userId: ctx.user.id,
          plan: input.plan,
          status: "pending",
        });
      }),

    upgrade: protectedProcedure
      .input(
        z.object({
          plan: z.enum(["free", "starter", "professional", "enterprise"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const subscription = await getSubscriptionByUserId(ctx.user.id);
        if (!subscription) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Subscription not found" });
        }
        await updateSubscription(subscription.id, { plan: input.plan });
        return await getSubscriptionByUserId(ctx.user.id);
      }),
  }),

  // Payment Routes
  payments: router({
    create: protectedProcedure
      .input(
        z.object({
          subscriptionId: z.number().optional(),
          amount: z.number(),
          currency: z.string().optional(),
          paymentMethod: z.enum(["stripe", "paystack"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await createPayment({
          userId: ctx.user.id,
          subscriptionId: input.subscriptionId,
          amount: input.amount,
          currency: input.currency || "USD",
          paymentMethod: input.paymentMethod,
          status: "pending",
        });
      }),

    getByUserId: protectedProcedure.query(async ({ ctx }) => {
      return await getPaymentsByUserId(ctx.user.id);
    }),

    updateStatus: protectedProcedure
      .input(
        z.object({
          paymentId: z.number(),
          status: z.enum(["pending", "completed", "failed", "refunded"]),
          transactionId: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { paymentId, ...updateData } = input;
        await updatePayment(paymentId, updateData);
        return { success: true };
      }),
  }),

  // Analytics Routes
  analytics: router({
    getByAgentId: protectedProcedure
      .input(z.object({ agentId: z.number() }))
      .query(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await getAnalyticsByAgentId(input.agentId);
      }),

    create: protectedProcedure
      .input(
        z.object({
          agentId: z.number(),
          totalChats: z.number().optional(),
          totalAppointments: z.number().optional(),
          completedAppointments: z.number().optional(),
          averageSatisfactionScore: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent || agent.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return await createAnalytics({
          agentId: input.agentId,
          date: new Date(),
          totalChats: input.totalChats || 0,
          totalAppointments: input.totalAppointments || 0,
          completedAppointments: input.completedAppointments || 0,
        });
      }),
  }),

  // AI Chat Route
  ai: router({
    chat: publicProcedure
      .input(
        z.object({
          agentId: z.number(),
          message: z.string().min(1),
          conversationHistory: z.array(z.object({ role: z.string(), content: z.string() })).optional(),
        })
      )
      .mutation(async ({ input }) => {
        const agent = await getAgentById(input.agentId);
        if (!agent) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Agent not found" });
        }

        // Get FAQs for context
        const faqs = await getFAQsByAgentId(input.agentId);
        const faqContext = faqs
          .map((faq) => `Q: ${faq.question}\nA: ${faq.answer}`)
          .join("\n\n");

        // Build system prompt
        const systemPrompt = agent.systemPrompt || `You are a helpful assistant for ${agent.name}. Answer questions based on the provided FAQs.`;

        // Prepare messages for LLM
        const messages = [
          {
            role: "system",
            content: `${systemPrompt}\n\nFAQ Database:\n${faqContext}`,
          },
          ...(input.conversationHistory || []),
          { role: "user", content: input.message },
        ];

        try {
          const response = await invokeLLM({
            messages: messages as any,
          });

          const aiResponse = response.choices[0]?.message?.content || "I'm unable to process your request at the moment.";

          return {
            success: true,
            message: aiResponse,
          };
        } catch (error) {
          console.error("LLM Error:", error);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to generate response",
          });
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
