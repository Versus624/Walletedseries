import { Navigation } from "@/components/Navigation";
import { ScheduleCard } from "@/components/ScheduleCard";
import { useCohorts } from "@/hooks/use-cohorts";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle2, ShoppingBag, Smartphone, Users, BookOpen, TrendingUp, ClipboardCheck, Rocket, Phone, Mail, Globe, ChevronDown } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

export default function Home() {
  const { data: cohorts, isLoading } = useCohorts();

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
                <img src="/images/logo-text.png" alt="Walleted ATL" className="h-16 md:h-24" data-testid="img-logo" />
              </div>
              <p className="text-sm md:text-base font-mono uppercase tracking-widest text-primary/80 mb-4">
                Ready Set Versus & Guala Presents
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureItem 
              icon={<Users className="w-10 h-10 text-primary" />}
              title="Curated Cohorts"
              description="12-seat monthly cohorts. Small, focused groups of entrepreneurs growing and learning together."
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

      {/* Curriculum / Week-by-Week Section */}
      <section id="curriculum" className="py-24 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[150px] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display text-white mb-4" data-testid="text-curriculum-title">4-Week Curriculum</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Each monthly cohort follows a structured 4-week program designed to take you from setup to showcase.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <WeekCard
              week={1}
              title="Payments Readiness & Market Basics"
              description="Get fully set up in Guala, confirm payouts, and practice the real scenarios that break people at markets."
              icon={<Smartphone className="w-6 h-6" />}
              color="text-primary"
              bgColor="bg-primary/10"
              details={[
                "Full Guala account setup and payout confirmation",
                "Practice handling tips, refunds, and digital wallet transactions",
                "Quick issue resolution drills for common market-day problems",
                "Lock in your pricing strategy and finalize product list",
                "Build a simple, repeatable day-of-market checklist",
                "Understand transaction fees, processing times, and settlement"
              ]}
            />
            <WeekCard
              week={2}
              title="Operations & Repeatable Workflows"
              description="Set up lightweight systems for invoicing, customer follow-up, and order tracking."
              icon={<ClipboardCheck className="w-6 h-6" />}
              color="text-blue-400"
              bgColor="bg-blue-400/10"
              details={[
                "Create invoicing templates and automated follow-ups",
                "Build a customer tracking system for repeat business",
                "Use Gemini AI to turn manual steps into reusable templates",
                "Set up order tracking so nothing falls through the cracks",
                "Design a post-sale workflow: receipt, follow-up, review request",
                "Organize your digital workspace for quick market-day access"
              ]}
            />
            <WeekCard
              week={3}
              title="Tracking & Bookkeeping"
              description="Set up Inkle Accounting, organize your finances, and build a weekly routine that keeps you tax-ready."
              icon={<BookOpen className="w-6 h-6" />}
              color="text-green-400"
              bgColor="bg-green-400/10"
              details={[
                "Full Inkle Accounting setup with income and expense categories",
                "Learn a simple weekly bookkeeping routine (under 30 minutes)",
                "Understand tax obligations and stay cash-flow aware",
                "Define 3-5 key metrics to track what's actually working",
                "Separate personal and business finances cleanly",
                "Generate basic profit/loss snapshots for each market event"
              ]}
            />
            <WeekCard
              week={4}
              title="Showcase Prep & Execution"
              description="Complete your final readiness check and prepare for the end-of-month market showcase."
              icon={<Rocket className="w-6 h-6" />}
              color="text-accent"
              bgColor="bg-accent/10"
              details={[
                "Final readiness check across payments, operations, and tracking",
                "Confirm market logistics: booth setup, inventory count, display plan",
                "Build your sales flow plan for maximizing market-day revenue",
                "Coordinated cohort promotion and showcase marketing",
                "Live market execution with on-site support",
                "Post-market results capture: sales data, lessons learned, next steps"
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

function WeekCard({ week, title, description, icon, color, bgColor, details }: { 
  week: number; title: string; description: string; icon: React.ReactNode; color: string; bgColor: string; details: string[];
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
          <p className="text-muted-foreground leading-relaxed text-sm">{description}</p>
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
            <div className="mt-6 pt-6 border-t border-white/10">
              <p className={cn("text-xs font-mono font-bold uppercase tracking-wider mb-4", color)}>What you'll cover</p>
              <ul className="space-y-3">
                {details.map((item, i) => (
                  <motion.li 
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-start gap-3 text-sm"
                  >
                    <CheckCircle2 className={cn("w-4 h-4 shrink-0 mt-0.5", color)} />
                    <span className="text-muted-foreground">{item}</span>
                  </motion.li>
                ))}
              </ul>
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
