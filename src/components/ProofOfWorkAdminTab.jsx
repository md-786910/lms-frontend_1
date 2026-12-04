import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import NoDataFound from "../common/NoDataFound";
import { proofOfWorkApi } from "../api/proofOfWorkApi";
import { useSocketContext } from "../contexts/SocketContext";
import {
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  Loader2,
  XCircle,
  BadgeCheck,
} from "lucide-react";
import { SectionHeader, IconTile, FriendlyEmpty } from "@/components/kit";

const WORK_TYPE_LABELS = {
  remote: "Remote Work",
  overtime: "Overtime",
  special_assignment: "Special Assignment",
  task_completion: "Task Completion",
};

const WORKING_HOURS_LABELS = {
  half_day: "Half Day",
  full_day: "Full Day",
};

const statusStyles = {
  pending: "bg-lp-warning-soft text-lp-warning",
  approved: "bg-lp-success-soft text-lp-success",
  rejected: "bg-lp-danger-soft text-lp-danger",
};

const ProofOfWorkAdminTab = ({ employeeId }) => {
  const { toast } = useToast();
  const { setUpdateDashboard } = useSocketContext();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [reviewingId, setReviewingId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectComment, setRejectComment] = useState("");

  const fetchSubmissions = async () => {
    if (!employeeId) return;
    setLoading(true);
    try {
      const response = await proofOfWorkApi.getEmployeeSubmissions(employeeId);
      setSubmissions(response?.data?.data || []);
    } catch (error) {
      toast({
        title: "Could not load Proof of Work",
        description: error?.response?.data?.message || "Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [employeeId]);

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((submission) => {
      const matchesStatus = statusFilter === "all" || submission.status === statusFilter;
      const matchesType = typeFilter === "all" || submission.work_type === typeFilter;
      return matchesStatus && matchesType;
    });
  }, [submissions, statusFilter, typeFilter]);

  const reviewSubmission = async (submission, status, managerComment = "") => {
    setReviewingId(submission.id);
    try {
      if (status === "approved") {
        await proofOfWorkApi.approveSubmission(submission.id, { manager_comment: managerComment });
      } else {
        await proofOfWorkApi.rejectSubmission(submission.id, { manager_comment: managerComment });
      }
      toast({
        title: `Proof of Work ${status}`,
        description: "The employee has been notified.",
      });
      setRejectTarget(null);
      setRejectComment("");
      await fetchSubmissions();
      setUpdateDashboard(Math.random());
    } catch (error) {
      toast({
        title: "Review failed",
        description: error?.response?.data?.message || "Please try again.",
        variant: "destructive",
      });
    } finally {
      setReviewingId(null);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-lp-border bg-lp-surface shadow-xs">
      <SectionHeader
        tone="orange"
        icon={BadgeCheck}
        title="Proof of work"
        subtitle="Review work evidence this employee submitted."
        actions={
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-9 w-full text-[13px] sm:w-44">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="h-9 w-full text-[13px] sm:w-56">
              <SelectValue placeholder="Work Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {Object.entries(WORK_TYPE_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        }
      />

      <div className="px-4 pb-3 sm:px-4 sm:pb-4">
      {loading ? (
        <div className="flex items-center justify-center py-8 text-lp-primary">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : filteredSubmissions.length === 0 ? (
        <FriendlyEmpty
          tone="orange"
          icon={FileCheck2}
          title="No proof of work submissions found"
          description="When this employee submits work evidence, it will show up here for review."
        />
      ) : (
        <div className="space-y-4">
          {filteredSubmissions.map((submission) => (
            <Card key={submission.id} className="rounded-xl border border-lp-border bg-lp-surface shadow-xs transition-colors hover:bg-lp-canvas">
              <CardContent className="space-y-4 p-4">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                  <IconTile tone="orange" icon={FileCheck2} size="sm" />
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-3">
                      <h4 className="text-sm font-semibold leading-5 text-lp-ink">{submission.title}</h4>
                      <Badge className={`inline-flex h-6 items-center gap-1.5 rounded-full border-0 px-2.5 py-0 text-xs font-semibold capitalize shadow-none ${statusStyles[submission.status] || statusStyles.pending}`}>
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {submission.status}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-lp-ink-subtle">
                      <span>{WORK_TYPE_LABELS[submission.work_type] || submission.work_type}</span>
                      <span>{WORKING_HOURS_LABELS[submission.working_hours] || submission.working_hours || "Full Day"}</span>
                      <span>Applied {dayjs(submission.createdAt).format("D MMM YYYY")}</span>
                      <span>Work date {dayjs(submission.work_date).format("D MMM YYYY")}</span>
                    </div>
                  </div>
                  </div>
                  {submission.status === "pending" && (
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <Button
                        size="sm"
                        className="w-full bg-lp-success text-lp-surface hover:bg-lp-success hover:brightness-95 sm:w-auto"
                        disabled={reviewingId === submission.id}
                        onClick={() => reviewSubmission(submission, "approved")}
                      >
                        {reviewingId === submission.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full border-lp-danger bg-lp-surface text-lp-danger hover:bg-lp-danger-soft hover:text-lp-danger sm:w-auto"
                        disabled={reviewingId === submission.id}
                        onClick={() => setRejectTarget(submission)}
                      >
                        <XCircle className="h-4 w-4" />
                        Reject
                      </Button>
                    </div>
                  )}
                </div>

                <p className="rounded-xl border border-lp-border bg-lp-canvas px-4 py-3 text-sm leading-relaxed text-lp-ink">
                  {submission.description}
                </p>

                {submission.manager_comment && (
                  <div className="rounded-xl bg-lp-info-soft px-4 py-3 text-sm text-lp-ink">
                    <span className="font-semibold text-lp-info">Manager comment: </span>
                    {submission.manager_comment}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {(submission.attachments || []).map((attachment) => (
                    <a
                      key={attachment.id}
                      href={attachment.file?.file_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex max-w-full items-center gap-2 rounded-md border border-lp-border bg-lp-surface px-3 py-2 text-[13px] font-medium text-lp-ink shadow-xs transition-colors hover:border-lp-border-strong hover:bg-lp-hover"
                    >
                      <FileCheck2 className="h-4 w-4 shrink-0 text-lp-accent" />
                      {attachment.file?.file_name || `File #${attachment.file_id}`}
                      <ExternalLink className="h-3 w-3 text-lp-ink-subtle" />
                    </a>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      </div>

      <Dialog open={Boolean(rejectTarget)} onOpenChange={(open) => !open && setRejectTarget(null)}>
        <DialogContent className="w-[calc(100vw-2rem)] max-w-md gap-0 rounded-xl p-0">
          <DialogHeader className="border-b border-lp-border px-4 pt-4 pb-4">
            <DialogTitle className="text-[15px] font-semibold leading-6 text-lp-ink">Reject proof of work</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-1.5 px-4 py-3">
            <Label className="text-[13px] font-medium text-lp-ink">Manager comment</Label>
            <Textarea
              value={rejectComment}
              onChange={(event) => setRejectComment(event.target.value)}
              placeholder="Explain what evidence or detail is missing."
              rows={4}
            />
          </div>
          <DialogFooter className="border-t border-lp-border bg-lp-canvas px-4 py-4">
            <Button variant="outline" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button
              className="bg-lp-danger text-[color:var(--lp-on-danger)] hover:bg-lp-danger-hover"
              disabled={!rejectComment.trim() || reviewingId === rejectTarget?.id}
              onClick={() => reviewSubmission(rejectTarget, "rejected", rejectComment.trim())}
            >
              {reviewingId === rejectTarget?.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />}
              Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProofOfWorkAdminTab;
