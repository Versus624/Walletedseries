import { useState, useEffect, useCallback } from "react";
import { curriculum } from "@shared/curriculum";
import type { Submission, SubmissionComment, Registration, Cohort } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import {
  Send,
  MessageSquare,
  FileText,
  Link as LinkIcon,
  Loader2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Eye,
  Upload,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  BookOpen,
} from "lucide-react";

interface UserCurriculumProps {
  registrations: Registration[];
  cohorts: Cohort[];
  getToken: () => Promise<string | null>;
}

function statusConfig(status: string) {
  switch (status) {
    case "approved":
      return { label: "Approved", icon: CheckCircle2, color: "text-green-400" };
    case "reviewed":
      return { label: "Reviewed", icon: Eye, color: "text-blue-400" };
    case "needs_revision":
      return { label: "Needs Revision", icon: AlertTriangle, color: "text-yellow-400" };
    default:
      return { label: "Submitted", icon: Clock, color: "text-muted-foreground" };
  }
}

function statusVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "approved":
      return "default";
    case "reviewed":
      return "secondary";
    case "needs_revision":
      return "destructive";
    default:
      return "outline";
  }
}

function formatDate(date: Date | string | null): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function isUrl(str: string): boolean {
  try {
    new URL(str);
    return true;
  } catch {
    return false;
  }
}

function CommentThread({
  submissionId,
  getToken,
}: {
  submissionId: number;
  getToken: () => Promise<string | null>;
}) {
  const [comments, setComments] = useState<SubmissionComment[]>([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [sending, setSending] = useState(false);

  const fetchComments = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      const res = await fetch(`/api/submissions/${submissionId}/comments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setComments(await res.json());
    } catch {
    } finally {
      setLoading(false);
    }
  }, [submissionId, getToken]);

  useEffect(() => {
    if (expanded) fetchComments();
  }, [expanded, fetchComments]);

  const handleSend = async () => {
    if (!newComment.trim()) return;
    setSending(true);
    try {
      const token = await getToken();
      const res = await fetch(`/api/submissions/${submissionId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ content: newComment.trim() }),
      });
      if (res.ok) {
        setNewComment("");
        await fetchComments();
      }
    } catch {
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mt-2">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
        data-testid={`button-user-toggle-comments-${submissionId}`}
      >
        <MessageSquare className="w-3 h-3" />
        <span>Comments ({expanded ? "hide" : "show"})</span>
        {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>

      {expanded && (
        <div className="mt-2 space-y-2 pl-2 border-l border-white/10">
          {loading ? (
            <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
              <Loader2 className="w-3 h-3 animate-spin" />
              Loading...
            </div>
          ) : comments.length === 0 ? (
            <p className="text-xs text-muted-foreground py-1">No comments yet.</p>
          ) : (
            comments.map((c) => (
              <div
                key={c.id}
                className={cn("rounded-md p-2 text-sm", c.isAdmin ? "bg-primary/10" : "bg-white/5")}
                data-testid={`user-comment-${c.id}`}
              >
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="font-medium text-foreground text-xs">
                    {c.authorName || c.authorEmail}
                  </span>
                  {c.isAdmin && (
                    <Badge variant="secondary" className="text-[10px] py-0 px-1.5">
                      Admin
                    </Badge>
                  )}
                  <span className="text-[10px] text-muted-foreground">{formatDate(c.createdAt)}</span>
                </div>
                <p className="text-xs text-foreground whitespace-pre-wrap">{c.content}</p>
              </div>
            ))
          )}
          <div className="flex gap-2 items-end">
            <Textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Reply..."
              className="text-sm min-h-[60px] bg-background border-white/10"
              data-testid={`input-user-comment-${submissionId}`}
            />
            <Button
              size="icon"
              onClick={handleSend}
              disabled={sending || !newComment.trim()}
              data-testid={`button-user-send-comment-${submissionId}`}
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function SubmissionDisplay({
  submission,
  getToken,
}: {
  submission: Submission;
  getToken: () => Promise<string | null>;
}) {
  const config = statusConfig(submission.status);
  const StatusIcon = config.icon;
  const contentIsLink = isUrl(submission.content);

  return (
    <div className="border border-white/10 rounded-md p-3 space-y-2" data-testid={`user-submission-${submission.id}`}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={statusVariant(submission.status)} data-testid={`user-submission-status-${submission.id}`}>
          <StatusIcon className="w-3 h-3 mr-1" />
          {config.label}
        </Badge>
        <Badge variant="outline" className="text-[10px]">
          {submission.submissionType === "link" ? (
            <LinkIcon className="w-3 h-3 mr-1" />
          ) : (
            <FileText className="w-3 h-3 mr-1" />
          )}
          {submission.submissionType}
        </Badge>
        <span className="text-[10px] text-muted-foreground ml-auto">
          {formatDate(submission.createdAt)}
        </span>
      </div>
      <div className="text-sm text-foreground">
        {contentIsLink ? (
          <a
            href={submission.content}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline inline-flex items-center gap-1 break-all"
            data-testid={`user-submission-link-${submission.id}`}
          >
            {submission.content}
            <ExternalLink className="w-3 h-3 flex-shrink-0" />
          </a>
        ) : (
          <p className="whitespace-pre-wrap break-all" data-testid={`user-submission-content-${submission.id}`}>
            {submission.content}
          </p>
        )}
      </div>
      <CommentThread submissionId={submission.id} getToken={getToken} />
    </div>
  );
}

function SubmissionForm({
  sectionId,
  cohortId,
  registrationId,
  getToken,
  onSubmitted,
  acceptedFormats,
}: {
  sectionId: string;
  cohortId: number;
  registrationId: number;
  getToken: () => Promise<string | null>;
  onSubmitted: (sub: Submission) => void;
  acceptedFormats?: string[];
}) {
  const [submissionType, setSubmissionType] = useState<"link" | "text">("link");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!content.trim()) {
      setError("Please enter your submission content.");
      return;
    }
    if (submissionType === "link" && !isUrl(content.trim())) {
      setError("Please enter a valid URL (e.g. https://...).");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const token = await getToken();
      const res = await fetch("/api/user/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          sectionId,
          cohortId,
          registrationId,
          submissionType,
          content: content.trim(),
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.message || "Failed to submit");
        return;
      }
      const sub = await res.json();
      onSubmitted(sub);
      setContent("");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="border border-dashed border-white/20 rounded-md p-3 space-y-3" data-testid={`submission-form-${sectionId}`}>
      <div className="flex flex-wrap items-center gap-2">
        <Upload className="w-4 h-4 text-primary" />
        <span className="text-sm font-medium text-foreground">Submit Your Work</span>
        {acceptedFormats && acceptedFormats.length > 0 && (
          <span className="text-[10px] text-muted-foreground">
            Accepted: {acceptedFormats.join(", ")}
          </span>
        )}
      </div>
      <div className="flex gap-2">
        <Button
          variant={submissionType === "link" ? "default" : "outline"}
          size="sm"
          onClick={() => setSubmissionType("link")}
          data-testid={`button-type-link-${sectionId}`}
        >
          <LinkIcon className="w-3 h-3 mr-1" />
          Link
        </Button>
        <Button
          variant={submissionType === "text" ? "default" : "outline"}
          size="sm"
          onClick={() => setSubmissionType("text")}
          data-testid={`button-type-text-${sectionId}`}
        >
          <FileText className="w-3 h-3 mr-1" />
          Text
        </Button>
      </div>
      {submissionType === "link" ? (
        <Input
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Paste a link (Google Drive, Notion, etc.)"
          className="bg-background border-white/10"
          data-testid={`input-submission-${sectionId}`}
        />
      ) : (
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Describe your submission or paste text content..."
          className="min-h-[80px] bg-background border-white/10"
          data-testid={`input-submission-${sectionId}`}
        />
      )}
      {error && <p className="text-xs text-destructive">{error}</p>}
      <Button
        onClick={handleSubmit}
        disabled={submitting || !content.trim()}
        size="sm"
        data-testid={`button-submit-${sectionId}`}
      >
        {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Send className="w-4 h-4 mr-1" />}
        Submit
      </Button>
    </div>
  );
}

export default function UserCurriculum({ registrations, cohorts, getToken }: UserCurriculumProps) {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [selectedRegId, setSelectedRegId] = useState<number | null>(null);

  const paidRegs = registrations.filter((r) => r.paymentStatus === "paid" && !r.deletedAt);
  const cohortMap = new Map(cohorts.map((c) => [c.id, c]));

  useEffect(() => {
    if (paidRegs.length > 0 && !selectedRegId) {
      setSelectedRegId(paidRegs[0].id);
    }
  }, [paidRegs.length]);

  const selectedReg = paidRegs.find((r) => r.id === selectedRegId);
  const selectedCohort = selectedReg ? cohortMap.get(selectedReg.cohortId) : null;

  const fetchSubmissions = useCallback(async () => {
    setLoadingSubs(true);
    try {
      const token = await getToken();
      const res = await fetch("/api/user/submissions", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setSubmissions(await res.json());
    } catch {
    } finally {
      setLoadingSubs(false);
    }
  }, [getToken]);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const handleNewSubmission = (sub: Submission) => {
    setSubmissions((prev) => [...prev, sub]);
  };

  const getSubmissionsForSection = (sectionId: string) =>
    submissions.filter(
      (s) => s.sectionId === sectionId && selectedReg && s.registrationId === selectedReg.id
    );

  if (paidRegs.length === 0) {
    return (
      <Card className="bg-card border-white/10">
        <CardContent className="p-8 text-center space-y-3">
          <BookOpen className="w-10 h-10 text-muted-foreground mx-auto" />
          <h3 className="text-lg font-bold text-foreground">Curriculum Not Available</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            The curriculum and submission system is available after your application is paid and confirmed. Apply to a workshop cohort to get started.
          </p>
        </CardContent>
      </Card>
    );
  }

  const totalSubmittable = curriculum.reduce(
    (acc, week) =>
      acc +
      week.days.reduce(
        (dayAcc, day) =>
          dayAcc + day.sections.filter((s) => s.requiresSubmission).length,
        0
      ),
    0
  );

  const submittedSections = new Set(
    submissions
      .filter((s) => selectedReg && s.registrationId === selectedReg.id)
      .map((s) => s.sectionId)
  );

  const approvedCount = new Set(
    submissions
      .filter((s) => selectedReg && s.registrationId === selectedReg.id && s.status === "approved")
      .map((s) => s.sectionId)
  ).size;

  return (
    <div className="space-y-6">
      {paidRegs.length > 1 && (
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-muted-foreground">Viewing curriculum for:</span>
          <select
            value={selectedRegId ?? ""}
            onChange={(e) => setSelectedRegId(Number(e.target.value))}
            className="rounded-md border border-white/10 bg-background text-foreground px-3 py-2 text-sm"
            data-testid="select-user-registration"
          >
            {paidRegs.map((r) => {
              const c = cohortMap.get(r.cohortId);
              return (
                <option key={r.id} value={r.id}>
                  {c?.name || `Cohort #${r.cohortId}`} — {r.businessName}
                </option>
              );
            })}
          </select>
        </div>
      )}

      {selectedReg && selectedCohort && (
        <div className="flex flex-wrap items-center gap-4">
          <Badge variant="outline" className="text-xs">
            {selectedCohort.name}
          </Badge>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{submittedSections.size} / {totalSubmittable} sections submitted</span>
            <span className="text-green-400">({approvedCount} approved)</span>
          </div>
        </div>
      )}

      {loadingSubs ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : (
        <Accordion type="multiple" className="space-y-4">
          {curriculum.map((week) => {
            const weekSubmittable = week.days.reduce(
              (acc, day) => acc + day.sections.filter((s) => s.requiresSubmission).length,
              0
            );
            const weekSubmitted = week.days.reduce(
              (acc, day) =>
                acc +
                day.sections.filter(
                  (s) => s.requiresSubmission && submittedSections.has(s.id)
                ).length,
              0
            );

            return (
              <AccordionItem
                key={`week-${week.weekNumber}`}
                value={`week-${week.weekNumber}`}
                className="border border-white/10 rounded-md overflow-visible"
                data-testid={`user-accordion-week-${week.weekNumber}`}
              >
                <AccordionTrigger className="px-4 text-foreground hover:no-underline">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-semibold">{week.title}</span>
                    <Badge variant="outline" className="text-[10px]">
                      {weekSubmitted}/{weekSubmittable}
                    </Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-4">
                  <Accordion type="multiple" className="space-y-2">
                    {week.days.map((day) => {
                      const daySubmittable = day.sections.filter((s) => s.requiresSubmission).length;
                      const daySubmitted = day.sections.filter(
                        (s) => s.requiresSubmission && submittedSections.has(s.id)
                      ).length;

                      return (
                        <AccordionItem
                          key={day.id}
                          value={day.id}
                          className="border border-white/10 rounded-md overflow-visible"
                          data-testid={`user-accordion-day-${day.id}`}
                        >
                          <AccordionTrigger className="px-4 text-foreground hover:no-underline">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-medium">{day.title}</span>
                              <Badge variant="outline" className="text-[10px]">
                                {day.format}
                              </Badge>
                              <Badge variant="outline" className="text-[10px]">
                                {daySubmitted}/{daySubmittable}
                              </Badge>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="px-4">
                            <div className="mb-4 p-3 rounded-md bg-white/5">
                              <p className="text-sm text-foreground font-medium mb-1">
                                {day.primaryQuestion}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Requirements: {day.completionRequirements.join(" | ")}
                              </p>
                            </div>
                            <div className="space-y-4">
                              {day.sections.map((section) => {
                                const sectionSubs = getSubmissionsForSection(section.id);

                                return (
                                  <div
                                    key={section.id}
                                    className="border border-white/10 rounded-md p-4"
                                    data-testid={`user-section-${section.id}`}
                                  >
                                    <div className="flex flex-wrap items-center gap-2 mb-2">
                                      <span className="text-sm font-medium text-foreground">
                                        {section.sectionNumber}. {section.title}
                                      </span>
                                      {section.requiresSubmission ? (
                                        sectionSubs.length > 0 ? (
                                          <Badge variant="default" className="text-[10px]">
                                            <CheckCircle2 className="w-3 h-3 mr-1" />
                                            Submitted
                                          </Badge>
                                        ) : (
                                          <Badge variant="destructive" className="text-[10px]">
                                            <Clock className="w-3 h-3 mr-1" />
                                            Pending
                                          </Badge>
                                        )
                                      ) : (
                                        <Badge variant="secondary" className="text-[10px]">
                                          No submission needed
                                        </Badge>
                                      )}
                                    </div>

                                    {section.requiresSubmission && section.submissionInstructions && (
                                      <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                                        {section.submissionInstructions}
                                      </p>
                                    )}

                                    {section.requiresSubmission && (
                                      <div className="space-y-3">
                                        {sectionSubs.map((sub) => (
                                          <SubmissionDisplay
                                            key={sub.id}
                                            submission={sub}
                                            getToken={getToken}
                                          />
                                        ))}

                                        {selectedReg && (
                                          <SubmissionForm
                                            sectionId={section.id}
                                            cohortId={selectedReg.cohortId}
                                            registrationId={selectedReg.id}
                                            getToken={getToken}
                                            onSubmitted={handleNewSubmission}
                                            acceptedFormats={section.acceptedFormats}
                                          />
                                        )}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      );
                    })}
                  </Accordion>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      )}
    </div>
  );
}
