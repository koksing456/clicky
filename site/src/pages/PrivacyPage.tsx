import { Card, CardHeader, CardPanel, CardTitle } from "@/components/ui/card";
import { PageShell } from "@/components/site/PageShell";

const privacySections = [
  {
    body: "Neara provides voice-guided help for macOS users through a menu bar app and an associated website for checkout, billing, and download fulfillment.",
    title: "What Neara does",
  },
  {
    body: "If you buy Neara directly, we collect the information needed to process payment, verify purchases, deliver downloads, and manage billing. Payments are processed by Stripe, not by Neara directly.",
    title: "Information we collect",
  },
  {
    body: "The Neara app requires microphone, screen, screen content, and accessibility permissions so it can hear your question, understand the current screen, and point to the right place. Those permissions are used to provide the app's core functionality.",
    title: "App permissions",
  },
  {
    body: "We use collected information to process payments, verify download access, respond to support requests, and improve the product. We do not sell your personal information.",
    title: "How we use information",
  },
  {
    body: "Neara relies on third-party providers such as Stripe and Cloudflare to process payments, host infrastructure, and deliver downloads. Those providers process data as needed to perform their services.",
    title: "Service providers",
  },
  {
    body: "To request deletion of purchase-related information or ask a privacy question, contact support@neara.cc.",
    title: "Contact",
  },
];

export function PrivacyPage() {
  return (
    <PageShell
      description="This is the Day-1 launch privacy policy for direct downloads from neara.cc."
      eyebrow="Legal"
      title="Privacy Policy"
    >
      <Card className="border-slate-200 bg-white text-left shadow-none">
        <CardHeader>
          <CardTitle>Neara Privacy Policy</CardTitle>
        </CardHeader>
        <CardPanel className="space-y-8 pt-0">
          {privacySections.map((section) => (
            <section className="space-y-2" key={section.title}>
              <h2 className="font-heading text-xl font-semibold text-black">
                {section.title}
              </h2>
              <p className="text-sm leading-7 text-slate-500">
                {section.body}
              </p>
            </section>
          ))}
        </CardPanel>
      </Card>
    </PageShell>
  );
}
