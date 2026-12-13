"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useAppStore } from "@/store/app-store";
import { useTheme } from "next-themes";
import { useEffect } from "react";
import { countWords, stripHtml } from "@/lib/note-utils";
import { getStorageUsage } from "@/lib/db";
import { useState } from "react";
import { formatBytes } from "@/lib/format";
import { readAutoBackupNotes } from "@/lib/backup";
import { restoreNotesFromBackup } from "@/lib/db";
import { toast } from "sonner";

export function SettingsDialog() {
  const {
    settingsOpen,
    setSettingsOpen,
    settings,
    updateSettings,
    setTheme: setAppTheme,
    notes,
    setSortBy,
    emptyTrash,
    trashedNotes,
    loadNotes,
  } = useAppStore();

  const { setTheme } = useTheme();
  const [storageUsed, setStorageUsed] = useState(0);

  useEffect(() => {
    if (settingsOpen) {
      getStorageUsage().then(setStorageUsed);
    }
  }, [settingsOpen]);

  const totalWords = notes.reduce((sum, n) => sum + countWords(stripHtml(n.content)), 0);
  const avgLength = notes.length ? Math.round(totalWords / notes.length) : 0;
  const longest = notes.reduce(
    (max, n) => Math.max(max, countWords(stripHtml(n.content))),
    0
  );

  const handleThemeChange = (theme: "light" | "dark" | "system") => {
    setAppTheme(theme);
    setTheme(theme);
  };

  return (
    <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <section className="space-y-3">
            <h3 className="text-sm font-medium">Appearance</h3>
            <div className="flex items-center justify-between">
              <Label>Theme</Label>
              <Select value={settings.theme} onValueChange={(v) => handleThemeChange(v as "light" | "dark" | "system")}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between">
              <Label>Font</Label>
              <Select
                value={settings.fontFamily}
                onValueChange={(v) => updateSettings({ fontFamily: v as typeof settings.fontFamily })}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="inter">Inter</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                  <SelectItem value="mono">Mono</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Font Size</Label>
                <span className="text-sm text-muted-foreground">{settings.fontSize}px</span>
              </div>
              <Slider
                value={[settings.fontSize]}
                onValueChange={(v) => updateSettings({ fontSize: Array.isArray(v) ? v[0] : v })}
                min={12}
                max={24}
                step={1}
              />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Line Height</Label>
                <span className="text-sm text-muted-foreground">{settings.lineHeight}</span>
              </div>
              <Slider
                value={[settings.lineHeight * 10]}
                onValueChange={(v) => {
                  const val = Array.isArray(v) ? v[0] : v;
                  updateSettings({ lineHeight: val / 10 });
                }}
                min={12}
                max={25}
                step={1}
              />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Editor Width</Label>
                <span className="text-sm text-muted-foreground">{settings.editorWidth}px</span>
              </div>
              <Slider
                value={[settings.editorWidth]}
                onValueChange={(v) => updateSettings({ editorWidth: Array.isArray(v) ? v[0] : v })}
                min={480}
                max={1200}
                step={20}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Word Wrap</Label>
              <Switch
                checked={settings.wordWrap}
                onCheckedChange={(v) => updateSettings({ wordWrap: v })}
              />
            </div>
          </section>

          <Separator />

          <section className="space-y-3">
            <h3 className="text-sm font-medium">Organization</h3>
            <div className="flex items-center justify-between">
              <Label>Sort By</Label>
              <Select value={settings.sortBy} onValueChange={(v) => setSortBy(v as typeof settings.sortBy)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recently_edited">Recently Edited</SelectItem>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="oldest">Oldest</SelectItem>
                  <SelectItem value="alphabetical">Alphabetical</SelectItem>
                  <SelectItem value="manual">Manual</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </section>

          <Separator />

          <section className="space-y-3">
            <h3 className="text-sm font-medium">Statistics</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-muted-foreground">Total Notes</p>
                <p className="text-lg font-semibold">{notes.length}</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-muted-foreground">Words Written</p>
                <p className="text-lg font-semibold">{totalWords.toLocaleString()}</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-muted-foreground">Avg Length</p>
                <p className="text-lg font-semibold">{avgLength} words</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-muted-foreground">Longest Note</p>
                <p className="text-lg font-semibold">{longest} words</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/50 col-span-2">
                <p className="text-muted-foreground">Storage Used</p>
                <p className="text-lg font-semibold">{formatBytes(storageUsed)}</p>
              </div>
            </div>
          </section>

          <Separator />

          <section className="space-y-3">
            <h3 className="text-sm font-medium">Data</h3>
            <p className="text-sm text-muted-foreground">
              Notes are stored in this browser only. Use the same site URL after deploys so your data stays attached to this origin.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                const backupNotes = readAutoBackupNotes();
                if (!backupNotes?.length) {
                  toast.error("No local backup found in this browser");
                  return;
                }
                if (
                  !confirm(
                    `Restore ${backupNotes.length} note(s) from the latest local backup? Notes with the same IDs will be updated.`
                  )
                ) {
                  return;
                }
                await restoreNotesFromBackup(backupNotes);
                await loadNotes();
                toast.success("Backup restored");
              }}
            >
              Restore Local Backup
            </Button>
          </section>

          <Separator />

          <section className="space-y-3">
            <h3 className="text-sm font-medium">Trash</h3>
            <p className="text-sm text-muted-foreground">
              {trashedNotes.length} note{trashedNotes.length !== 1 ? "s" : ""} in trash
            </p>
            {trashedNotes.length > 0 && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  if (confirm("Permanently delete all trashed notes?")) emptyTrash();
                }}
              >
                Empty Trash
              </Button>
            )}
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
