import { createIcon } from "../create-icon"

/** Mensagem */
export const MessageIcon = createIcon("MessageIcon", () => (
  <>
    <rect x="2" y="3" width="20" height="15" rx="5" stroke="none" style={{ fill: "var(--fh-body, currentColor)", fillOpacity: "var(--fh-body-opacity, 0.4)" }} />
    <path d="M2 11Q2 15 7 15H17Q22 15 22 11V13Q22 18 17 18H12L7 21.5Q6 22 6 21V18Q2 17 2 13Z" stroke="none" style={{ fill: "var(--fh-detail, currentColor)", fillOpacity: "var(--fh-detail-opacity, 1)" }} />
    <rect x="6" y="8" width="12" height="2.5" rx="1.25" stroke="none" style={{ fill: "var(--fh-detail, currentColor)", fillOpacity: "var(--fh-detail-opacity, 1)" }} />
  </>
))

export default MessageIcon
