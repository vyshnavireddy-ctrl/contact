"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Building2,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  History,
  Inbox,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Menu,
  Paperclip,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  Shield,
  ShieldAlert,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import {
  ENQUIRY_CATEGORIES,
  ENQUIRY_PRIORITIES,
  ENQUIRY_STATUSES,
} from "@/lib/constants";

type ModuleKey =
  | "overview"
  | "all"
  | "new"
  | "assignments"
  | "departments"
  | "staff"
  | "emails"
  | "attachments"
  | "analytics"
  | "export"
  | "audit"
  | "settings";

interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: string;
  departmentName?: string | null;
}

interface OverviewData {
  kpis: {
    totalEnquiries: number;
    newEnquiries: number;
    pendingEnquiries: number;
    inProgressEnquiries: number;
    resolvedEnquiries: number;
    closedEnquiries: number;
    criticalEnquiries: number;
    averageResponseMinutes: number | null;
  };
  breakdown: {
    byCategory: Array<{ category: string; count: number }>;
    byPriority: Array<{ priority: string; count: number }>;
  };
  recentEnquiries: Array<{
    id: string;
    referenceId: string;
    fullName: string;
    category: string;
    subject: string;
    status: string;
    priority: string;
    isRestricted: boolean;
    createdAt: string;
    department: { name: string };
  }>;
  canAccessRestrictedSecurity: boolean;
}

interface EnquiryRow {
  id: string;
  referenceId: string;
  fullName: string;
  email: string;
  phone: string;
  company: string | null;
  country: string;
  category: string;
  subject: string;
  budget: string;
  preferredMethod: string;
  status: string;
  priority: string;
  isRestricted: boolean;
  routedEmail: string;
  createdAt: string;
  department: { id: string; name: string; email: string; isVerified: boolean };
  assignments: Array<{
    id: string;
    staff: { id: string; name: string; email: string; role: string };
  }>;
  _count: { attachments: number; history: number; emailLogs: number };
}

interface EnquiryDetail {
  id: string;
  referenceId: string;
  fullName: string;
  email: string;
  phone: string;
  company: string | null;
  country: string;
  category: string;
  subject: string;
  budget: string;
  preferredMethod: string;
  message: string;
  status: string;
  priority: string;
  isRestricted: boolean;
  routedEmail: string;
  createdAt: string;
  updatedAt: string;
  department: { id: string; name: string; email: string; isVerified: boolean };
  attachments: Array<{
    id: string;
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    sha256: string;
    createdAt: string;
  }>;
  assignments: Array<{
    id: string;
    isActive: boolean;
    assignedAt: string;
    staff: { id: string; name: string; email: string; role: string };
  }>;
  history: Array<{
    id: string;
    actorName: string;
    action: string;
    note: string | null;
    isInternal: boolean;
    createdAt: string;
  }>;
  emailLogs: Array<{
    id: string;
    direction: string;
    recipientEmail: string;
    subject: string;
    status: string;
    errorMessage: string | null;
    createdAt: string;
  }>;
}

interface DepartmentItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  email: string;
  isVerified: boolean;
  fallbackEmail: string;
  isRestricted: boolean;
  _count: { enquiries: number; staff: number };
}

interface StaffItem {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  lastLoginAt: string | null;
  department: { id: string; name: string } | null;
  _count: { assignments: number };
}

interface LogsPayload {
  emailLogs: Array<{
    id: string;
    direction: string;
    recipientEmail: string;
    subject: string;
    status: string;
    errorMessage: string | null;
    createdAt: string;
    enquiry: { referenceId: string } | null;
  }>;
  auditLogs: Array<{
    id: string;
    actorEmail: string | null;
    action: string;
    resourceType: string;
    resourceId: string | null;
    details: string | null;
    ipAddress: string | null;
    createdAt: string;
  }>;
  attachments: Array<{
    id: string;
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    createdAt: string;
    enquiry: { id: string; referenceId: string; category: string };
  }>;
}

interface SettingsPayload {
  settings: {
    budget_options?: string[];
    expected_response_notice?: string;
    booking_url?: string;
    max_upload_size_mb?: number;
  };
  integrations: {
    smtpConfigured: boolean;
    smtpHost: string | null;
    smtpFrom: string;
    turnstileConfigured: boolean;
  };
}

const PRIORITY_STYLE: Record<string, string> = {
  LOW: "border-white/15 text-[#A5A5A5] bg-[#0A0A0A]",
  MEDIUM: "border-[#D4D8DF]/30 text-[#D4D8DF] bg-[#191919]",
  HIGH: "border-[#D90429]/50 text-[#FF1E3C] bg-[#D90429]/10",
  CRITICAL: "border-[#FF1E3C] text-[#F7F7F7] bg-[#D90429]",
};

const STATUS_STYLE: Record<string, string> = {
  PENDING: "border-[#D4D8DF]/30 text-[#D4D8DF] bg-[#191919]",
  IN_PROGRESS: "border-[#FF1E3C]/50 text-[#FF1E3C] bg-[#D90429]/15",
  RESOLVED: "border-[#10B981]/45 text-[#10B981] bg-[#10B981]/10",
  CLOSED: "border-white/10 text-[#777777] bg-[#0A0A0A]",
};

export function AdminDashboardClient() {
  const [authChecked, setAuthChecked] = useState(false);
  const [user, setUser] = useState<StaffUser | null>(null);

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Dashboard state
  const [activeModule, setActiveModule] = useState<ModuleKey>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [enquiries, setEnquiries] = useState<EnquiryRow[]>([]);
  const [enquiriesTotal, setEnquiriesTotal] = useState(0);
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [staffList, setStaffList] = useState<StaffItem[]>([]);
  const [logs, setLogs] = useState<LogsPayload | null>(null);
  const [settingsData, setSettingsData] = useState<SettingsPayload | null>(
    null
  );
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; msg: string } | null>(
    null
  );

  // Enquiry Filters
  const [filterQ, setFilterQ] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [filterPriority, setFilterPriority] = useState("ALL");
  const [filterCategory, setFilterCategory] = useState("ALL");
  const [filterDateFrom, setFilterDateFrom] = useState("");
  const [filterDateTo, setFilterDateTo] = useState("");

  // Selected Enquiry Detail Drawer
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryDetail | null>(
    null
  );
  const [detailLoading, setDetailLoading] = useState(false);
  const [editStatus, setEditStatus] = useState("");
  const [editPriority, setEditPriority] = useState("");
  const [editAssignee, setEditAssignee] = useState("");
  const [internalNote, setInternalNote] = useState("");
  const [publicUpdateNote, setPublicUpdateNote] = useState("");
  const [savingEnquiry, setSavingEnquiry] = useState(false);

  // Reply Email form
  const [replySubject, setReplySubject] = useState("");
  const [replyBody, setReplyBody] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  // New Staff form
  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffEmail, setNewStaffEmail] = useState("");
  const [newStaffPassword, setNewStaffPassword] = useState("");
  const [newStaffRole, setNewStaffRole] = useState("STAFF");
  const [newStaffDeptId, setNewStaffDeptId] = useState("");

  // Settings form
  const [budgetText, setBudgetText] = useState("");
  const [bookingUrlInput, setBookingUrlInput] = useState("");
  const [responseNoticeInput, setResponseNoticeInput] = useState("");
  const [maxUploadInput, setMaxUploadInput] = useState("10");

  const showToast = (type: "ok" | "err", msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active) setUser(data?.user ?? null);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setAuthChecked(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadModuleData = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      const [ovRes, deptRes, staffRes] = await Promise.all([
        fetch("/api/admin/overview", { cache: "no-store" }),
        fetch("/api/admin/departments", { cache: "no-store" }),
        fetch("/api/admin/staff", { cache: "no-store" }),
      ]);
      if (ovRes.ok) setOverview(await ovRes.json());
      if (deptRes.ok) {
        const d = await deptRes.json();
        setDepartments(d.departments || []);
      }
      if (staffRes.ok) {
        const s = await staffRes.json();
        setStaffList(s.staff || []);
      }

      if (
        activeModule === "all" ||
        activeModule === "new" ||
        activeModule === "assignments"
      ) {
        const params = new URLSearchParams();
        if (filterQ) params.set("q", filterQ);
        if (filterStatus !== "ALL") params.set("status", filterStatus);
        if (filterPriority !== "ALL") params.set("priority", filterPriority);
        if (filterCategory !== "ALL") params.set("category", filterCategory);
        if (filterDateFrom) params.set("dateFrom", filterDateFrom);
        if (filterDateTo) params.set("dateTo", filterDateTo);
        if (activeModule === "new") params.set("newOnly", "true");
        if (activeModule === "assignments") params.set("assignedToMe", "true");
        const enqRes = await fetch(`/api/admin/enquiries?${params.toString()}`, {
          cache: "no-store",
        });
        if (enqRes.ok) {
          const e = await enqRes.json();
          setEnquiries(e.items || []);
          setEnquiriesTotal(e.total || 0);
        }
      }

      if (
        activeModule === "emails" ||
        activeModule === "attachments" ||
        activeModule === "audit"
      ) {
        const logsRes = await fetch("/api/admin/logs", { cache: "no-store" });
        if (logsRes.ok) setLogs(await logsRes.json());
      }

      if (activeModule === "settings" || activeModule === "emails") {
        const setRes = await fetch("/api/admin/settings", {
          cache: "no-store",
        });
        if (setRes.ok) {
          const s = (await setRes.json()) as SettingsPayload;
          setSettingsData(s);
          setBudgetText((s.settings.budget_options || []).join("\n"));
          setBookingUrlInput(s.settings.booking_url || "");
          setResponseNoticeInput(s.settings.expected_response_notice || "");
          setMaxUploadInput(String(s.settings.max_upload_size_mb || 10));
        }
      }
    } finally {
      setLoadingData(false);
    }
  }, [
    user,
    activeModule,
    filterQ,
    filterStatus,
    filterPriority,
    filterCategory,
    filterDateFrom,
    filterDateTo,
  ]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    const timer = setTimeout(() => {
      if (active) void loadModuleData();
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [user, loadModuleData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Sign in failed.");
      } else {
        setUser(data.user);
        setLoginPassword("");
      }
    } catch {
      setLoginError("Network error while signing in.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    setUser(null);
    setSelectedEnquiry(null);
  };

  const openEnquiryDetail = async (id: string) => {
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        const enq = data.enquiry as EnquiryDetail;
        setSelectedEnquiry(enq);
        setEditStatus(enq.status);
        setEditPriority(enq.priority);
        const activeAssign = enq.assignments.find((a) => a.isActive);
        setEditAssignee(activeAssign?.staff.id || "");
        setInternalNote("");
        setPublicUpdateNote("");
        setReplySubject(`Re: ${enq.subject}`);
        setReplyBody("");
      } else {
        const err = await res.json();
        showToast("err", err.error || "Unable to open enquiry.");
      }
    } finally {
      setDetailLoading(false);
    }
  };

  const saveEnquiryChanges = async () => {
    if (!selectedEnquiry) return;
    setSavingEnquiry(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${selectedEnquiry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus,
          priority: editPriority,
          assignedStaffId: editAssignee || null,
          internalNote: internalNote.trim() || undefined,
          publicUpdateNote: publicUpdateNote.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("err", data.error || "Failed to update enquiry.");
      } else {
        showToast("ok", `Enquiry ${selectedEnquiry.referenceId} updated.`);
        await openEnquiryDetail(selectedEnquiry.id);
        await loadModuleData();
      }
    } finally {
      setSavingEnquiry(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnquiry) return;
    setSendingReply(true);
    try {
      const res = await fetch(
        `/api/admin/enquiries/${selectedEnquiry.id}/reply`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subject: replySubject, message: replyBody }),
        }
      );
      const data = await res.json();
      if (data.deliveryStatus === "SENT") {
        showToast("ok", "Reply email sent and logged.");
      } else if (data.deliveryStatus === "SKIPPED_UNCONFIGURED") {
        showToast(
          "err",
          "SMTP not configured: Reply was logged without simulating email delivery."
        );
      } else {
        showToast("err", data.error || "Email reply failed.");
      }
      setReplyBody("");
      await openEnquiryDetail(selectedEnquiry.id);
    } finally {
      setSendingReply(false);
    }
  };

  const toggleDepartmentVerified = async (dept: DepartmentItem) => {
    const res = await fetch("/api/admin/departments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: dept.id, isVerified: !dept.isVerified }),
    });
    if (res.ok) {
      showToast(
        "ok",
        `${dept.name} marked ${!dept.isVerified ? "VERIFIED" : "PROPOSED (FALLBACK)"}.`
      );
      await loadModuleData();
    } else {
      const err = await res.json();
      showToast("err", err.error || "Failed to update department.");
    }
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newStaffName,
        email: newStaffEmail,
        password: newStaffPassword,
        role: newStaffRole,
        departmentId: newStaffDeptId || null,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast("ok", `Staff account created for ${data.member.email}`);
      setNewStaffName("");
      setNewStaffEmail("");
      setNewStaffPassword("");
      await loadModuleData();
    } else {
      showToast("err", data.error || "Failed to create staff member.");
    }
  };

  const toggleStaffActive = async (member: StaffItem) => {
    const res = await fetch("/api/admin/staff", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: member.id, isActive: !member.isActive }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast("ok", `${member.name} status updated.`);
      await loadModuleData();
    } else {
      showToast("err", data.error || "Update failed.");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const budgetOptions = budgetText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        budgetOptions,
        bookingUrl: bookingUrlInput.trim(),
        expectedResponseNotice: responseNoticeInput.trim(),
        maxUploadSizeMb: Number(maxUploadInput) || 10,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast("ok", "Platform settings saved.");
      await loadModuleData();
    } else {
      showToast("err", data.error || "Unable to save settings.");
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-[#FF1E3C] animate-spin" />
      </div>
    );
  }

  // Unauthenticated Gate
  if (!user) {
    return (
      <div className="min-h-screen bg-[#050505] bg-tech-grid flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-[#111111] border border-white/15 overflow-hidden shadow-2xl">
          <div className="h-[3px] w-full brand-gradient-line" />
          <div className="p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-xl bg-[#63000F]/30 border border-[#FF1E3C]/50 flex items-center justify-center text-[#FF1E3C] mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <p className="font-mono-tech text-[11px] tracking-[0.22em] text-[#FF1E3C] uppercase pt-2">
                CODEXA AGENCY // RESTRICTED PORTAL
              </p>
              <h1 className="font-display text-xl font-bold text-[#F7F7F7]">
                Staff &amp; Admin Sign In
              </h1>
              <p className="text-xs text-[#A5A5A5]">
                Authorized personnel only. All login attempts and operations are
                audit-logged.
              </p>
            </div>

            {loginError && (
              <div
                role="alert"
                className="rounded-lg bg-[#63000F]/30 border border-[#FF1E3C]/50 p-3 text-xs text-[#F7F7F7] flex items-center gap-2"
              >
                <AlertTriangle className="w-4 h-4 text-[#FF1E3C] shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-mono-tech uppercase text-[#D4D8DF] mb-1.5"
                >
                  Staff Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@codxa-agency.online"
                  className="w-full px-4 py-3 rounded-lg bg-[#0A0A0A] border border-white/15 focus:border-[#FF1E3C] focus:outline-none text-sm text-[#F7F7F7]"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-mono-tech uppercase text-[#D4D8DF] mb-1.5"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-4 py-3 rounded-lg bg-[#0A0A0A] border border-white/15 focus:border-[#FF1E3C] focus:outline-none text-sm text-[#F7F7F7]"
                />
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full py-3 rounded-lg bg-[#D90429] hover:bg-[#FF1E3C] disabled:opacity-60 text-[#F7F7F7] font-display text-xs font-bold tracking-[0.16em] uppercase transition-colors cursor-pointer"
              >
                {loginLoading ? "AUTHENTICATING..." : "SIGN IN TO DASHBOARD"}
              </button>
            </form>

            <div className="pt-4 border-t border-white/10 text-center">
              <Link
                href="/"
                className="font-mono-tech text-xs text-[#A5A5A5] hover:text-[#FF1E3C]"
              >
                Return to Public Contact Platform
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const navModules: Array<{
    key: ModuleKey;
    label: string;
    icon: React.ReactNode;
  }> = [
    { key: "overview", label: "Overview", icon: <Activity className="w-4 h-4" /> },
    { key: "all", label: "All Enquiries", icon: <Inbox className="w-4 h-4" /> },
    { key: "new", label: "New Enquiries", icon: <ClipboardList className="w-4 h-4" /> },
    { key: "assignments", label: "Assignments", icon: <UserCheck className="w-4 h-4" /> },
    { key: "departments", label: "Departments", icon: <Building2 className="w-4 h-4" /> },
    { key: "staff", label: "Staff Management", icon: <Users className="w-4 h-4" /> },
    { key: "emails", label: "Email Management", icon: <Mail className="w-4 h-4" /> },
    { key: "attachments", label: "Attachments", icon: <Paperclip className="w-4 h-4" /> },
    { key: "analytics", label: "Analytics", icon: <BarChart3 className="w-4 h-4" /> },
    { key: "export", label: "Export Reports", icon: <Download className="w-4 h-4" /> },
    { key: "audit", label: "Audit Logs", icon: <History className="w-4 h-4" /> },
    { key: "settings", label: "Settings", icon: <Settings className="w-4 h-4" /> },
  ];

  const isAdminRole = user.role === "SUPER_ADMIN" || user.role === "ADMIN";

  return (
    <div className="min-h-screen bg-[#050505] text-[#F7F7F7] flex">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl border text-xs font-mono-tech shadow-2xl flex items-center gap-2 ${
            toast.type === "ok"
              ? "bg-[#0A0A0A] border-[#10B981]/50 text-[#10B981]"
              : "bg-[#63000F]/90 border-[#FF1E3C] text-[#F7F7F7]"
          }`}
        >
          {toast.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            <AlertTriangle className="w-4 h-4" />
          )}
          {toast.msg}
        </div>
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#0A0A0A] border-r border-white/10 flex flex-col transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <p className="font-display text-sm font-bold tracking-wider">
              CODEXA <span className="text-[#FF1E3C]">ADMIN</span>
            </p>
            <p className="font-mono-tech text-[10px] text-[#777777] mt-0.5">
              CONTACT MANAGEMENT SYSTEM
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-[#A5A5A5]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navModules.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => {
                setActiveModule(m.key);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                activeModule === m.key
                  ? "bg-[#D90429]/20 border border-[#FF1E3C]/40 text-[#F7F7F7]"
                  : "text-[#A5A5A5] hover:bg-[#191919] hover:text-[#F7F7F7]"
              }`}
            >
              <span className={activeModule === m.key ? "text-[#FF1E3C]" : ""}>
                {m.icon}
              </span>
              {m.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="rounded-lg bg-[#111111] border border-white/10 p-3">
            <p className="text-xs font-semibold truncate">{user.name}</p>
            <p className="font-mono-tech text-[10px] text-[#A5A5A5] truncate">
              {user.email}
            </p>
            <span className="inline-block mt-1.5 font-mono-tech text-[10px] px-2 py-0.5 rounded bg-[#D90429]/15 border border-[#FF1E3C]/30 text-[#FF1E3C]">
              {user.role}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-[#191919] hover:bg-[#63000F]/40 border border-white/10 text-xs font-mono-tech text-[#D4D8DF] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-6 border-b border-white/10 bg-[#070707] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md bg-[#111111] border border-white/10"
              aria-label="Open admin navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="font-display text-sm sm:text-base font-bold uppercase tracking-wider">
              {navModules.find((m) => m.key === activeModule)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadModuleData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#111111] hover:bg-[#191919] border border-white/10 font-mono-tech text-xs text-[#D4D8DF] cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loadingData ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            <Link
              href="/"
              className="px-3 py-1.5 rounded bg-[#111111] hover:bg-[#191919] border border-white/10 font-mono-tech text-xs text-[#A5A5A5]"
            >
              Public Site
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto space-y-6">
          {/* OVERVIEW */}
          {activeModule === "overview" && overview && (
            <div className="space-y-6">
              {!overview.canAccessRestrictedSecurity && (
                <div className="rounded-xl bg-[#111111] border border-white/10 p-3.5 text-xs text-[#A5A5A5] flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#D4D8DF]" />
                  Restricted Security Vulnerability Reports are hidden for your
                  role ({user.role}).
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
                {[
                  { label: "Total Enquiries", val: overview.kpis.totalEnquiries },
                  { label: "New (24h)", val: overview.kpis.newEnquiries },
                  { label: "Pending", val: overview.kpis.pendingEnquiries },
                  { label: "In Progress", val: overview.kpis.inProgressEnquiries },
                  { label: "Resolved", val: overview.kpis.resolvedEnquiries },
                  {
                    label: "Critical Priority",
                    val: overview.kpis.criticalEnquiries,
                    accent: true,
                  },
                  {
                    label: "Avg Response",
                    val:
                      overview.kpis.averageResponseMinutes !== null
                        ? `${overview.kpis.averageResponseMinutes}m`
                        : "N/A",
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className={`rounded-xl p-4 bg-[#111111] border ${
                      kpi.accent ? "border-[#FF1E3C]/45" : "border-white/10"
                    }`}
                  >
                    <p className="font-mono-tech text-[10px] uppercase text-[#777777]">
                      {kpi.label}
                    </p>
                    <p
                      className={`font-display text-2xl font-bold mt-1.5 ${
                        kpi.accent ? "text-[#FF1E3C]" : "text-[#F7F7F7]"
                      }`}
                    >
                      {kpi.val}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-xl bg-[#111111] border border-white/10 p-5">
                  <h2 className="font-display text-sm font-bold uppercase tracking-wider mb-4">
                    Recent Enquiries
                  </h2>
                  {overview.recentEnquiries.length === 0 ? (
                    <p className="text-xs text-[#777777]">
                      No enquiries submitted yet.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {overview.recentEnquiries.map((e) => (
                        <button
                          key={e.id}
                          type="button"
                          onClick={() => openEnquiryDetail(e.id)}
                          className="w-full text-left rounded-lg bg-[#0A0A0A] hover:bg-[#191919] border border-white/10 p-3 flex items-center justify-between gap-3 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="font-mono-tech text-xs text-[#FF1E3C]">
                              {e.referenceId} · {e.category}
                            </p>
                            <p className="text-xs text-[#F7F7F7] font-medium truncate mt-0.5">
                              {e.subject}
                            </p>
                          </div>
                          <span
                            className={`font-mono-tech text-[10px] px-2 py-0.5 rounded border shrink-0 ${
                              STATUS_STYLE[e.status] || ""
                            }`}
                          >
                            {e.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-xl bg-[#111111] border border-white/10 p-5 space-y-4">
                  <h2 className="font-display text-sm font-bold uppercase tracking-wider">
                    Top Categories
                  </h2>
                  {overview.breakdown.byCategory.length === 0 ? (
                    <p className="text-xs text-[#777777]">No data yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {overview.breakdown.byCategory.map((item) => {
                        const pct = Math.min(
                          100,
                          Math.round(
                            (item.count /
                              Math.max(1, overview.kpis.totalEnquiries)) *
                              100
                          )
                        );
                        return (
                          <div key={item.category} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="text-[#D4D8DF]">
                                {item.category}
                              </span>
                              <span className="font-mono-tech text-[#FF1E3C]">
                                {item.count}
                              </span>
                            </div>
                            <div className="h-1.5 rounded bg-[#0A0A0A] overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-[#63000F] to-[#FF1E3C]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ENQUIRY LIST (All / New / Assignments) */}
          {(activeModule === "all" ||
            activeModule === "new" ||
            activeModule === "assignments") && (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#111111] border border-white/10 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                <div className="lg:col-span-2 relative">
                  <Search className="w-4 h-4 text-[#777777] absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Search ref, name, email, subject..."
                    value={filterQ}
                    onChange={(e) => setFilterQ(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0A0A0A] border border-white/15 text-xs text-[#F7F7F7]"
                  />
                </div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#0A0A0A] border border-white/15 text-xs text-[#F7F7F7]"
                >
                  <option value="ALL">All Statuses</option>
                  {ENQUIRY_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <select
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#0A0A0A] border border-white/15 text-xs text-[#F7F7F7]"
                >
                  <option value="ALL">All Priorities</option>
                  {ENQUIRY_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#0A0A0A] border border-white/15 text-xs text-[#F7F7F7]"
                >
                  <option value="ALL">All 24 Categories</option>
                  {ENQUIRY_CATEGORIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <input
                    type="date"
                    aria-label="Date from"
                    value={filterDateFrom}
                    onChange={(e) => setFilterDateFrom(e.target.value)}
                    className="w-1/2 px-2 py-2 rounded-lg bg-[#0A0A0A] border border-white/15 text-[11px] text-[#D4D8DF]"
                  />
                  <input
                    type="date"
                    aria-label="Date to"
                    value={filterDateTo}
                    onChange={(e) => setFilterDateTo(e.target.value)}
                    className="w-1/2 px-2 py-2 rounded-lg bg-[#0A0A0A] border border-white/15 text-[11px] text-[#D4D8DF]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[#A5A5A5]">
                <span className="font-mono-tech">
                  Showing {enquiries.length} of {enquiriesTotal} enquiries
                </span>
                <a
                  href={`/api/admin/export?status=${encodeURIComponent(filterStatus)}&category=${encodeURIComponent(filterCategory)}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#191919] hover:bg-[#222222] border border-white/15 font-mono-tech text-xs text-[#F7F7F7]"
                >
                  <Download className="w-3.5 h-3.5 text-[#FF1E3C]" />
                  Export CSV
                </a>
              </div>

              <div className="rounded-xl bg-[#111111] border border-white/10 overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/10 bg-[#0A0A0A] font-mono-tech text-[10px] uppercase text-[#A5A5A5]">
                      <th className="p-3.5">Reference</th>
                      <th className="p-3.5">Sender</th>
                      <th className="p-3.5">Category &amp; Subject</th>
                      <th className="p-3.5">Priority</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5">Assignee</th>
                      <th className="p-3.5">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {enquiries.map((row) => (
                      <tr
                        key={row.id}
                        onClick={() => openEnquiryDetail(row.id)}
                        className="hover:bg-[#191919] cursor-pointer transition-colors"
                      >
                        <td className="p-3.5 font-mono-tech text-[#FF1E3C] whitespace-nowrap">
                          {row.referenceId}
                          {row.isRestricted && (
                            <ShieldAlert className="w-3.5 h-3.5 inline ml-1.5 text-[#FF1E3C]" />
                          )}
                        </td>
                        <td className="p-3.5">
                          <div className="font-medium text-[#F7F7F7]">
                            {row.fullName}
                          </div>
                          <div className="text-[11px] text-[#777777]">
                            {row.email}
                          </div>
                        </td>
                        <td className="p-3.5 max-w-xs">
                          <div className="text-[#D4D8DF] font-medium truncate">
                            {row.category}
                          </div>
                          <div className="text-[11px] text-[#A5A5A5] truncate">
                            {row.subject}
                          </div>
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`font-mono-tech text-[10px] px-2 py-0.5 rounded border ${
                              PRIORITY_STYLE[row.priority] || ""
                            }`}
                          >
                            {row.priority}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`font-mono-tech text-[10px] px-2 py-0.5 rounded border ${
                              STATUS_STYLE[row.status] || ""
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="p-3.5 text-[#D4D8DF]">
                          {row.assignments[0]?.staff.name || (
                            <span className="text-[#777777]">Unassigned</span>
                          )}
                        </td>
                        <td className="p-3.5 font-mono-tech text-[11px] text-[#777777] whitespace-nowrap">
                          {new Date(row.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                    {enquiries.length === 0 && (
                      <tr>
                        <td
                          colSpan={7}
                          className="p-8 text-center text-[#777777]"
                        >
                          No enquiries match the active filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* DEPARTMENTS */}
          {activeModule === "departments" && (
            <div className="space-y-4">
              <p className="text-xs text-[#A5A5A5]">
                Proposed department emails remain marked unverified and route to
                their verified fallback ({`contact@codxa-agency.online`}) until
                configured and verified.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {departments.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-xl bg-[#111111] border border-white/10 p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-sm font-bold text-[#F7F7F7]">
                          {d.name}
                        </h3>
                        <span
                          className={`font-mono-tech text-[10px] px-2 py-0.5 rounded border ${
                            d.isVerified
                              ? "border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]"
                              : "border-white/15 bg-[#0A0A0A] text-[#A5A5A5]"
                          }`}
                        >
                          {d.isVerified ? "VERIFIED ACTIVE" : "PROPOSED (FALLBACK)"}
                        </span>
                      </div>
                      <p className="font-mono-tech text-xs text-[#FF1E3C] mt-1">
                        {d.email}
                      </p>
                      <p className="text-xs text-[#A5A5A5] mt-1">
                        {d.description}
                      </p>
                      {!d.isVerified && (
                        <p className="font-mono-tech text-[11px] text-[#D4D8DF] mt-2">
                          Active Fallback Route: {d.fallbackEmail}
                        </p>
                      )}
                    </div>
                    <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                      <span className="font-mono-tech text-[#777777]">
                        {d._count.enquiries} enquiries · {d._count.staff} staff
                      </span>
                      {isAdminRole && d.slug !== "general" && (
                        <button
                          type="button"
                          onClick={() => toggleDepartmentVerified(d)}
                          className="px-3 py-1 rounded bg-[#191919] hover:bg-[#222222] border border-white/15 font-mono-tech text-[11px] text-[#F7F7F7] cursor-pointer"
                        >
                          {d.isVerified ? "Revert to Proposed" : "Mark Verified"}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STAFF MANAGEMENT */}
          {activeModule === "staff" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 rounded-xl bg-[#111111] border border-white/10 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 bg-[#0A0A0A] font-mono-tech text-[10px] uppercase text-[#A5A5A5]">
                      <th className="p-3.5">Staff Member</th>
                      <th className="p-3.5">Role</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5">Active Tasks</th>
                      <th className="p-3.5">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {staffList.map((m) => (
                      <tr key={m.id}>
                        <td className="p-3.5">
                          <div className="font-medium text-[#F7F7F7]">
                            {m.name}
                          </div>
                          <div className="font-mono-tech text-[11px] text-[#777777]">
                            {m.email}
                          </div>
                        </td>
                        <td className="p-3.5 font-mono-tech text-[#FF1E3C]">
                          {m.role}
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`font-mono-tech text-[10px] px-2 py-0.5 rounded border ${
                              m.isActive
                                ? "border-[#10B981]/40 text-[#10B981]"
                                : "border-white/15 text-[#777777]"
                            }`}
                          >
                            {m.isActive ? "ACTIVE" : "DISABLED"}
                          </span>
                        </td>
                        <td className="p-3.5 font-mono-tech">
                          {m._count.assignments}
                        </td>
                        <td className="p-3.5">
                          {isAdminRole && m.id !== user.id && (
                            <button
                              type="button"
                              onClick={() => toggleStaffActive(m)}
                              className="px-2.5 py-1 rounded bg-[#191919] border border-white/15 font-mono-tech text-[11px] cursor-pointer"
                            >
                              {m.isActive ? "Disable" : "Enable"}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {isAdminRole && (
                <form
                  onSubmit={handleCreateStaff}
                  className="rounded-xl bg-[#111111] border border-white/10 p-5 space-y-4 h-fit"
                >
                  <h3 className="font-display text-sm font-bold uppercase flex items-center gap-2">
                    <Plus className="w-4 h-4 text-[#FF1E3C]" />
                    Add Staff Account
                  </h3>
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={newStaffName}
                    onChange={(e) => setNewStaffName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-[#0A0A0A] border border-white/15 text-xs"
                  />
                  <input
                    type="email"
                    required
                    placeholder="staff@codxa-agency.online"
                    value={newStaffEmail}
                    onChange={(e) => setNewStaffEmail(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-[#0A0A0A] border border-white/15 text-xs"
                  />
                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="Strong Password (min 8 chars)"
                    value={newStaffPassword}
                    onChange={(e) => setNewStaffPassword(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-[#0A0A0A] border border-white/15 text-xs"
                  />
                  <select
                    value={newStaffRole}
                    onChange={(e) => setNewStaffRole(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-[#0A0A0A] border border-white/15 text-xs"
                  >
                    <option value="STAFF">STAFF</option>
                    <option value="ADMIN">ADMIN</option>
                    {user.role === "SUPER_ADMIN" && (
                      <>
                        <option value="SECURITY_OFFICER">
                          SECURITY_OFFICER
                        </option>
                        <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                      </>
                    )}
                  </select>
                  <select
                    value={newStaffDeptId}
                    onChange={(e) => setNewStaffDeptId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-[#0A0A0A] border border-white/15 text-xs"
                  >
                    <option value="">No Specific Department</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-[#D90429] hover:bg-[#FF1E3C] font-display text-xs font-bold uppercase cursor-pointer"
                  >
                    Create Staff Member
                  </button>
                </form>
              )}
            </div>
          )}

          {/* EMAIL MANAGEMENT */}
          {activeModule === "emails" && (
            <div className="space-y-4">
              {settingsData && (
                <div
                  className={`rounded-xl p-4 border text-xs ${
                    settingsData.integrations.smtpConfigured
                      ? "bg-[#10B981]/10 border-[#10B981]/40 text-[#10B981]"
                      : "bg-[#111111] border-[#D90429]/45 text-[#D4D8DF]"
                  }`}
                >
                  <strong>SMTP Status:</strong>{" "}
                  {settingsData.integrations.smtpConfigured
                    ? `Configured (${settingsData.integrations.smtpHost}) · Sender: ${settingsData.integrations.smtpFrom}`
                    : "Not configured in environment variables (SMTP_HOST/SMTP_USER/SMTP_PASS). Outbound email events are logged as SKIPPED_UNCONFIGURED without simulated delivery."}
                </div>
              )}

              <div className="rounded-xl bg-[#111111] border border-white/10 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 bg-[#0A0A0A] font-mono-tech text-[10px] uppercase text-[#A5A5A5]">
                      <th className="p-3.5">Reference</th>
                      <th className="p-3.5">Direction</th>
                      <th className="p-3.5">Recipient</th>
                      <th className="p-3.5">Subject</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {(logs?.emailLogs || []).map((log) => (
                      <tr key={log.id}>
                        <td className="p-3.5 font-mono-tech text-[#FF1E3C]">
                          {log.enquiry?.referenceId || "—"}
                        </td>
                        <td className="p-3.5 font-mono-tech text-[11px]">
                          {log.direction}
                        </td>
                        <td className="p-3.5">{log.recipientEmail}</td>
                        <td className="p-3.5 max-w-xs truncate">
                          {log.subject}
                        </td>
                        <td className="p-3.5 font-mono-tech text-[11px]">
                          <span
                            className={
                              log.status === "SENT"
                                ? "text-[#10B981]"
                                : "text-[#FF1E3C]"
                            }
                          >
                            {log.status}
                          </span>
                        </td>
                        <td className="p-3.5 font-mono-tech text-[11px] text-[#777777]">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                    {(!logs || logs.emailLogs.length === 0) && (
                      <tr>
                        <td
                          colSpan={6}
                          className="p-8 text-center text-[#777777]"
                        >
                          No email logs recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ATTACHMENTS */}
          {activeModule === "attachments" && (
            <div className="rounded-xl bg-[#111111] border border-white/10 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-[#0A0A0A] font-mono-tech text-[10px] uppercase text-[#A5A5A5]">
                    <th className="p-3.5">Filename</th>
                    <th className="p-3.5">Enquiry Ref</th>
                    <th className="p-3.5">Type</th>
                    <th className="p-3.5">Size</th>
                    <th className="p-3.5">Uploaded</th>
                    <th className="p-3.5">Download</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {(logs?.attachments || []).map((att) => (
                    <tr key={att.id}>
                      <td className="p-3.5 font-medium text-[#F7F7F7]">
                        {att.originalName}
                      </td>
                      <td className="p-3.5 font-mono-tech text-[#FF1E3C]">
                        {att.enquiry.referenceId}
                      </td>
                      <td className="p-3.5 font-mono-tech text-[11px] text-[#A5A5A5]">
                        {att.mimeType}
                      </td>
                      <td className="p-3.5 font-mono-tech">
                        {(att.sizeBytes / 1024).toFixed(1)} KB
                      </td>
                      <td className="p-3.5 font-mono-tech text-[11px] text-[#777777]">
                        {new Date(att.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-3.5">
                        <a
                          href={`/api/admin/attachments/${att.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#191919] border border-white/15 font-mono-tech text-[11px] text-[#F7F7F7]"
                        >
                          <Download className="w-3 h-3 text-[#FF1E3C]" />
                          Download
                        </a>
                      </td>
                    </tr>
                  ))}
                  {(!logs || logs.attachments.length === 0) && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-[#777777]">
                        No attachments uploaded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* ANALYTICS */}
          {activeModule === "analytics" && overview && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-xl bg-[#111111] border border-white/10 p-6 space-y-4">
                <h2 className="font-display text-sm font-bold uppercase">
                  Priority Breakdown
                </h2>
                {overview.breakdown.byPriority.map((p) => (
                  <div
                    key={p.priority}
                    className="flex items-center justify-between p-3 rounded-lg bg-[#0A0A0A] border border-white/5 text-xs"
                  >
                    <span className="font-mono-tech">{p.priority}</span>
                    <span className="font-display font-bold text-[#FF1E3C]">
                      {p.count}
                    </span>
                  </div>
                ))}
              </div>
              <div className="rounded-xl bg-[#111111] border border-white/10 p-6 space-y-4">
                <h2 className="font-display text-sm font-bold uppercase">
                  Response &amp; Resolution Metrics
                </h2>
                <div className="space-y-3 text-xs">
                  <div className="flex justify-between p-3 rounded-lg bg-[#0A0A0A]">
                    <span className="text-[#A5A5A5]">Total Logged</span>
                    <span className="font-mono-tech font-bold">
                      {overview.kpis.totalEnquiries}
                    </span>
                  </div>
                  <div className="flex justify-between p-3 rounded-lg bg-[#0A0A0A]">
                    <span className="text-[#A5A5A5]">Resolved + Closed</span>
                    <span className="font-mono-tech font-bold text-[#10B981]">
                      {overview.kpis.resolvedEnquiries +
                        overview.kpis.closedEnquiries}
                    </span>
                  </div>
                  <div className="flex justify-between p-3 rounded-lg bg-[#0A0A0A]">
                    <span className="text-[#A5A5A5]">
                      Mean Time to First Response
                    </span>
                    <span className="font-mono-tech font-bold">
                      {overview.kpis.averageResponseMinutes !== null
                        ? `${overview.kpis.averageResponseMinutes} minutes`
                        : "Awaiting first response data"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* EXPORT REPORTS */}
          {activeModule === "export" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  title: "All Permitted Enquiries (CSV)",
                  desc: "Complete CSV export with CSV-injection protection.",
                  href: "/api/admin/export",
                },
                {
                  title: "Pending Enquiries Report (CSV)",
                  desc: "All enquiries currently awaiting handling.",
                  href: "/api/admin/export?status=PENDING",
                },
                {
                  title: "Resolved Enquiries Report (CSV)",
                  desc: "Completed and resolved enquiry archive.",
                  href: "/api/admin/export?status=RESOLVED",
                },
              ].map((rep) => (
                <div
                  key={rep.title}
                  className="rounded-xl bg-[#111111] border border-white/10 p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <FileText className="w-6 h-6 text-[#FF1E3C] mb-3" />
                    <h3 className="font-display text-sm font-bold">
                      {rep.title}
                    </h3>
                    <p className="text-xs text-[#A5A5A5] mt-1">{rep.desc}</p>
                  </div>
                  <a
                    href={rep.href}
                    className="inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#D90429] hover:bg-[#FF1E3C] font-display text-xs font-bold uppercase"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download CSV
                  </a>
                </div>
              ))}
            </div>
          )}

          {/* AUDIT LOGS */}
          {activeModule === "audit" && (
            <div className="rounded-xl bg-[#111111] border border-white/10 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-[#0A0A0A] font-mono-tech text-[10px] uppercase text-[#A5A5A5]">
                    <th className="p-3.5">Action</th>
                    <th className="p-3.5">Actor</th>
                    <th className="p-3.5">Resource</th>
                    <th className="p-3.5">Details</th>
                    <th className="p-3.5">IP</th>
                    <th className="p-3.5">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {(logs?.auditLogs || []).map((log) => (
                    <tr key={log.id}>
                      <td className="p-3.5 font-mono-tech text-[#FF1E3C]">
                        {log.action}
                      </td>
                      <td className="p-3.5">{log.actorEmail || "System"}</td>
                      <td className="p-3.5 font-mono-tech text-[11px]">
                        {log.resourceType}
                        {log.resourceId ? ` (${log.resourceId})` : ""}
                      </td>
                      <td className="p-3.5 max-w-xs truncate text-[#A5A5A5]">
                        {log.details || "—"}
                      </td>
                      <td className="p-3.5 font-mono-tech text-[11px] text-[#777777]">
                        {log.ipAddress || "—"}
                      </td>
                      <td className="p-3.5 font-mono-tech text-[11px] text-[#777777]">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* SETTINGS */}
          {activeModule === "settings" && (
            <form
              onSubmit={handleSaveSettings}
              className="max-w-2xl rounded-xl bg-[#111111] border border-white/10 p-6 space-y-5"
            >
              <div>
                <label className="block text-xs font-mono-tech uppercase text-[#D4D8DF] mb-2">
                  Configurable Estimated Budget Options (One per line)
                </label>
                <textarea
                  rows={5}
                  value={budgetText}
                  onChange={(e) => setBudgetText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0A] border border-white/15 text-xs font-mono-tech text-[#F7F7F7]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-tech uppercase text-[#D4D8DF] mb-2">
                  Consultation Booking URL (Optional)
                </label>
                <input
                  type="url"
                  placeholder="https://cal.com/codexa-agency"
                  value={bookingUrlInput}
                  onChange={(e) => setBookingUrlInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0A] border border-white/15 text-xs text-[#F7F7F7]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-tech uppercase text-[#D4D8DF] mb-2">
                  Configured Expected Response Notice (Shown in Confirmation Email)
                </label>
                <input
                  type="text"
                  placeholder="Optional notice (leave blank if unconfigured)"
                  value={responseNoticeInput}
                  onChange={(e) => setResponseNoticeInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0A] border border-white/15 text-xs text-[#F7F7F7]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-tech uppercase text-[#D4D8DF] mb-2">
                  Max Upload Size (MB, 1–50)
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={maxUploadInput}
                  onChange={(e) => setMaxUploadInput(e.target.value)}
                  className="w-32 px-3.5 py-2.5 rounded-lg bg-[#0A0A0A] border border-white/15 text-xs font-mono-tech text-[#F7F7F7]"
                />
              </div>

              {isAdminRole && (
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-lg bg-[#D90429] hover:bg-[#FF1E3C] font-display text-xs font-bold uppercase cursor-pointer"
                >
                  Save Settings
                </button>
              )}
            </form>
          )}
        </main>
      </div>

      {/* ENQUIRY DETAIL INSPECTOR MODAL/DRAWER */}
      {(selectedEnquiry || detailLoading) && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-2xl bg-[#0A0A0A] border-l border-white/15 h-full overflow-y-auto p-6 space-y-6">
            {detailLoading || !selectedEnquiry ? (
              <div className="flex items-center justify-center h-40">
                <Loader2 className="w-6 h-6 text-[#FF1E3C] animate-spin" />
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                  <div>
                    <p className="font-mono-tech text-xs text-[#FF1E3C]">
                      {selectedEnquiry.referenceId} · {selectedEnquiry.category}
                    </p>
                    <h2 className="font-display text-lg font-bold text-[#F7F7F7] mt-1">
                      {selectedEnquiry.subject}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedEnquiry(null)}
                    className="p-2 rounded bg-[#191919] text-[#A5A5A5] hover:text-[#F7F7F7] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Requester Metadata */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#111111] border border-white/10 rounded-xl p-4">
                  <div>
                    <span className="text-[#777777]">Full Name:</span>{" "}
                    <span className="text-[#F7F7F7] font-medium">
                      {selectedEnquiry.fullName}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#777777]">Email:</span>{" "}
                    <span className="font-mono-tech text-[#D4D8DF]">
                      {selectedEnquiry.email}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#777777]">Phone:</span>{" "}
                    <span className="font-mono-tech text-[#D4D8DF]">
                      {selectedEnquiry.phone}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#777777]">Country:</span>{" "}
                    <span>{selectedEnquiry.country}</span>
                  </div>
                  <div>
                    <span className="text-[#777777]">Company:</span>{" "}
                    <span>{selectedEnquiry.company || "—"}</span>
                  </div>
                  <div>
                    <span className="text-[#777777]">Budget / Method:</span>{" "}
                    <span>
                      {selectedEnquiry.budget} · {selectedEnquiry.preferredMethod}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-[#777777]">Routed Desk:</span>{" "}
                    <span className="font-mono-tech text-[#FF1E3C]">
                      {selectedEnquiry.department.name} ({selectedEnquiry.routedEmail})
                    </span>
                  </div>
                </div>

                {/* Message */}
                <div className="rounded-xl bg-[#111111] border border-white/10 p-4 space-y-2">
                  <p className="font-mono-tech text-[10px] uppercase text-[#777777]">
                    Detailed Message
                  </p>
                  <p className="text-xs text-[#D4D8DF] whitespace-pre-wrap leading-relaxed">
                    {selectedEnquiry.message}
                  </p>
                </div>

                {/* Attachments */}
                {selectedEnquiry.attachments.length > 0 && (
                  <div className="rounded-xl bg-[#111111] border border-white/10 p-4 space-y-2">
                    <p className="font-mono-tech text-[10px] uppercase text-[#777777]">
                      Private Attachments ({selectedEnquiry.attachments.length})
                    </p>
                    <div className="space-y-2">
                      {selectedEnquiry.attachments.map((att) => (
                        <div
                          key={att.id}
                          className="flex items-center justify-between text-xs bg-[#0A0A0A] p-2.5 rounded border border-white/10"
                        >
                          <span className="truncate pr-2">
                            {att.originalName} ({(att.sizeBytes / 1024).toFixed(1)} KB)
                          </span>
                          <a
                            href={`/api/admin/attachments/${att.id}`}
                            className="inline-flex items-center gap-1 text-[#FF1E3C] hover:underline font-mono-tech shrink-0"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Download
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Workflow Controls */}
                <div className="rounded-xl bg-[#111111] border border-white/10 p-4 space-y-4">
                  <p className="font-display text-xs font-bold uppercase text-[#F7F7F7]">
                    Manage Status, Assignment &amp; Notes
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] font-mono-tech uppercase text-[#777777] mb-1">
                        Status
                      </label>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value)}
                        className="w-full px-2.5 py-2 rounded bg-[#0A0A0A] border border-white/15 text-xs"
                      >
                        {ENQUIRY_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono-tech uppercase text-[#777777] mb-1">
                        Priority
                      </label>
                      <select
                        value={editPriority}
                        onChange={(e) => setEditPriority(e.target.value)}
                        className="w-full px-2.5 py-2 rounded bg-[#0A0A0A] border border-white/15 text-xs"
                      >
                        {ENQUIRY_PRIORITIES.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono-tech uppercase text-[#777777] mb-1">
                        Assign Staff
                      </label>
                      <select
                        value={editAssignee}
                        onChange={(e) => setEditAssignee(e.target.value)}
                        className="w-full px-2.5 py-2 rounded bg-[#0A0A0A] border border-white/15 text-xs"
                      >
                        <option value="">Unassigned</option>
                        {staffList
                          .filter((s) => s.isActive)
                          .map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name} ({s.role})
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>

                  <textarea
                    rows={2}
                    placeholder="Add internal staff note (never visible on public /track page)..."
                    value={internalNote}
                    onChange={(e) => setInternalNote(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#0A0A0A] border border-white/15 text-xs"
                  />

                  <textarea
                    rows={2}
                    placeholder="Optional public status update note (visible to verified customer on /track)..."
                    value={publicUpdateNote}
                    onChange={(e) => setPublicUpdateNote(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#0A0A0A] border border-white/15 text-xs"
                  />

                  <button
                    type="button"
                    disabled={savingEnquiry}
                    onClick={saveEnquiryChanges}
                    className="px-4 py-2 rounded bg-[#D90429] hover:bg-[#FF1E3C] font-display text-xs font-bold uppercase cursor-pointer"
                  >
                    {savingEnquiry ? "Saving..." : "Save Enquiry Updates"}
                  </button>
                </div>

                {/* Email Reply Box */}
                <form
                  onSubmit={handleSendReply}
                  className="rounded-xl bg-[#111111] border border-white/10 p-4 space-y-3"
                >
                  <p className="font-display text-xs font-bold uppercase text-[#F7F7F7]">
                    Reply to Customer via Email
                  </p>
                  <input
                    type="text"
                    required
                    value={replySubject}
                    onChange={(e) => setReplySubject(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#0A0A0A] border border-white/15 text-xs"
                  />
                  <textarea
                    rows={3}
                    required
                    placeholder="Write official reply to customer..."
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[#0A0A0A] border border-white/15 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={sendingReply}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#191919] hover:bg-[#D90429] border border-white/15 font-display text-xs font-bold uppercase cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {sendingReply ? "Sending..." : "Send Email Reply"}
                  </button>
                </form>

                {/* Enquiry History */}
                <div className="space-y-2">
                  <p className="font-display text-xs font-bold uppercase text-[#A5A5A5]">
                    Enquiry History
                  </p>
                  <div className="space-y-2">
                    {selectedEnquiry.history.map((h) => (
                      <div
                        key={h.id}
                        className="rounded-lg bg-[#111111] border border-white/5 p-3 text-xs"
                      >
                        <div className="flex justify-between font-mono-tech text-[10px] text-[#777777]">
                          <span>
                            {h.actorName} · {h.action}{" "}
                            {h.isInternal ? "[INTERNAL]" : "[PUBLIC]"}
                          </span>
                          <span>{new Date(h.createdAt).toLocaleString()}</span>
                        </div>
                        {h.note && (
                          <p className="text-[#D4D8DF] mt-1">{h.note}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
