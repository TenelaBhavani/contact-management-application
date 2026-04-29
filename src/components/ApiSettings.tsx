import { useState } from "react";
import { Settings, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiBase, setApiBase } from "@/lib/api";
import { toast } from "sonner";

export function ApiSettings({ onChange }: { onChange: () => void }) {
  const [value, setValue] = useState(getApiBase());
  const [open, setOpen] = useState(false);

  const save = () => {
    setApiBase(value.trim());
    toast.success(value ? "Connected to FastAPI backend" : "Using local storage");
    setOpen(false);
    onChange();
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" aria-label="API settings" className="transition-smooth">
          <Settings className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="space-y-3">
          <div>
            <h4 className="font-semibold">Backend API</h4>
            <p className="text-xs text-muted-foreground">
              Leave blank to use local storage. Set your FastAPI base URL to sync.
            </p>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Base URL</Label>
            <Input value={value} onChange={(e) => setValue(e.target.value)} placeholder="http://localhost:8000" />
          </div>
          <Button onClick={save} className="w-full bg-gradient-primary text-primary-foreground hover:opacity-90">
            <Check className="mr-2 h-4 w-4" /> Save
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
