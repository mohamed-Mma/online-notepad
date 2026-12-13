"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/app-store";
import { getAllTemplates } from "@/lib/templates";
import { FileText } from "lucide-react";

export function TemplatesDialog() {
  const { templatesOpen, setTemplatesOpen, createNewNote, settings } = useAppStore();
  const templates = getAllTemplates(settings.customTemplates);

  return (
    <Dialog open={templatesOpen} onOpenChange={setTemplatesOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Choose a Template</DialogTitle>
        </DialogHeader>
        <div className="grid gap-2">
          {templates.map((template) => (
            <Button
              key={template.id}
              variant="outline"
              className="justify-start h-auto py-3"
              onClick={() => {
                createNewNote(template);
                setTemplatesOpen(false);
              }}
            >
              <FileText className="mr-2 size-4 shrink-0" />
              <div className="text-left">
                <p className="font-medium">{template.name}</p>
                {template.isBuiltIn && (
                  <p className="text-xs text-muted-foreground">Built-in template</p>
                )}
              </div>
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
