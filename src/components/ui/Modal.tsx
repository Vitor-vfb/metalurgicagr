"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { Card } from "./Card";

type ModalMaxWidth = "md" | "lg" | "2xl" | "3xl";

const MAX_WIDTH_MAP: Record<ModalMaxWidth, string> = {
  md: "max-w-md",
  lg: "max-w-lg",
  "2xl": "max-w-2xl",
  "3xl": "max-w-3xl",
};

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subHeader?: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: ModalMaxWidth;
  zIndexClassName?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subHeader,
  footer,
  maxWidth = "2xl",
  zIndexClassName = "z-[9999]",
  bodyClassName = "p-6 overflow-y-auto space-y-5 flex-1",
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className={`fixed inset-0 ${zIndexClassName} flex items-center justify-center bg-black/60 backdrop-blur-[1px] p-4`}
    >
      <Card
        padding="none"
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${MAX_WIDTH_MAP[maxWidth]} max-h-[90vh] flex flex-col overflow-y-auto`}
      >
        {title !== undefined && (
          <div className="px-6 py-4 border-b border-borda flex items-center justify-between gap-3 bg-superficie shrink-0">
            <div className="flex items-center gap-2.5 flex-wrap">{title}</div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar modal"
              className="p-1.5 rounded-md text-grafite-muted hover:text-grafite hover:bg-fundo transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {subHeader}

        <div className={bodyClassName}>{children}</div>

        {footer}
      </Card>
    </div>
  );

  return createPortal(modalContent, document.body);
}
