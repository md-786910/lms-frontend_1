import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import NoDataFound from "../../common/NoDataFound";
import ConfirmFn from "../../utility/confirmFn";
import { Edit3, Eye, Plus, Trash2, Users, UserPlus, UserCog, KeyRound } from "lucide-react";
import { PageHero, SectionHeader, FriendlyEmpty } from "@/components/kit";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { authAPI } from "../../api/authapi/authAPI";
import axiosInstance from "../../api/axiosInstance";
import { useFormValidation } from "../../hooks/useFormValidation";

const User = () => {
  const { toast } = useToast();
  const [listUser, setListUser] = useState([]);
  const [user, setUser] = useState({
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    phone_number: "",
  });
  const [loader, setLoader] = useState(false);
  const [viewPassword, setViewPassword] = useState(false);

  const initialValues = {
    first_name: "",
    last_name: "",
    phone_number: "",
    email: "",
  };

  const validationSchema = {
    first_name: [{ type: "required", message: "First name is required" }],
    last_name: [{ type: "optional", message: "Last name is required" }],
    email: [
      { type: "required", message: "Email is required" },
      { type: "email", message: "Invalid email format" },
    ],
    password: [{ type: "required", message: "Password is required" }],
    phone_number: [{ type: "optional", message: "Phone number is required" }],
  };

  const { errors, formValidation } = useFormValidation(
    initialValues,
    validationSchema
  );

  const validationUserSection = () => {
    return formValidation(
      ["first_name", "last_name", "phone_number", "email", "password"],
      user
    );
  };
  // save
  const handleSubmit = async () => {
    const isValid = validationUserSection();
    if (!isValid) {
      console.error("Please fill all required fields.");
      return;
    }
    setLoader(true);
    try {
      const { email, password, first_name } = user;
      if (!email || !password || !first_name) {
        return toast({
          title: "Error",
          description: "Please fill the required fields",
          variant: "destructive",
        });
      }
      const res = await authAPI.addNewUser(user);
      if (res.status == 201) {
        getUser();
        toast({
          title: "New user created",
          description: "User created successfully",
          //   variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error?.response?.data?.message || "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setLoader(false);
      setUser({
        email: "",
        password: "",
        first_name: "",
        last_name: "",
        phone_number: "",
      });
    }
  };

  //   get user
  const getUser = async () => {
    const resp = await authAPI.getNewUser();
    if (resp.status == 200) {
      setListUser(resp.data?.data);
    }
  };

  useEffect(() => {
    getUser();
  }, []);

  return (
    <div className="space-y-4 pb-4">
      <PageHero
        tone="pink"
        icon={UserCog}
        title="User management"
        subtitle="Give teammates access to your HR system and manage their logins in one place."
      />

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[380px_minmax(0,1fr)]">
      {/* Add user form */}
      <div className="min-w-0 overflow-hidden rounded-xl border border-lp-border bg-lp-surface shadow-xs">
        <SectionHeader
          tone="pink"
          icon={UserPlus}
          title="Add a new user"
          subtitle="Create a login for a teammate."
          className="border-b border-lp-border"
        />
        <div className="grid grid-cols-1 gap-4 px-4 pt-4 sm:grid-cols-2 xl:grid-cols-1">
          <div>
            <Label className="mb-1.5 block text-[13px] font-semibold text-lp-ink">First name *</Label>
            <Input
              className="w-full"
              placeholder="e.g. Priya"
              name="first name"
              value={user.first_name}
              onChange={(e) => setUser({ ...user, first_name: e.target.value })}
            />
            {errors.first_name && (
              <p className="mt-1.5 text-xs text-lp-danger">{errors.first_name}</p>
            )}
          </div>
          <div>
            <Label className="mb-1.5 block text-[13px] font-semibold text-lp-ink">Last name</Label>
            <Input
              className="w-full"
              placeholder="e.g. Sharma"
              name="last name"
              value={user.last_name}
              onChange={(e) => setUser({ ...user, last_name: e.target.value })}
            />
            {errors.last_name && (
              <p className="mt-1.5 text-xs text-lp-danger">{errors.last_name}</p>
            )}
          </div>{" "}
          <div>
            <Label className="mb-1.5 block text-[13px] font-semibold text-lp-ink">Phone number</Label>
            <Input
              className="w-full"
              placeholder="e.g. 98765 43210"
              name="phone number"
              value={user.phone_number}
              onChange={(e) =>
                setUser({ ...user, phone_number: e.target.value })
              }
            />
            {errors.phone_number && (
              <p className="mt-1.5 text-xs text-lp-danger">{errors.phone_number}</p>
            )}
          </div>
          <div>
            <Label className="mb-1.5 block text-[13px] font-semibold text-lp-ink">Email *</Label>
            <Input
              className="w-full"
              placeholder="name@company.com"
              name="email"
              value={user.email}
              onChange={(e) => setUser({ ...user, email: e.target.value })}
            />
            {errors.email && (
              <p className="mt-1.5 text-xs text-lp-danger">{errors.email}</p>
            )}
          </div>
          <div>
            <Label className="mb-1.5 block text-[13px] font-semibold text-lp-ink">Password *</Label>
            <Input
              className="w-full"
              placeholder="Choose a password"
              name="password"
              value={user.password}
              onChange={(e) => setUser({ ...user, password: e.target.value })}
            />
            {errors.password && (
              <p className="mt-1.5 text-xs text-lp-danger">{errors.password}</p>
            )}
          </div>{" "}
        </div>
        <div className="mt-4 flex justify-end border-t border-lp-border bg-lp-canvas px-4 py-4">
        <Button
          className="h-10 w-full sm:w-auto"
          disabled={loader}
          onClick={() => handleSubmit()}
        >
          <Plus className="h-4 w-4" />
          {loader ? "Saving..." : "Add user"}
        </Button>
        </div>
      </div>

      {/* Existing users */}
      <div className="min-w-0 overflow-hidden rounded-xl border border-lp-border bg-lp-surface shadow-xs">
      <SectionHeader
        tone="pink"
        icon={Users}
        title="People with access"
        subtitle="Everyone who can sign in to HR."
        className="border-b border-lp-border"
      />
      <div className="divide-y divide-lp-border">
        {listUser?.map((dept) => (
          <div
            key={dept.id}
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 transition-colors hover:bg-lp-canvas"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="lp-tone--pink flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--t-soft)] text-[13px] font-semibold uppercase text-[var(--t-ink)] ring-2 ring-[var(--t-border)]">
                {dept.first_name?.[0]}
                {dept.last_name?.[0]}
              </span>
              <div className="min-w-0">
                <h4 className="text-sm font-semibold text-lp-ink">
                  {dept.first_name + " " + dept.last_name + ""}
                </h4>
                <p className="text-xs text-lp-ink-subtle break-all">{dept.email}</p>
              </div>
            </div>
            <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto">
              <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg bg-lp-canvas py-1 pl-2.5 pr-1 sm:flex-initial">
                <KeyRound className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle" />
                <Label className="hidden text-[13px] font-medium text-lp-ink-subtle sm:inline">Password</Label>
                <Input
                  className="h-8 w-full min-w-0 rounded-md text-[13px] sm:w-36"
                  placeholder="password"
                  type={`${viewPassword ? "text" : "password"}`}
                  name="password"
                  readOnly
                  value={dept.password_without_hash || ""}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 rounded-md text-lp-ink-muted hover:bg-lp-hover hover:text-lp-ink"
                  onClick={() => {
                    setViewPassword(!viewPassword);
                  }}
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 rounded-md text-lp-danger hover:bg-lp-danger-soft hover:text-lp-danger"
                onClick={() => {
                  ConfirmFn({
                    onDelete: async () => {
                      try {
                        const resp = await axiosInstance.delete(
                          `/user/new-user/${dept?.id}`
                        );
                        if (resp?.status === 200) {
                          getUser();
                        }
                      } catch (error) {
                        console.log(error);
                      }
                    },
                    text_no: "Cancel",
                    text_yes: "Delete",
                  });
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {listUser?.length == 0 && (
        <FriendlyEmpty
          tone="pink"
          icon={Users}
          title="No users yet"
          description="Add your first teammate using the form — they'll show up here."
        />
      )}
      </div>
      </div>
    </div>
  );
};

export default User;
