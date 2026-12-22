import { createIcon } from "../create-icon"

/** Código */
export const PayloadIcon = createIcon("PayloadIcon", () => (
  <>
    <rect x="2" y="4" width="20" height="16" rx="4" stroke="none" style={{ fill: "var(--fh-body, currentColor)", fillOpacity: "var(--fh-body-opacity, 0.4)" }} />
    <path d="M7 9L4 12L7 15M17 9L20 12L17 15M14 6L10 18" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--fh-detail, currentColor)", strokeOpacity: "var(--fh-detail-opacity, 1)" }} />
  </>
))

export default PayloadIcon
