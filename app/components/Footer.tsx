"use client";
import { usePathname } from "next/navigation";
import { cn } from "@/app/lib/utils";
import { AuthSwitch } from "@/app/components/auth/AuthState";
import { RedesignedFooter } from "./footer/RedesignedFooter";
import s from "./footer/footer.module.css";

/**
 * Every page's footer. The landing page always shows the full footer.
 * On other phone screens, signed-in users navigate with the tab bar and
 * find these links in Settings.
 */
export default function Footer() {
  const pathname = usePathname();
  const landing = pathname === "/";
  return (
    <footer className={cn(s.footer, !landing && "mt-16 md:mt-24", !landing && s.shared)}>
      {landing ? (
        <RedesignedFooter landing />
      ) : (
        <AuthSwitch
          signedIn={
            <div className="hidden md:block">
              <RedesignedFooter landing={false} />
            </div>
          }
          signedOut={<RedesignedFooter landing={false} />}
        />
      )}
    </footer>
  );
}
