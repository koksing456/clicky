import { type FormEvent, useState } from "react";
import { MailIcon } from "lucide-react";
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
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PageShell } from "@/components/site/PageShell";
import { createBillingPortal, supportEmail } from "@/lib/api";

export function ManagePage() {
  const [email, setEmail] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    try {
      setErrorMessage(null);
      setIsSubmitting(true);

      const { portalUrl } = await createBillingPortal(email.trim());
      window.location.assign(portalUrl);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "We couldn't open billing management right now.";

      setErrorMessage(message);
      setIsSubmitting(false);
    }
  }

  return (
    <PageShell
      description="Use the same email address you entered during checkout. We'll send you to the Stripe billing portal for plan changes or cancellation."
      eyebrow="Billing"
      title="Manage your Neara subscription"
    >
      {errorMessage ? (
        <Alert className="text-left" variant="error">
          <MailIcon aria-hidden="true" />
          <AlertTitle>Couldn't open billing management</AlertTitle>
          <AlertDescription>
            <p>{errorMessage}</p>
            <p>
              If you are unsure which email you used, visit{" "}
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
      ) : null}

      <Card className="border-slate-200 bg-white text-left shadow-none">
        <CardHeader>
          <CardTitle>Open the billing portal</CardTitle>
          <CardDescription className="text-base leading-7 text-slate-500">
            We'll look up your customer record and forward you to Stripe to
            manage billing, update payment details, or cancel.
          </CardDescription>
        </CardHeader>
        <CardPanel className="pt-0">
          <Form onSubmit={handleSubmit}>
            <Field>
              <FieldLabel>Email used at checkout</FieldLabel>
              <Input
                autoComplete="email"
                name="email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@company.com"
                required
                type="email"
                value={email}
              />
              <FieldDescription>
                Use the same email address from your original purchase.
              </FieldDescription>
            </Field>

            <Button loading={isSubmitting} size="lg" type="submit">
              Open billing portal
            </Button>
          </Form>
        </CardPanel>
        <CardFooter className="border-t border-slate-200 bg-white py-5">
          <p className="text-sm leading-6 text-slate-500">
            Changed email or need manual help?{" "}
            <a
              className="font-medium text-black underline underline-offset-4"
              href={`mailto:${supportEmail}`}
            >
              Contact support
            </a>
            .
          </p>
        </CardFooter>
      </Card>
    </PageShell>
  );
}
