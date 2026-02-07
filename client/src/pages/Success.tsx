import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle, ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";

export default function Success() {
  const [status, setStatus] = useState<'loading' | 'paid' | 'failed'>('loading');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('session_id');

    if (!sessionId) {
      setStatus('paid');
      return;
    }

    fetch(`/api/payment/verify?session_id=${sessionId}`)
      .then(res => res.json())
      .then(data => {
        setStatus(data.status === 'paid' ? 'paid' : 'failed');
      })
      .catch(() => setStatus('failed'));
  }, []);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-background text-white">
        <Navigation />
        <div className="flex items-center justify-center min-h-screen p-4">
          <div className="text-center space-y-4">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Verifying your payment...</p>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div className="min-h-screen bg-background text-white">
        <Navigation />
        <div className="flex items-center justify-center min-h-screen p-4">
          <div className="max-w-md w-full text-center space-y-6">
            <AlertCircle className="w-16 h-16 text-destructive mx-auto" />
            <h1 className="text-3xl font-display font-bold">Payment Issue</h1>
            <p className="text-muted-foreground">
              We couldn't verify your payment. Please try again or contact us for help.
            </p>
            <Link href="/apply">
              <Button variant="outline" className="w-full border-white/20">
                <ArrowLeft className="mr-2 h-4 w-4" /> Try Again
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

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
          
          <h1 className="text-4xl font-display font-bold" data-testid="text-success-title">Application Received!</h1>
          
          <p className="text-primary font-bold text-lg">Payment of $25 confirmed</p>

          <p className="text-muted-foreground text-lg">
            Thank you for applying to Walleted ATL. We have received your details and payment. Our team will review your application shortly.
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

          <Link href="/dashboard">
            <Button className="w-full" data-testid="button-create-account">
              Create Your Account
            </Button>
          </Link>

          <Link href="/">
            <Button variant="outline" className="w-full border-white/20" data-testid="button-return-home">
              <ArrowLeft className="mr-2 h-4 w-4" /> Return Home
            </Button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
