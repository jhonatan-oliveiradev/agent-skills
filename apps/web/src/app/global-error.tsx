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

type GlobalErrorProps = Readonly<{
  error: Error & { digest?: string };
  reset: () => void;
}>;

export default function GlobalError({ reset }: GlobalErrorProps) {
  const pathname = usePathname();
  const locale = localeFromPathname(pathname);
  const copy = globalStateCopy[locale].error;

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className="bg-canvas font-display text-foreground antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <main className="global-document-state" id="main-content">
            <section
              className="shell global-state global-state--error"
              data-code="500"
              data-global-state="error"
            >
              <RouteArt figure="column" ground="black" />
              <div className="global-state__body">
                <p className="global-state__status">{copy.status}</p>
                <h1>{copy.title}</h1>
                <p className="global-state__summary">{copy.summary}</p>
                <div className="global-state__actions">
                  <button className="button button--primary" onClick={reset} type="button">
                    {copy.retry}
                  </button>
                  <Link className="button button--secondary" href={`/${locale}/skills` as Route}>
                    {copy.skills}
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
