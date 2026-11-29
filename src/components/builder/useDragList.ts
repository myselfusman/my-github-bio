"use client";
import { useState } from "react";

/**
 * Native drag-and-drop reordering for a list; the arrow buttons that call
 * move() are the keyboard way to do the same thing.
 */
export function useDragList<T>(items: T[], onChange: (next: T[]) => void) {
  const [from, setFrom] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);

  const move = (i: number, j: number) => {
    if (j < 0 || j >= items.length || i === j) return;
    const next = [...items];
    const [x] = next.splice(i, 1);
    next.splice(j, 0, x);
    onChange(next);
  };

  const item = (i: number) => ({
    draggable: true,
    onDragStart: (e: React.DragEvent) => {
      setFrom(i);
      e.dataTransfer.effectAllowed = "move";
    },
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault();
      setOver(i);
    },
    onDragLeave: () => setOver((o) => (o === i ? null : o)),
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      if (from !== null) move(from, i);
      setFrom(null);
      setOver(null);
    },
    onDragEnd: () => {
      setFrom(null);
      setOver(null);
    },
  });

  return { item, move, over };
}
