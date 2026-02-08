import { useState, useEffect } from "react";
import { type User } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  FileText, Clock, CheckCircle2, DollarSign, AlertCircle,
  ChevronDown, ChevronUp, Plus, Loader2, BookOpen, Eye, FlaskConical, Camera
} from "lucide-react";
import ProfileImageUpload from "@/components/ProfileImageUpload";
import { Link } from "wouter";
import type { Registration, Cohort } from "@shared/schema";
import { cn } from "@/lib/utils";
import UserCurriculum from "@/components/UserCurriculum";

type UserData = {
  registrations: Registration[];
  cohorts: Cohort[];
};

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

  return (
    <Card className="bg-card border-white/10" data-testid={`card-preview-registration-${reg.id}`}>
      <div
        role="button"
        tabIndex={0}
        onClick={() => setExpanded(!expanded)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setExpanded(!expanded); }}
        className="w-full text-left cursor-pointer hover-elevate"
      >
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-bold text-foreground text-lg">{reg.businessName}</h3>
                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-md font-mono">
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

      {isPaid && (
        <div className="px-5 pb-4 border-t border-white/5 pt-4" onClick={(e) => e.stopPropagation()}>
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

      {expanded && (
        <div className="px-5 pb-5 border-t border-white/5 pt-4">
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

export default function CohorteeView({ user, getToken }: { user: User; getToken: () => Promise<string | null> }) {
  const [data, setData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<"applications" | "curriculum">("applications");
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const token = await getToken();
      const res = await fetch("/api/user/registrations", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to load applications");
      setData(await res.json());
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const seedTestRegistration = async () => {
    setSeeding(true);
    setError("");
    try {
      const token = await getToken();
      const res = await fetch("/api/admin/test-registration", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to create test data");
      }
      await fetchData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSeeding(false);
    }
  };

  const cohortMap = new Map(data?.cohorts.map(c => [c.id, c.name]) || []);
  const activeRegs = (data?.registrations || []).filter(r => !r.deletedAt);
  const paidRegs = activeRegs.filter(r => r.paymentStatus === "paid");
  const pendingRegs = activeRegs.filter(r => r.status === "pending_payment");

  return (
    <div className="space-y-6">
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="p-4 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Eye className="w-5 h-5 text-primary flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-foreground">Cohortee Preview Mode</p>
              <p className="text-xs text-muted-foreground">You're seeing what <span className="text-foreground font-medium">{user.email}</span> sees on their dashboard. Use the "Back to Admin" button above to return.</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={seedTestRegistration}
            disabled={seeding}
            data-testid="button-seed-test-data"
          >
            <FlaskConical className="w-4 h-4 mr-1.5" />
            {seeding ? "Creating..." : "Seed Test Registration"}
          </Button>
        </CardContent>
      </Card>

      <div>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground" data-testid="text-cohortee-title">
          My Dashboard
        </h1>
        <p className="text-sm text-muted-foreground mt-1">{user.email}</p>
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
              <p className="text-2xl font-bold" data-testid="text-preview-total-apps">{activeRegs.length}</p>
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
              <p className="text-2xl font-bold" data-testid="text-preview-paid-apps">{paidRegs.length}</p>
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
              <p className="text-2xl font-bold" data-testid="text-preview-pending-apps">{pendingRegs.length}</p>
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
          data-testid="button-preview-tab-applications"
        >
          <FileText className="w-4 h-4 mr-1" />
          My Applications
        </Button>
        <Button
          variant={activeTab === "curriculum" ? "default" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("curriculum")}
          data-testid="button-preview-tab-curriculum"
        >
          <BookOpen className="w-4 h-4 mr-1" />
          Curriculum
        </Button>
        {activeTab === "applications" && (
          <div className="ml-auto">
            <Link href="/apply">
              <Button data-testid="button-preview-apply">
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
              This is what a cohortee sees before they apply. Use the button below to create a test registration so you can preview the full experience.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button
                onClick={seedTestRegistration}
                disabled={seeding}
                data-testid="button-seed-empty-test"
              >
                <FlaskConical className="w-4 h-4 mr-1.5" />
                {seeding ? "Creating..." : "Seed Test Registration"}
              </Button>
              <Link href="/apply">
                <Button variant="outline" data-testid="button-preview-empty-apply">
                  <Plus className="w-4 h-4 mr-1.5" />
                  Apply Now
                </Button>
              </Link>
            </div>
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
  );
}
