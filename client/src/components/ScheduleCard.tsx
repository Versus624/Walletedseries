import { motion } from "framer-motion";
import { CalendarDays, ArrowRight } from "lucide-react";
import type { Cohort } from "@shared/schema";
import { cn } from "@/lib/utils";

interface ScheduleCardProps {
  cohort: Cohort;
  index: number;
}

const workshopSchedule: Record<string, { workshops: string[]; market: string }> = {
  "3-2026": {
    workshops: ["Mon, Mar 2", "Wed, Mar 4", "Mon, Mar 9", "Wed, Mar 11", "Mon, Mar 16", "Wed, Mar 18"],
    market: "Sunday, March 22 or Last weekend of March"
  },
  "4-2026": {
    workshops: ["Mon, Apr 6", "Wed, Apr 8", "Mon, Apr 13", "Wed, Apr 15", "Mon, Apr 20", "Wed, Apr 22"],
    market: "April 24-26 Weekend"
  },
  "5-2026": {
    workshops: ["Mon, May 4", "Wed, May 6", "Mon, May 11", "Wed, May 13", "Mon, May 18", "Wed, May 20"],
    market: "May 29-31 Weekend"
  },
  "6-2026": {
    workshops: ["Mon, Jun 1", "Wed, Jun 3", "Mon, Jun 8", "Wed, Jun 10", "Mon, Jun 15", "Wed, Jun 17"],
    market: "July 3-5 Weekend"
  },
  "7-2026": {
    workshops: ["Mon, Jul 6", "Wed, Jul 8", "Mon, Jul 13", "Wed, Jul 15", "Mon, Jul 20", "Wed, Jul 22"],
    market: "July 24-26 Weekend"
  },
  "8-2026": {
    workshops: ["Mon, Aug 3", "Wed, Aug 5", "Mon, Aug 10", "Wed, Aug 12", "Mon, Aug 17", "Wed, Aug 19"],
    market: "August 28-30 Weekend"
  }
};

export function ScheduleCard({ cohort, index }: ScheduleCardProps) {
  const isFull = cohort.isFull || cohort.occupiedSeats >= cohort.totalSeats;
  const spotsLeft = cohort.totalSeats - cohort.occupiedSeats;
  const scheduleKey = `${cohort.month}-${cohort.year}`;
  const schedule = workshopSchedule[scheduleKey];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className={cn(
        "relative rounded-2xl p-6 border transition-all duration-300 group",
        isFull 
          ? "bg-card/50 border-white/5 grayscale opacity-70 cursor-not-allowed" 
          : "bg-card border-white/10 hover:border-primary/50 hover:shadow-[0_0_20px_rgba(255,215,0,0.15)]"
      )}
    >
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <CalendarDays className="w-24 h-24 text-primary" />
      </div>

      <div className="relative z-10 flex flex-col h-full">
        <div className="flex justify-between items-start mb-4 flex-wrap gap-2">
          <div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-mono font-bold bg-white/5 text-primary border border-primary/20 mb-2">
              COHORT {index + 1}
            </span>
            <h3 className="text-2xl font-bold text-white font-display" data-testid={`text-cohort-name-${cohort.id}`}>{cohort.name}</h3>
          </div>
          {isFull ? (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-destructive/20 text-destructive border border-destructive/30">
              FULL
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-500/20 text-green-400 border border-green-500/30" data-testid={`status-cohort-${cohort.id}`}>
              OPEN
            </span>
          )}
        </div>

        <div className="space-y-3 mb-4">
          <div className="flex items-center text-sm text-muted-foreground">
            <span className="w-20 font-bold text-white/50">Seats:</span>
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-24 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary" 
                  style={{ width: `${(cohort.occupiedSeats / cohort.totalSeats) * 100}%` }}
                />
              </div>
              <span className="text-xs" data-testid={`text-spots-left-${cohort.id}`}>{spotsLeft} left</span>
            </div>
          </div>
        </div>

        {schedule && (
          <div className="mb-4 space-y-3">
            <div>
              <p className="text-xs font-mono text-primary/70 uppercase tracking-wider mb-1.5">Workshop Sessions</p>
              <div className="grid grid-cols-2 gap-1">
                {schedule.workshops.map((date, i) => (
                  <span key={i} className="text-xs text-muted-foreground bg-white/5 px-2 py-1 rounded-md">{date}</span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-mono text-accent/70 uppercase tracking-wider mb-1.5">Market Showcase</p>
              <span className="text-xs text-white bg-accent/20 border border-accent/20 px-2 py-1 rounded-md inline-block">{schedule.market}</span>
            </div>
          </div>
        )}

        <div className="mt-auto">
          <button
            disabled={isFull}
            data-testid={`button-register-cohort-${cohort.id}`}
            className={cn(
              "w-full py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all",
              isFull
                ? "bg-white/5 text-white/20 cursor-not-allowed"
                : "bg-primary text-black hover:bg-white hover:text-black shadow-lg shadow-primary/20 hover:shadow-primary/40"
            )}
            onClick={() => {
              if (!isFull) {
                 window.location.href = `/apply?cohort=${cohort.id}`;
              }
            }}
          >
            {isFull ? "Cohort Full" : "Register Now"}
            {!isFull && <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
