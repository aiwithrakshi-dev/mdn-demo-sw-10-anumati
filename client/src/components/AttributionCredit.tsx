// Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

import type { ReactNode } from "react";

type AttributionCreditProps = {
  children?: ReactNode;
};

export function AttributionCredit({ children }: AttributionCreditProps) {
  return (
    <footer className="attribution-credit" aria-label="Website attribution">
      <span>
        {children || "Designed and developed by"}{" "}
        <a
          href="https://www.mydesignnexus.in/"
          target="_blank"
          rel="noreferrer"
        >
          MyDesignNexus
        </a>
      </span>
      <a
        className="attribution-credit__contact"
        href="https://wa.me/918861241984"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact us on WhatsApp: +91 8861 241984"
      >
        <span>Contact us on WhatsApp</span>
        <span>+91 8861 241984</span>
      </a>
    </footer>
  );
}

type RouteFrameProps = {
  children: ReactNode;
  className?: string;
};

export function RouteFrame({ children, className = "" }: RouteFrameProps) {
  return (
    <div className={`route-frame ${className}`.trim()}>
      <div className="route-frame__content">{children}</div>
      <AttributionCredit />
    </div>
  );
}
