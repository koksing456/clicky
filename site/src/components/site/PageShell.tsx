import type { PropsWithChildren } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { supportEmail } from "@/lib/api";

export function SiteLinksRow() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-slate-400">
      <Link className="transition-colors hover:text-black" to="/manage">
        manage billing
      </Link>
      <Link className="transition-colors hover:text-black" to="/legal/privacy">
        privacy
      </Link>
      <Link className="transition-colors hover:text-black" to="/legal/terms">
        terms
      </Link>
      <a
        className="transition-colors hover:text-black"
        href={`mailto:${supportEmail}`}
      >
        support
      </a>
    </div>
  );
}

interface PageShellProps extends PropsWithChildren {
  description: string;
  eyebrow: string;
  title: string;
}

export function PageShell({
  children,
  description,
  eyebrow,
  title,
}: PageShellProps) {
  return (
    <div className="min-h-screen bg-white text-black">
      <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col items-center px-6 pb-16 pt-24 text-center sm:pt-28">
        <div className="w-full max-w-2xl space-y-5">
          <Badge className="w-fit border-slate-200 text-slate-500" variant="outline">
            {eyebrow}
          </Badge>
          <div className="space-y-3">
            <h1 className="font-heading text-5xl font-semibold tracking-tight text-black sm:text-6xl">
              {title}
            </h1>
            <p className="mx-auto max-w-xl text-lg leading-8 text-slate-500">
              {description}
            </p>
          </div>
        </div>

        <div className="mt-12 w-full">{children}</div>

        <div className="mt-auto pt-16">
          <SiteLinksRow />
        </div>
      </main>
    </div>
  );
}
