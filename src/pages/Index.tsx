import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Plus, Search, Moon, Sun, Users, Pencil, Trash2, Mail, Phone, MapPin, ArrowUpDown, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { ContactAvatar } from "@/components/ContactAvatar";
import { ContactFormDialog } from "@/components/ContactFormDialog";
import { ApiSettings } from "@/components/ApiSettings";
import { useTheme } from "@/hooks/useTheme";
import { api, getApiBase } from "@/lib/api";
import type { Contact } from "@/lib/types";
import type { ContactFormValues } from "@/lib/validation";

const PAGE_SIZE = 6;

const Index = () => {
  const { theme, toggle } = useTheme();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"name-asc" | "name-desc" | "newest">("name-asc");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Contact | null>(null);
  const [apiBase, setApiBase] = useState(getApiBase());

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.list();
      setContacts(data);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load contacts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = "Contacts — Modern Contact Manager";
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = contacts;
    if (q) {
      list = list.filter(c =>
        `${c.first_name} ${c.last_name} ${c.email} ${c.phone} ${c.address}`.toLowerCase().includes(q)
      );
    }
    list = [...list].sort((a, b) => {
      if (sort === "newest") return (b.created_at ?? "").localeCompare(a.created_at ?? "");
      const an = `${a.first_name} ${a.last_name}`.toLowerCase();
      const bn = `${b.first_name} ${b.last_name}`.toLowerCase();
      return sort === "name-asc" ? an.localeCompare(bn) : bn.localeCompare(an);
    });
    return list;
  }, [contacts, query, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  useEffect(() => { setPage(1); }, [query, sort]);

  const handleSubmit = async (values: ContactFormValues) => {
    const payload = {
      first_name: values.first_name!,
      last_name: values.last_name!,
      email: values.email!,
      phone: values.phone!,
      address: values.address!,
    };
    try {
      if (editing) {
        const updated = await api.update(editing.id, payload);
        setContacts(prev => prev.map(c => c.id === editing.id ? updated : c));
        toast.success("Contact updated");
      } else {
        const created = await api.create(payload);
        setContacts(prev => [created, ...prev]);
        toast.success("Contact created");
      }
      setFormOpen(false);
      setEditing(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong");
      throw e;
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await api.remove(confirmDelete.id);
      setContacts(prev => prev.filter(c => c.id !== confirmDelete.id));
      toast.success("Contact deleted");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to delete");
    } finally {
      setConfirmDelete(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle bg-gradient-mesh">
      <header className="border-b border-border/60 bg-background/70 backdrop-blur-xl sticky top-0 z-40">
        <div className="container flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-primary shadow-glow">
              <Users className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-base font-semibold leading-tight">Contacts</h1>
              <p className="text-xs text-muted-foreground leading-tight">
                {apiBase ? "Connected" : "Local mode"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ApiSettings onChange={() => { setApiBase(getApiBase()); load(); }} />
            <Button variant="outline" size="icon" onClick={toggle} aria-label="Toggle theme" className="transition-smooth">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button onClick={() => { setEditing(null); setFormOpen(true); }} className="bg-gradient-primary text-primary-foreground hover:opacity-90 transition-smooth shadow-md">
              <Plus className="mr-1.5 h-4 w-4" /> New
            </Button>
          </div>
        </div>
      </header>

      <main className="container py-8 md:py-12">
        <section className="mb-8 animate-fade-in">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            Your <span className="text-gradient">contact</span> hub
          </h2>
          <p className="mt-2 text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? "contact" : "contacts"} — search, sort and manage them with ease.
          </p>
        </section>

        <Card className="p-3 md:p-4 mb-6 flex flex-col md:flex-row gap-3 md:items-center shadow-md border-border/60 animate-fade-in">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, email, phone or address…"
              className="pl-9 h-11 border-border/60"
            />
          </div>
          <Select value={sort} onValueChange={(v) => setSort(v as typeof sort)}>
            <SelectTrigger className="md:w-56 h-11">
              <ArrowUpDown className="h-4 w-4 mr-1.5" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name-asc">Name (A → Z)</SelectItem>
              <SelectItem value="name-desc">Name (Z → A)</SelectItem>
              <SelectItem value="newest">Newest first</SelectItem>
            </SelectContent>
          </Select>
        </Card>

        {loading ? (
          <div className="flex items-center justify-center py-24 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin mr-2" /> Loading contacts…
          </div>
        ) : paged.length === 0 ? (
          <Card className="p-16 text-center border-dashed">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground mb-4">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-lg">No contacts found</h3>
            <p className="text-sm text-muted-foreground mt-1 mb-6">
              {query ? "Try a different search term." : "Get started by adding your first contact."}
            </p>
            {!query && (
              <Button onClick={() => { setEditing(null); setFormOpen(true); }} className="bg-gradient-primary text-primary-foreground hover:opacity-90">
                <Plus className="mr-1.5 h-4 w-4" /> Add contact
              </Button>
            )}
          </Card>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {paged.map((c, i) => (
                <Card
                  key={c.id}
                  className="group p-5 border-border/60 hover:border-primary/40 hover:shadow-elegant transition-smooth animate-fade-in hover:-translate-y-0.5"
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <div className="flex items-start gap-3">
                    <ContactAvatar contact={c} />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold leading-tight truncate">
                        {c.first_name} {c.last_name}
                      </h3>
                      <p className="text-xs text-muted-foreground truncate">{c.email}</p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 text-sm">
                    <Row icon={<Mail className="h-3.5 w-3.5" />} text={c.email} href={`mailto:${c.email}`} />
                    <Row icon={<Phone className="h-3.5 w-3.5" />} text={c.phone} href={`tel:${c.phone}`} />
                    <Row icon={<MapPin className="h-3.5 w-3.5" />} text={c.address} />
                  </div>

                  <div className="mt-5 flex gap-2 opacity-0 group-hover:opacity-100 transition-smooth">
                    <Button size="sm" variant="outline" className="flex-1" onClick={() => { setEditing(c); setFormOpen(true); }}>
                      <Pencil className="h-3.5 w-3.5 mr-1.5" /> Edit
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1 text-destructive hover:bg-destructive hover:text-destructive-foreground hover:border-destructive" onClick={() => setConfirmDelete(c)}>
                      <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Delete
                    </Button>
                  </div>
                </Card>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                <Button variant="outline" size="icon" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm text-muted-foreground px-2">
                  Page <span className="font-medium text-foreground">{currentPage}</span> of {totalPages}
                </span>
                <Button variant="outline" size="icon" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </main>

      <ContactFormDialog
        open={formOpen}
        onOpenChange={(v) => { setFormOpen(v); if (!v) setEditing(null); }}
        initial={editing}
        onSubmit={handleSubmit}
      />

      <AlertDialog open={!!confirmDelete} onOpenChange={(v) => !v && setConfirmDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this contact?</AlertDialogTitle>
            <AlertDialogDescription>
              {confirmDelete && <>This will permanently remove <strong>{confirmDelete.first_name} {confirmDelete.last_name}</strong> from your contacts.</>}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

function Row({ icon, text, href }: { icon: React.ReactNode; text: string; href?: string }) {
  const content = (
    <span className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-smooth min-w-0">
      <span className="text-primary shrink-0">{icon}</span>
      <span className="truncate">{text}</span>
    </span>
  );
  return href ? <a href={href} className="block">{content}</a> : content;
}

export default Index;
