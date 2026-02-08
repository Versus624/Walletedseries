import { Navigation } from "@/components/Navigation";
import { ScheduleCard } from "@/components/ScheduleCard";
import { useCohorts } from "@/hooks/use-cohorts";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle2, ShoppingBag, Smartphone, Users, BookOpen, TrendingUp, ClipboardCheck, Rocket, Phone, Mail, Globe, ChevronDown, DollarSign, BarChart3, Video, MapPin, Award, Star, Heart, Gift, Package, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import walletedLogo from "@assets/WalleTO_(2)_1770332558735.png";

const DONATION_PRESETS = [10, 25, 50, 100];

const DONATION_USES = [
  {
    icon: Award,
    title: "Grants for Recipients",
    description: "Funding micro-grants for cohort members who demonstrate exceptional progress and need capital to grow.",
  },
  {
    icon: Gift,
    title: "Vendor Sponsorship",
    description: "Sponsoring vendor booth fees and market showcase participation costs so creators can focus on selling.",
  },
  {
    icon: Package,
    title: "Workshop Materials",
    description: "Covering day-to-day supplies, printed resources, equipment, and tools used across all workshop sessions.",
  },
];

export default function Home() {
  const { data: cohorts, isLoading } = useCohorts();
  const { toast } = useToast();
  const [donationAmount, setDonationAmount] = useState<number | "">("");
  const [customAmount, setCustomAmount] = useState("");
  const [donating, setDonating] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("donated") === "true") {
      toast({ title: "Thank you!", description: "Your donation was received. We appreciate your support." });
      window.history.replaceState({}, "", "/");
    } else if (params.get("donated") === "cancelled") {
      window.history.replaceState({}, "", "/");
    }
  }, []);

  const handleDonate = async () => {
    const finalAmount = donationAmount || Number(customAmount);
    if (!finalAmount || finalAmount < 1) {
      toast({ title: "Please select or enter a donation amount", variant: "destructive" });
      return;
    }
    setDonating(true);
    try {
      const res = await fetch("/api/donate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: finalAmount }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch (err: any) {
      toast({ title: "Something went wrong", description: err.message, variant: "destructive" });
      setDonating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 translate-y-1/4 -translate-x-1/4 w-[600px] h-[600px] bg-destructive/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="flex justify-center mb-8">
                <img src={walletedLogo} alt="Walleted ATL" className="h-48 md:h-72 lg:h-88" data-testid="img-logo" />
              </div>
              <p className="text-sm md:text-base font-mono uppercase tracking-widest text-white/70 mb-4">
                Presented by: <span className="text-primary">Ready Set Versus</span> — Powered by <span className="text-orange-500">Guala</span>
              </p>
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-bold text-white mb-4 leading-none" data-testid="text-hero-title">
                WALLETED <span className="text-primary text-shadow-glow">ATL</span>
              </h1>
              <p className="text-lg md:text-xl text-primary/90 font-bold mb-4 italic">
                System &gt; Struggle.
              </p>
              <p className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
                A 6-month curated workshop series preparing Atlanta's creators and micro merchants to sell and operate professionally.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/apply">
                  <button data-testid="button-hero-apply" className="px-8 py-4 bg-primary text-black text-lg font-bold rounded-full hover:bg-white hover:scale-105 transition-all shadow-[0_0_30px_rgba(255,215,0,0.3)] flex items-center gap-2 group">
                    Start Application
                    <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </Link>
                <a href="#schedule" className="px-8 py-4 bg-white/5 text-white border border-white/10 text-lg font-bold rounded-full hover:bg-white/10 transition-all backdrop-blur-sm" data-testid="button-view-schedule">
                  View Schedule
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24 bg-card/30 border-y border-white/5 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display text-white mb-4" data-testid="text-about-title">About Walleted ATL</h2>
            <p className="text-muted-foreground max-w-3xl mx-auto text-lg leading-relaxed">
              Ready Set Versus, in partnership with Guala, presents a monthly cohort program that prepares creators and micro merchants to sell and operate professionally. We turn energy into infrastructure by bridging culture, tech, and commerce so the people who move culture can actually scale it.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureItem 
              icon={<Users className="w-10 h-10 text-primary" />}
              title="Curated Cohorts"
              description="12-seat monthly cohorts. Small, focused groups of entrepreneurs growing and learning together."
            />
            <FeatureItem 
              icon={<Star className="w-10 h-10 text-orange-400" />}
              title="5 Sponsored Vendor Spots"
              description="Each cohort includes 5 sponsored vendor spots at the partnered market of the month. Show up, sell, and get seen."
            />
            <FeatureItem 
              icon={<Award className="w-10 h-10 text-primary" />}
              title="$300 Grant"
              description="One selected cohort attendee receives a $300 grant to invest back into their business and keep the momentum going."
            />
            <FeatureItem 
              icon={<ShoppingBag className="w-10 h-10 text-accent" />}
              title="Market Placement"
              description="End-of-month market showcase. Vendors arrive market-ready, aligned to expectations, and easier to manage on site."
            />
            <FeatureItem 
              icon={<Smartphone className="w-10 h-10 text-blue-400" />}
              title="Payments Readiness"
              description="Powered by Guala. Get fully set up for digital payments, tips, refunds, and wallet transactions."
            />
            <FeatureItem 
              icon={<TrendingUp className="w-10 h-10 text-green-400" />}
              title="Growth Tracking"
              description="Inkle Accounting for bookkeeping basics, plus metrics tracking so you can see what's working."
            />
          </div>
        </div>
      </section>

      {/* Curriculum / 3-Week Sprint Section */}
      <section id="curriculum" className="py-24 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[150px] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-6">
            <h2 className="text-4xl md:text-5xl font-display text-white mb-4" data-testid="text-curriculum-title">3-Week Merchant Sprint</h2>
            <p className="text-muted-foreground max-w-3xl mx-auto text-lg">
              A focused 3-week systems and market readiness sprint. Two sessions per week — one in-person, one virtual — building toward a market showcase at the end of each cohort.
            </p>
          </div>
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-6 flex-wrap justify-center text-sm text-muted-foreground">
              <span className="flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" /> In-Person Sessions</span>
              <span className="flex items-center gap-2"><Video className="w-4 h-4 text-blue-400" /> Virtual Sessions</span>
            </div>
          </div>
          <div className="space-y-8">
            <WeekCard
              week={1}
              title="System Setup & Foundation"
              theme="Get your business clean and connected."
              icon={<Smartphone className="w-6 h-6" />}
              color="text-primary"
              bgColor="bg-primary/10"
              sessions={[
                {
                  number: 1,
                  type: "In-Person",
                  title: "Guala Setup + Business Structure Alignment",
                  items: [
                    "Guala onboarding: account setup, verification, product creation, QR generation, and test transactions",
                    "Business structure split — merchants grouped by LLC status with clear guidance on registration ($50/1yr, $100/2yr)",
                    "Decision lock: who is fully ready, who must register, who needs remediation"
                  ],
                  deliverables: [
                    "Guala account live with products created",
                    "LLC status confirmed or registration started",
                    "One successful test transaction completed"
                  ]
                },
                {
                  number: 2,
                  type: "Virtual",
                  title: "Why Automation & Integration Matter",
                  items: [
                    "What an integrated business actually looks like vs. disconnected tools",
                    "Where automation helps and where it doesn't — simple examples of good vs. bad workflows",
                    "Gemini demo: \"What am I missing in my business system?\" and \"What should I be tracking monthly?\""
                  ],
                  deliverables: [
                    "Map of current tools and identified gaps",
                    "Decision on what to automate vs. ignore"
                  ]
                }
              ]}
            />
            <WeekCard
              week={2}
              title="Data, Customers & Campaigns"
              theme="If you collect data, you must use it."
              icon={<Users className="w-6 h-6" />}
              color="text-blue-400"
              bgColor="bg-blue-400/10"
              sessions={[
                {
                  number: 3,
                  type: "In-Person",
                  title: "Customer Data, Communication & Community",
                  items: [
                    "Data you collect and why it matters: phone, email, purchase behavior, ad pixels",
                    "SMS is the new default — why it outperforms, what to send, frequency and tone",
                    "Email still works: special drops, loyalty offers, community updates",
                    "Community building: creating \"insider\" energy, word of mouth as a growth engine",
                    "Gemini assist for drafting SMS messages, email campaigns, and community ideas"
                  ],
                  deliverables: [
                    "One SMS draft ready to send",
                    "One email campaign outline",
                    "Community engagement idea documented"
                  ]
                },
                {
                  number: 4,
                  type: "Virtual",
                  title: "Running Reports & AI Insights",
                  items: [
                    "Running end-of-month reports without overwhelm",
                    "What numbers actually matter for your business",
                    "Using Gemini to interpret trends: \"What does my sales data say about my best product?\"",
                    "Turning reports into next-month actions"
                  ],
                  deliverables: [
                    "Monthly reporting template created",
                    "Three key metrics locked in",
                    "One actionable insight identified"
                  ]
                }
              ]}
            />
            <WeekCard
              week={3}
              title="Money, Accounting & Market Readiness"
              theme="Operate like a real business under pressure."
              icon={<DollarSign className="w-6 h-6" />}
              color="text-green-400"
              bgColor="bg-green-400/10"
              sessions={[
                {
                  number: 5,
                  type: "In-Person",
                  title: "Accounting, Expenses & Tooling",
                  items: [
                    "Accounting basics without jargon: tracking expenses, separating business and personal, preparing for taxes",
                    "Tools overview: Inkle (integrated with Stripe, modern) vs. Wave ($16/mo, Stripe sync, expense tracking)",
                    "Decision framework: which tool fits your type of business"
                  ],
                  deliverables: [
                    "Accounting tool selected and set up",
                    "Expense categories defined",
                    "Monthly check-in habit established"
                  ]
                },
                {
                  number: 6,
                  type: "Virtual",
                  title: "Market Readiness + Run-of-Show",
                  items: [
                    "What \"market ready\" actually means — booth setup, QR placement, buyer flow walkthrough",
                    "What RSV and Guala support looks like on market day",
                    "Market showcase expectations and logistics",
                    "Final decision lock: who is cleared to vend"
                  ],
                  deliverables: [
                    "Market-day plan finalized",
                    "Booth setup and sales flow confirmed",
                    "Cleared to vend at showcase"
                  ]
                }
              ]}
            />
          </div>
        </div>
      </section>

      {/* Schedule Section */}
      <section id="schedule" className="py-24 bg-card/20 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display text-white mb-4" data-testid="text-schedule-title">Workshop Schedule</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Select your preferred cohort month. Each cohort includes bi-weekly Monday and Wednesday workshop sessions plus an end-of-month market showcase. Spaces are strictly limited to 12 participants per cohort.
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-96 rounded-2xl bg-white/5 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {cohorts?.map((cohort, idx) => (
                <ScheduleCard key={cohort.id} cohort={cohort} index={idx} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Partners Section */}
      <section id="partners" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display text-white mb-4" data-testid="text-partners-title">Our Partners</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Walleted ATL is powered by two organizations committed to building the systems behind creative business.
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <PartnerCard
              logoSrc="/images/logo-full.png"
              name="Ready Set Versus"
              role="Business Development Engine"
              founderName="Victoria (Versus) Smith"
              founderTitle="Founder"
              description="Ready Set Versus is your business development engine combining project management, AI-curated workflows, and investor-ready strategy to help founders, startups, and creative teams move from idea to market with clarity and confidence."
              highlights={[
                "Onboarded 500+ creators to The Labz platform",
                "Collaborated on a 7-figure investment deal with a Disney legacy investor",
                "Led market activations bridging music, media, and technology communities"
              ]}
            />
            <PartnerCard
              logoSrc="/images/guala-logo.png"
              name="Guala"
              role="Payments & Financial OS"
              founderName="Austin Evans"
              founderTitle="Founder & CEO"
              description="Guala is an Atlanta-based fintech startup that provides a social point-of-sale and financial OS for micro-sellers, helping them turn conversations into commerce. Reshaping financial tools for the 400 million powerful but under-resourced micro-sellers across the globe."
              highlights={[
                "Backed by top accelerators including Antler and Alchemist",
                "Social point-of-sale and financial OS for micro-sellers",
                "Powering payments readiness for Walleted ATL cohorts"
              ]}
            />
          </div>
        </div>
      </section>

      {/* Requirements Section */}
      <section id="requirements" className="py-24 bg-gradient-to-b from-transparent to-black border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-display text-white mb-8" data-testid="text-requirements-title">Requirements</h2>
              <div className="space-y-6">
                <Requirement text="Must have an iPhone (Guala is currently available only on iPhone)" isCritical />
                <Requirement text="Must bring a laptop or computer to all workshop sessions" isCritical />
                <Requirement text="Business entity (LLC or in progress)" />
                <Requirement text="Commitment to attend all workshop sessions" />
                <Requirement text="Willingness to participate in the end-of-month market showcase" />
                <Requirement text="Products or services ready for sale" />
                <Requirement text="Willingness to complete identity verification (KYC)" />
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full" />
              <div className="relative z-10 bg-card border border-white/10 rounded-2xl p-8 backdrop-blur-md">
                <div className="flex items-start gap-4 mb-6">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary shrink-0">
                    <Smartphone size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">iPhone Required</h3>
                    <p className="text-muted-foreground">
                      Guala is currently available only on iPhone. An iPhone is required to participate in this cohort for payment processing and business operations during the program.
                    </p>
                  </div>
                </div>
                <Link href="/apply">
                  <button data-testid="button-requirements-apply" className="w-full py-4 rounded-xl border-2 border-primary text-primary font-bold hover:bg-primary hover:text-black transition-colors">
                    I'm Ready to Apply
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Donate Section */}
      <section id="donate" className="py-24 relative bg-card/20 border-t border-white/5">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[150px] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-md text-sm font-mono mb-6">
              <Heart className="w-4 h-4" />
              Support the Movement
            </div>
            <h2 className="text-4xl md:text-5xl font-display text-white mb-4" data-testid="text-donate-title">
              Help Us Build More
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg leading-relaxed">
              Your contribution directly supports Atlanta's creators and micro merchants. Every dollar goes toward building the systems and resources that help the people who move culture actually scale it.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {DONATION_USES.map((use, i) => (
              <motion.div
                key={use.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-white/10 rounded-xl p-6 text-center"
              >
                <div className="w-14 h-14 mx-auto bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                  <use.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{use.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{use.description}</p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-lg mx-auto"
          >
            <div className="bg-card border border-white/10 rounded-xl p-6 space-y-5">
              <h3 className="text-lg font-bold text-white text-center">Choose an Amount</h3>
              <div className="grid grid-cols-4 gap-2">
                {DONATION_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    onClick={() => { setDonationAmount(preset); setCustomAmount(""); }}
                    className={cn(
                      "py-3 rounded-md font-bold text-sm transition-colors border",
                      donationAmount === preset
                        ? "bg-primary text-black border-primary"
                        : "bg-white/5 text-white border-white/10 hover:border-primary/50"
                    )}
                    data-testid={`button-donate-${preset}`}
                  >
                    ${preset}
                  </button>
                ))}
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">$</span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Custom amount"
                  value={customAmount}
                  onChange={(e) => { setCustomAmount(e.target.value); setDonationAmount(""); }}
                  className="w-full bg-white/5 border border-white/10 rounded-md py-3 pl-8 pr-4 text-white placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary/50 text-sm"
                  data-testid="input-donate-custom"
                />
              </div>
              <Button
                onClick={handleDonate}
                disabled={donating}
                className="w-full py-6 text-base font-bold"
                data-testid="button-donate-submit"
              >
                {donating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Heart className="w-4 h-4 mr-2" />
                    Donate {donationAmount ? `$${donationAmount}` : customAmount ? `$${customAmount}` : ""}
                  </>
                )}
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                Secure payment processed by Stripe. All contributions go directly to Walleted ATL programs.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 border-t border-white/10 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <img src="/images/logo-text.png" alt="Walleted" className="h-8" />
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                A partnership between Ready Set Versus and Guala, building the systems behind creative business in Atlanta.
              </p>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Quick Links</h4>
              <ul className="space-y-2">
                <li><a href="#about" className="text-muted-foreground hover:text-primary transition-colors text-sm">About</a></li>
                <li><a href="#curriculum" className="text-muted-foreground hover:text-primary transition-colors text-sm">Curriculum</a></li>
                <li><a href="#schedule" className="text-muted-foreground hover:text-primary transition-colors text-sm">Schedule</a></li>
                <li><a href="#partners" className="text-muted-foreground hover:text-primary transition-colors text-sm">Partners</a></li>
                <li><Link href="/apply" className="text-muted-foreground hover:text-primary transition-colors text-sm">Apply Now</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Contact Us</h4>
              <ul className="space-y-3">
                <li className="flex items-center gap-3 text-muted-foreground text-sm">
                  <Phone className="w-4 h-4 text-primary shrink-0" />
                  <span>678-770-6577</span>
                </li>
                <li className="flex items-center gap-3 text-muted-foreground text-sm">
                  <Mail className="w-4 h-4 text-primary shrink-0" />
                  <a href="mailto:Info@readysetversus.cloud" className="hover:text-primary transition-colors">Info@readysetversus.cloud</a>
                </li>
                <li className="flex items-center gap-3 text-muted-foreground text-sm">
                  <Mail className="w-4 h-4 text-primary shrink-0" />
                  <a href="mailto:austin@gualaapp.com" className="hover:text-primary transition-colors">austin@gualaapp.com</a>
                </li>
                <li className="flex items-center gap-3 text-muted-foreground text-sm">
                  <Globe className="w-4 h-4 text-primary shrink-0" />
                  <a href="https://readysetversus.cloud" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">Readysetversus.cloud</a>
                </li>
                <li className="flex items-center gap-3 text-muted-foreground text-sm">
                  <Globe className="w-4 h-4 text-primary shrink-0" />
                  <a href="https://gualaapp.com" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">Gualaapp.com</a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-muted-foreground text-sm">
              &copy; {new Date().getFullYear()} Walleted ATL. All rights reserved.
            </div>
            <div className="flex items-center gap-6">
              <a href="https://readysetversus.cloud" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-white transition-colors text-xs">
                Ready Set Versus
              </a>
              <a href="https://gualaapp.com" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-white transition-colors text-xs">
                Guala
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureItem({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="text-center group"
    >
      <div className="w-20 h-20 mx-auto bg-white/5 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-white/10 transition-colors border border-white/5 group-hover:border-primary/30">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </motion.div>
  );
}

interface SessionData {
  number: number;
  type: "In-Person" | "Virtual";
  title: string;
  items: string[];
  deliverables: string[];
}

function WeekCard({ week, title, theme, icon, color, bgColor, sessions }: { 
  week: number; title: string; theme: string; icon: React.ReactNode; color: string; bgColor: string; sessions: SessionData[];
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: (week - 1) * 0.1 }}
      className={cn(
        "bg-card border rounded-2xl p-8 transition-all cursor-pointer select-none",
        isExpanded ? "border-primary/40 shadow-[0_0_20px_rgba(255,215,0,0.08)]" : "border-white/10 hover:border-primary/30"
      )}
      onClick={() => setIsExpanded(!isExpanded)}
      data-testid={`card-week-${week}`}
    >
      <div className="flex items-start gap-4">
        <div className={cn("w-14 h-14 rounded-xl flex items-center justify-center shrink-0", bgColor, color)}>
          {icon}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-3 flex-wrap">
              <span className={cn("text-xs font-mono font-bold px-2 py-1 rounded-md", bgColor, color)}>
                WEEK {week}
              </span>
              <h3 className="text-lg font-bold text-white">{title}</h3>
            </div>
            <ChevronDown 
              className={cn(
                "w-5 h-5 text-muted-foreground shrink-0 transition-transform duration-300",
                isExpanded && "rotate-180 text-primary"
              )} 
            />
          </div>
          <p className="text-muted-foreground leading-relaxed text-sm italic">"{theme}"</p>
          <div className="flex items-center gap-3 mt-3 flex-wrap">
            {sessions.map((s) => (
              <span key={s.number} className={cn(
                "text-xs font-mono px-2 py-1 rounded-md border",
                s.type === "In-Person" 
                  ? "bg-primary/10 text-primary border-primary/20" 
                  : "bg-blue-400/10 text-blue-400 border-blue-400/20"
              )}>
                {s.type === "In-Person" ? <MapPin className="w-3 h-3 inline mr-1" /> : <Video className="w-3 h-3 inline mr-1" />}
                Session {s.number}: {s.type}
              </span>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="mt-6 pt-6 border-t border-white/10 space-y-8">
              {sessions.map((session, sIdx) => (
                <motion.div
                  key={session.number}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: sIdx * 0.15 }}
                >
                  <div className="flex items-center gap-3 mb-4 flex-wrap">
                    <span className={cn(
                      "text-xs font-mono font-bold px-2 py-1 rounded-md border",
                      session.type === "In-Person" 
                        ? "bg-primary/10 text-primary border-primary/20" 
                        : "bg-blue-400/10 text-blue-400 border-blue-400/20"
                    )}>
                      {session.type === "In-Person" ? <MapPin className="w-3 h-3 inline mr-1" /> : <Video className="w-3 h-3 inline mr-1" />}
                      SESSION {session.number} — {session.type.toUpperCase()}
                    </span>
                    <h4 className="text-white font-bold text-sm">{session.title}</h4>
                  </div>

                  <ul className="space-y-2 mb-4 ml-1">
                    {session.items.map((item, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: sIdx * 0.15 + i * 0.04 }}
                        className="flex items-start gap-3 text-sm"
                      >
                        <CheckCircle2 className={cn("w-4 h-4 shrink-0 mt-0.5", color)} />
                        <span className="text-muted-foreground">{item}</span>
                      </motion.li>
                    ))}
                  </ul>

                  <div className="bg-white/5 rounded-lg p-4 border border-white/5">
                    <p className="text-xs font-mono font-bold uppercase tracking-wider text-white/50 mb-2">Deliverables</p>
                    <ul className="space-y-1.5">
                      {session.deliverables.map((d, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm">
                          <ArrowRight className="w-3 h-3 shrink-0 mt-1 text-primary" />
                          <span className="text-white/70">{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function PartnerCard({ logoSrc, name, role, founderName, founderTitle, description, highlights }: {
  logoSrc: string; name: string; role: string; founderName: string; founderTitle: string; description: string; highlights: string[];
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-card border border-white/10 rounded-2xl p-8"
    >
      <div className="flex items-center gap-4 mb-6">
        <div className="w-16 h-16 rounded-xl bg-white/10 flex items-center justify-center overflow-hidden p-2">
          <img src={logoSrc} alt={name} className="w-full h-full object-contain" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-white">{name}</h3>
          <p className="text-primary text-sm font-medium">{role}</p>
        </div>
      </div>
      <p className="text-muted-foreground leading-relaxed mb-6 text-sm">{description}</p>
      <div className="border-t border-white/10 pt-4 mb-4">
        <p className="text-white text-sm font-bold mb-1">{founderName}</p>
        <p className="text-muted-foreground text-xs">{founderTitle}</p>
      </div>
      <ul className="space-y-2">
        {highlights.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
            <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

function Requirement({ text, isCritical = false }: { text: string, isCritical?: boolean }) {
  return (
    <div className="flex items-start gap-3">
      <CheckCircle2 className={cn("w-6 h-6 shrink-0 mt-0.5", isCritical ? "text-primary" : "text-white/30")} />
      <span className={cn("text-lg", isCritical ? "text-white font-medium" : "text-muted-foreground")}>{text}</span>
    </div>
  );
}
