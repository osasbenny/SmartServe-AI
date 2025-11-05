import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Send, Loader2 } from "lucide-react";

interface ChatMessage {
  id?: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export default function AgentChat() {
  const [agentId, setAgentId] = useState<number | null>(null);
  const [clientId, setClientId] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Get agent ID from URL
  const pathMatch = window.location.pathname.match(/\/agent\/(\d+)\/chat/);
  const currentAgentId = pathMatch ? parseInt(pathMatch[1]) : null;

  // Fetch agent details
  const { data: agent } = trpc.agents.getById.useQuery(
    { agentId: currentAgentId || 0 },
    { enabled: !!currentAgentId }
  );

  // AI Chat mutation
  const aiChatMutation = trpc.ai.chat.useMutation({
    onSuccess: (data: any) => {
      if (data.success) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant" as const,
            content: typeof data.message === "string" ? data.message : JSON.stringify(data.message),
            timestamp: new Date(),
          },
        ]);
      }
      setIsLoading(false);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to get response");
      setIsLoading(false);
    },
  });

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !currentAgentId) return;

    const userMessage = inputValue;
    setInputValue("");
    setIsLoading(true);

    // Add user message to chat
    setMessages((prev) => [
      ...prev,
      {
        role: "user" as const,
        content: userMessage,
        timestamp: new Date(),
      },
    ]);

    // Send to AI
    aiChatMutation.mutate({
      agentId: currentAgentId,
      message: userMessage,
      conversationHistory: messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      })),
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="container max-w-4xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-slate-900">{agent?.name || "Chat"}</h1>
          <p className="text-sm text-slate-600">{agent?.description || "AI Assistant"}</p>
        </div>
      </div>

      {/* Chat Container */}
      <div className="flex-1 container max-w-4xl mx-auto px-4 py-8 flex flex-col">
        {/* Messages */}
        <div className="flex-1 space-y-4 mb-6 overflow-y-auto max-h-96">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-slate-900 mb-2">
                  {agent?.welcomeMessage || "Welcome to our support chat"}
                </h2>
                <p className="text-slate-600">Ask any questions and we'll help you right away.</p>
              </div>
            </div>
          ) : (
            messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    message.role === "user"
                      ? "bg-blue-600 text-white rounded-br-none"
                      : "bg-slate-200 text-slate-900 rounded-bl-none"
                  }`}
                >
                  <p className="text-sm">{message.content}</p>
                  <span className="text-xs opacity-70 mt-1 block">
                    {message.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))
          )}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-slate-200 text-slate-900 px-4 py-2 rounded-lg rounded-bl-none">
                <Loader2 className="w-4 h-4 animate-spin" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="flex gap-2">
          <Input
            placeholder="Type your message..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            disabled={isLoading}
            className="flex-1"
          />
          <Button
            onClick={handleSendMessage}
            disabled={isLoading || !inputValue.trim()}
            className="gap-2"
          >
            <Send className="w-4 h-4" />
            Send
          </Button>
        </div>
      </div>
    </div>
  );
}
