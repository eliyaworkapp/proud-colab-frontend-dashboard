"use client";

import type { ReactElement } from "react";

import { Popover } from "@base-ui/react/popover";

interface ComingSoonPopoverProps {
  trigger: ReactElement;
  message?: string;
}

export function ComingSoonPopover({
  trigger,
  message = "Coming soon",
}: ComingSoonPopoverProps) {
  return (
    <Popover.Root>
      <Popover.Trigger
        render={trigger}
        openOnHover
        delay={120}
        closeDelay={80}
      />
      <Popover.Portal>
        <Popover.Positioner side="top" sideOffset={8} align="center">
          <Popover.Popup className="rounded-full bg-[#213C50] px-3 py-1.5 text-xs font-medium text-white shadow-[0_8px_24px_rgba(33,60,80,0.25)] outline-none">
            {message}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
