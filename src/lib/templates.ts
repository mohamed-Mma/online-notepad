import { v4 as uuidv4 } from "uuid";
import type { Template } from "@/types";

export const BUILT_IN_TEMPLATES: Template[] = [
  {
    id: "blank",
    name: "Blank",
    content: "",
    isBuiltIn: true,
  },
  {
    id: "meeting",
    name: "Meeting Notes",
    content: `<h1>Meeting Notes</h1><p><strong>Date:</strong> </p><p><strong>Attendees:</strong> </p><h2>Agenda</h2><ul><li></li></ul><h2>Discussion</h2><p></p><h2>Action Items</h2><ul data-type="taskList"><li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label></li></ul>`,
    isBuiltIn: true,
  },
  {
    id: "journal",
    name: "Daily Journal",
    content: `<h1>Daily Journal</h1><h2>Gratitude</h2><ul><li></li><li></li><li></li></ul><h2>Today's Goals</h2><ul data-type="taskList"><li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label></li></ul><h2>Reflections</h2><p></p>`,
    isBuiltIn: true,
  },
  {
    id: "todo",
    name: "To-do List",
    content: `<h1>To-do List</h1><ul data-type="taskList"><li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span>Task 1</span></label></li><li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span>Task 2</span></label></li><li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span>Task 3</span></label></li></ul>`,
    isBuiltIn: true,
  },
  {
    id: "ideas",
    name: "Ideas",
    content: `<h1>Ideas</h1><blockquote><p>Capture your thoughts here...</p></blockquote><h2>Ideas</h2><ul><li></li></ul><h2>Next Steps</h2><p></p>`,
    isBuiltIn: true,
  },
  {
    id: "project",
    name: "Project Notes",
    content: `<h1>Project Notes</h1><p><strong>Status:</strong> In Progress</p><p><strong>Owner:</strong> </p><h2>Overview</h2><p></p><h2>Milestones</h2><ul data-type="taskList"><li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label></li></ul><h2>Notes</h2><p></p>`,
    isBuiltIn: true,
  },
];

export function getAllTemplates(custom: Template[]): Template[] {
  return [...BUILT_IN_TEMPLATES, ...custom];
}

export function createCustomTemplate(name: string, content: string): Template {
  return {
    id: uuidv4(),
    name,
    content,
    isBuiltIn: false,
  };
}
