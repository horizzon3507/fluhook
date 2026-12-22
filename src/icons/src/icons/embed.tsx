import { createIcon } from "../create-icon"

/** Embed */
export const EmbedIcon = createIcon("EmbedIcon", () => (
  <>
    <rect x="2" y="4" width="20" height="16" rx="3" stroke="none" style={{ fill: "var(--fh-body, currentColor)", fillOpacity: "var(--fh-body-opacity, 0.4)" }} />
    <rect x="2" y="4" width="3.5" height="16" rx="1.75" stroke="none" style={{ fill: "var(--fh-detail, currentColor)", fillOpacity: "var(--fh-detail-opacity, 1)" }} />
    <rect x="8" y="8" width="11" height="2.5" rx="1.25" stroke="none" style={{ fill: "var(--fh-detail, currentColor)", fillOpacity: "var(--fh-detail-opacity, 1)" }} />
    <rect x="8" y="13" width="7" height="2.5" rx="1.25" stroke="none" style={{ fill: "var(--fh-detail, currentColor)", fillOpacity: "var(--fh-detail-opacity, 1)" }} />
  </>
))

export default EmbedIcon
