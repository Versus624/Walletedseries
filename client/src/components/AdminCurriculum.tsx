import { useState, useEffect, useCallback } from "react";
import { curriculum } from "@shared/curriculum";
import type { Cohort, Submission, SubmissionComment } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import {
  ChevronDown,
  ChevronUp,
  Send,
  MessageSquare,
  FileText,
  Link as LinkIcon,
  Loader2,
  ClipboardList,
  ExternalLink,
} from "lucide-react";

interface AdminCurriculumProps {
  cohorts: Cohort[];
  getToken: () => Promise<string>;
}

const STATUS_OPTIONS = ["submitted", "reviewed", "approved", "needs_revision"] as const;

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
    year: "numeric",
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
  getToken: () => Promise<string>;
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
      if (res.ok) {
        const data = await res.json();
        setComments(data);
      }
    } catch {
    } finally {
      setLoading(false);
    }
  }, [submissionId, getToken]);

  useEffect(() => {
    if (expanded) {
      fetchComments();
    }
  }, [expanded, fetchComments]);

  const handleSend = async () => {
    if (!newComment.trim()) return;
    setSending(true);
    try {
      const token = await getToken();
      const res = await fetch(`/api/submissions/${submissionId}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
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
        data-testid={`button-toggle-comments-${submissionId}`}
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
              Loading comments...
            </div>
          ) : comments.length === 0 ? (
            <p className="text-xs text-muted-foreground py-1">No comments yet.</p>
          ) : (
            comments.map((comment) => (
              <div
                key={comment.id}
                className={cn(
                  "rounded-md p-2 text-sm",
                  comment.isAdmin ? "bg-primary/10" : "bg-white/5"
                )}
                data-testid={`comment-${comment.id}`}
              >
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="font-medium text-foreground text-xs">
                    {comment.authorName || comment.authorEmail}
                  </span>
                  {comment.isAdmin && (
                    <Badge variant="secondary" className="text-[10px] py-0 px-1.5">
                      Admin
                    </Badge>
                  )}
                  <span className="text-[10px] text-muted-foreground">
                    {formatDate(comment.createdAt)}
                  </span>
                </div>
                <p className="text-xs text-foreground whitespace-pre-wrap">{comment.content}</p>
              </div>
            ))
          )}

          <div className="flex gap-2 items-end">
            <Textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment..."
              className="text-sm min-h-[60px] bg-background border-white/10"
              data-testid={`input-comment-${submissionId}`}
            />
            <Button
              size="icon"
              onClick={handleSend}
              disabled={sending || !newComment.trim()}
              data-testid={`button-send-comment-${submissionId}`}
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function SubmissionCard({
  submission,
  getToken,
  onStatusChange,
}: {
  submission: Submission;
  getToken: () => Promise<string>;
  onStatusChange: (id: number, status: string) => void;
}) {
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const handleStatusChange = async (newStatus: string) => {
    if (newStatus === submission.status) return;
    setUpdatingStatus(true);
    try {
      const token = await getToken();
      const res = await fetch(`/api/admin/submissions/${submission.id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        onStatusChange(submission.id, newStatus);
      }
    } catch {
    } finally {
      setUpdatingStatus(false);
    }
  };

  const contentIsLink = isUrl(submission.content);

  return (
    <Card className="border-white/10" data-testid={`submission-card-${submission.id}`}>
      <CardContent className="p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-foreground" data-testid={`submission-email-${submission.id}`}>
            {submission.email}
          </span>
          <Badge variant="outline" className="text-[10px]">
            {submission.submissionType === "link" ? (
              <LinkIcon className="w-3 h-3 mr-1" />
            ) : (
              <FileText className="w-3 h-3 mr-1" />
            )}
            {submission.submissionType}
          </Badge>
          <Badge variant={statusVariant(submission.status)} data-testid={`submission-status-${submission.id}`}>
            {submission.status}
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
              className="text-primary hover:underline inline-flex items-center gap-1"
              data-testid={`submission-link-${submission.id}`}
            >
              {submission.content}
              <ExternalLink className="w-3 h-3" />
            </a>
          ) : (
            <p className="whitespace-pre-wrap" data-testid={`submission-content-${submission.id}`}>
              {submission.content}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted-foreground mr-1">Status:</span>
          {STATUS_OPTIONS.map((s) => (
            <Button
              key={s}
              variant={submission.status === s ? "default" : "outline"}
              size="sm"
              disabled={updatingStatus}
              onClick={() => handleStatusChange(s)}
              data-testid={`button-status-${s}-${submission.id}`}
            >
              {s.replace("_", " ")}
            </Button>
          ))}
          {updatingStatus && <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />}
        </div>

        <CommentThread submissionId={submission.id} getToken={getToken} />
      </CardContent>
    </Card>
  );
}

export default function AdminCurriculum({ cohorts, getToken }: AdminCurriculumProps) {
  const [selectedCohortId, setSelectedCohortId] = useState<number | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  const fetchSubmissions = useCallback(
    async (cohortId: number) => {
      setLoadingSubmissions(true);
      try {
        const token = await getToken();
        const res = await fetch(`/api/admin/submissions/${cohortId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setSubmissions(data);
        }
      } catch {
      } finally {
        setLoadingSubmissions(false);
      }
    },
    [getToken]
  );

  useEffect(() => {
    if (selectedCohortId) {
      fetchSubmissions(selectedCohortId);
    } else {
      setSubmissions([]);
    }
  }, [selectedCohortId, fetchSubmissions]);

  const handleStatusChange = (id: number, newStatus: string) => {
    setSubmissions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: newStatus } : s))
    );
  };

  const getSubmissionsForSection = (sectionId: string) =>
    submissions.filter((s) => s.sectionId === sectionId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold text-foreground">Curriculum & Submissions</h2>
        </div>

        <select
          value={selectedCohortId ?? ""}
          onChange={(e) => {
            const val = e.target.value;
            setSelectedCohortId(val ? Number(val) : null);
          }}
          className="rounded-md border border-white/10 bg-background text-foreground px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
          data-testid="select-cohort"
        >
          <option value="">Select a cohort...</option>
          {cohorts.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        {loadingSubmissions && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading submissions...
          </div>
        )}
      </div>

      {!selectedCohortId ? (
        <p className="text-sm text-muted-foreground">
          Select a cohort to view curriculum submissions.
        </p>
      ) : (
        <Accordion type="multiple" className="space-y-4">
          {curriculum.map((week) => (
            <AccordionItem
              key={`week-${week.weekNumber}`}
              value={`week-${week.weekNumber}`}
              className="border border-white/10 rounded-md overflow-visible"
              data-testid={`accordion-week-${week.weekNumber}`}
            >
              <AccordionTrigger className="px-4 text-foreground hover:no-underline">
                <span className="font-semibold">{week.title}</span>
              </AccordionTrigger>
              <AccordionContent className="px-4">
                <Accordion type="multiple" className="space-y-2">
                  {week.days.map((day) => (
                    <AccordionItem
                      key={day.id}
                      value={day.id}
                      className="border border-white/10 rounded-md overflow-visible"
                      data-testid={`accordion-day-${day.id}`}
                    >
                      <AccordionTrigger className="px-4 text-foreground hover:no-underline">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">{day.title}</span>
                          <Badge variant="outline" className="text-[10px]">
                            {day.format}
                          </Badge>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-4">
                        <div className="space-y-4">
                          {day.sections.map((section) => {
                            const sectionSubmissions = getSubmissionsForSection(section.id);

                            return (
                              <div
                                key={section.id}
                                className="border border-white/10 rounded-md p-4"
                                data-testid={`section-${section.id}`}
                              >
                                <div className="flex flex-wrap items-center gap-2 mb-2">
                                  <span className="text-sm font-medium text-foreground">
                                    {section.sectionNumber}. {section.title}
                                  </span>
                                  {section.requiresSubmission ? (
                                    <Badge variant="default" className="text-[10px]">
                                      Submission Required
                                    </Badge>
                                  ) : (
                                    <Badge variant="secondary" className="text-[10px]">
                                      No submission required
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
                                    {sectionSubmissions.length === 0 ? (
                                      <p className="text-xs text-muted-foreground italic">
                                        No submissions yet for this section.
                                      </p>
                                    ) : (
                                      sectionSubmissions.map((sub) => (
                                        <SubmissionCard
                                          key={sub.id}
                                          submission={sub}
                                          getToken={getToken}
                                          onStatusChange={handleStatusChange}
                                        />
                                      ))
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  );
}
