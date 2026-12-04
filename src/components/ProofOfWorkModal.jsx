import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, FileUp, Loader2, X, ClipboardList, Paperclip } from "lucide-react";
import { IconTile } from "@/components/kit";
import { proofOfWorkApi } from "../api/proofOfWorkApi";

const WORK_TYPES = [
  { value: "overtime", label: "Overtime" },
  { value: "special_assignment", label: "Special Assignment" },
];

const WORKING_HOURS = [
  { value: "half_day", label: "Half Day" },
  { value: "full_day", label: "Full Day" },
];

const ProofOfWorkModal = ({ onClose, onSuccess }) => {
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [workType, setWorkType] = useState("");
  const [workingHours, setWorkingHours] = useState("");
  const [workDate, setWorkDate] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!title.trim()) nextErrors.title = "Title is required";
    if (!workType) nextErrors.workType = "Work type is required";
    if (!workingHours) nextErrors.workingHours = "Working hours is required";
    if (!workDate) nextErrors.workDate = "Work date is required";
    if (!description.trim()) nextErrors.description = "Description is required";
    if (!files.length) nextErrors.files = "At least one evidence file is required";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const uploadFiles = async () => {
    const fileIds = [];
    for (const file of files) {
      const formData = new FormData();
      formData.append("file", file);
      const response = await proofOfWorkApi.uploadEvidence(formData);
      const uploadedFileId = response?.data?.fileIds?.[0]?.file_id;
      if (!uploadedFileId) {
        throw new Error(`Could not upload ${file.name}`);
      }
      fileIds.push(uploadedFileId);
    }
    return fileIds;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const fileIds = await uploadFiles();
      await proofOfWorkApi.createSubmission({
        title: title.trim(),
        work_type: workType,
        working_hours: workingHours,
        work_date: workDate,
        description: description.trim(),
        file_ids: fileIds,
      });
      toast({
        title: "Proof of Work Submitted",
        description: "Your submission has been sent for review.",
      });
      onSuccess?.();
      onClose?.();
    } catch (error) {
      toast({
        title: "Submission failed",
        description: error?.response?.data?.message || error.message || "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex max-h-[90vh] w-full flex-col overflow-hidden bg-lp-surface text-lp-ink">
      <Card className="!rounded-none border-0 border-b border-lp-border bg-lp-surface text-lp-ink shadow-none">
        <CardContent className="px-4 pb-4 pt-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-3">
                <IconTile tone="orange" icon={FileUp} />
                <div>
                  <h2 className="text-[15px] font-semibold leading-[26px] tracking-[-0.01em] text-lp-ink">
                    Apply for proof of work
                  </h2>
                  <p className="text-sm text-lp-ink-muted">
                    Tell us about the extra work you did and attach proof — an admin will review it.
                  </p>
                </div>
              </div>
            </div>
            <div className="flex shrink-0 justify-end">
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="h-8 w-8 rounded-md text-lp-ink-subtle hover:bg-lp-hover hover:text-lp-ink"
                disabled={submitting}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4 overflow-y-auto bg-lp-surface px-4 pt-4">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-lp-ink">
          <IconTile tone="orange" icon={ClipboardList} size="sm" />
          Work details
        </div>
        <div className="grid grid-cols-1 gap-4 rounded-xl border border-lp-border bg-lp-canvas p-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label className="text-[13px] font-medium leading-[18px] text-lp-ink">
              Title <span className="text-lp-danger">*</span>
            </Label>
            <Input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Completed remote support shift"
              className="h-10 w-full"
            />
            {errors.title && <p className="text-xs text-lp-danger">{errors.title}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-[13px] font-medium leading-[18px] text-lp-ink">
              Work type <span className="text-lp-danger">*</span>
            </Label>
            <Select value={workType} onValueChange={setWorkType}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select work type" />
              </SelectTrigger>
              <SelectContent>
                {WORK_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.workType && <p className="text-xs text-lp-danger">{errors.workType}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-[13px] font-medium leading-[18px] text-lp-ink">
              Work date <span className="text-lp-danger">*</span>
            </Label>
            <Input
              type="date"
              value={workDate}
              onChange={(event) => setWorkDate(event.target.value)}
              className="h-10 w-full"
            />
            {errors.workDate && <p className="text-xs text-lp-danger">{errors.workDate}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-[13px] font-medium leading-[18px] text-lp-ink">
              Working hours <span className="text-lp-danger">*</span>
            </Label>
            <Select value={workingHours} onValueChange={setWorkingHours}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select working hours" />
              </SelectTrigger>
              <SelectContent>
                {WORKING_HOURS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.workingHours && <p className="text-xs text-lp-danger">{errors.workingHours}</p>}
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label className="text-[13px] font-medium leading-[18px] text-lp-ink">
              Evidence files <span className="text-lp-danger">*</span>
            </Label>
            <Input
              type="file"
              multiple
              onChange={(event) => setFiles(Array.from(event.target.files || []))}
              className="w-full file:mr-3 file:rounded-md file:border-0 file:bg-lp-sunken file:px-2.5 file:py-1 file:text-[13px] file:font-medium file:text-lp-ink"
            />
            {errors.files && <p className="text-xs text-lp-danger">{errors.files}</p>}
            {files.length > 0 && (
              <p className="text-xs text-lp-ink-subtle">
                {files.length} file{files.length === 1 ? "" : "s"} selected
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 text-[13px] font-semibold text-lp-ink">
          <IconTile tone="amber" icon={Paperclip} size="sm" />
          What you did
        </div>
        <div className="flex flex-col gap-1.5 rounded-xl border border-lp-border bg-lp-canvas p-4">
          <Label className="text-[13px] font-medium leading-[18px] text-lp-ink">
            Description <span className="text-lp-danger">*</span>
          </Label>
          <Textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe the completed work and reference the attached evidence."
            rows={5}
            className="resize-none"
          />
          {errors.description && <p className="text-xs text-lp-danger">{errors.description}</p>}
        </div>

        <div className="sticky bottom-0 -mx-4 mt-1 flex flex-col-reverse gap-2 border-t border-lp-border bg-lp-canvas px-4 py-4 sm:flex-row sm:items-center sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={submitting}
            className="h-10 w-full bg-lp-surface sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={submitting}
            className="h-10 w-full px-4 font-semibold sm:w-auto"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            Submit proof
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ProofOfWorkModal;
