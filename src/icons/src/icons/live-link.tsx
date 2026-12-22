import { createIcon } from "../create-icon"

/** Link vivo */
export const LiveLinkIcon = createIcon("LiveLinkIcon", () => (
  <>
    <circle cx="12" cy="12" r="7.5" stroke="none" style={{ fill: "var(--fh-body, currentColor)", fillOpacity: "var(--fh-body-opacity, 0.4)" }} />
    <path d="M9 8L12 5C16 1 23 8 19 12L16 15M15 16L12 19C8 23 1 16 5 12L8 9M9 15L15 9" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--fh-detail, currentColor)", strokeOpacity: "var(--fh-detail-opacity, 1)" }} />
  </>
))

export default LiveLinkIcon
