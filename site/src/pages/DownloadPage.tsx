import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  CircleAlertIcon,
  DownloadIcon,
  ExternalLinkIcon,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardPanel,
  CardTitle,
} from "@/components/ui/card";
import { PageShell } from "@/components/site/PageShell";
import { getDownloadSession, supportEmail } from "@/lib/api";

function formatExpiryTimestamp(expiresAt: string) {
  const expiryDate = new Date(expiresAt);

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    month: "short",
  }).format(expiryDate);
}

export function DownloadPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id")?.trim() ?? "";
  const [downloadState, setDownloadState] = useState<
    | {
        artifactFileName: string;
        downloadUrl: string;
        expiresAt: string;
        status: "ready";
      }
    | { message: string; status: "error" }
    | { status: "loading" }
  >(
    sessionId
      ? { status: "loading" }
      : {
          message:
            "We couldn't find a completed checkout session for this download.",
          status: "error",
        },
  );

  useEffect(() => {
    if (!sessionId) {
      return;
    }
    let wasCanceled = false;

    async function loadDownloadSession() {
      try {
        const downloadSession = await getDownloadSession(sessionId);

        if (wasCanceled) {
          return;
        }

        setDownloadState({
          ...downloadSession,
          status: "ready",
        });
      } catch (error) {
        if (wasCanceled) {
          return;
        }

        const message =
          error instanceof Error
            ? error.message
            : "We couldn't verify this purchase right now.";

        setDownloadState({
          message,
          status: "error",
        });
      }
    }

    void loadDownloadSession();

    return () => {
      wasCanceled = true;
    };
  }, [sessionId]);

  return (
    <PageShell
      description="We verify the checkout session, then issue a short-lived download link for your Neara build."
      eyebrow="Download"
      title="Get your Neara build"
    >
      {downloadState.status === "loading" ? (
        <Card className="border-slate-200 bg-white text-left shadow-none">
          <CardHeader>
            <CardTitle>Verifying your purchase</CardTitle>
            <CardDescription className="text-slate-500">
              This usually takes just a moment.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : null}

      {downloadState.status === "ready" ? (
        <Card className="border-slate-200 bg-white text-left shadow-none">
          <CardHeader className="gap-3">
            <CardTitle>Neara is ready to download</CardTitle>
            <CardDescription className="text-base leading-7 text-slate-500">
              Your secure download link expires on{" "}
              {formatExpiryTimestamp(downloadState.expiresAt)}.
            </CardDescription>
          </CardHeader>
          <CardPanel className="space-y-4 pt-0">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="font-medium text-black">
                {downloadState.artifactFileName}
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Download the app, move it into Applications, then launch it and
                grant the permissions it asks for.
              </p>
            </div>
          </CardPanel>
          <CardFooter className="flex flex-col gap-3 border-t border-slate-200 bg-white py-5 sm:flex-row sm:justify-between">
            <Button
              onClick={() =>
                window.location.assign(downloadState.downloadUrl)
              }
              size="lg"
              type="button"
            >
              Download Neara for Mac
              <DownloadIcon aria-hidden="true" />
            </Button>

            <div className="flex flex-wrap items-center gap-4 text-sm">
              <Link
                className="font-medium text-black transition-opacity hover:opacity-80"
                to="/manage"
              >
                Manage billing
              </Link>
              <a
                className="font-medium text-black transition-opacity hover:opacity-80"
                href={`mailto:${supportEmail}`}
              >
                Need help?
              </a>
            </div>
          </CardFooter>
        </Card>
      ) : null}

      {downloadState.status === "error" ? (
        <div className="space-y-6">
          <Alert className="text-left" variant="error">
            <CircleAlertIcon aria-hidden="true" />
            <AlertTitle>Download unavailable</AlertTitle>
            <AlertDescription>
              <p>{downloadState.message}</p>
              <p>
                If you already paid and this page still fails, visit{" "}
                <a
                  className="font-medium text-black underline underline-offset-4"
                  href={`mailto:${supportEmail}`}
                >
                  support
                </a>
                .
              </p>
            </AlertDescription>
          </Alert>

          <Card className="border-slate-200 bg-white text-left shadow-none">
            <CardHeader>
              <CardTitle>What you can do next</CardTitle>
              <CardDescription className="text-slate-500">
                Return to checkout, or contact support so we can help verify the
                purchase.
              </CardDescription>
            </CardHeader>
            <CardFooter className="flex flex-col gap-3 border-t border-slate-200 bg-white py-5 sm:flex-row">
              <Button render={<Link to="/" />} size="lg">
                Back to Neara
                <ExternalLinkIcon aria-hidden="true" />
              </Button>
              <Button
                render={<a href={`mailto:${supportEmail}`} />}
                size="lg"
                variant="outline"
              >
                Contact support
              </Button>
            </CardFooter>
          </Card>
        </div>
      ) : null}
    </PageShell>
  );
}
