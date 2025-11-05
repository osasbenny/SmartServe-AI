import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { ArrowLeft, Plus, Trash2, Edit2 } from "lucide-react";

export default function AgentSettings() {
  const [, navigate] = useLocation();
  const [agentId, setAgentId] = useState<number | null>(null);
  const [isAddFAQOpen, setIsAddFAQOpen] = useState(false);
  const [faqQuestion, setFaqQuestion] = useState("");
  const [faqAnswer, setFaqAnswer] = useState("");

  // Get agent ID from URL
  const pathMatch = window.location.pathname.match(/\/agent\/(\d+)\/settings/);
  const currentAgentId = pathMatch ? parseInt(pathMatch[1]) : null;

  // Fetch agent details
  const { data: agent, isLoading: agentLoading } = trpc.agents.getById.useQuery(
    { agentId: currentAgentId || 0 },
    { enabled: !!currentAgentId }
  );

  // Fetch FAQs
  const { data: faqs = [], refetch: refetchFAQs } = trpc.faqs.getByAgentId.useQuery(
    { agentId: currentAgentId || 0 },
    { enabled: !!currentAgentId }
  );

  // Create FAQ mutation
  const createFAQMutation = trpc.faqs.create.useMutation({
    onSuccess: () => {
      toast.success("FAQ added successfully!");
      setFaqQuestion("");
      setFaqAnswer("");
      setIsAddFAQOpen(false);
      refetchFAQs();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to add FAQ");
    },
  });

  // Delete FAQ mutation
  const deleteFAQMutation = trpc.faqs.delete.useMutation({
    onSuccess: () => {
      toast.success("FAQ deleted successfully!");
      refetchFAQs();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete FAQ");
    },
  });

  const handleAddFAQ = () => {
    if (!faqQuestion.trim() || !faqAnswer.trim()) {
      toast.error("Question and answer are required");
      return;
    }

    if (!currentAgentId) {
      toast.error("Agent not found");
      return;
    }

    createFAQMutation.mutate({
      agentId: currentAgentId,
      question: faqQuestion,
      answer: faqAnswer,
    });
  };

  const handleDeleteFAQ = (faqId: number) => {
    if (!currentAgentId) return;
    deleteFAQMutation.mutate({
      faqId,
      agentId: currentAgentId,
    });
  };

  if (agentLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading agent settings...</p>
        </div>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600 mb-4">Agent not found</p>
          <Button onClick={() => navigate("/")}>Back to Dashboard</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="container max-w-7xl mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{agent.name}</h1>
            <p className="text-sm text-slate-600">Agent Settings</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Settings Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Basic Settings</CardTitle>
                <CardDescription>Configure your agent's basic information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="agent-name">Agent Name</Label>
                  <Input id="agent-name" defaultValue={agent.name} disabled className="mt-2" />
                </div>
                <div>
                  <Label htmlFor="agent-description">Description</Label>
                  <Textarea id="agent-description" defaultValue={agent.description || ""} disabled className="mt-2" rows={3} />
                </div>
                <div>
                  <Label htmlFor="welcome-message">Welcome Message</Label>
                  <Textarea
                    id="welcome-message"
                    placeholder="Welcome message for customers..."
                    defaultValue={agent.welcomeMessage || ""}
                    className="mt-2"
                    rows={3}
                  />
                </div>
                <Button>Save Changes</Button>
              </CardContent>
            </Card>

            {/* Business Hours */}
            <Card>
              <CardHeader>
                <CardTitle>Business Hours</CardTitle>
                <CardDescription>Set when your agent is available</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="start-time">Start Time</Label>
                    <Input id="start-time" type="time" defaultValue={agent.businessHoursStart || ""} className="mt-2" />
                  </div>
                  <div>
                    <Label htmlFor="end-time">End Time</Label>
                    <Input id="end-time" type="time" defaultValue={agent.businessHoursEnd || ""} className="mt-2" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="timezone">Timezone</Label>
                  <Input id="timezone" defaultValue={agent.timezone || "UTC"} className="mt-2" />
                </div>
                <Button>Save Changes</Button>
              </CardContent>
            </Card>

            {/* Integrations */}
            <Card>
              <CardHeader>
                <CardTitle>Integrations</CardTitle>
                <CardDescription>Connect communication channels</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
                  <div>
                    <h4 className="font-medium text-slate-900">WhatsApp</h4>
                    <p className="text-sm text-slate-600">Send reminders via WhatsApp</p>
                  </div>
                  <Button variant={agent.whatsappEnabled ? "default" : "outline"}>
                    {agent.whatsappEnabled ? "Connected" : "Connect"}
                  </Button>
                </div>
                <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
                  <div>
                    <h4 className="font-medium text-slate-900">Email</h4>
                    <p className="text-sm text-slate-600">Send reminders via Email</p>
                  </div>
                  <Button variant={agent.emailEnabled ? "default" : "outline"}>
                    {agent.emailEnabled ? "Connected" : "Connect"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* FAQ Sidebar */}
          <div>
            <Card className="sticky top-24">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>FAQs</CardTitle>
                    <CardDescription>{faqs.length} questions</CardDescription>
                  </div>
                  <Dialog open={isAddFAQOpen} onOpenChange={setIsAddFAQOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline">
                        <Plus className="w-4 h-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px]">
                      <DialogHeader>
                        <DialogTitle>Add FAQ</DialogTitle>
                        <DialogDescription>Add a new frequently asked question</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="faq-question">Question</Label>
                          <Input
                            id="faq-question"
                            placeholder="What is your return policy?"
                            value={faqQuestion}
                            onChange={(e) => setFaqQuestion(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="faq-answer">Answer</Label>
                          <Textarea
                            id="faq-answer"
                            placeholder="You can return items within 30 days..."
                            value={faqAnswer}
                            onChange={(e) => setFaqAnswer(e.target.value)}
                            rows={4}
                          />
                        </div>
                      </div>
                      <div className="flex gap-3 justify-end">
                        <Button variant="outline" onClick={() => setIsAddFAQOpen(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleAddFAQ} disabled={createFAQMutation.isPending}>
                          {createFAQMutation.isPending ? "Adding..." : "Add FAQ"}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {faqs.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-sm text-slate-600 mb-4">No FAQs yet</p>
                    <Button size="sm" className="w-full" onClick={() => setIsAddFAQOpen(true)}>
                      Add First FAQ
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {faqs.map((faq) => (
                      <div key={faq.id} className="p-3 border border-slate-200 rounded-lg hover:bg-slate-50">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-900 line-clamp-2">{faq.question}</p>
                            <p className="text-xs text-slate-600 line-clamp-2 mt-1">{faq.answer}</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteFAQ(faq.id)}
                            disabled={deleteFAQMutation.isPending}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
