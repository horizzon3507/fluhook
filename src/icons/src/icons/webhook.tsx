import { createIcon } from "../create-icon"

/** Destino */
export const WebhookIcon = createIcon("WebhookIcon", () => (
  <>
    <circle cx="12" cy="12" r="10" stroke="none" style={{ fill: "var(--fh-body, currentColor)", fillOpacity: "var(--fh-body-opacity, 0.4)" }} />
    <path d="M6 7V6Q6 4 8 4H16Q18 4 18 6V7M6 17V18Q6 20 8 20H16Q18 20 18 18V17" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--fh-detail, currentColor)", strokeOpacity: "var(--fh-detail-opacity, 1)" }} />
    <circle cx="12" cy="12" r="3.5" stroke="none" style={{ fill: "var(--fh-detail, currentColor)", fillOpacity: "var(--fh-detail-opacity, 1)" }} />
  </>
))

export default WebhookIcon
