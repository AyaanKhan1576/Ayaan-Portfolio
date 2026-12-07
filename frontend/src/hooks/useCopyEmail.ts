/**
 * Module: useCopyEmail.ts
 * Description: Copies the contact email to the clipboard and exposes a short-lived status flag.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { config } from "../config";

export type CopyStatus = "idle" | "copied";

const STATUS_RESET_MS = 1800;

/**
 * Provides a best-effort email copy action.
 *
 * Returns
 * -------
 * { copyEmail: () => Promise<void>; copyStatus: CopyStatus }
 *     Action to copy the address and the current feedback status.
 */
export function useCopyEmail() {
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const copyEmail = useCallback(async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(config.emailAddress);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = config.emailAddress;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand("copy");
        textarea.remove();
        if (!copied) throw new Error("Copy command failed.");
      }
    } catch (error) {
      // Embedded browsers may block clipboard writes; the copy affordance stays best effort.
      console.warn("Email copy failed", error);
    }
    setCopyStatus("copied");
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopyStatus("idle"), STATUS_RESET_MS);
  }, []);

  return { copyEmail, copyStatus };
}
