import { useState, useEffect } from "react";
import { loginWithGoogle, loginWithEmail, signUpWithEmail, logout, onAuthChange, getIdToken, type User } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { LogIn, LogOut, Search, Users, DollarSign, Clock, CheckCircle2, XCircle, ChevronDown, ChevronUp, Trash2, RotateCcw, Home, Mail, Download, BookOpen, Eye, ShieldCheck, Camera, Building2, UserCheck, UserX, Loader2 } from "lucide-react";
import { Link } from "wouter";
import type { Registration, Cohort } from "@shared/schema";
import AdminCurriculum from "@/components/AdminCurriculum";
import CohorteeView from "@/components/CohorteeView";
import { cn } from "@/lib/utils";

type AdminData = {
  registrations: Registration[];
  cohorts: Cohort[];
};

type FirebaseAccount = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  provider: string;
  createdAt: string | null;
  lastSignIn: string | null;
  disabled: boolean;
  registrations: Registration[];
};

const CSV_COLUMNS = [
  { key: "firstName", label: "First Name" },
  { key: "lastName", label: "Last Name" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "businessName", label: "Business Name" },
  { key: "category", label: "Category" },
  { key: "location", label: "Location" },
  { key: "website", label: "Website" },
  { key: "hasIphone", label: "Has iPhone" },
  { key: "iphoneModel", label: "iPhone Model" },
  { key: "comfortableWithPayments", label: "Comfortable w/ Payments" },
  { key: "hasLlc", label: "LLC" },
  { key: "llcState", label: "LLC State" },
  { key: "hasEin", label: "EIN" },
  { key: "operatingTime", label: "Operating Time" },
  { key: "acceptsDigitalPayments", label: "Accepts Digital Payments" },
  { key: "paymentMethods", label: "Payment Methods" },
  { key: "hasBankAccount", label: "Bank Account" },
  { key: "willingKyc", label: "Willing to KYC" },
  { key: "marketAvailability", label: "Market Availability" },
  { key: "productsToSell", label: "Products to Sell" },
  { key: "priceRange", label: "Price Range" },
  { key: "hasSoldBefore", label: "Has Sold Before" },
  { key: "goals", label: "Goals" },
  { key: "successVision", label: "Success Vision" },
  { key: "willingToAttend", label: "Willing to Attend" },
  { key: "communicationPref", label: "Communication Pref" },
  { key: "accommodations", label: "Accommodations" },
  { key: "status", label: "Status" },
  { key: "paymentStatus", label: "Payment Status" },
  { key: "createdAt", label: "Created At" },
] as const;

function escapeCSV(value: unknown): string {
  if (value === null || value === undefined) return "";
  const str = typeof value === "boolean" ? (value ? "Yes" : "No") : String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function buildCSV(regs: Registration[], cohortMap: Map<number, string>): string {
  const header = ["Cohort", ...CSV_COLUMNS.map(c => c.label)].join(",");
  const rows = regs.map(reg => {
    const cohort = cohortMap.get(reg.cohortId) || "";
    const values = CSV_COLUMNS.map(col => escapeCSV((reg as any)[col.key]));
    return [escapeCSV(cohort), ...values].join(",");
  });
  return [header, ...rows].join("\n");
}

function downloadCSV(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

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
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-sm bg-card border-white/10">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-display">
            WALLETED <span className="text-primary">ATL</span>
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">Admin Dashboard</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleEmailSubmit} className="space-y-3">
            <Input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              data-testid="input-login-email"
            />
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              data-testid="input-login-password"
            />
            <Button
              type="submit"
              disabled={loading}
              className="w-full"
              data-testid="button-email-login"
            >
              <Mail className="w-4 h-4 mr-2" />
              {loading ? "Please wait..." : isSignUp ? "Sign Up" : "Sign In"}
            </Button>
          </form>
          <button
            type="button"
            onClick={() => { setIsSignUp(!isSignUp); setError(""); }}
            className="w-full text-xs text-muted-foreground hover:text-primary transition-colors"
            data-testid="button-toggle-signup"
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
            data-testid="button-admin-login"
          >
            <LogIn className="w-4 h-4 mr-2" />
            {loading ? "Signing in..." : "Sign in with Google"}
          </Button>
          {error && (
            <p className="text-sm text-destructive text-center" data-testid="text-login-error">{error}</p>
          )}
          <Link href="/">
            <Button variant="ghost" className="w-full" data-testid="button-login-home">
              <Home className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

function RegistrationRow({ reg, cohortName, cohortMap, onTrash, onRestore, isTrashed }: { 
  reg: Registration; 
  cohortName: string;
  cohortMap: Map<number, string>;
  onTrash?: (id: number) => void;
  onRestore?: (id: number) => void;
  isTrashed?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const statusColor = {
    paid: "text-green-400",
    pending_payment: "text-yellow-400",
    pending: "text-blue-400",
    approved: "text-green-400",
    rejected: "text-red-400",
  }[reg.status] || "text-muted-foreground";

  const paymentColor = reg.paymentStatus === "paid" ? "text-green-400" : "text-yellow-400";

  const handleAction = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setActionLoading(true);
    try {
      if (isTrashed && onRestore) {
        await onRestore(reg.id);
      } else if (onTrash) {
        await onTrash(reg.id);
      }
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="border border-white/10 rounded-md overflow-visible" data-testid={`card-registration-${reg.id}`}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between gap-4 text-left hover-elevate"
        data-testid={`button-expand-registration-${reg.id}`}
      >
        <div className="flex-1 min-w-0 flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-medium text-foreground truncate">{reg.firstName} {reg.lastName}</span>
          <span className="text-xs text-muted-foreground truncate">{reg.email}</span>
          <span className="text-xs bg-white/5 px-2 py-0.5 rounded-md">{cohortName}</span>
          <span className={cn("text-xs font-mono", statusColor)}>{reg.status}</span>
          <span className={cn("text-xs font-mono", paymentColor)}>{reg.paymentStatus || "unpaid"}</span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleAction}
            disabled={actionLoading}
            data-testid={isTrashed ? `button-restore-${reg.id}` : `button-trash-${reg.id}`}
          >
            {isTrashed ? (
              <RotateCcw className="w-4 h-4 text-green-400" />
            ) : (
              <Trash2 className="w-4 h-4 text-muted-foreground" />
            )}
          </Button>
          {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 border-t border-white/5 pt-4 space-y-4">
          <div className="flex flex-wrap items-start gap-6 pb-2">
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Headshot</span>
              <div className="w-20 h-20 rounded-md border border-white/10 overflow-hidden bg-muted/30 flex items-center justify-center">
                {reg.headshotUrl ? (
                  <img
                    src={`/objects${reg.headshotUrl.replace('/objects', '')}`}
                    alt="Headshot"
                    className="w-full h-full object-cover"
                    data-testid={`img-headshot-${reg.id}`}
                  />
                ) : (
                  <Camera className="w-8 h-8 text-muted-foreground/40" />
                )}
              </div>
              {reg.headshotUrl && (
                <a
                  href={`/objects${reg.headshotUrl.replace('/objects', '')}`}
                  download="headshot"
                  className="inline-flex"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button variant="outline" size="sm" data-testid={`button-download-headshot-${reg.id}`}>
                    <Download className="w-3.5 h-3.5 mr-1.5" />
                    Download
                  </Button>
                </a>
              )}
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Business Logo</span>
              <div className="w-20 h-20 rounded-md border border-white/10 overflow-hidden bg-muted/30 flex items-center justify-center">
                {reg.businessLogoUrl ? (
                  <img
                    src={`/objects${reg.businessLogoUrl.replace('/objects', '')}`}
                    alt="Business Logo"
                    className="w-full h-full object-contain"
                    data-testid={`img-logo-${reg.id}`}
                  />
                ) : (
                  <Building2 className="w-8 h-8 text-muted-foreground/40" />
                )}
              </div>
              {reg.businessLogoUrl && (
                <a
                  href={`/objects${reg.businessLogoUrl.replace('/objects', '')}`}
                  download="business-logo"
                  className="inline-flex"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button variant="outline" size="sm" data-testid={`button-download-logo-${reg.id}`}>
                    <Download className="w-3.5 h-3.5 mr-1.5" />
                    Download
                  </Button>
                </a>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <DetailSection title="Contact Info">
              <DetailRow label="Name" value={`${reg.firstName} ${reg.lastName}`} />
              <DetailRow label="Email" value={reg.email} />
              <DetailRow label="Phone" value={reg.phone} />
              <DetailRow label="Location" value={reg.location} />
              <DetailRow label="Website" value={reg.website} />
            </DetailSection>

            <DetailSection title="Business">
              <DetailRow label="Business Name" value={reg.businessName} />
              <DetailRow label="Category" value={reg.category} />
              <DetailRow label="LLC" value={reg.hasLlc} />
              <DetailRow label="LLC State" value={reg.llcState} />
              <DetailRow label="EIN" value={reg.hasEin} />
              <DetailRow label="Operating Time" value={reg.operatingTime} />
            </DetailSection>

            <DetailSection title="Tech & Payments">
              <DetailRow label="Has iPhone" value={reg.hasIphone ? "Yes" : "No"} />
              <DetailRow label="iPhone Model" value={reg.iphoneModel} />
              <DetailRow label="Comfortable w/ Payments" value={reg.comfortableWithPayments} />
              <DetailRow label="Accepts Digital Payments" value={reg.acceptsDigitalPayments} />
              <DetailRow label="Payment Methods" value={reg.paymentMethods} />
            </DetailSection>

            <DetailSection title="Banking">
              <DetailRow label="Bank Account" value={reg.hasBankAccount ? "Yes" : "No"} />
              <DetailRow label="Willing to KYC" value={reg.willingKyc ? "Yes" : "No"} />
            </DetailSection>

            <DetailSection title="Market">
              <DetailRow label="Market Availability" value={reg.marketAvailability} />
              <DetailRow label="Products to Sell" value={reg.productsToSell} />
              <DetailRow label="Price Range" value={reg.priceRange} />
              <DetailRow label="Has Sold Before" value={reg.hasSoldBefore ? "Yes" : "No"} />
            </DetailSection>

            <DetailSection title="Goals & Communication">
              <DetailRow label="Goals" value={reg.goals} />
              <DetailRow label="Success Vision" value={reg.successVision} />
              <DetailRow label="Willing to Attend" value={reg.willingToAttend ? "Yes" : "No"} />
              <DetailRow label="Communication Pref" value={reg.communicationPref} />
              <DetailRow label="Accommodations" value={reg.accommodations} />
            </DetailSection>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground pt-2 border-t border-white/5">
            <span>ID: {reg.id}</span>
            <span>Payment: {reg.paymentStatus || "unpaid"}</span>
            <span>Stripe Session: {reg.stripeSessionId || "—"}</span>
            <span>Synced to Sheets: {reg.syncedToSheets ? "Yes" : "No"}</span>
            {reg.createdAt && <span>Created: {new Date(reg.createdAt).toLocaleDateString()}</span>}
            {isTrashed && reg.deletedAt && <span>Trashed: {new Date(reg.deletedAt).toLocaleDateString()}</span>}
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                const csv = buildCSV([reg], cohortMap);
                downloadCSV(csv, `${reg.firstName}_${reg.lastName}_submission.csv`);
              }}
              data-testid={`button-download-${reg.id}`}
            >
              <Download className="w-3 h-3 mr-1" />
              Download CSV
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-xs font-mono text-primary/70 uppercase tracking-wider mb-2">{title}</h4>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex gap-2 text-sm">
      <span className="text-muted-foreground whitespace-nowrap">{label}:</span>
      <span className="text-foreground break-all">{value || "—"}</span>
    </div>
  );
}

export default function Admin() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [data, setData] = useState<AdminData | null>(null);
  const [trashData, setTrashData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterCohort, setFilterCohort] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [activeTab, setActiveTab] = useState<"submissions" | "trash" | "curriculum" | "accounts">("submissions");
  const [viewMode, setViewMode] = useState<"admin" | "cohortee">("admin");
  const [accounts, setAccounts] = useState<FirebaseAccount[]>([]);
  const [accountsLoading, setAccountsLoading] = useState(false);
  const [accountSearch, setAccountSearch] = useState("");

  useEffect(() => {
    const unsub = onAuthChange((u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const getToken = async (): Promise<string> => {
    const token = await getIdToken();
    return token || '';
  };

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const token = await getToken();
      const [mainRes, trashRes] = await Promise.all([
        fetch("/api/admin/registrations", { headers: { Authorization: `Bearer ${token}` } }),
        fetch("/api/admin/trash", { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (!mainRes.ok) {
        if (mainRes.status === 403) throw new Error("Access denied. Your account is not authorized as admin.");
        throw new Error("Failed to load data");
      }
      setData(await mainRes.json());
      if (trashRes.ok) {
        setTrashData(await trashRes.json());
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchAccounts = async () => {
    setAccountsLoading(true);
    try {
      const token = await getToken();
      const res = await fetch("/api/admin/accounts", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to load accounts");
      setAccounts(await res.json());
    } catch (err: any) {
      setError(err.message);
    } finally {
      setAccountsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "accounts" && accounts.length === 0 && user) {
      fetchAccounts();
    }
  }, [activeTab, user]);

  const handleTrash = async (id: number) => {
    try {
      const token = await getToken();
      const res = await fetch(`/api/admin/registrations/${id}/trash`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to move to trash");
      await fetchData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleRestore = async (id: number) => {
    try {
      const token = await getToken();
      const res = await fetch(`/api/admin/registrations/${id}/restore`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to restore");
      await fetchData();
    } catch (err: any) {
      setError(err.message);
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
  const sortedCohorts = [...(data?.cohorts || [])].sort((a, b) => a.month - b.month);
  const currentData = activeTab === "submissions" ? data : trashData;

  const filtered = (currentData?.registrations || []).filter(reg => {
    const matchesSearch = search === "" || [
      reg.firstName, reg.lastName, reg.email, reg.businessName, reg.phone
    ].some(f => f?.toLowerCase().includes(search.toLowerCase()));

    const matchesCohort = filterCohort === "all" || reg.cohortId === parseInt(filterCohort);
    const matchesStatus = filterStatus === "all" || reg.status === filterStatus;
    return matchesSearch && matchesCohort && matchesStatus;
  });

  const groupedByCohort = sortedCohorts.map(cohort => ({
    cohort,
    registrations: filtered.filter(r => r.cohortId === cohort.id),
  }));

  const totalPaid = (data?.registrations || []).filter(r => r.paymentStatus === "paid").length;
  const totalPending = (data?.registrations || []).filter(r => r.status === "pending_payment").length;
  const trashCount = trashData?.registrations.length || 0;

  return (
    <div className="min-h-screen bg-background">
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <span className="font-display text-xl font-bold tracking-tighter">
              WALLETED <span className="text-primary">ATL</span>
            </span>
            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-md font-mono">ADMIN</span>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant={viewMode === "cohortee" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode(viewMode === "admin" ? "cohortee" : "admin")}
              data-testid="button-toggle-view-mode"
            >
              {viewMode === "cohortee" ? (
                <>
                  <ShieldCheck className="w-4 h-4 mr-1.5" />
                  Back to Admin
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4 mr-1.5" />
                  View as Cohortee
                </>
              )}
            </Button>
            <Link href="/">
              <Button variant="ghost" size="sm" data-testid="button-admin-home">
                <Home className="w-4 h-4 mr-1.5" />
                Home
              </Button>
            </Link>
            <span className="text-sm text-muted-foreground hidden sm:inline">{user.email}</span>
            <Button variant="ghost" size="sm" onClick={() => logout()} data-testid="button-admin-logout">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {viewMode === "cohortee" ? (
          <CohorteeView user={user} getToken={getToken} />
        ) : (
        <>
        {error && (
          <Card className="bg-destructive/10 border-destructive/30">
            <CardContent className="p-4 flex items-center gap-2 text-destructive">
              <XCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-card border-white/10">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-md bg-primary/10">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-total-registrations">{data?.registrations.length || 0}</p>
                <p className="text-xs text-muted-foreground">Total Registrations</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-white/10">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-md bg-green-500/10">
                <DollarSign className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-paid-count">{totalPaid}</p>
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
                <p className="text-2xl font-bold" data-testid="text-pending-count">{totalPending}</p>
                <p className="text-xs text-muted-foreground">Pending Payment</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-white/10">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-md bg-red-500/10">
                <Trash2 className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-trash-count">{trashCount}</p>
                <p className="text-xs text-muted-foreground">In Trash</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-card border-white/10">
          <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap pb-4">
            <div className="flex items-center gap-2">
              <Button
                variant={activeTab === "submissions" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab("submissions")}
                data-testid="button-tab-submissions"
              >
                Submissions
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
              <Button
                variant={activeTab === "accounts" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab("accounts")}
                data-testid="button-tab-accounts"
              >
                <Users className="w-4 h-4 mr-1" />
                Accounts
              </Button>
              <Button
                variant={activeTab === "trash" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab("trash")}
                data-testid="button-tab-trash"
              >
                <Trash2 className="w-4 h-4 mr-1" />
                Trash {trashCount > 0 && `(${trashCount})`}
              </Button>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const csv = buildCSV(filtered, cohortMap);
                  downloadCSV(csv, `walleted_atl_${activeTab}_all.csv`);
                }}
                disabled={loading || filtered.length === 0}
                data-testid="button-export-all"
              >
                <Download className="w-4 h-4 mr-1" />
                Export All ({filtered.length})
              </Button>
              <Button variant="outline" size="sm" onClick={fetchData} disabled={loading} data-testid="button-refresh">
                {loading ? "Loading..." : "Refresh"}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeTab === "curriculum" ? (
              <AdminCurriculum cohorts={data?.cohorts || []} getToken={getToken} />
            ) : activeTab === "accounts" ? (
              <AccountsTab
                accounts={accounts}
                loading={accountsLoading}
                search={accountSearch}
                onSearchChange={setAccountSearch}
                onRefresh={fetchAccounts}
                cohortMap={cohortMap}
              />
            ) : (
            <>
            <div className="flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, email, business..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 bg-white/5 border-white/10"
                  data-testid="input-search"
                />
              </div>
              <select
                value={filterCohort}
                onChange={(e) => setFilterCohort(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-md px-3 py-2 text-sm text-foreground"
                data-testid="select-filter-cohort"
              >
                <option value="all">All Cohorts</option>
                {data?.cohorts.map(c => (
                  <option key={c.id} value={c.id.toString()}>{c.name}</option>
                ))}
              </select>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-md px-3 py-2 text-sm text-foreground"
                data-testid="select-filter-status"
              >
                <option value="all">All Statuses</option>
                <option value="paid">Paid</option>
                <option value="pending_payment">Pending Payment</option>
                <option value="pending">Pending Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            {loading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
              </div>
            ) : filtered.length === 0 ? (
              <p className="text-center text-muted-foreground py-12" data-testid="text-no-results">
                {activeTab === "trash" 
                  ? "Trash is empty." 
                  : (data?.registrations.length === 0 ? "No registrations yet." : "No results match your filters.")}
              </p>
            ) : (
              <div className="space-y-6">
                {groupedByCohort.map(({ cohort, registrations: groupRegs }) => (
                  <div key={cohort.id} data-testid={`cohort-group-${cohort.id}`}>
                    <div className="flex items-center justify-between gap-4 mb-3 pb-2 border-b border-white/10">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h3 className="text-sm font-bold text-foreground">{cohort.name}</h3>
                        <span className="text-xs text-muted-foreground font-mono">
                          {groupRegs.length} / {cohort.totalSeats} seats
                        </span>
                        {cohort.isFull && (
                          <span className="text-xs bg-red-500/10 text-red-400 px-2 py-0.5 rounded-md font-mono">FULL</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-muted-foreground">
                          {groupRegs.filter(r => r.paymentStatus === "paid").length} paid
                        </span>
                        {groupRegs.length > 0 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const csv = buildCSV(groupRegs, cohortMap);
                              downloadCSV(csv, `walleted_atl_${cohort.name.replace(/\s+/g, "_")}.csv`);
                            }}
                            data-testid={`button-export-cohort-${cohort.id}`}
                          >
                            <Download className="w-3 h-3 mr-1" />
                            Export
                          </Button>
                        )}
                      </div>
                    </div>
                    {groupRegs.length === 0 ? (
                      <p className="text-sm text-muted-foreground py-4 pl-2">No submissions for this cohort.</p>
                    ) : (
                      <div className="space-y-2">
                        {groupRegs.map(reg => (
                          <RegistrationRow
                            key={reg.id}
                            reg={reg}
                            cohortName={cohort.name}
                            cohortMap={cohortMap}
                            onTrash={activeTab === "submissions" ? handleTrash : undefined}
                            onRestore={activeTab === "trash" ? handleRestore : undefined}
                            isTrashed={activeTab === "trash"}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
            </>
            )}
          </CardContent>
        </Card>
        </>
        )}
      </main>
    </div>
  );
}

function AccountsTab({
  accounts,
  loading,
  search,
  onSearchChange,
  onRefresh,
  cohortMap,
}: {
  accounts: FirebaseAccount[];
  loading: boolean;
  search: string;
  onSearchChange: (val: string) => void;
  onRefresh: () => void;
  cohortMap: Map<number, string>;
}) {
  const [expandedUid, setExpandedUid] = useState<string | null>(null);

  const filtered = accounts.filter(acc => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      acc.email?.toLowerCase().includes(q) ||
      acc.displayName?.toLowerCase().includes(q) ||
      acc.uid.toLowerCase().includes(q)
    );
  });

  const withRegs = filtered.filter(a => a.registrations.length > 0);
  const withoutRegs = filtered.filter(a => a.registrations.length === 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by email, name, or UID..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 bg-white/5 border-white/10"
            data-testid="input-accounts-search"
          />
        </div>
        <Button variant="outline" size="sm" onClick={onRefresh} disabled={loading} data-testid="button-refresh-accounts">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Refresh"}
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
        <span>{accounts.length} total accounts</span>
        <span>{accounts.filter(a => a.registrations.length > 0).length} with registrations</span>
        <span>{accounts.filter(a => a.registrations.length === 0).length} without registrations</span>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-center text-muted-foreground py-12" data-testid="text-no-accounts">
          {accounts.length === 0 ? "No accounts found." : "No accounts match your search."}
        </p>
      ) : (
        <div className="space-y-6">
          {withRegs.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/10">
                <UserCheck className="w-4 h-4 text-green-400" />
                <h3 className="text-sm font-bold text-foreground">Accounts with Registrations ({withRegs.length})</h3>
              </div>
              <div className="space-y-2">
                {withRegs.map(acc => (
                  <AccountRow
                    key={acc.uid}
                    account={acc}
                    cohortMap={cohortMap}
                    expanded={expandedUid === acc.uid}
                    onToggle={() => setExpandedUid(expandedUid === acc.uid ? null : acc.uid)}
                  />
                ))}
              </div>
            </div>
          )}
          {withoutRegs.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/10">
                <UserX className="w-4 h-4 text-muted-foreground" />
                <h3 className="text-sm font-bold text-foreground">Accounts without Registrations ({withoutRegs.length})</h3>
              </div>
              <div className="space-y-2">
                {withoutRegs.map(acc => (
                  <AccountRow
                    key={acc.uid}
                    account={acc}
                    cohortMap={cohortMap}
                    expanded={expandedUid === acc.uid}
                    onToggle={() => setExpandedUid(expandedUid === acc.uid ? null : acc.uid)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function AccountRow({
  account,
  cohortMap,
  expanded,
  onToggle,
}: {
  account: FirebaseAccount;
  cohortMap: Map<number, string>;
  expanded: boolean;
  onToggle: () => void;
}) {
  const hasRegs = account.registrations.length > 0;
  const paidRegs = account.registrations.filter(r => r.paymentStatus === "paid");
  const providerLabel = account.provider === "google.com" ? "Google" : account.provider === "password" ? "Email/Password" : account.provider;

  return (
    <div
      className="rounded-md border border-white/10 bg-white/[0.02] overflow-visible"
      data-testid={`account-row-${account.uid}`}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={onToggle}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onToggle(); }}
        className="w-full text-left cursor-pointer hover-elevate px-4 py-3"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {account.photoURL ? (
              <img src={account.photoURL} alt="" className="w-8 h-8 rounded-full flex-shrink-0" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Users className="w-4 h-4 text-primary" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-foreground truncate">
                  {account.displayName || account.email || "No email"}
                </span>
                <span className="text-xs bg-white/5 text-muted-foreground px-1.5 py-0.5 rounded font-mono">
                  {providerLabel}
                </span>
                {hasRegs && (
                  <span className="text-xs bg-green-500/10 text-green-400 px-1.5 py-0.5 rounded font-mono">
                    {account.registrations.length} reg{account.registrations.length !== 1 ? "s" : ""}
                  </span>
                )}
                {paidRegs.length > 0 && (
                  <span className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded font-mono">
                    {paidRegs.length} paid
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground mt-0.5">
                {account.displayName && account.email && (
                  <span>{account.email}</span>
                )}
                {account.createdAt && (
                  <span>Joined {new Date(account.createdAt).toLocaleDateString()}</span>
                )}
                {account.lastSignIn && (
                  <span>Last login {new Date(account.lastSignIn).toLocaleDateString()}</span>
                )}
              </div>
            </div>
          </div>
          <div className="flex-shrink-0">
            {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
          </div>
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-4 border-t border-white/5 pt-3 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-muted-foreground">UID:</span>{" "}
              <span className="text-foreground font-mono text-xs break-all">{account.uid}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Provider:</span>{" "}
              <span className="text-foreground">{providerLabel}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Created:</span>{" "}
              <span className="text-foreground">{account.createdAt ? new Date(account.createdAt).toLocaleString() : "—"}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Last Sign In:</span>{" "}
              <span className="text-foreground">{account.lastSignIn ? new Date(account.lastSignIn).toLocaleString() : "—"}</span>
            </div>
          </div>

          {hasRegs ? (
            <div>
              <h4 className="text-xs font-mono text-primary/70 uppercase tracking-wider mb-2">Registrations</h4>
              <div className="space-y-2">
                {account.registrations.map(reg => (
                  <div key={reg.id} className="rounded-md bg-white/[0.03] border border-white/5 p-3">
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-medium text-foreground">{reg.businessName}</span>
                      <span className="text-xs bg-white/5 text-muted-foreground px-1.5 py-0.5 rounded font-mono">
                        {cohortMap.get(reg.cohortId) || `Cohort #${reg.cohortId}`}
                      </span>
                      <span className={cn(
                        "text-xs px-1.5 py-0.5 rounded font-mono",
                        reg.paymentStatus === "paid" ? "bg-green-500/10 text-green-400" : "bg-yellow-500/10 text-yellow-400"
                      )}>
                        {reg.paymentStatus === "paid" ? "Paid" : "Pending"}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-3 text-xs text-muted-foreground mt-1">
                      <span>{reg.firstName} {reg.lastName}</span>
                      <span>{reg.email}</span>
                      {reg.createdAt && <span>Applied {new Date(reg.createdAt).toLocaleDateString()}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">This account has not submitted any registrations yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
