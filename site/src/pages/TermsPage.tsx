import { Card, CardHeader, CardPanel, CardTitle } from "@/components/ui/card";
import { PageShell } from "@/components/site/PageShell";

const termsSections = [
  {
    body: "Neara is licensed to you for personal use under the subscription you purchase through neara.cc. Your access includes download rights for the current build available under your active subscription.",
    title: "License",
  },
  {
    body: "Subscriptions are billed through Stripe and renew according to the terms shown at checkout. You can manage or cancel billing from the billing portal linked on neara.cc/manage.",
    title: "Billing",
  },
  {
    body: "You may not resell, redistribute, sublicense, or publicly share the direct-download build provided through your purchase. Neara reserves the right to revoke access in cases of abuse or fraud.",
    title: "Restrictions",
  },
  {
    body: "Neara is provided on an as-is basis for Day-1 launch customers. We aim to keep the app available and functional, but we do not guarantee uninterrupted service, permanent feature availability, or compatibility with every macOS configuration.",
    title: "Availability and warranty",
  },
  {
    body: "To the maximum extent permitted by law, Neara is not liable for indirect, incidental, or consequential damages arising from use of the product or inability to use it.",
    title: "Limitation of liability",
  },
  {
    body: "For billing issues, refund requests, or support questions, contact support@neara.cc.",
    title: "Contact",
  },
];

export function TermsPage() {
  return (
    <PageShell
      description="These launch terms apply to direct purchases and downloads from neara.cc."
      eyebrow="Legal"
      title="Terms of Service"
    >
      <Card className="border-slate-200 bg-white text-left shadow-none">
        <CardHeader>
          <CardTitle>Neara Terms of Service</CardTitle>
        </CardHeader>
        <CardPanel className="space-y-8 pt-0">
          {termsSections.map((section) => (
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
