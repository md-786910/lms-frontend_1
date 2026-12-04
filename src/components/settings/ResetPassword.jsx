import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeader } from "@/components/kit";
import { Label } from "@/components/ui/label";
import { KeySquare, Save, Eye, EyeOff } from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import { toast } from "react-toastify";
import { useAuth } from "../../contexts/AuthContext";

function ResetPassword() {
    const { user } = useAuth();
    const [loader, setLoader] = useState(false);
    const [passwordData, setPasswordData] = useState({
        password: "",
        confirm_password: "",
    });
    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setPasswordData({
            ...passwordData,
            [name]: value,
        });
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors({
                ...errors,
                [name]: "",
            });
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!passwordData.password) {
            newErrors.password = "Password is required";
        } else if (passwordData.password.length < 6) {
            newErrors.password = "Password must be at least 6 characters";
        }

        if (!passwordData.confirm_password) {
            newErrors.confirm_password = "Confirm password is required";
        } else if (passwordData.password !== passwordData.confirm_password) {
            newErrors.confirm_password = "Passwords do not match";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = async () => {
        if (!validateForm()) {
            return;
        }

        setLoader(true);
        try {
            // Determine endpoint based on role
            const endpoint = user?.role === "employee"
                ? "/employee/user/change-password"
                : "/user/change-password";

            const resp = await axiosInstance.post(endpoint, {
                password: passwordData.password,
                confirm_password: passwordData.confirm_password,
            });

            if (resp.status === 200) {
                toast.success("Password changed successfully");
                setPasswordData({
                    password: "",
                    confirm_password: "",
                });
            }
        } catch (error) {
            console.error("Password change failed:", error);
            toast.error(error?.response?.data?.message || "Failed to change password");
        } finally {
            setLoader(false);
        }
    };

    return (
        <>
            <Card className="overflow-hidden shadow-xs">
              <SectionHeader
                className="border-b border-lp-border"
                tone="slate"
                icon={KeySquare}
                title="Change your password"
                subtitle="Pick a new password with at least 6 characters."
              />
                <CardContent className="space-y-4 p-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="password"  className="text-[13px] font-medium text-lp-ink">New Password</Label>
                            <div className="relative">
                                <Input
                                    className="w-full pr-10"
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={passwordData.password}
                                    onChange={handleChange}
                                    placeholder="Enter new password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xs text-lp-ink-subtle hover:text-lp-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lp-focus"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-4 w-4" />
                                    ) : (
                                        <Eye className="h-4 w-4" />
                                    )}
                                </button>
                            </div>
                            {errors.password && (
                                <p className="mt-1.5 text-xs text-lp-danger">{errors.password}</p>
                            )}
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="confirm_password" className="text-[13px] font-medium text-lp-ink">Confirm Password</Label>
                            <div className="relative">
                                <Input
                                    className="w-full pr-10"
                                    id="confirm_password"
                                    type={showConfirmPassword ? "text" : "password"}
                                    name="confirm_password"
                                    value={passwordData.confirm_password}
                                    onChange={handleChange}
                                    placeholder="Confirm new password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xs text-lp-ink-subtle hover:text-lp-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lp-focus"
                                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff className="h-4 w-4" />
                                    ) : (
                                        <Eye className="h-4 w-4" />
                                    )}
                                </button>
                            </div>
                            {errors.confirm_password && (
                                <p className="mt-1.5 text-xs text-lp-danger">{errors.confirm_password}</p>
                            )}
                        </div>
                    </div>
                </CardContent>
                <div className="flex flex-col-reverse gap-2 border-t border-lp-border bg-lp-canvas px-4 py-4 sm:flex-row sm:justify-end">
                    <Button
                        onClick={handleSave}
                        disabled={loader}
                        className="w-full sm:w-auto"
                    >
                        <Save className="h-4 w-4" />
                        {loader ? "Saving..." : "Save new password"}
                    </Button>
                </div>
            </Card>
        </>
    );
}

export default ResetPassword;
