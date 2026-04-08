import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CircleAlertIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardPanel } from "@/components/ui/card";
import { createCheckoutSession, supportEmail } from "@/lib/api";
import { SiteLinksRow } from "@/components/site/PageShell";

const demoPrompts = [
  '"Why can\'t this app record my screen?"',
  '"Help me write the copy for this launch post"',
  '"Teach me what this panel does"',
  '"How do I make this design better?"',
  '"Help me design this logo in Figma"',
  '"Walk me through setting up this project"',
];

const foundingLaunchMaximumUserCount = 100;

// Keep this as a simple manual launch control for Day 1. Update the value as sales come in.
const foundingLaunchRemainingUserCount = 100;

function AppleMark() {
  return (
    <span
      aria-hidden="true"
      className="text-[1.1rem] leading-none"
      style={{ fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      {"\uF8FF"}
    </span>
  );
}

function NearaCursorFollower() {
  const cursorBuddyElementRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const cursorBuddyElement = cursorBuddyElementRef.current;

    if (!cursorBuddyElement) {
      return;
    }

    const cursorBuddyNode = cursorBuddyElement;

    if (window.matchMedia("(pointer: coarse)").matches) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cursorBuddyNode.style.opacity = "0.9";
      cursorBuddyNode.style.transform =
        "translate3d(calc(100vw - 120px), 120px, 0) translate(-50%, -50%)";
      return;
    }

    let animationFrameId = 0;
    let targetCursorX = window.innerWidth * 0.72;
    let targetCursorY = 140;
    let currentCursorX = targetCursorX;
    let currentCursorY = targetCursorY;
    let targetScale = 0.96;
    let currentScale = targetScale;

    function animateCursorBuddy() {
      currentCursorX += (targetCursorX - currentCursorX) * 0.18;
      currentCursorY += (targetCursorY - currentCursorY) * 0.18;
      currentScale += (targetScale - currentScale) * 0.16;

      cursorBuddyNode.style.transform =
        `translate3d(${currentCursorX}px, ${currentCursorY}px, 0) translate(-50%, -50%) scale(${currentScale})`;

      animationFrameId = window.requestAnimationFrame(animateCursorBuddy);
    }

    function handlePointerMove(event: PointerEvent) {
      targetCursorX = event.clientX + 28;
      targetCursorY = event.clientY + 18;
      targetScale = 1;
      cursorBuddyNode.style.opacity = "1";
    }

    function handlePointerDown() {
      targetScale = 0.9;
    }

    function handlePointerUp() {
      targetScale = 1;
    }

    cursorBuddyNode.style.opacity = "1";
    animationFrameId = window.requestAnimationFrame(animateCursorBuddy);

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointerup", handlePointerUp);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-50 hidden opacity-0 md:block"
      ref={cursorBuddyElementRef}
    >
      <div className="relative size-10">
        <div className="absolute inset-0 rounded-full bg-[#AEE3FF]/70 blur-[18px]" />
        <svg
          className="-rotate-[35deg] drop-shadow-[0_0_14px_rgba(51,128,255,0.45)]"
          fill="none"
          height="40"
          viewBox="0 0 40 40"
          width="40"
        >
          <path
            d="M8 5L30 18L19.5 21L24.5 32L19 34.5L14 23L8 30V5Z"
            fill="#3380FF"
            stroke="#F3FBFF"
            strokeLinejoin="round"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    </div>
  );
}

export function HomePage() {
  const [searchParams] = useSearchParams();
  const [checkoutErrorMessage, setCheckoutErrorMessage] = useState<
    string | null
  >(null);
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);
  const [animatedFoundingLaunchRemainingUserCount, setAnimatedFoundingLaunchRemainingUserCount] =
    useState(foundingLaunchMaximumUserCount);

  const checkoutWasCanceled = searchParams.get("canceled") === "1";

  useEffect(() => {
    const safeFoundingLaunchRemainingUserCount = Math.max(
      0,
      Math.min(
        foundingLaunchMaximumUserCount,
        foundingLaunchRemainingUserCount,
      ),
    );

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const reducedMotionAnimationFrameId = window.requestAnimationFrame(() => {
        setAnimatedFoundingLaunchRemainingUserCount(
          safeFoundingLaunchRemainingUserCount,
        );
      });

      return () => {
        window.cancelAnimationFrame(reducedMotionAnimationFrameId);
      };
    }

    const animationDurationMilliseconds = 900;
    const animationStartTime = window.performance.now();
    let animationFrameId = 0;

    function animateFoundingLaunchCount(currentTime: number) {
      const animationProgress = Math.min(
        (currentTime - animationStartTime) / animationDurationMilliseconds,
        1,
      );
      const easedAnimationProgress = 1 - Math.pow(1 - animationProgress, 3);
      const nextAnimatedUserCount = Math.round(
        foundingLaunchMaximumUserCount +
          (safeFoundingLaunchRemainingUserCount -
            foundingLaunchMaximumUserCount) *
            easedAnimationProgress,
      );

      setAnimatedFoundingLaunchRemainingUserCount(nextAnimatedUserCount);

      if (animationProgress < 1) {
        animationFrameId = window.requestAnimationFrame(
          animateFoundingLaunchCount,
        );
      }
    }

    animationFrameId = window.requestAnimationFrame(animateFoundingLaunchCount);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
    };
  }, []);

  async function handleStartCheckout() {
    if (isCheckoutLoading) {
      return;
    }

    try {
      setCheckoutErrorMessage(null);
      setIsCheckoutLoading(true);

      const { checkoutUrl } = await createCheckoutSession();
      window.location.assign(checkoutUrl);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "We couldn't start checkout right now.";

      setCheckoutErrorMessage(message);
      setIsCheckoutLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white text-black">
      <NearaCursorFollower />

      <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col items-center px-6 pb-16 pt-24 text-center sm:pt-28">
        <div className="w-full max-w-2xl space-y-6">
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-slate-400">
            Meet Neara
          </p>

          <h1 className="font-heading text-5xl font-semibold leading-[0.94] tracking-tight text-black sm:text-7xl">
            a voice guide
            <br />
            for your mac.
          </h1>

          <p className="mx-auto max-w-xl text-lg leading-8 text-slate-500">
            it sees what&apos;s on your screen, listens to your question, and
            helps you find the next click.
          </p>

          <div className="flex flex-col items-center gap-4">
            <Badge
              className="rounded-full border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-black shadow-none"
              size="lg"
              variant="outline"
            >
              <span className="tabular-nums text-base font-semibold text-black">
                {animatedFoundingLaunchRemainingUserCount}
              </span>
              <span className="text-slate-500">
                of {foundingLaunchMaximumUserCount} founding spots left
              </span>
            </Badge>

            <Button
              className="min-w-72 rounded-2xl bg-black px-8 py-3 text-base font-medium text-white hover:bg-black/90"
              loading={isCheckoutLoading}
              onClick={handleStartCheckout}
              size="lg"
              type="button"
            >
              <AppleMark />
              start for $5/month
            </Button>

            <div className="space-y-1">
              <p className="text-sm font-medium tracking-tight text-slate-500">
                <span className="text-black">$5/month</span>
                <span> for the first 100 users </span>
                <span aria-hidden="true" className="px-1 text-slate-300">
                  ·
                </span>
                <span>then </span>
                <span className="text-black">$9/month</span>
              </p>
              <p className="text-sm text-slate-400">
                no API keys · direct download
              </p>
            </div>
          </div>

          {checkoutWasCanceled ? (
            <Alert className="text-left" variant="warning">
              <CircleAlertIcon aria-hidden="true" />
              <AlertTitle>Checkout canceled</AlertTitle>
              <AlertDescription>
                You can start again whenever you&apos;re ready.
              </AlertDescription>
            </Alert>
          ) : null}

          {checkoutErrorMessage ? (
            <Alert className="text-left" variant="error">
              <CircleAlertIcon aria-hidden="true" />
              <AlertTitle>Checkout unavailable</AlertTitle>
              <AlertDescription>
                <p>{checkoutErrorMessage}</p>
                <p>
                  If this keeps happening, email{" "}
                  <a
                    className="font-medium text-black underline underline-offset-4"
                    href={`mailto:${supportEmail}`}
                  >
                    {supportEmail}
                  </a>
                  .
                </p>
              </AlertDescription>
            </Alert>
          ) : null}
        </div>

        <div className="mt-20 grid w-full max-w-2xl gap-3 sm:grid-cols-2">
          <Card className="col-span-full border-slate-200 bg-white shadow-none">
            <CardPanel className="p-3">
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <video
                  autoPlay
                  className="aspect-video w-full object-cover"
                  controls
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  src="/neara-demo.mp4"
                />
              </div>
            </CardPanel>
          </Card>

          {demoPrompts.map((prompt) => (
            <Card
              className="border-slate-200 bg-white text-left shadow-none"
              key={prompt}
            >
              <CardPanel className="p-5 text-base leading-7 text-slate-500">
                {prompt}
              </CardPanel>
            </Card>
          ))}
        </div>

        <div className="mt-auto pt-16">
          <SiteLinksRow />
        </div>
      </main>
    </div>
  );
}
