import { Link } from "react-router-dom";
import { BadgeCheck, Building2, GraduationCap, Link2, MapPin } from "lucide-react";
import { useRecruiterProfile, useStudentProfile } from "@/api/hooks";
import { PageHeader } from "@/components/common/PageHeader";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { initials } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";

/* eslint-disable @typescript-eslint/no-explicit-any */

function Row({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const student = useStudentProfile(user?.role === "student");
  const recruiter = useRecruiterProfile(user?.role === "recruiter");

  if (!user) return null;

  const profile: any =
    user.role === "student" ? student.data : user.role === "recruiter" ? recruiter.data : null;
  const profileLoading =
    (user.role === "student" && student.isLoading) ||
    (user.role === "recruiter" && recruiter.isLoading);
  const profileMissing =
    (user.role === "student" && (student.isError || !student.data)) ||
    (user.role === "recruiter" && (recruiter.isError || !recruiter.data));

  return (
    <>
      <PageHeader title="Profile" description="Your account and workspace profile." />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Account */}
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Avatar className="size-14">
                {user.avatar_url && <AvatarImage src={user.avatar_url} alt={user.full_name} />}
                <AvatarFallback className="text-lg">{initials(user.full_name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate font-display text-lg font-semibold">{user.full_name}</p>
                <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <Badge variant="muted" className="capitalize">
                    {user.role}
                  </Badge>
                  <Badge variant={user.status === "active" ? "success" : "muted"} className="capitalize">
                    {user.status}
                  </Badge>
                  {user.email_verified && (
                    <Badge variant="accent" className="gap-1">
                      <BadgeCheck className="size-3" /> Email verified
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            <div className="mt-4 divide-y divide-white/[0.05]">
              <Row label="Onboarding" value={user.onboarding_completed ? "Completed" : "Not completed"} />
              {user.company_id && <Row label="Company ID" value={user.company_id} />}
            </div>
          </CardContent>
        </Card>

        {/* Role profile */}
        {user.role !== "admin" && (
          <Card>
            <CardHeader>
              <CardTitle className="capitalize">{user.role} profile</CardTitle>
            </CardHeader>
            <CardContent>
              {profileLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-5 w-1/2" />
                  <Skeleton className="h-5 w-3/5" />
                </div>
              ) : profileMissing || !profile ? (
                <div className="space-y-3 text-sm text-muted-foreground">
                  <p>No {user.role} profile found yet for this account.</p>
                  {user.role === "student" && (
                    <Button size="sm" asChild>
                      <Link to="/onboarding">Complete onboarding</Link>
                    </Button>
                  )}
                </div>
              ) : user.role === "student" ? (
                <div className="space-y-4">
                  {profile.headline && <p className="text-sm font-medium">{profile.headline}</p>}
                  <div className="divide-y divide-white/[0.05]">
                    <Row label="Location" value={profile.location} />
                    <Row label="Phone" value={profile.phone} />
                    <Row
                      label="Profile strength"
                      value={
                        typeof profile.profile_strength === "number"
                          ? `${profile.profile_strength}%`
                          : null
                      }
                    />
                    <Row
                      label="Placement readiness"
                      value={
                        typeof profile.placement_readiness === "number"
                          ? `${profile.placement_readiness}%`
                          : null
                      }
                    />
                  </div>

                  {!!profile.skills?.length && (
                    <div>
                      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Skills
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {profile.skills.map((s: string) => (
                          <Badge key={s} variant="muted" className="capitalize">
                            {s}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {!!profile.education?.length && (
                    <div>
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        <GraduationCap className="size-3.5" /> Education
                      </p>
                      <ul className="space-y-2 text-sm">
                        {profile.education.map((e: any, i: number) => (
                          <li key={i}>
                            <span className="font-medium">{e.institution}</span>
                            <span className="text-muted-foreground">
                              {" — "}
                              {[e.degree, e.field].filter(Boolean).join(", ")}
                              {e.end ? ` (${e.end})` : ""}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {!!profile.experience?.length && (
                    <div>
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        <Building2 className="size-3.5" /> Experience
                      </p>
                      <ul className="space-y-2 text-sm">
                        {profile.experience.map((e: any, i: number) => (
                          <li key={i}>
                            <span className="font-medium">{e.title}</span>
                            <span className="text-muted-foreground"> at {e.company}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {profile.links && Object.keys(profile.links).length > 0 && (
                    <div className="space-y-1.5">
                      {Object.entries(profile.links as Record<string, string>).map(([k, v]) => (
                        <a
                          key={k}
                          href={v}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1.5 text-sm text-primary hover:underline"
                        >
                          <Link2 className="size-3.5" /> <span className="capitalize">{k}</span>
                        </a>
                      ))}
                    </div>
                  )}

                  {!!profile.preferences?.locations?.length && (
                    <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <MapPin className="size-3.5" /> Preferred:{" "}
                      {profile.preferences.locations.join(", ")}
                    </p>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-white/[0.05]">
                  <Row label="Title" value={profile.title} />
                  <Row label="Verified" value={profile.verified ? "Yes" : "No"} />
                  <Row label="Company ID" value={profile.company_id} />
                  <Row
                    label="Permissions"
                    value={profile.permissions?.length ? profile.permissions.join(", ") : null}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
