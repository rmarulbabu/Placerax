import { useNavigate } from "react-router-dom";
import { Check, LogOut, Monitor, Moon, Sun } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Theme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { useThemeStore } from "@/store/themeStore";

const THEMES: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);
  const navigate = useNavigate();

  if (!user) return null;

  const onLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <>
      <PageHeader title="Settings" description="Account and appearance preferences." />

      <div className="grid max-w-3xl gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-white/[0.05]">
            <div className="flex items-center justify-between gap-4 py-2 text-sm">
              <span className="text-muted-foreground">Name</span>
              <span className="font-medium">{user.full_name}</span>
            </div>
            <div className="flex items-center justify-between gap-4 py-2 text-sm">
              <span className="text-muted-foreground">Email</span>
              <span className="font-medium">{user.email}</span>
            </div>
            <div className="flex items-center justify-between gap-4 py-2 text-sm">
              <span className="text-muted-foreground">Role</span>
              <Badge variant="muted" className="capitalize">
                {user.role}
              </Badge>
            </div>
            <div className="flex items-center justify-between gap-4 py-2 text-sm">
              <span className="text-muted-foreground">Status</span>
              <Badge variant={user.status === "active" ? "success" : "muted"} className="capitalize">
                {user.status}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {THEMES.map(({ value, label, icon: Icon }) => (
                <Button
                  key={value}
                  variant={theme === value ? "default" : "secondary"}
                  onClick={() => setTheme(value)}
                  className={cn(theme === value && "ring-2 ring-primary/40")}
                >
                  <Icon className="size-4" /> {label}
                  {theme === value && <Check className="size-4" />}
                </Button>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Applies immediately and is remembered on this device.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Session</CardTitle>
          </CardHeader>
          <CardContent>
            <Button variant="secondary" onClick={onLogout} className="text-danger hover:text-danger">
              <LogOut className="size-4" /> Sign out
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
