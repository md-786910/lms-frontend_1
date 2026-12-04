import { FileX, Database } from "lucide-react";
import { FriendlyEmpty } from "@/components/kit";

const NoDataFound = ({
  icon: Icon = FileX,
  title = "No data found",
  description = "There are no items to display at the moment.",
}) => {
  return (
    <FriendlyEmpty
      tone="slate"
      icon={Icon}
      title={title}
      description={description}
    />
  );
};

export default NoDataFound;
