"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAppStore } from "@/store/app-store";
import { useCallback, useState } from "react";
import { Upload, FileUp } from "lucide-react";
import { toast } from "sonner";

export function ImportDialog() {
  const { importOpen, setImportOpen, importFiles } = useAppStore();
  const [dragging, setDragging] = useState(false);

  const handleFiles = useCallback(
    async (files: FileList) => {
      const count = await importFiles(files);
      toast.success(`Imported ${count} note${count !== 1 ? "s" : ""}`);
      setImportOpen(false);
    },
    [importFiles, setImportOpen]
  );

  return (
    <Dialog open={importOpen} onOpenChange={setImportOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Import Notes</DialogTitle>
        </DialogHeader>
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragging ? "border-primary bg-primary/5" : "border-muted-foreground/25"
          }`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
          }}
        >
          <Upload className="size-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground mb-4">
            Drag and drop files here, or click to browse
          </p>
          <p className="text-xs text-muted-foreground mb-4">
            Supports Markdown (.md), Text (.txt), and JSON backup (.json)
          </p>
          <label className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium cursor-pointer hover:bg-accent transition-colors">
            <FileUp className="size-4" />
            Browse Files
            <input
              type="file"
              multiple
              accept=".md,.markdown,.txt,.json"
              className="hidden"
              onChange={(e) => e.target.files && handleFiles(e.target.files)}
            />
          </label>
        </div>
      </DialogContent>
    </Dialog>
  );
}
