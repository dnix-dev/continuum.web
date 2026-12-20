import type { ReactNode } from "react";

export type ToastVariant = "success" | "undo" | "error" | "info" | "loading";

export interface ToastAction {
  label: string;
  onSelect: () => void;
}

/** What to show. Everything but the variant and the title is optional. */
export interface ToastInput {
  /** Showing again with the same id replaces that toast. */
  id?: string;
  variant: ToastVariant;
  title: string;
  /** Text, or text with an icon in it. */
  description?: ReactNode;
  /** Undo, Retry or the like. Closes the toast when pressed. */
  action?: ToastAction;
  /** A second choice beside it; the two then sit on their own line. */
  secondary?: ToastAction;
  /** Milliseconds; the variant's own time when left out. */
  duration?: number;
  /** Called when it is dismissed by you or by running out, not by the code. */
  onClose?: () => void;
}

export interface ToastItem extends ToastInput {
  id: string;
  /** Goes up when the same toast is shown again, to restart its timer. */
  stamp: number;
  leaving?: boolean;
}

/** How long each kind stays: errors and loading stay until dismissed. */
export const DURATION: Record<ToastVariant, number> = {
  undo: 6000,
  success: 3000,
  info: 3000,
  error: Infinity,
  loading: Infinity,
};

/** Added to each timed toast on a desktop. */
export const DESKTOP_EXTRA = 3000;

export const EXIT_MS = 140;
