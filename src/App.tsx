import { Button, Card, Field, Input, SectionTitle } from './components/ui'

export default function App() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="text-[var(--text-title)] font-bold tracking-tight text-[var(--color-text-strong)]">
        fluhook
      </h1>
      <p className="mt-2 text-[var(--text-lead)] text-[var(--color-text-muted)]">
        Webhook builder for Fluxer.
      </p>
      <Card className="mt-8 flex flex-col gap-4">
        <SectionTitle>Design system check</SectionTitle>
        <Field label="Webhook URL" hint="Community settings → Webhooks">
          <Input placeholder="https://fluxer.com/api/webhooks/…" />
        </Field>
        <div className="flex gap-3">
          <Button>Send message</Button>
          <Button variant="tile">Add embed</Button>
          <Button variant="quiet">Reset</Button>
        </div>
      </Card>
    </div>
  )
}
