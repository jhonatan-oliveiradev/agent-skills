"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { RouteArt } from "@/components/editorial/route-art";
import { ThemeProvider } from "@/components/theme-provider";
import { globalStateCopy } from "@/lib/global-state-copy";
import { localeFromPathname } from "@/lib/locale-from-pathname";
import "./globals.css";
import "./ui-hardening.css";

export default function GlobalNotFound() {
  const pathname = usePathname();
  const locale = localeFromPathname(pathname);
  const copy = globalStateCopy[locale].notFound;

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className="bg-canvas font-display text-foreground antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <main className="global-document-state" id="main-content">
            <section
              className="shell global-state global-state--not-found"
              data-code="404"
              data-global-state="not-found"
            >
              <RouteArt figure="stone" ground="blue" />
              <div className="global-state__body">
                <p className="global-state__status">{copy.status}</p>
                <h1>{copy.title}</h1>
                <p className="global-state__summary">{copy.summary}</p>
                <div className="global-state__actions">
                  <Link className="button button--primary" href={`/${locale}/skills` as Route}>
                    {copy.skills}
                  </Link>
                  <Link className="button button--secondary" href={`/${locale}` as Route}>
                    {copy.home}
                  </Link>
                </div>
              </div>
            </section>
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
