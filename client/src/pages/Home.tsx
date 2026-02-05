import { Navigation } from "@/components/Navigation";
import { ScheduleCard } from "@/components/ScheduleCard";
import { useCohorts } from "@/hooks/use-cohorts";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, ShoppingBag, Smartphone, Users } from "lucide-react";
import { Link } from "wouter";

// Static images
import heroImg from "@assets/hero.jpg"; // Placeholder, normally handled by agent or user upload

export default function Home() {
  const { data: cohorts, isLoading } = useCohorts();

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        {/* Abstract Background Elements */}
        <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 translate-y-1/4 -translate-x-1/4 w-[600px] h-[600px] bg-destructive/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-bold text-white mb-6 leading-none">
                BUILD YOUR <br />
                <span className="text-primary text-shadow-glow">LEGACY</span>
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
                A 6-month curated workshop series for Atlanta's emerging vendors, creators, and entrepreneurs.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/apply">
                  <button className="px-8 py-4 bg-primary text-black text-lg font-bold rounded-full hover:bg-white hover:scale-105 transition-all shadow-[0_0_30px_rgba(255,215,0,0.3)] flex items-center gap-2 group">
                    Start Application
                    <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </Link>
                <a href="#schedule" className="px-8 py-4 bg-white/5 text-white border border-white/10 text-lg font-bold rounded-full hover:bg-white/10 transition-all backdrop-blur-sm">
                  View Schedule
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features / About Section */}
      <section id="about" className="py-24 bg-card/30 border-y border-white/5 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <FeatureItem 
              icon={<Users className="w-10 h-10 text-primary" />}
              title="Curated Cohorts"
              description="Join a small, focused group of 12 entrepreneurs. Grow together, learn together, and build lasting networks."
            />
            <FeatureItem 
              icon={<ShoppingBag className="w-10 h-10 text-accent" />}
              title="Market Placement"
              description="Gain direct access to premier market placements and pop-up opportunities throughout Atlanta."
            />
            <FeatureItem 
              icon={<Smartphone className="w-10 h-10 text-blue-400" />}
              title="Tech Forward"
              description="Learn to leverage modern tools, payments, and social strategies to scale your business efficiently."
            />
          </div>
        </div>
      </section>

      {/* Schedule Section */}
      <section id="schedule" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display text-white mb-4">Workshop Schedule</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Select your preferred cohort month. Each cohort runs for 6 months with bi-weekly sessions.
              Spaces are strictly limited to 12 participants per cohort.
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

      {/* Requirements Section */}
      <section id="requirements" className="py-24 bg-gradient-to-b from-transparent to-black border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-display text-white mb-8">Requirements</h2>
              <div className="space-y-6">
                <Requirement text="Must have an iPhone (Model X or newer) for app compatibility" isCritical />
                <Requirement text="Legally registered business entity (LLC/Sole Prop)" />
                <Requirement text="Commitment to attend 80% of sessions" />
                <Requirement text="Willingness to participate in market days" />
                <Requirement text="Products ready for sale or in late prototype stage" />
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
                    <h3 className="text-xl font-bold text-white mb-2">Technical Requirement</h3>
                    <p className="text-muted-foreground">
                      Our curriculum relies heavily on specific iOS-only tools for payment processing and content creation. 
                      An iPhone is mandatory for participation.
                    </p>
                  </div>
                </div>
                <Link href="/apply">
                  <button className="w-full py-4 rounded-xl border-2 border-primary text-primary font-bold hover:bg-primary hover:text-black transition-colors">
                    I'm Ready to Apply
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/10 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="font-display text-xl font-bold text-white">WALLETED <span className="text-primary">ATL</span></span>
          </div>
          <div className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} Walleted ATL. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureItem({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="text-center group">
      <div className="w-20 h-20 mx-auto bg-white/5 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-white/10 transition-colors border border-white/5 group-hover:border-primary/30">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </div>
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

// Utility import for cn needed
import { cn } from "@/lib/utils";
