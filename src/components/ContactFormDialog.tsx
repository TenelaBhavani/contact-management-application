import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { contactSchema, type ContactFormValues } from "@/lib/validation";
import type { Contact } from "@/lib/types";
import { Loader2 } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial?: Contact | null;
  onSubmit: (values: ContactFormValues) => Promise<void>;
}

export function ContactFormDialog({ open, onOpenChange, initial, onSubmit }: Props) {
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { first_name: "", last_name: "", email: "", phone: "", address: "" },
  });

  useEffect(() => {
    if (open) {
      form.reset(initial ?? { first_name: "", last_name: "", email: "", phone: "", address: "" });
    }
  }, [open, initial, form]);

  const submitting = form.formState.isSubmitting;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl">{initial ? "Edit contact" : "New contact"}</DialogTitle>
          <DialogDescription>
            {initial ? "Update this contact's details." : "Add someone new to your contact list."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="First name" error={form.formState.errors.first_name?.message}>
              <Input autoFocus {...form.register("first_name")} placeholder="Jane" />
            </Field>
            <Field label="Last name" error={form.formState.errors.last_name?.message}>
              <Input {...form.register("last_name")} placeholder="Doe" />
            </Field>
          </div>
          <Field label="Email" error={form.formState.errors.email?.message}>
            <Input type="email" {...form.register("email")} placeholder="jane@example.com" />
          </Field>
          <Field label="Phone" error={form.formState.errors.phone?.message}>
            <Input {...form.register("phone")} placeholder="+1 555 123 4567" />
          </Field>
          <Field label="Address" error={form.formState.errors.address?.message}>
            <Textarea rows={2} {...form.register("address")} placeholder="123 Main St, City" />
          </Field>

          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting} className="bg-gradient-primary text-primary-foreground hover:opacity-90 transition-smooth">
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {initial ? "Save changes" : "Create contact"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive animate-fade-in">{error}</p>}
    </div>
  );
}
