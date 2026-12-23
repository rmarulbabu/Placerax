import { useState } from "react";
import {
  Bookmark,
  BookmarkCheck,
  Briefcase,
  CalendarClock,
  MapPin,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn, formatSalary } from "@/lib/utils";
import type { Job } from "@/types";

interface JobCardProps {
  job: Job;
  index?: number;
  saved?: boolean;
  onSave?: (job: Job) => void;
  onApply?: (job: Job) => void;
  applied?: boolean;
}

function Section({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null;
  return (
    <div>
      <h4 className="mb-1.5 text-sm font-semibold">{title}</h4>
      <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function JobCard({ job, index = 0, saved, onSave, onApply, applied }: JobCardProps) {
  const [open, setOpen] = useState(false);

  const meta = (
    <>
      <span className="capitalize">{job.type.replace("_", " ")}</span>
      <span className="inline-flex items-center gap-1">
        <MapPin className="size-3.5" /> {job.location ?? job.workplace}
      </span>
      <span>{formatSalary(job.salary)}</span>
    </>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
    >
      <Card className="group p-5 transition-all hover:border-primary/30 hover:bg-surface-2/40">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="text-left font-display text-base font-semibold hover:text-primary hover:underline focus-ring"
                title="View job details"
              >
                {job.title}
              </button>
              {typeof job.match_score === "number" && (
                <Badge variant="accent" className="gap-1">
                  <Sparkles className="size-3" /> {job.match_score}% match
                </Badge>
              )}
            </div>
            {job.company_name && (
              <p className="mt-0.5 text-sm font-medium text-foreground/80">{job.company_name}</p>
            )}
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              {meta}
            </p>
          </div>
          {onSave && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onSave(job)}
              className={cn(saved && "text-primary")}
              aria-label={saved ? "Remove from saved jobs" : "Save job"}
            >
              {saved ? <BookmarkCheck className="size-[18px]" /> : <Bookmark className="size-[18px]" />}
            </Button>
          )}
        </div>

        <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{job.description}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {job.skills.slice(0, 5).map((s) => (
            <Badge key={s} variant="muted" className="capitalize">
              {s}
            </Badge>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">{job.stats?.applicants ?? 0} applicants</span>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
              Details
            </Button>
            {onApply && (
              <Button
                size="sm"
                onClick={() => onApply(job)}
                disabled={applied}
                variant={applied ? "secondary" : "default"}
              >
                {applied ? "Applied" : "One-click apply"}
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Job detail dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="pr-8">{job.title}</DialogTitle>
            <DialogDescription>
              {[job.company_name, job.location ?? job.workplace]
                .filter(Boolean)
                .join(" · ")}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-wrap gap-1.5">
            <Badge variant="muted" className="gap-1 capitalize">
              <Briefcase className="size-3" /> {job.type.replace("_", " ")}
            </Badge>
            <Badge variant="muted" className="gap-1 capitalize">
              <MapPin className="size-3" /> {job.workplace}
            </Badge>
            <Badge variant="muted" className="gap-1">
              <Wallet className="size-3" /> {formatSalary(job.salary)}
            </Badge>
            {job.experience_level && (
              <Badge variant="muted" className="capitalize">
                {job.experience_level.replace("_", " ")}
              </Badge>
            )}
            <Badge variant="muted" className="gap-1">
              <Users className="size-3" /> {job.openings} opening{job.openings === 1 ? "" : "s"}
            </Badge>
            {job.deadline && (
              <Badge variant="muted" className="gap-1">
                <CalendarClock className="size-3" /> Apply by{" "}
                {new Date(job.deadline).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </Badge>
            )}
            {typeof job.match_score === "number" && (
              <Badge variant="accent" className="gap-1">
                <Sparkles className="size-3" /> {job.match_score}% match
              </Badge>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="mb-1.5 text-sm font-semibold">About the role</h4>
              <p className="whitespace-pre-line text-sm text-muted-foreground">{job.description}</p>
            </div>
            <Section title="Responsibilities" items={job.responsibilities} />
            <Section title="Requirements" items={job.requirements} />
            {!!job.skills?.length && (
              <div>
                <h4 className="mb-1.5 text-sm font-semibold">Skills</h4>
                <div className="flex flex-wrap gap-1.5">
                  {job.skills.map((s) => (
                    <Badge key={s} variant="muted" className="capitalize">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              {job.stats?.applicants ?? 0} applicants · {job.stats?.views ?? 0} views
            </p>
          </div>

          {(onApply || onSave) && (
            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-white/[0.06] pt-4">
              {onSave && (
                <Button variant="secondary" onClick={() => onSave(job)}>
                  {saved ? (
                    <>
                      <BookmarkCheck className="size-4" /> Saved
                    </>
                  ) : (
                    <>
                      <Bookmark className="size-4" /> Save job
                    </>
                  )}
                </Button>
              )}
              {onApply && (
                <Button
                  onClick={() => onApply(job)}
                  disabled={applied}
                  variant={applied ? "secondary" : "default"}
                >
                  {applied ? "Applied" : "One-click apply"}
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
