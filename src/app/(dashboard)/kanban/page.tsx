"use client";

import React from "react";
import { KanbanBoard } from "@/features/kanban/KanbanBoard";

export default function KanbanPage() {
  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <KanbanBoard />
    </div>
  );
}
