import { motion } from "framer-motion";
import { CheckCircle, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";

export default function Success() {
  return (
    <div className="min-h-screen bg-background text-white">
      <Navigation />
      <div className="flex items-center justify-center min-h-screen p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full text-center space-y-8"
        >
          <div className="flex justify-center mb-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="w-24 h-24 bg-primary rounded-full flex items-center justify-center text-black"
            >
              <CheckCircle size={48} strokeWidth={3} />
            </motion.div>
          </div>
          
          <h1 className="text-4xl font-display font-bold">Application Received!</h1>
          
          <p className="text-muted-foreground text-lg">
            Thank you for applying to Walleted ATL. We have received your details and our team will review your application shortly.
          </p>

          <div className="bg-card p-6 rounded-xl border border-white/10 text-left space-y-4">
            <h3 className="font-bold text-white">Next Steps:</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex gap-2">
                <span className="text-primary font-bold">1.</span>
                <span>Review period (approx. 5-7 business days)</span>
              </li>
              <li className="flex gap-2">
                <span className="text-primary font-bold">2.</span>
                <span>Interview invitation if shortlisted</span>
              </li>
              <li className="flex gap-2">
                <span className="text-primary font-bold">3.</span>
                <span>Final cohort selection announcement</span>
              </li>
            </ul>
          </div>

          <Link href="/">
            <Button variant="outline" className="w-full border-white/20 hover:bg-white/10 hover:text-white">
              <ArrowLeft className="mr-2 h-4 w-4" /> Return Home
            </Button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
