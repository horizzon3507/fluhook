import { createIcon } from "../create-icon"

/** Mídia */
export const MediaIcon = createIcon("MediaIcon", () => (
  <>
    <rect x="2" y="3" width="20" height="18" rx="4" stroke="none" style={{ fill: "var(--fh-body, currentColor)", fillOpacity: "var(--fh-body-opacity, 0.4)" }} />
    <circle cx="8" cy="8.5" r="2.5" stroke="none" style={{ fill: "var(--fh-detail, currentColor)", fillOpacity: "var(--fh-detail-opacity, 1)" }} />
    <path d="M2 17L6 13Q7 12 8 13L11 16L16 10Q17 9 18 10L22 14V17Q22 21 18 21H6Q2 21 2 17Z" stroke="none" style={{ fill: "var(--fh-detail, currentColor)", fillOpacity: "var(--fh-detail-opacity, 1)" }} />
  </>
))

export default MediaIcon
