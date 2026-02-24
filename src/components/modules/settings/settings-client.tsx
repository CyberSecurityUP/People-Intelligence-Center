"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Settings,
  Shield,
  Mail,
  MessageSquare,
  Webhook,
  Bell,
  Database,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  Trash2,
  Plus,
  Copy,
  Download,
} from "lucide-react";
import { EmployeeForm } from "@/components/forms/employee-form";
import {
  saveIntegrationConfig,
  testIntegration,
  toggleIntegration,
  createWebhookEndpoint,
  deleteWebhookEndpoint,
} from "@/actions/integrations";
import {
  exportEmployees,
  exportSurveys,
  exportReviews,
  exportTraining,
  exportWellbeing,
  exportOKRs,
} from "@/actions/export";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { WEBHOOK_EVENTS, NOTIFICATION_EVENTS } from "@/lib/schemas/integration";

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: Date;
  employee: {
    firstName: string;
    lastName: string;
    jobTitle: string;
    department?: { name: string } | null;
  } | null;
}

interface IntegrationData {
  id: string;
  type: string;
  enabled: boolean;
  config: string;
  status: string;
  lastTestedAt: string | null;
}

interface WebhookData {
  id: string;
  name: string;
  url: string;
  secret: string;
  events: string;
  enabled: boolean;
  lastCalledAt: string | null;
}

const ROLE_COLORS: Record<string, string> = {
  ADMIN: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  HR_MANAGER: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  TEAM_LEADER: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  EMPLOYEE: "bg-gray-100 text-gray-800 dark:bg-gray-800/30 dark:text-gray-400",
};

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Admin",
  HR_MANAGER: "HR Manager",
  TEAM_LEADER: "Team Leader",
  EMPLOYEE: "Employee",
};

interface SettingsData {
  users: User[];
  departments: { id: string; name: string }[];
  teams: { id: string; name: string }[];
  managers: { id: string; name: string }[];
  integrations: IntegrationData[];
  webhooks: WebhookData[];
}

function StatusBadge({ status }: { status: string }) {
  if (status === "CONNECTED") {
    return (
      <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
        <CheckCircle2 className="h-3 w-3 mr-1" /> Connected
      </Badge>
    );
  }
  if (status === "ERROR") {
    return (
      <Badge variant="secondary" className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
        <XCircle className="h-3 w-3 mr-1" /> Error
      </Badge>
    );
  }
  return (
    <Badge variant="secondary" className="bg-gray-100 text-gray-800 dark:bg-gray-800/30 dark:text-gray-400">
      <AlertCircle className="h-3 w-3 mr-1" /> Disconnected
    </Badge>
  );
}

// ============================================================
// Tab: General
// ============================================================
function GeneralTab({ t }: { t: ReturnType<typeof useTranslations> }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          {t("general")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 text-sm text-muted-foreground">
          <div className="flex items-center justify-between py-2 border-b">
            <span>{t("platformVersion")}</span>
            <span className="font-mono">1.0.0</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b">
            <span>{t("database")}</span>
            <span className="font-mono">SQLite</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b">
            <span>{t("language")}</span>
            <span className="font-mono">EN / PT</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b">
            <span>{t("theme")}</span>
            <span className="font-mono">System / Light / Dark</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span>{t("timezone")}</span>
            <span className="font-mono">UTC</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================
// Tab: User Management
// ============================================================
function UsersTab({
  data,
  role,
  t,
  tc,
}: {
  data: SettingsData;
  role: string;
  t: ReturnType<typeof useTranslations>;
  tc: ReturnType<typeof useTranslations>;
}) {
  return (
    <div className="space-y-4">
      {role === "ADMIN" && (
        <div className="flex justify-end">
          <EmployeeForm
            departments={data.departments}
            teams={data.teams}
            managers={data.managers}
          />
        </div>
      )}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            {t("users")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{tc("name")}</TableHead>
                <TableHead>{tc("email")}</TableHead>
                <TableHead>{tc("role")}</TableHead>
                <TableHead>{tc("status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.users.map((user) => {
                const initials = user.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase();
                return (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {initials}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{user.name}</p>
                          {user.employee && (
                            <p className="text-xs text-muted-foreground">
                              {user.employee.jobTitle}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {user.email}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={ROLE_COLORS[user.role]}
                      >
                        {ROLE_LABELS[user.role] || user.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                      >
                        {tc("active")}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================
// Tab: Integrations
// ============================================================
function IntegrationsTab({
  integrations,
  t,
}: {
  integrations: IntegrationData[];
  t: ReturnType<typeof useTranslations>;
}) {
  const router = useRouter();
  const emailConfig = integrations.find((i) => i.type === "EMAIL");
  const slackConfig = integrations.find((i) => i.type === "SLACK");
  const teamsConfig = integrations.find((i) => i.type === "TEAMS");

  return (
    <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
      <EmailCard config={emailConfig} t={t} router={router} />
      <SlackCard config={slackConfig} t={t} router={router} />
      <TeamsCard config={teamsConfig} t={t} router={router} />
    </div>
  );
}

function EmailCard({
  config,
  t,
  router,
}: {
  config?: IntegrationData;
  t: ReturnType<typeof useTranslations>;
  router: ReturnType<typeof useRouter>;
}) {
  const parsed = config ? JSON.parse(config.config) : {};
  const [host, setHost] = useState(parsed.host || "");
  const [port, setPort] = useState(parsed.port?.toString() || "587");
  const [secure, setSecure] = useState(parsed.secure ?? true);
  const [user, setUser] = useState(parsed.user || "");
  const [pass, setPass] = useState(parsed.pass || "");
  const [from, setFrom] = useState(parsed.from || "");
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  async function handleSave() {
    setSaving(true);
    const result = await saveIntegrationConfig("EMAIL", {
      host,
      port: parseInt(port),
      secure,
      user,
      pass,
      from,
    }, true);
    setSaving(false);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(t("configSaved"));
      router.refresh();
    }
  }

  async function handleTest() {
    setTesting(true);
    const result = await testIntegration("EMAIL");
    setTesting(false);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(t("testSuccess"));
      router.refresh();
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <Mail className="h-5 w-5" />
            {t("emailSmtp")}
          </CardTitle>
          {config && <StatusBadge status={config.status} />}
        </div>
        <CardDescription>{t("emailDescription")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs">{t("smtpHost")}</Label>
            <Input value={host} onChange={(e) => setHost(e.target.value)} placeholder="smtp.example.com" className="h-8 text-sm" />
          </div>
          <div>
            <Label className="text-xs">{t("smtpPort")}</Label>
            <Input value={port} onChange={(e) => setPort(e.target.value)} placeholder="587" className="h-8 text-sm" />
          </div>
        </div>
        <div>
          <Label className="text-xs">{t("smtpUser")}</Label>
          <Input value={user} onChange={(e) => setUser(e.target.value)} className="h-8 text-sm" />
        </div>
        <div>
          <Label className="text-xs">{t("smtpPassword")}</Label>
          <Input value={pass} onChange={(e) => setPass(e.target.value)} type="password" className="h-8 text-sm" />
        </div>
        <div>
          <Label className="text-xs">{t("fromEmail")}</Label>
          <Input value={from} onChange={(e) => setFrom(e.target.value)} placeholder="noreply@example.com" className="h-8 text-sm" />
        </div>
        <div className="flex items-center gap-2">
          <Checkbox checked={secure} onCheckedChange={(v) => setSecure(!!v)} id="secure" />
          <Label htmlFor="secure" className="text-xs">TLS/SSL</Label>
        </div>
        <div className="flex gap-2 pt-2">
          <Button size="sm" onClick={handleSave} disabled={saving}>
            {saving && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
            {t("saveConfig")}
          </Button>
          <Button size="sm" variant="outline" onClick={handleTest} disabled={testing || !config}>
            {testing && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
            {t("testConnection")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function SlackCard({
  config,
  t,
  router,
}: {
  config?: IntegrationData;
  t: ReturnType<typeof useTranslations>;
  router: ReturnType<typeof useRouter>;
}) {
  const parsed = config ? JSON.parse(config.config) : {};
  const [webhookUrl, setWebhookUrl] = useState(parsed.webhookUrl || "");
  const [channel, setChannel] = useState(parsed.channel || "");
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  async function handleSave() {
    setSaving(true);
    const result = await saveIntegrationConfig("SLACK", {
      webhookUrl,
      channel: channel || undefined,
    }, true);
    setSaving(false);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(t("configSaved"));
      router.refresh();
    }
  }

  async function handleTest() {
    setTesting(true);
    const result = await testIntegration("SLACK");
    setTesting(false);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(t("testSuccess"));
      router.refresh();
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <MessageSquare className="h-5 w-5" />
            Slack
          </CardTitle>
          {config && <StatusBadge status={config.status} />}
        </div>
        <CardDescription>{t("slackDescription")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <Label className="text-xs">{t("webhookUrl")}</Label>
          <Input value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} placeholder="https://hooks.slack.com/services/..." className="h-8 text-sm" />
        </div>
        <div>
          <Label className="text-xs">{t("channel")} ({t("optionalField")})</Label>
          <Input value={channel} onChange={(e) => setChannel(e.target.value)} placeholder="#general" className="h-8 text-sm" />
        </div>
        <div className="flex gap-2 pt-2">
          <Button size="sm" onClick={handleSave} disabled={saving}>
            {saving && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
            {t("saveConfig")}
          </Button>
          <Button size="sm" variant="outline" onClick={handleTest} disabled={testing || !config}>
            {testing && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
            {t("testConnection")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function TeamsCard({
  config,
  t,
  router,
}: {
  config?: IntegrationData;
  t: ReturnType<typeof useTranslations>;
  router: ReturnType<typeof useRouter>;
}) {
  const parsed = config ? JSON.parse(config.config) : {};
  const [webhookUrl, setWebhookUrl] = useState(parsed.webhookUrl || "");
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  async function handleSave() {
    setSaving(true);
    const result = await saveIntegrationConfig("TEAMS", {
      webhookUrl,
    }, true);
    setSaving(false);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(t("configSaved"));
      router.refresh();
    }
  }

  async function handleTest() {
    setTesting(true);
    const result = await testIntegration("TEAMS");
    setTesting(false);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(t("testSuccess"));
      router.refresh();
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <MessageSquare className="h-5 w-5" />
            Microsoft Teams
          </CardTitle>
          {config && <StatusBadge status={config.status} />}
        </div>
        <CardDescription>{t("teamsDescription")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <Label className="text-xs">{t("webhookUrl")}</Label>
          <Input value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} placeholder="https://outlook.office.com/webhook/..." className="h-8 text-sm" />
        </div>
        <div className="flex gap-2 pt-2">
          <Button size="sm" onClick={handleSave} disabled={saving}>
            {saving && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
            {t("saveConfig")}
          </Button>
          <Button size="sm" variant="outline" onClick={handleTest} disabled={testing || !config}>
            {testing && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
            {t("testConnection")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================
// Tab: Notifications
// ============================================================
function NotificationsTab({ t }: { t: ReturnType<typeof useTranslations> }) {
  const events = NOTIFICATION_EVENTS;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          {t("notificationRules")}
        </CardTitle>
        <CardDescription>{t("notificationDescription")}</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("event")}</TableHead>
              <TableHead className="text-center">Email</TableHead>
              <TableHead className="text-center">Slack</TableHead>
              <TableHead className="text-center">Teams</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {events.map((event) => (
              <TableRow key={event}>
                <TableCell className="font-medium text-sm">
                  {t(`events.${event}`)}
                </TableCell>
                <TableCell className="text-center">
                  <Checkbox defaultChecked />
                </TableCell>
                <TableCell className="text-center">
                  <Checkbox defaultChecked={event === "burnout_alert" || event === "feedback_received"} />
                </TableCell>
                <TableCell className="text-center">
                  <Checkbox />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

// ============================================================
// Tab: Webhooks
// ============================================================
function WebhooksTab({
  webhooks,
  t,
  tc,
}: {
  webhooks: WebhookData[];
  t: ReturnType<typeof useTranslations>;
  tc: ReturnType<typeof useTranslations>;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  async function handleCreate() {
    setSaving(true);
    const result = await createWebhookEndpoint({
      name,
      url,
      events: selectedEvents,
      enabled: true,
    });
    setSaving(false);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(t("webhookCreated"));
      setOpen(false);
      setName("");
      setUrl("");
      setSelectedEvents([]);
      router.refresh();
    }
  }

  async function handleDelete(id: string) {
    const result = await deleteWebhookEndpoint(id);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(t("webhookDeleted"));
      router.refresh();
    }
  }

  function toggleEvent(event: string) {
    setSelectedEvents((prev) =>
      prev.includes(event) ? prev.filter((e) => e !== event) : [...prev, event]
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-1" />
              {t("addWebhook")}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("addWebhook")}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div>
                <Label>{tc("name")}</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("webhookNamePlaceholder")} />
              </div>
              <div>
                <Label>URL</Label>
                <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/webhook" />
              </div>
              <div>
                <Label>{t("subscribedEvents")}</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {WEBHOOK_EVENTS.map((event) => (
                    <div key={event} className="flex items-center gap-2">
                      <Checkbox
                        checked={selectedEvents.includes(event)}
                        onCheckedChange={() => toggleEvent(event)}
                        id={`event-${event}`}
                      />
                      <Label htmlFor={`event-${event}`} className="text-xs font-normal">
                        {event}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
              <Button onClick={handleCreate} disabled={saving || !name || !url || selectedEvents.length === 0} className="w-full">
                {saving && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}
                {tc("create")}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Webhook className="h-5 w-5" />
            {t("outboundWebhooks")}
          </CardTitle>
          <CardDescription>{t("webhookDescription")}</CardDescription>
        </CardHeader>
        <CardContent>
          {webhooks.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">{t("noWebhooks")}</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{tc("name")}</TableHead>
                  <TableHead>URL</TableHead>
                  <TableHead>{t("events")}</TableHead>
                  <TableHead>{tc("status")}</TableHead>
                  <TableHead>{tc("actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {webhooks.map((wh) => {
                  const events: string[] = JSON.parse(wh.events);
                  return (
                    <TableRow key={wh.id}>
                      <TableCell className="font-medium">{wh.name}</TableCell>
                      <TableCell className="font-mono text-xs max-w-[200px] truncate">
                        {wh.url}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {events.map((e) => (
                            <Badge key={e} variant="secondary" className="text-xs">
                              {e}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={wh.enabled
                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                          : "bg-gray-100 text-gray-800 dark:bg-gray-800/30 dark:text-gray-400"
                        }>
                          {wh.enabled ? tc("active") : tc("inactive")}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              navigator.clipboard.writeText(wh.secret);
                              toast.success(t("secretCopied"));
                            }}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(wh.id)}
                          >
                            <Trash2 className="h-3 w-3 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================
// Tab: Data Management
// ============================================================
function DataTab({ t }: { t: ReturnType<typeof useTranslations> }) {
  const router = useRouter();
  const [importing, setImporting] = useState(false);

  const exportModules = [
    { key: "employees", label: "Employees", fn: exportEmployees },
    { key: "surveys", label: "Surveys", fn: exportSurveys },
    { key: "reviews", label: "Reviews", fn: exportReviews },
    { key: "training", label: "Training", fn: exportTraining },
    { key: "wellbeing", label: "Wellbeing", fn: exportWellbeing },
    { key: "okrs", label: "OKRs", fn: exportOKRs },
  ];

  async function handleExport(label: string, fn: () => Promise<string>) {
    try {
      const csv = await fn();
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${label.toLowerCase()}-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`${label} exported!`);
    } catch {
      toast.error("Export failed");
    }
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/import/employees", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(`Imported: ${result.created} created, ${result.skipped} skipped`);
        router.refresh();
      }
    } catch {
      toast.error("Import failed");
    }
    setImporting(false);
    e.target.value = "";
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Download className="h-5 w-5" />
            {t("exportData")}
          </CardTitle>
          <CardDescription>{t("exportDescription")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {exportModules.map((mod) => (
            <div key={mod.key} className="flex items-center justify-between py-1.5 border-b last:border-0">
              <span className="text-sm">{mod.label}</span>
              <Button variant="outline" size="sm" onClick={() => handleExport(mod.label, mod.fn)}>
                <Download className="h-3 w-3 mr-1" />
                CSV
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Database className="h-5 w-5" />
            {t("importData")}
          </CardTitle>
          <CardDescription>{t("importDescription")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="border-2 border-dashed rounded-lg p-6 text-center">
            <Database className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground mb-3">
              {t("dragAndDrop")}
            </p>
            <label>
              <input
                type="file"
                accept=".csv"
                className="hidden"
                onChange={handleImport}
                disabled={importing}
              />
              <Button variant="outline" size="sm" asChild disabled={importing}>
                <span>
                  {importing && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
                  {t("selectFile")}
                </span>
              </Button>
            </label>
          </div>
          <p className="text-xs text-muted-foreground">
            {t("supportedFormats")}: CSV
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================
// Main Settings Client
// ============================================================
export function SettingsClient({ data, role }: { data: SettingsData; role: string }) {
  const t = useTranslations("settings");
  const tc = useTranslations("common");

  return (
    <div>
      <PageHeader title={t("title")} subtitle={t("subtitle")} />

      <Tabs defaultValue="general" className="mt-4">
        <TabsList className="w-full justify-start">
          <TabsTrigger value="general">
            <Settings className="h-4 w-4 mr-1.5" />
            {t("general")}
          </TabsTrigger>
          <TabsTrigger value="users">
            <Shield className="h-4 w-4 mr-1.5" />
            {t("users")}
          </TabsTrigger>
          <TabsTrigger value="integrations">
            <Mail className="h-4 w-4 mr-1.5" />
            {t("integrations")}
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="h-4 w-4 mr-1.5" />
            {t("notifications")}
          </TabsTrigger>
          <TabsTrigger value="webhooks">
            <Webhook className="h-4 w-4 mr-1.5" />
            Webhooks
          </TabsTrigger>
          <TabsTrigger value="data">
            <Database className="h-4 w-4 mr-1.5" />
            {t("dataManagement")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-6">
          <GeneralTab t={t} />
        </TabsContent>

        <TabsContent value="users" className="mt-6">
          <UsersTab data={data} role={role} t={t} tc={tc} />
        </TabsContent>

        <TabsContent value="integrations" className="mt-6">
          <IntegrationsTab integrations={data.integrations} t={t} />
        </TabsContent>

        <TabsContent value="notifications" className="mt-6">
          <NotificationsTab t={t} />
        </TabsContent>

        <TabsContent value="webhooks" className="mt-6">
          <WebhooksTab webhooks={data.webhooks} t={t} tc={tc} />
        </TabsContent>

        <TabsContent value="data" className="mt-6">
          <DataTab t={t} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
