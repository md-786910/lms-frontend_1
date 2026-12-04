import ResetPassword from "../../components/settings/ResetPassword";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHero } from "@/components/kit";
import { KeySquare } from "lucide-react";

const EmployeeResetPassword = () => {
    return (
        <div className="space-y-4 pb-4">
            <PageHero
              tone="slate"
              icon={KeySquare}
              eyebrow="Settings"
              title="Account settings"
              subtitle="Keep your account safe — change your password any time here."
            />
            <ResetPassword />
        </div>
    );
};

export default EmployeeResetPassword;
