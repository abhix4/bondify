"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { useLocale } from "../locale-provider";

type PanelProps = {
  title: string;
  description: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
  blurBackdrop?: boolean;
  busy?: boolean;
  closeLabel?: string;
};

export function DialogPanel({
  title,
  description,
  children,
  footer,
  className = "",
  blurBackdrop = true,
  busy = false,
  closeLabel,
}: PanelProps) {
  const { t } = useLocale();
  const dismissLabel = closeLabel ?? t("common.close");
  return (
    <Dialog.Portal>
      <Dialog.Overlay
        className="ui-backdrop dialog-veil"
        style={blurBackdrop ? undefined : { backdropFilter: "none" }}
      />
      <Dialog.Content className={`ui-dialog ${className}`} aria-busy={busy}>
        <div className="dialog-heading">
          <Dialog.Title>{title}</Dialog.Title>
          <Dialog.Close
            className="app-button is-icon dialog-close"
            aria-label={dismissLabel}
            disabled={busy}
          >
            <X />
          </Dialog.Close>
        </div>
        <div className="dialog-body">
          <Dialog.Description className="dialog-description">{description}</Dialog.Description>
          {children}
        </div>
        {footer && <div className="dialog-footer">{footer}</div>}
      </Dialog.Content>
    </Dialog.Portal>
  );
}
