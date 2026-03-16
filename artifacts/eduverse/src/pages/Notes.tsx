import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useGetNotes, useCreateNote, useDeleteNote, type Note } from "@workspace/api-client-react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { PenTool, Printer, Download, Trash2, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Notes() {
  const { data: notes, isLoading, refetch } = useGetNotes();
  const { mutate: createNote, isPending: isCreating } = useCreateNote({ onSuccess: () => { refetch(); setIsNewOpen(false); } });
  const { mutate: deleteNote } = useDeleteNote({ onSuccess: () => refetch() });

  const [activeNote, setActiveNote] = useState<Note | null>(null);
  const [isNewOpen, setIsNewOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");

  if (isLoading) return <AppLayout><LoadingSpinner /></AppLayout>;

  const handlePrint = () => {
    window.print();
  };

  const handleExportWord = () => {
    if (!activeNote) return;
    const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>EduVerse Note</title></head><body>";
    const footer = "</body></html>";
    const sourceHTML = header + `<h1>${activeNote.title}</h1><p>${activeNote.content.replace(/\n/g, '<br/>')}</p>` + footer;
    
    const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
    const fileDownload = document.createElement("a");
    document.body.appendChild(fileDownload);
    fileDownload.href = source;
    fileDownload.download = `${activeNote.title.replace(/\s+/g, '_')}.doc`;
    fileDownload.click();
    document.body.removeChild(fileDownload);
  };

  const handleCreate = () => {
    if (!newTitle.trim() || !newContent.trim()) return;
    createNote({ data: { title: newTitle, content: newContent } });
  };

  return (
    <AppLayout>
      <div className="flex flex-col md:flex-row gap-6 h-[calc(100vh-8rem)]">
        
        {/* SIDEBAR LIST */}
        <div className="w-full md:w-80 flex flex-col gap-4 no-print">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black flex items-center gap-2">
              <PenTool className="w-6 h-6 text-primary" /> Notebook
            </h2>
            <button 
              onClick={() => { setIsNewOpen(true); setActiveNote(null); setNewTitle(""); setNewContent(""); }}
              className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center gamified-button shadow-sm"
            >
              <Plus className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-2">
            {notes?.map(note => (
              <div 
                key={note.id}
                onClick={() => { setActiveNote(note); setIsNewOpen(false); }}
                className={cn(
                  "gamified-card p-4 cursor-pointer transition-all border-l-4",
                  activeNote?.id === note.id ? "border-l-primary bg-primary/5" : "border-l-transparent hover:bg-muted"
                )}
              >
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-lg line-clamp-1">{note.title}</h3>
                  <button 
                    onClick={(e) => { e.stopPropagation(); deleteNote({ noteId: note.id }); }}
                    className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                {note.subjectName && (
                  <span className="text-[10px] font-bold uppercase bg-muted px-2 py-0.5 rounded-md mt-2 inline-block">
                    {note.subjectName}
                  </span>
                )}
                <p className="text-sm font-bold text-muted-foreground mt-2 line-clamp-2">
                  {note.content}
                </p>
              </div>
            ))}
            {notes?.length === 0 && !isNewOpen && (
              <div className="text-center p-8 bg-muted rounded-2xl border-2 border-dashed border-border">
                <p className="font-bold text-muted-foreground">No notes yet. Click + to start writing!</p>
              </div>
            )}
          </div>
        </div>

        {/* EDITOR / VIEWER */}
        <div className="flex-1 flex flex-col min-h-0 gamified-card bg-card p-0 overflow-hidden relative">
          {isNewOpen ? (
            <div className="p-6 md:p-8 flex flex-col h-full bg-[#fdfbf7] dark:bg-card">
              <div className="flex justify-between items-center mb-6 border-b-2 border-border pb-4">
                <input 
                  type="text" 
                  placeholder="Note Title..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="text-3xl font-black bg-transparent border-none outline-none w-full placeholder:text-muted-foreground/30"
                />
                <button onClick={() => setIsNewOpen(false)} className="p-2 bg-muted rounded-full text-muted-foreground hover:text-foreground">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <textarea 
                placeholder="Start typing your awesome notes here..."
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                className="flex-1 w-full resize-none bg-transparent border-none outline-none font-sans font-bold text-lg text-foreground/80 placeholder:text-muted-foreground/30 leading-relaxed"
              />
              <div className="mt-4 pt-4 border-t-2 border-border flex justify-end">
                <button 
                  onClick={handleCreate}
                  disabled={isCreating || !newTitle || !newContent}
                  className="px-6 py-3 bg-primary text-white font-bold rounded-xl gamified-button shadow-sm disabled:opacity-50"
                >
                  {isCreating ? "Saving..." : "Save Note"}
                </button>
              </div>
            </div>
          ) : activeNote ? (
            <div className="flex flex-col h-full">
              <div className="p-6 border-b-2 border-border flex justify-between items-center bg-muted/30 no-print">
                <h3 className="font-bold text-muted-foreground">Viewing Note</h3>
                <div className="flex gap-2">
                  <button onClick={handlePrint} className="flex items-center gap-2 px-4 py-2 bg-card border-2 border-border rounded-lg font-bold hover:bg-muted gamified-button text-sm">
                    <Printer className="w-4 h-4" /> Print PDF
                  </button>
                  <button onClick={handleExportWord} className="flex items-center gap-2 px-4 py-2 bg-[#2b579a] text-white rounded-lg font-bold hover:bg-[#2b579a]/90 gamified-button shadow-sm text-sm">
                    <Download className="w-4 h-4" /> Word
                  </button>
                </div>
              </div>
              
              <div id="print-area" className="p-8 md:p-12 overflow-y-auto bg-white text-black min-h-full">
                <h1 className="text-4xl font-black mb-6 border-b-4 border-black/10 pb-4">{activeNote.title}</h1>
                <div className="prose prose-lg max-w-none font-medium whitespace-pre-wrap leading-relaxed text-black/80">
                  {activeNote.content}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-muted/10 no-print">
              <div className="w-24 h-24 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
                <PenTool className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-black mb-2">Select a Note</h3>
              <p className="text-muted-foreground font-bold max-w-sm">Choose a note from the sidebar or create a new one to start writing.</p>
            </div>
          )}
        </div>

      </div>
    </AppLayout>
  );
}
