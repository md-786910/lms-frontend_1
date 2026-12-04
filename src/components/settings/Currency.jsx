import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeader } from "@/components/kit";
import { TabsContent } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CloudCog, Save, IndianRupee } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import axiosInstance from "../../api/axiosInstance";

function Currency() {
  const { toast } = useToast();

  const [prefixData, setPrefixData] = useState({
    name: "",
    symbol: "",
    id: "",
  });

  const [currencies, setCurrencies] = useState([]);

  const getCurrencies = async () => {
    try {
      const resp = await axiosInstance.get("/setting/currency");
      if (resp.status === 200) {
        const d = resp.data?.data?.map((i) => ({
          id: i.id,
          name: i.name,
          symbol: i.symbol,
        }));
        setCurrencies(d);

        // set default currency
        const defaultCurr = resp.data?.data?.find((t) => t.default);
        setPrefixData({
          id: defaultCurr?.id ?? "1",
          name: defaultCurr?.name ?? "Indian Rupee",
          symbol: defaultCurr?.symbol ?? "₹",
        });
      }
    } catch (error) {
      console.error(
        "Currency options fetch error:",
        error.response?.data || error.message
      );
    }
  };

  const handleSave = async () => {
    try {
      const { id, name, symbol } = prefixData;
      if (!id) {
        alert("id is required");
        return;
      }
      const resp = await axiosInstance.put(`/setting/currency/${id}`, {
        name,
        symbol,
        default_currency: true,
      });
      if (resp.status === 200) {
        getCurrencies();
        toast({
          title: "Currency Saved",
          description: "Currency settings have been updated.",
        });
      }
    } catch (error) {
      console.log("Save error:", error.response?.data || error.message);
    }
  };

  useEffect(() => {
    getCurrencies();
  }, []);

  return (
    <Card className="overflow-hidden shadow-xs">
      <SectionHeader
        className="border-b border-lp-border"
        tone="amber"
        icon={IndianRupee}
        title="Currency"
        subtitle="Choose the currency used for salaries and payroll."
      />
      <CardContent className="space-y-4 p-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="currency" className="text-[13px] font-medium text-lp-ink">Default Currency</Label>
            <Select
              className="w-full"
              disabled
              value={prefixData.name}
              onValueChange={(value) => {
                const selected = currencies.find((c) => c.name === value);
                setPrefixData({
                  name: selected.name,
                  symbol: selected?.symbol || "",
                  id: selected.id,
                });
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a currency" />
              </SelectTrigger>
              <SelectContent>
                {currencies.map((currency) => (
                  <SelectItem key={currency.name} value={currency.name}>
                    {currency.name} - {currency.symbol}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="currencySymbol" className="text-[13px] font-medium text-lp-ink">Currency Symbol</Label>
            <Input
              className="w-full"
              disabled
              id="currencySymbol"
              value={prefixData.symbol}
              onChange={(e) =>
                setPrefixData({
                  ...prefixData,
                  symbol: e.target.value,
                })
              }
            />
          </div>
        </div>
      </CardContent>
      <div className="flex flex-col-reverse gap-2 border-t border-lp-border bg-lp-canvas px-4 py-4 sm:flex-row sm:justify-end">
        <Button
          // onClick={() => handleSave()}
          // disabled
          className="w-full sm:w-auto"
        >
          <Save className="h-4 w-4" />
          Save currency settings
        </Button>
      </div>
    </Card>
  );
}

export default Currency;
