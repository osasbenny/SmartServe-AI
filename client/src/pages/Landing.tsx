import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE } from "@/const";
import { MessageSquare, Calendar, Bell, BarChart3, Zap, Lock } from "lucide-react";

export default function Landing() {
  const loginUrl = `${import.meta.env.VITE_OAUTH_PORTAL_URL}?redirect_uri=${encodeURIComponent(window.location.origin)}`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Navigation */}
      <nav className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {APP_LOGO && <img src={APP_LOGO} alt={APP_TITLE} className="h-8 w-8" />}
            <span className="text-xl font-bold text-slate-900">{APP_TITLE}</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="#features" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              Features
            </a>
            <a href="#pricing" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              Pricing
            </a>
            <Button asChild variant="default">
              <a href={loginUrl}>Sign In</a>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container max-w-7xl mx-auto px-4 py-20 md:py-32">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6 leading-tight">
              AI-Powered Chat Agents for Your Business
            </h1>
            <p className="text-xl text-slate-600 mb-8 leading-relaxed">
              Create intelligent customer service agents in minutes. Handle FAQs, schedule appointments, send reminders, and manage client data—all powered by AI.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button asChild size="lg" className="text-base">
                <a href={loginUrl}>Get Started Free</a>
              </Button>
              <Button asChild variant="outline" size="lg" className="text-base">
                <a href="#features">Learn More</a>
              </Button>
            </div>
            <p className="text-sm text-slate-500 mt-6">
              No credit card required. Free tier includes 1 agent and 100 chats/month.
            </p>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 rounded-2xl blur-3xl opacity-20"></div>
            <div className="relative bg-white rounded-2xl shadow-2xl p-8 border border-slate-200">
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="w-3 h-3 rounded-full bg-blue-500 mt-1"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">How can I book an appointment?</p>
                    <p className="text-sm text-slate-500 mt-1">You can book appointments through our calendar system...</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-3 h-3 rounded-full bg-purple-500 mt-1"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">What are your business hours?</p>
                    <p className="text-sm text-slate-500 mt-1">We're available Monday to Friday, 9 AM to 6 PM...</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-3 h-3 rounded-full bg-blue-500 mt-1"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">Can I reschedule my appointment?</p>
                    <p className="text-sm text-slate-500 mt-1">Yes, you can reschedule up to 24 hours before...</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-white py-20">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Powerful Features</h2>
            <p className="text-xl text-slate-600">Everything you need to deliver exceptional customer service</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <Card className="border-slate-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <MessageSquare className="w-8 h-8 text-blue-600 mb-2" />
                <CardTitle>AI Chat Agents</CardTitle>
                <CardDescription>Intelligent responses powered by OpenAI</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Create custom AI agents that understand your business. Handle customer inquiries, answer FAQs, and provide instant support 24/7.
                </p>
              </CardContent>
            </Card>

            {/* Feature 2 */}
            <Card className="border-slate-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <Calendar className="w-8 h-8 text-purple-600 mb-2" />
                <CardTitle>Appointment Scheduling</CardTitle>
                <CardDescription>Built-in calendar management</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Let customers book appointments directly through the chat. Manage availability, send confirmations, and prevent double-bookings.
                </p>
              </CardContent>
            </Card>

            {/* Feature 3 */}
            <Card className="border-slate-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <Bell className="w-8 h-8 text-orange-600 mb-2" />
                <CardTitle>Smart Reminders</CardTitle>
                <CardDescription>WhatsApp & Email automation</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Automatically send appointment reminders via WhatsApp or email. Reduce no-shows and keep customers informed.
                </p>
              </CardContent>
            </Card>

            {/* Feature 4 */}
            <Card className="border-slate-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <BarChart3 className="w-8 h-8 text-green-600 mb-2" />
                <CardTitle>Analytics Dashboard</CardTitle>
                <CardDescription>Track performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Monitor chat volume, booking rates, customer satisfaction scores, and more. Make data-driven decisions.
                </p>
              </CardContent>
            </Card>

            {/* Feature 5 */}
            <Card className="border-slate-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <Zap className="w-8 h-8 text-yellow-600 mb-2" />
                <CardTitle>Easy Integration</CardTitle>
                <CardDescription>Set up in minutes</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  No coding required. Upload your FAQs, configure business hours, and connect your communication channels.
                </p>
              </CardContent>
            </Card>

            {/* Feature 6 */}
            <Card className="border-slate-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <Lock className="w-8 h-8 text-red-600 mb-2" />
                <CardTitle>Enterprise Security</CardTitle>
                <CardDescription>Your data is protected</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Bank-level encryption, GDPR compliant, and regular security audits. Your customer data is safe with us.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="bg-slate-50 py-20">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Built for Every Industry</h2>
            <p className="text-xl text-slate-600">Perfect for hospitals, schools, SMEs, and more</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-lg p-8 border border-slate-200">
              <h3 className="text-2xl font-bold text-slate-900 mb-3">Healthcare</h3>
              <p className="text-slate-600 mb-4">
                Schedule patient appointments, send medication reminders, answer common health questions, and manage patient inquiries.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>✓ Appointment scheduling</li>
                <li>✓ Prescription reminders</li>
                <li>✓ FAQ automation</li>
              </ul>
            </div>

            <div className="bg-white rounded-lg p-8 border border-slate-200">
              <h3 className="text-2xl font-bold text-slate-900 mb-3">Education</h3>
              <p className="text-slate-600 mb-4">
                Handle student inquiries, manage course registrations, send class reminders, and provide instant academic support.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>✓ Course information</li>
                <li>✓ Registration assistance</li>
                <li>✓ Class reminders</li>
              </ul>
            </div>

            <div className="bg-white rounded-lg p-8 border border-slate-200">
              <h3 className="text-2xl font-bold text-slate-900 mb-3">Small Business</h3>
              <p className="text-slate-600 mb-4">
                Automate customer service, manage bookings, send promotional messages, and track customer interactions.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>✓ Customer support</li>
                <li>✓ Booking management</li>
                <li>✓ Marketing automation</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="bg-white py-20">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Simple, Transparent Pricing</h2>
            <p className="text-xl text-slate-600">Start free, upgrade as you grow</p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {/* Free Plan */}
            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle>Free</CardTitle>
                <CardDescription>Perfect for getting started</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-6">
                  <span className="text-3xl font-bold text-slate-900">$0</span>
                  <span className="text-slate-600">/month</span>
                </div>
                <ul className="space-y-3 text-sm text-slate-600 mb-6">
                  <li>✓ 1 AI Agent</li>
                  <li>✓ 100 chats/month</li>
                  <li>✓ Basic analytics</li>
                  <li>✗ Email support</li>
                </ul>
                <Button asChild variant="outline" className="w-full">
                  <a href={loginUrl}>Get Started</a>
                </Button>
              </CardContent>
            </Card>

            {/* Starter Plan */}
            <Card className="border-blue-500 border-2">
              <CardHeader>
                <CardTitle>Starter</CardTitle>
                <CardDescription>For small teams</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-6">
                  <span className="text-3xl font-bold text-slate-900">$29</span>
                  <span className="text-slate-600">/month</span>
                </div>
                <ul className="space-y-3 text-sm text-slate-600 mb-6">
                  <li>✓ 5 AI Agents</li>
                  <li>✓ 5,000 chats/month</li>
                  <li>✓ Advanced analytics</li>
                  <li>✓ Email support</li>
                </ul>
                <Button asChild className="w-full">
                  <a href={loginUrl}>Start Free Trial</a>
                </Button>
              </CardContent>
            </Card>

            {/* Professional Plan */}
            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle>Professional</CardTitle>
                <CardDescription>For growing businesses</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-6">
                  <span className="text-3xl font-bold text-slate-900">$99</span>
                  <span className="text-slate-600">/month</span>
                </div>
                <ul className="space-y-3 text-sm text-slate-600 mb-6">
                  <li>✓ 25 AI Agents</li>
                  <li>✓ 50,000 chats/month</li>
                  <li>✓ Custom analytics</li>
                  <li>✓ Priority support</li>
                </ul>
                <Button asChild variant="outline" className="w-full">
                  <a href={loginUrl}>Start Free Trial</a>
                </Button>
              </CardContent>
            </Card>

            {/* Enterprise Plan */}
            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle>Enterprise</CardTitle>
                <CardDescription>For large organizations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-6">
                  <span className="text-3xl font-bold text-slate-900">Custom</span>
                </div>
                <ul className="space-y-3 text-sm text-slate-600 mb-6">
                  <li>✓ Unlimited agents</li>
                  <li>✓ Unlimited chats</li>
                  <li>✓ Custom integrations</li>
                  <li>✓ Dedicated support</li>
                </ul>
                <Button asChild variant="outline" className="w-full">
                  <a href="mailto:sales@smartserve.ai">Contact Sales</a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 py-20">
        <div className="container max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">Ready to Transform Your Customer Service?</h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of businesses using SmartServe AI to deliver exceptional customer experiences.
          </p>
          <Button asChild size="lg" variant="secondary" className="text-base">
            <a href={loginUrl}>Start Your Free Trial Today</a>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="text-white font-bold mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#features" className="hover:text-white">Features</a></li>
                <li><a href="#pricing" className="hover:text-white">Pricing</a></li>
                <li><a href="#">Security</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#">About</a></li>
                <li><a href="#">Blog</a></li>
                <li><a href="#">Careers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#">Privacy</a></li>
                <li><a href="#">Terms</a></li>
                <li><a href="#">GDPR</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#">Help Center</a></li>
                <li><a href="#">Contact</a></li>
                <li><a href="#">Status</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-8 text-center text-sm">
            <p>&copy; 2024 SmartServe AI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
