import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "../../contexts/AuthContext";
import {
  User,
  MapPin,
  Calendar,
  Briefcase,
  FileText,
  Heart,
  Edit3,
  DollarSign,
  Trash2,
  Loader2,
  CalendarDays,
  Phone,
  Mail,
  UserRound,
} from "lucide-react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { empProfileApi } from "../../api/employee/profile";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHero, IconTile } from "@/components/kit";

const employeeProfileTab = [
  { id: "basic", label: "Basic Info", icon: User },
  { id: "address", label: "Address", icon: MapPin },
  { id: "documents", label: "Documents", icon: FileText },
  { id: "personal", label: "Personal", icon: Heart },
  { id: "salary", label: "Salary", icon: DollarSign },
];

const Profile = ({ readOnly = false }) => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("basic");
  const [loading, setLoading] = useState(true);
  const [basicInfo, setBasicInfo] = useState(null);
  const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchBasicInfo = async () => {
      try {
        const resp = await empProfileApi.getProfile();
        if (resp?.status === 200) {
          setBasicInfo(resp.data?.data || {});
        }
      } catch (error) {
        console.error("Error fetching basic info:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBasicInfo();
  }, []);

  // Handle tab change and navigate
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    navigate(`/employee/profile/${tabId}`);
  };

  // Sync tab with URL on mount and when location changes
  useEffect(() => {
    const segments = location.pathname.split("/").filter(Boolean);
    const currentSegment = segments[segments.length - 1] || "basic";
    const isValidTab = employeeProfileTab.some((tab) => tab.id === currentSegment);
    if (isValidTab) {
      setActiveTab(currentSegment);
    }
  }, [location.pathname]);

  const handleAvatarChange = async (event, employeeId) => {
    const file = event.target.files[0];
    if (!file) return;
    setAvatarUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const uploaded = await empProfileApi.uploadFile(formData);

      if (uploaded?.fileIds?.[0]?.file_path) {
        const newProfilePath = uploaded.fileIds[0].file_path;

        // update backend
        await empProfileApi.profilePic({ profile: newProfilePath });

        // update local state so UI refreshes
        setBasicInfo((prev) => ({
          ...prev,
          profile: newProfilePath,
        }));

        toast({
          title: "Avatar Updated",
          description: "Employee profile picture has been updated successfully.",
        });
      }
    } catch (error) {
      console.error("Error uploading avatar:", error);
      toast({
        title: "Upload Failed",
        description: "There was an issue uploading the avatar.",
        variant: "destructive",
      });
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleDeleteAvatar = async (employeeId) => {
    try {
      setLoading(true);
      await empProfileApi.profilePic({ profile: null });

      // update local state so UI refreshes
      setBasicInfo((prev) => ({
        ...prev,
        profile: null,
      }));

      toast({
        title: "Avatar Removed",
        description: "Employee profile picture has been removed successfully.",
      });
    } catch (error) {
      console.error("Error deleting avatar:", error);
      toast({
        title: "Delete Failed",
        description: "There was an issue removing the avatar.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (value) => {
    if (!value) {
      return loading ? "Loading..." : "N/A";
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return loading ? "Loading..." : "N/A";
    }
    return parsed.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const fullName = [basicInfo?.first_name, basicInfo?.last_name].filter(Boolean).join(" ") || (loading ? "Loading..." : "Employee");
  const designationTitle = basicInfo?.designation?.title || (loading ? "Loading..." : "Employee");
  const departmentName = basicInfo?.department?.name || (loading ? "Loading..." : "General");
  const locationParts = [
    basicInfo?.address?.city,
    basicInfo?.address?.state,
    basicInfo?.address?.country,
    basicInfo?.city,
    basicInfo?.country,
  ].filter(Boolean);
  const locationLabel = locationParts.length ? locationParts.join(", ") : "Bangalore, India";
  const profileInitials = `${basicInfo?.first_name?.[0] || ""}${basicInfo?.last_name?.[0] || ""}`.trim().toUpperCase();
  const joinedLabel = formatDate(user?.date_of_joining);
  const profileJoinedLabel = formatDate(basicInfo?.date_of_joining);
  const contactValue = (value) => value || (loading ? "Loading..." : "Not provided");

  const contactItems = [
    {
      label: "Email address",
      value: contactValue(basicInfo?.email),
      icon: <Mail className="h-4 w-4" />,
      accentBg: "lp-tone--teal",
    },
    {
      label: "Phone number",
      value: contactValue(basicInfo?.phone_number),
      icon: <Phone className="h-4 w-4" />,
      accentBg: "lp-tone--green",
    },
    {
      label: "Location",
      value: locationLabel,
      icon: <MapPin className="h-4 w-4" />,
      accentBg: "lp-tone--sky",
    },
  ];

  const workStats = [
    {
      label: "Employee ID",
      value: basicInfo?.employee_no ?? (loading ? "Loading..." : "N/A"),
      icon: <User className="h-[18px] w-[18px]" />,
      iconBg: "lp-tone--teal",
    },
    {
      label: "Designation",
      value: designationTitle,
      icon: <Briefcase className="h-[18px] w-[18px]" />,
      iconBg: "lp-tone--violet",
    },
    {
      label: "Department",
      value: departmentName,
      icon: <MapPin className="h-[18px] w-[18px]" />,
      iconBg: "lp-tone--sky",
    },
    {
      label: "Date of Joining",
      value: profileJoinedLabel,
      icon: <Calendar className="h-[18px] w-[18px]" />,
      iconBg: "lp-tone--amber",
    },
  ];

  return (
    <div className="space-y-4 pb-8">
      {/* Page header */}
      <PageHero
        tone="teal"
        icon={UserRound}
        title="My profile"
        subtitle="Your personal details, documents and pay info in one place. Contact HR if anything needs updating."
      />

      {/* Two-column profile: summary + section nav | routed section */}
      <Card className="rounded-none border-0 bg-transparent shadow-none">
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
            {/* Left column - profile summary + section navigation */}
            <aside className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-[calc(var(--lp-header-height)+24px)]">
              {/* Profile summary card */}
              <div className="overflow-hidden rounded-xl border border-lp-border bg-lp-surface shadow-xs">
                <div className="lp-tone--teal h-16 bg-[linear-gradient(115deg,var(--t-soft)_0%,var(--t-border)_100%)]" />
                <div className="-mt-12 space-y-4 p-4">
                  <div className="flex flex-col items-center gap-3 text-center">
                    <div className="lp-tone--teal relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-[var(--t-soft)] shadow-md ring-4 ring-lp-surface">
                      {basicInfo?.profile ? (
                        <img
                          src={basicInfo.profile}
                          alt={`${basicInfo.first_name} ${basicInfo.last_name}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-2xl font-semibold text-[var(--t-ink)]">
                          {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : profileInitials || <User className="h-6 w-6" />}
                        </div>
                      )}
                      {avatarUploading && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center rounded-full bg-lp-ink/60 text-white">
                          <Loader2 className="h-6 w-6 animate-spin" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h2 className="break-words text-[15px] font-semibold text-lp-ink">{fullName}</h2>
                      <p className="mt-0.5 text-[13px] text-lp-ink-muted">
                        {designationTitle}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <span className="inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-full bg-lp-success-soft px-2.5 text-xs font-semibold tabular-nums text-lp-success">
                        <CalendarDays className="h-3 w-3" />
                        Joined {profileJoinedLabel}
                      </span>
                      <span className="inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-full bg-lp-sunken px-2.5 text-xs font-semibold tabular-nums text-lp-ink-muted">
                        <User className="h-3 w-3" />
                        ID {basicInfo?.employee_no ?? "—"}
                      </span>
                    </div>
                  </div>

                  {!readOnly && (
                    <div className="flex flex-wrap gap-2 text-sm">
                      <label className="inline-flex h-9 min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md border border-lp-border bg-lp-surface px-3 text-[13px] font-medium text-lp-ink shadow-xs transition-colors hover:border-lp-border-strong hover:bg-lp-hover">
                        <Edit3 className="h-4 w-4" />
                        Update photo
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleAvatarChange(e, basicInfo?.id)}
                          className="sr-only"
                        />
                      </label>
                      {basicInfo?.profile && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-9 min-w-0 flex-1 justify-center"
                          onClick={() => setShowRemoveConfirm(true)}
                        >
                          Remove photo
                        </Button>
                      )}
                    </div>
                  )}
                </div>

                {/* Contact meta */}
                <div className="space-y-3 border-t border-lp-border bg-lp-canvas px-4 py-3">
                  {contactItems.map((item) => (
                    <div
                      key={item.label}
                      className="flex min-w-0 items-center gap-3"
                    >
                      <div className={`lp-icontile lp-icontile--sm ${item.accentBg}`}>
                        {item.icon}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-lp-ink-subtle">{item.label}</p>
                        <p className="break-all text-sm font-semibold text-lp-ink">{item.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </aside>

            {/* Right column - work summary + routed section */}
            <div className="flex min-w-0 flex-col gap-4">
              {/* Work Stats Section */}
              <section className="min-w-0">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {workStats.map((stat) => (
                    <div
                      key={stat.label}
                      className={`min-w-0 rounded-xl border border-[var(--t-border)] bg-[linear-gradient(115deg,var(--t-soft)_0%,var(--lp-surface)_75%)] px-3 py-2.5 ${stat.iconBg}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--t-soft)] text-[var(--t-strong)]">
                          {stat.icon}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-lp-ink-subtle">{stat.label}</p>
                          <p className="truncate text-sm font-semibold text-lp-ink">{stat.value}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Tab Content Container */}
              <div className="min-h-[240px] overflow-hidden rounded-xl border border-lp-border bg-lp-surface shadow-xs">
                {/* Section tabs */}
                <TabsList className="lp-tone--teal flex h-auto w-full items-stretch justify-start gap-1 overflow-x-auto rounded-none border-b border-lp-border bg-transparent p-0 px-2 text-lp-ink-muted shadow-none [scrollbar-width:none]">
                  {employeeProfileTab.map((tab) => (
                    <TabsTrigger
                      key={tab.id}
                      value={tab.id}
                      className="relative -mb-px flex h-11 shrink-0 items-center gap-2 rounded-none border-b-2 border-transparent bg-transparent px-3 text-[13px] font-medium text-lp-ink-muted shadow-none hover:text-lp-ink data-[state=active]:border-[var(--t-strong)] data-[state=active]:bg-transparent data-[state=active]:text-[var(--t-ink)] data-[state=active]:shadow-none"
                    >
                      <tab.icon className="h-4 w-4" />
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
                <div className="p-4">
                <TabsContent value="basic" className="mt-0">
                  <Outlet context={{ basicInfo, loading }} />
                </TabsContent>

                <TabsContent value="address" className="mt-0">
                  <Outlet context={{ basicInfo, loading }} />
                </TabsContent>

                <TabsContent value="documents" className="mt-0">
                  <Outlet context={{ basicInfo, loading }} />
                </TabsContent>

                <TabsContent value="personal" className="mt-0">
                  <Outlet context={{ basicInfo, loading }} />
                </TabsContent>

                <TabsContent value="salary" className="mt-0">
                  <Outlet context={{ basicInfo, loading }} />
                </TabsContent>
                </div>
              </div>
            </div>
          </div>
        </Tabs>
      </Card>

      {/* Remove Avatar Confirmation Dialog */}
      {showRemoveConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-3">
          <div
            className="absolute inset-0 bg-[var(--lp-overlay)] transition-opacity duration-200"
            onClick={() => setShowRemoveConfirm(false)}
          />
          <div className="relative w-full max-w-[400px] overflow-hidden rounded-xl border border-lp-border bg-lp-surface shadow-lg">
            <div className="flex items-center gap-3 border-b border-lp-border px-4 pt-4 pb-4">
              <IconTile tone="red" icon={Trash2} size="sm" />
              <h3 className="text-[15px] font-semibold text-lp-ink">
                Confirm removal
              </h3>
            </div>
            <p className="px-4 py-3 text-sm text-lp-ink-muted">
              Are you sure you want to permanently delete your profile picture?
              This action cannot be undone.
            </p>
            <div className="flex flex-col-reverse gap-2 border-t border-lp-border bg-lp-canvas px-4 py-4 sm:flex-row sm:justify-end">
              <Button
                variant="outline"
                onClick={() => setShowRemoveConfirm(false)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  setShowRemoveConfirm(false);
                  handleDeleteAvatar(basicInfo?.id);
                }}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Permanently delete"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
