import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PageLayout } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { Plus, Search, FolderOpen, FileText, Star, StarOff, Trash2, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useNotes, useCreateNote, useUpdateNote, useDeleteNote } from "@/hooks/useNotes";
import { useToast } from "@/hooks/use-toast";
import { format, parseISO } from "date-fns";

const subjectColors: Record<string, string> = {
  Mathematics: "bg-primary/10 text-primary",
  English: "bg-accent/10 text-accent",
  Science: "bg-success/10 text-success",
  History: "bg-warning/10 text-warning",
};

const subjects = ["Mathematics", "English", "Science", "History", "Geography", "Other"];

const Notes = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const { data: notes, isLoading } = useNotes();
  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const deleteNote = useDeleteNote();

  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "starred">("all");
  const [showForm, setShowForm] = useState(false);
  const [newNote, setNewNote] = useState({
    title: "",
    content: "",
    subject: "Mathematics",
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  const toggleStar = async (id: string, starred: boolean) => {
    try {
      await updateNote.mutateAsync({ id, starred: !starred });
    } catch {
      toast({ variant: "destructive", title: "Failed to update note" });
    }
  };

  const handleDeleteNote = async (id: string) => {
    try {
      await deleteNote.mutateAsync(id);
      toast({ title: "Note deleted" });
    } catch {
      toast({ variant: "destructive", title: "Failed to delete note" });
    }
  };

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.title.trim()) return;

    try {
      await createNote.mutateAsync(newNote);
      setNewNote({ title: "", content: "", subject: "Mathematics" });
      setShowForm(false);
      toast({ title: "Note created!" });
    } catch {
      toast({ variant: "destructive", title: "Failed to create note" });
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const filteredNotes = (notes || [])
    .filter((note) => {
      if (filter === "starred") return note.starred;
      return true;
    })
    .filter((note) =>
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (note.content || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.subject.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const groupedNotes = filteredNotes.reduce((acc, note) => {
    if (!acc[note.subject]) {
      acc[note.subject] = [];
    }
    acc[note.subject].push(note);
    return acc;
  }, {} as Record<string, typeof filteredNotes>);

  return (
    <PageLayout title="Notes">
      {/* Search bar */}
      <div className="relative mb-4 animate-slide-up">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search notes..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-card border border-border/50 rounded-2xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
        />
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 animate-slide-up" style={{ animationDelay: "0.05s" }}>
        <button
          onClick={() => setFilter("all")}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200",
            filter === "all"
              ? "gradient-primary text-primary-foreground shadow-glow"
              : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
          )}
        >
          <FolderOpen className="w-4 h-4" />
          All Notes
        </button>
        <button
          onClick={() => setFilter("starred")}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200",
            filter === "starred"
              ? "gradient-accent text-accent-foreground shadow-lg"
              : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
          )}
        >
          <Star className="w-4 h-4" />
          Starred
        </button>
      </div>

      {/* Notes grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedNotes).map(([subject, subjectNotes], sectionIndex) => (
            <div key={subject} className="animate-slide-up" style={{ animationDelay: `${0.1 + sectionIndex * 0.05}s` }}>
              <div className="flex items-center gap-2 mb-3">
                <span className={cn("px-2 py-1 rounded-lg text-xs font-medium", subjectColors[subject] || "bg-secondary text-secondary-foreground")}>
                  {subject}
                </span>
                <span className="text-xs text-muted-foreground">
                  {subjectNotes.length} note{subjectNotes.length !== 1 ? "s" : ""}
                </span>
              </div>

              <div className="grid gap-3">
                {subjectNotes.map((note, noteIndex) => (
                  <div
                    key={note.id}
                    className="group bg-card rounded-2xl p-4 shadow-card border border-border/50 hover:shadow-md transition-all duration-200 cursor-pointer animate-slide-up"
                    style={{ animationDelay: `${0.1 + (sectionIndex * 0.05) + (noteIndex * 0.03)}s` }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                        <h3 className="font-semibold text-foreground">{note.title}</h3>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleStar(note.id, note.starred);
                          }}
                          className="p-1.5 rounded-lg hover:bg-secondary transition-colors"
                        >
                          {note.starred ? (
                            <Star className="w-4 h-4 text-warning fill-warning" />
                          ) : (
                            <StarOff className="w-4 h-4 text-muted-foreground" />
                          )}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteNote(note.id);
                          }}
                          className="p-1.5 rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                      {note.content || "No content"}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        {format(parseISO(note.updated_at), "MMM d")}
                      </span>
                      {note.starred && (
                        <Star className="w-3.5 h-3.5 text-warning fill-warning" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && filteredNotes.length === 0 && (
        <div className="text-center py-12 animate-fade-in">
          <FileText className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
          <p className="text-muted-foreground">
            {searchQuery ? "No notes found" : "No notes yet"}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {searchQuery ? "Try a different search" : "Create your first note!"}
          </p>
        </div>
      )}

      {/* Add Note Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="bg-card rounded-3xl p-6 w-full max-w-md shadow-lg border border-border/50 animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-foreground">New Note</h2>
              <button
                onClick={() => setShowForm(false)}
                className="p-2 rounded-lg hover:bg-secondary transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNote} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Title</label>
                <input
                  type="text"
                  value={newNote.title}
                  onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                  placeholder="Note title"
                  className="w-full px-4 py-3 bg-secondary border border-border/50 rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Subject</label>
                <select
                  value={newNote.subject}
                  onChange={(e) => setNewNote({ ...newNote, subject: e.target.value })}
                  className="w-full px-4 py-3 bg-secondary border border-border/50 rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  {subjects.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Content</label>
                <textarea
                  value={newNote.content}
                  onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                  placeholder="Write your notes here..."
                  rows={4}
                  className="w-full px-4 py-3 bg-secondary border border-border/50 rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                />
              </div>

              <Button
                type="submit"
                className="w-full mt-4"
                disabled={createNote.isPending}
              >
                {createNote.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  "Create Note"
                )}
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* FAB */}
      <Button
        size="lg"
        className="fixed bottom-24 right-4 w-14 h-14 rounded-full shadow-glow"
        onClick={() => setShowForm(true)}
      >
        <Plus className="w-6 h-6" />
      </Button>
    </PageLayout>
  );
};

export default Notes;
