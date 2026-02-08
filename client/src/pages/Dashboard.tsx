import { useState, useEffect } from "react";
import { loginWithGoogle, loginWithEmail, signUpWithEmail, logout, onAuthChange, getIdToken, type User } from "@/lib/firebase";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Navigation } from "@/components/Navigation";
import {
  LogIn, LogOut, Mail, Home, FileText, Clock, CheckCircle2,
  DollarSign, AlertCircle, ChevronDown, ChevronUp, Plus, Loader2, BookOpen, Camera
} from "lucide-react";
import { Link } from "wouter";
import type { Registration, Cohort } from "@shared/schema";
import { cn } from "@/lib/utils";
import UserCurriculum from "@/components/UserCurriculum";
import ProfileImageUpload from "@/components/ProfileImageUpload";

type UserData = {
  registrations: Registration[];
  cohorts: Cohort[];
};

type UserInfo = {
  uid: string;
  email: string;
  isAdmin: boolean;
};

function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      await loginWithGoogle();
      onLogin();
    } catch (err: any) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      if (isSignUp) {
        await signUpWithEmail(email, password);
      } else {
        await loginWithEmail(email, password);
      }
      onLogin();
    } catch (err: any) {
      const code = err.code || "";
      if (code === "auth/user-not-found" || code === "auth/invalid-credential") {
        setError("Invalid email or password.");
      } else if (code === "auth/email-already-in-use") {
        setError("An account with this email already exists. Try signing in.");
      } else if (code === "auth/weak-password") {
        setError("Password must be at least 6 characters.");
      } else {
        setError(err.message || "Authentication failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="flex items-center justify-center min-h-screen p-4">
        <Card className="w-full max-w-sm bg-card border-white/10">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-display">
              WALLETED <span className="text-primary">ATL</span>
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-2">Sign in or create your account</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleEmailSubmit} className="space-y-3">
              <Input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-testid="input-dashboard-email"
              />
              <Input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                data-testid="input-dashboard-password"
              />
              <Button
                type="submit"
                disabled={loading}
                className="w-full"
                data-testid="button-dashboard-email-login"
              >
                <Mail className="w-4 h-4 mr-2" />
                {loading ? "Please wait..." : isSignUp ? "Create Account" : "Sign In"}
              </Button>
            </form>
            <button
              type="button"
              onClick={() => { setIsSignUp(!isSignUp); setError(""); }}
              className="w-full text-xs text-muted-foreground hover:text-primary transition-colors"
              data-testid="button-dashboard-toggle-signup"
            >
              {isSignUp ? "Already have an account? Sign in" : "Need an account? Sign up"}
            </button>
            <div className="relative my-2">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-white/10" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">or</span>
              </div>
            </div>
            <Button
              onClick={handleGoogleLogin}
              disabled={loading}
              variant="outline"
              className="w-full"
              data-testid="button-dashboard-google-login"
            >
              <LogIn className="w-4 h-4 mr-2" />
              {loading ? "Signing in..." : "Sign in with Google"}
            </Button>
            {error && (
              <p className="text-sm text-destructive text-center" data-testid="text-dashboard-login-error">{error}</p>
            )}
            <Link href="/">
              <Button variant="ghost" className="w-full" data-testid="button-dashboard-home">
                <Home className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function RegistrationCard({ reg, cohortName, getToken, onUpdated }: { reg: Registration; cohortName: string; getToken: () => Promise<string | null>; onUpdated: () => void }) {
  const [expanded, setExpanded] = useState(false);

  const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
    paid: { label: "Paid", color: "text-green-400", icon: CheckCircle2 },
    pending_payment: { label: "Pending Payment", color: "text-yellow-400", icon: Clock },
    pending: { label: "Under Review", color: "text-blue-400", icon: Clock },
    approved: { label: "Approved", color: "text-green-400", icon: CheckCircle2 },
    rejected: { label: "Not Selected", color: "text-red-400", icon: AlertCircle },
  };

  const status = statusConfig[reg.status] || statusConfig.pending;
  const StatusIcon = status.icon;
  const isPaid = reg.paymentStatus === "paid";

  const headshotSrc = reg.headshotUrl ? `/objects${reg.headshotUrl.replace(/^\/objects/, '')}` : null;
  const logoSrc = reg.businessLogoUrl ? `/objects${reg.businessLogoUrl.replace(/^\/objects/, '')}` : null;

  return (
    <Card className="bg-card border-white/10" data-testid={`card-user-registration-${reg.id}`}>
      <div
        role="button"
        tabIndex={0}
        onClick={() => setExpanded(!expanded)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setExpanded(!expanded); }}
        className="w-full text-left cursor-pointer hover-elevate"
        data-testid={`button-expand-user-reg-${reg.id}`}
      >
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-4">
            {headshotSrc && (
              <img
                src={headshotSrc}
                alt="Headshot"
                className="w-12 h-12 rounded-full object-cover flex-shrink-0 border border-white/10"
                data-testid={`img-headshot-thumb-${reg.id}`}
              />
            )}
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-bold text-foreground text-lg" data-testid={`text-reg-business-${reg.id}`}>{reg.businessName}</h3>
                {logoSrc && (
                  <img
                    src={logoSrc}
                    alt="Logo"
                    className="w-6 h-6 rounded-md object-contain flex-shrink-0"
                    data-testid={`img-logo-thumb-${reg.id}`}
                  />
                )}
                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-md font-mono" data-testid={`text-reg-cohort-${reg.id}`}>
                  {cohortName}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <span className={cn("flex items-center gap-1.5", status.color)}>
                  <StatusIcon className="w-3.5 h-3.5" />
                  {status.label}
                </span>
                {isPaid && (
                  <span className="flex items-center gap-1.5 text-green-400">
                    <DollarSign className="w-3.5 h-3.5" />
                    $25 Paid
                  </span>
                )}
                {reg.createdAt && (
                  <span className="text-muted-foreground text-xs">
                    Applied {new Date(reg.createdAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
            <div className="flex-shrink-0 mt-1">
              {expanded ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
            </div>
          </div>
        </CardContent>
      </div>

      {expanded && (
        <div className="px-5 pb-5 border-t border-white/5 pt-4 space-y-5">
          {isPaid && (
            <div>
              <h4 className="text-xs font-mono text-primary/70 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5" />
                Your Photos
              </h4>
              <ProfileImageUpload
                registration={reg}
                getToken={getToken}
                onUpdated={onUpdated}
              />
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DetailBlock title="Contact Info">
              <Detail label="Name" value={`${reg.firstName} ${reg.lastName}`} />
              <Detail label="Email" value={reg.email} />
              <Detail label="Phone" value={reg.phone} />
              <Detail label="Location" value={reg.location} />
              <Detail label="Website" value={reg.website} />
            </DetailBlock>
            <DetailBlock title="Business">
              <Detail label="Category" value={reg.category} />
              <Detail label="LLC" value={reg.hasLlc} />
              <Detail label="EIN" value={reg.hasEin} />
              <Detail label="Operating Time" value={reg.operatingTime} />
            </DetailBlock>
            <DetailBlock title="Tech & Payments">
              <Detail label="iPhone" value={reg.hasIphone ? `Yes - ${reg.iphoneModel}` : "No"} />
              <Detail label="Payment Comfort" value={reg.comfortableWithPayments} />
              <Detail label="Digital Payments" value={reg.acceptsDigitalPayments} />
            </DetailBlock>
            <DetailBlock title="Market">
              <Detail label="Products" value={reg.productsToSell} />
              <Detail label="Price Range" value={reg.priceRange} />
              <Detail label="Market Availability" value={reg.marketAvailability} />
            </DetailBlock>
          </div>
        </div>
      )}
    </Card>
  );
}

function DetailBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-xs font-mono text-primary/70 uppercase tracking-wider mb-2">{title}</h4>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex gap-2 text-sm">
      <span className="text-muted-foreground whitespace-nowrap">{label}:</span>
      <span className="text-foreground break-all">{value || "—"}</span>
    </div>
  );
}

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [data, setData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<"applications" | "curriculum">("applications");
  const [, setLocation] = useLocation();

  useEffect(() => {
    const unsub = onAuthChange((u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (user) {
      fetchUserInfo();
      fetchData();
    }
  }, [user]);

  const getToken = async () => {
    return await getIdToken();
  };

  const fetchUserInfo = async () => {
    try {
      const token = await getToken();
      const res = await fetch("/api/user/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const info = await res.json();
        setUserInfo(info);
      }
    } catch (err) {
      console.error("Failed to fetch user info:", err);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const token = await getToken();
      const res = await fetch("/api/user/registrations", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to load your applications");
      setData(await res.json());
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) {
    return <LoginScreen onLogin={() => {}} />;
  }

  const cohortMap = new Map(data?.cohorts.map(c => [c.id, c.name]) || []);
  const activeRegs = (data?.registrations || []).filter(r => !r.deletedAt);
  const paidRegs = activeRegs.filter(r => r.paymentStatus === "paid");
  const pendingRegs = activeRegs.filter(r => r.status === "pending_payment");

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="pt-24 pb-12 max-w-4xl mx-auto px-4 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground" data-testid="text-dashboard-title">
              My Dashboard
            </h1>
            <p className="text-sm text-muted-foreground mt-1" data-testid="text-dashboard-email">
              {user.email}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {userInfo?.isAdmin && (
              <Link href="/admin">
                <Button variant="outline" size="sm" data-testid="button-go-admin">
                  Admin Panel
                </Button>
              </Link>
            )}
            <Button variant="ghost" size="sm" onClick={() => logout()} data-testid="button-dashboard-logout">
              <LogOut className="w-4 h-4 mr-1.5" />
              Sign Out
            </Button>
          </div>
        </div>

        {error && (
          <Card className="bg-destructive/10 border-destructive/30">
            <CardContent className="p-4 flex items-center gap-2 text-destructive">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="bg-card border-white/10">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-md bg-primary/10">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-user-total-apps">{activeRegs.length}</p>
                <p className="text-xs text-muted-foreground">Applications</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-white/10">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-md bg-green-500/10">
                <DollarSign className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-user-paid-apps">{paidRegs.length}</p>
                <p className="text-xs text-muted-foreground">Paid</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-white/10">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-md bg-yellow-500/10">
                <Clock className="w-5 h-5 text-yellow-400" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-user-pending-apps">{pendingRegs.length}</p>
                <p className="text-xs text-muted-foreground">Pending</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-2">
          <Button
            variant={activeTab === "applications" ? "default" : "ghost"}
            size="sm"
            onClick={() => setActiveTab("applications")}
            data-testid="button-tab-applications"
          >
            <FileText className="w-4 h-4 mr-1" />
            My Applications
          </Button>
          <Button
            variant={activeTab === "curriculum" ? "default" : "ghost"}
            size="sm"
            onClick={() => setActiveTab("curriculum")}
            data-testid="button-tab-curriculum"
          >
            <BookOpen className="w-4 h-4 mr-1" />
            Curriculum
          </Button>
          {activeTab === "applications" && (
            <div className="ml-auto">
              <Link href="/apply">
                <Button data-testid="button-dashboard-apply">
                  <Plus className="w-4 h-4 mr-1.5" />
                  New Application
                </Button>
              </Link>
            </div>
          )}
        </div>

        {activeTab === "curriculum" ? (
          <UserCurriculum
            registrations={data?.registrations || []}
            cohorts={data?.cohorts || []}
            getToken={getToken}
          />
        ) : loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : activeRegs.length === 0 ? (
          <Card className="bg-card border-white/10">
            <CardContent className="p-8 text-center space-y-4">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto" />
              <h3 className="text-lg font-bold text-foreground">No Applications Yet</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                You haven't applied to any workshops yet. Start your journey by applying to one of our upcoming cohorts.
              </p>
              <Link href="/apply">
                <Button className="mt-2" data-testid="button-empty-apply">
                  <Plus className="w-4 h-4 mr-1.5" />
                  Apply Now
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {activeRegs.map(reg => (
              <RegistrationCard
                key={reg.id}
                reg={reg}
                cohortName={cohortMap.get(reg.cohortId) || `Cohort #${reg.cohortId}`}
                getToken={getToken}
                onUpdated={fetchData}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
