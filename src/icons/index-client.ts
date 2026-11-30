"use client";
import type { IndexRow } from "./search";

let indexPromise: Promise<IndexRow[]> | null = null;

/** The search index (key, title, colour), fetched once per page. */
export const loadIndex = () => (indexPromise ??= fetch("/icon-index.json").then((r) => r.json() as Promise<IndexRow[]>));
