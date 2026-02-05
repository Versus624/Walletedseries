import { motion } from "framer-motion";
import { CalendarDays, Users, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import type { Cohort } from "@shared/schema";
import { cn } from "@/lib/utils";

interface ScheduleCardProps {
  cohort: Cohort;
  index: number;
}

export function ScheduleCard({ cohort, index }: ScheduleCardProps) {
  const isFull = cohort.isFull || cohort.occupiedSeats >= cohort.totalSeats;
  const spotsLeft = cohort.totalSeats - cohort.occupiedSeats;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className={cn(
        "relative overflow-hidden rounded-2xl p-6 border transition-all duration-300 group",
        isFull 
          ? "bg-card/50 border-white/5 grayscale opacity-70 cursor-not-allowed" 
          : "bg-card border-white/10 hover:border-primary/50 hover:shadow-[0_0_20px_rgba(255,215,0,0.15)]"
      )}
    >
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <CalendarDays className="w-24 h-24 text-primary" />
      </div>

      <div className="relative z-10 flex flex-col h-full">
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-mono font-bold bg-white/5 text-primary border border-primary/20 mb-2">
              COHORT {index + 1}
            </span>
            <h3 className="text-2xl font-bold text-white font-display">{cohort.name}</h3>
          </div>
          {isFull ? (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-destructive/20 text-destructive border border-destructive/30">
              FULL
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-500/20 text-green-400 border border-green-500/30">
              OPEN
            </span>
          )}
        </div>

        <div className="space-y-3 mb-6 flex-grow">
          <div className="flex items-center text-sm text-muted-foreground">
            <span className="w-20 font-bold text-white/50">Starts:</span>
            <span>{format(new Date(cohort.startDate), "MMMM do, yyyy")}</span>
          </div>
          <div className="flex items-center text-sm text-muted-foreground">
            <span className="w-20 font-bold text-white/50">Ends:</span>
            <span>{format(new Date(cohort.endDate), "MMMM do, yyyy")}</span>
          </div>
          <div className="flex items-center text-sm text-muted-foreground">
            <span className="w-20 font-bold text-white/50">Seats:</span>
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-24 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary" 
                  style={{ width: `${(cohort.occupiedSeats / cohort.totalSeats) * 100}%` }}
                />
              </div>
              <span className="text-xs">{spotsLeft} left</span>
            </div>
          </div>
        </div>

        <button
          disabled={isFull}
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
    </motion.div>
  );
}
