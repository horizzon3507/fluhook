// Duoicons by fernandcf (MIT). See public/licenses/duo-icons.txt.
// Source: https://github.com/fernandcf/duo-icons/tree/master/icons
import type { ReactNode, SVGProps } from 'react'

function duo(name: string, layers: ReactNode) {
  function Icon({ size = 20, className = '', ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
    return (
      <svg className={`duo ${className}`} width={size} height={size} viewBox="0 0 24 24"
        fill="currentColor" focusable="false" aria-hidden="true" {...props}>
        {layers}
      </svg>
    )
  }
  Icon.displayName = name
  return Icon
}

export const IconPlus = duo('add-circle', <>
  <path fill="currentColor" d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12S6.477 2 12 2" className="duoicon-secondary-layer" opacity=".3"/>
  <path fill="currentColor" d="M12 7a1 1 0 0 0-.993.883L11 8v3H8a1 1 0 0 0-.117 1.993L8 13h3v3a1 1 0 0 0 1.993.117L13 16v-3h3a1 1 0 0 0 .117-1.993L16 11h-3V8a1 1 0 0 0-1-1" className="duoicon-primary-layer"/>
</>)

export const IconAlertTriangle = duo('alert-triangle', <>
  <path fill="currentColor" d="m13.299 3.148l8.634 14.954a1.5 1.5 0 0 1-1.299 2.25H3.366a1.5 1.5 0 0 1-1.299-2.25l8.634-14.954c.577-1 2.02-1 2.598 0" className="duoicon-secondary-layer" opacity=".3"/>
  <path fill="currentColor" d="M12 8a1 1 0 0 0-.993.883L11 9v4a1 1 0 0 0 1.993.117L13 13V9a1 1 0 0 0-1-1m0 7a1 1 0 1 0 0 2a1 1 0 0 0 0-2" className="duoicon-primary-layer"/>
</>)

export const IconCalendar = duo('calendar', <>
  <path fill="currentColor" d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7z" className="duoicon-secondary-layer" opacity=".3"/>
  <path fill="currentColor" d="M16 3a1 1 0 0 1 1 1v1h2a2 2 0 0 1 2 2v3H3V7a2 2 0 0 1 2-2h2V4a1 1 0 1 1 2 0v1h6V4a1 1 0 0 1 1-1" className="duoicon-primary-layer"/>
</>)

export const IconCheck = duo('check-circle', <>
  <path fill="currentColor" d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12S6.477 2 12 2" className="duoicon-secondary-layer" opacity=".3"/>
  <path fill="currentColor" d="m15.535 8.381l-4.95 4.95l-2.12-2.121a1 1 0 1 0-1.415 1.414l2.758 2.758a1.1 1.1 0 0 0 1.556 0l5.586-5.586a1 1 0 1 0-1.415-1.415" className="duoicon-primary-layer"/>
</>)

export const IconCopy = duo('clipboard', <>
  <path fill="currentColor" d="M7 3v1a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V3h1a2 2 0 0 1 2 2v11a6 6 0 0 1-6 6H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" className="duoicon-secondary-layer" opacity=".3"/>
  <path fill="currentColor" d="M14 2a1 1 0 0 1 .117 1.993L14 4h-4a1 1 0 0 1-.117-1.993L10 2zm1 8H9a1 1 0 0 0-.117 1.993L9 12h6a1 1 0 1 0 0-2m-3 4H9a1 1 0 1 0 0 2h3a1 1 0 1 0 0-2" className="duoicon-primary-layer"/>
</>)

export const IconColorPicker = duo('palette', <>
  <path fill="currentColor" fillRule="evenodd" d="M10 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" className="duoicon-secondary-layer" opacity=".3"/>
  <path fill="currentColor" fillRule="evenodd" d="M13.636 4a2 2 0 0 1 2.701-.117l.127.117L20 7.536a2 2 0 0 1 .204 2.589L13 17.357V4.636zM7.5 15a1.5 1.5 0 1 0 0 3a1.5 1.5 0 0 0 0-3" className="duoicon-primary-layer"/>
  <path fill="currentColor" fillRule="evenodd" d="M19.66 12.111c.731.256 1.27.924 1.334 1.727L21 19a2 2 0 0 1-1.85 1.995L19 21h-6v-2.23z" className="duoicon-secondary-layer" opacity=".3"/>
</>)

export const IconMenu2 = duo('menu', <>
  <path fill="currentColor" d="M4 18a.97.97 0 0 1-.712-.288A.97.97 0 0 1 3 17q0-.424.288-.712A.97.97 0 0 1 4 16h11q.425 0 .713.288A.97.97 0 0 1 16 17q0 .424-.287.712A.97.97 0 0 1 15 18z" className="duoicon-primary-layer"/>
  <path fill="currentColor" d="m17.4 12l2.9 2.9a.95.95 0 0 1 .275.7a.95.95 0 0 1-.275.7a.95.95 0 0 1-.7.275a.95.95 0 0 1-.7-.275l-3.6-3.6a.96.96 0 0 1-.3-.7q0-.4.3-.7l3.6-3.6a.95.95 0 0 1 .7-.275q.425 0 .7.275a.95.95 0 0 1 .275.7a.95.95 0 0 1-.275.7z" className="duoicon-secondary-layer" opacity=".3"/>
  <path fill="currentColor" d="M4 8a.97.97 0 0 1-.712-.287A.97.97 0 0 1 3 7q0-.425.288-.713A.97.97 0 0 1 4 6h11a.97.97 0 0 1 .713.287A.97.97 0 0 1 16 7a.97.97 0 0 1-.287.713A.97.97 0 0 1 15 8z" className="duoicon-primary-layer"/>
  <path fill="currentColor" d="M4 13a.97.97 0 0 1-.712-.288A.97.97 0 0 1 3 12q0-.425.288-.713A.97.97 0 0 1 4 11h8a.97.97 0 0 1 .713.287A.97.97 0 0 1 13 12q0 .424-.287.712A.97.97 0 0 1 12 13z" className="duoicon-secondary-layer" opacity=".3"/>
</>)

export const IconSend = duo('rocket', <>
  <path fill="currentColor" fillRule="evenodd" d="m18.165 2.765l.255.032c.674.093 1.566.218 2.071.724c.414.413.573 1.085.668 1.685l.056.386c.126.91.159 2.102-.056 3.426c-.424 2.613-1.815 5.731-5.308 8.145c-.019.188-.02.378-.016.568l.01.284c.016.437.032.873-.09 1.298c-.19.66-.867 1.095-1.5 1.407l-.31.147l-.4.176c-.748.318-1.758.644-2.391.01c-.38-.379-.536-.935-.663-1.488l-.047-.207a8 8 0 0 0-.2-.774q-.075-.22-.162-.445a3 3 0 0 1-.203.225c-.345.345-.86.586-1.284.755c-.463.183-.987.343-1.472.475l-.249.066l-.477.119l-.432.1l-.517.11l-.323.063a1.01 1.01 0 0 1-1.177-1.177l.086-.431l.154-.698l.124-.51l.094-.36c.132-.484.292-1.008.476-1.47c.168-.425.409-.94.754-1.285l.08-.077l-.064-.026a8 8 0 0 0-.519-.177l-.277-.085c-.694-.21-1.436-.436-1.897-.898c-.56-.559-.371-1.41-.101-2.118l.11-.274l.177-.4l.147-.31c.312-.632.747-1.309 1.407-1.499c.35-.1.714-.106 1.08-.096l.22.007c.286.01.571.021.85-.006c2.414-3.494 5.532-4.885 8.145-5.309a11.8 11.8 0 0 1 3.171-.088" className="duoicon-secondary-layer" opacity=".3"/>
  <path fill="currentColor" fillRule="evenodd" d="M15.536 8.466c-1.088-1.089-2.948-.591-3.346.896a2 2 0 0 0 .517 1.932c1.088 1.089 2.948.591 3.346-.896a2 2 0 0 0-.517-1.932M8.353 15.44a1 1 0 0 0-1.1-.06l-.11.074l-.093.083l-.125.158c-.26.376-.408.896-.523 1.382l-.108.468l-.051.213l.191-.046l.418-.096c.578-.135 1.219-.31 1.613-.665a1 1 0 0 0 .088-1.314l-.082-.094l-.024-.023z" className="duoicon-primary-layer"/>
</>)

export const IconSettings = duo('settings', <>
  <path fill="currentColor" fillRule="evenodd" d="M9.965 2.809a1.51 1.51 0 0 0-1.401-.203a10 10 0 0 0-2.982 1.725a1.51 1.51 0 0 0-.524 1.313c.075.753-.058 1.48-.42 2.106c-.361.627-.925 1.106-1.615 1.417c-.458.203-.786.62-.875 1.113a10 10 0 0 0 0 3.44c.093.537.46.926.875 1.114c.69.31 1.254.79 1.616 1.416c.361.627.494 1.353.419 2.106c-.045.452.107.964.524 1.313a10 10 0 0 0 2.982 1.725c.471.169.996.093 1.4-.203c.615-.442 1.312-.691 2.036-.691s1.42.249 2.035.691c.37.266.89.39 1.401.203a10 10 0 0 0 2.982-1.725c.417-.349.57-.86.524-1.313c-.075-.753.057-1.48.42-2.106c.361-.627.925-1.105 1.615-1.416c.414-.188.782-.577.875-1.114a10.1 10.1 0 0 0 0-3.44a1.51 1.51 0 0 0-.875-1.113c-.69-.311-1.254-.79-1.616-1.417c-.362-.626-.494-1.353-.419-2.106a1.51 1.51 0 0 0-.524-1.313a10 10 0 0 0-2.982-1.725a1.51 1.51 0 0 0-1.4.203C13.42 3.25 12.723 3.5 12 3.5s-1.42-.249-2.035-.691" className="duoicon-secondary-layer" opacity=".3"/>
  <path fill="currentColor" fillRule="evenodd" d="M9 12c0-2.309 2.5-3.753 4.5-2.598A3 3 0 0 1 15 12c0 2.309-2.5 3.753-4.5 2.598A3 3 0 0 1 9 12" className="duoicon-primary-layer"/>
</>)

export const IconUpload = duo('upload-file', <>
  <path fill="currentColor" fillRule="evenodd" d="M12 2v6.5a1.5 1.5 0 0 0 1.356 1.493L13.5 10H20v10a2 2 0 0 1-1.85 1.995L18 22H6a2 2 0 0 1-1.995-1.85L4 20V4a2 2 0 0 1 1.85-1.995L6 2z" className="duoicon-secondary-layer" opacity=".3"/>
  <path fill="currentColor" fillRule="evenodd" d="M14 2.043a2 2 0 0 1 .877.43l.123.113L19.414 7c.234.234.407.523.502.84l.04.16H14zm-2.707 9.13l-2.121 2.121a1 1 0 1 0 1.414 1.414l.414-.414V17a1 1 0 1 0 2 0v-2.706l.414.414a1 1 0 1 0 1.414-1.414l-2.12-2.121a1 1 0 0 0-1.415 0" className="duoicon-primary-layer"/>
</>)

export const MessageIcon = duo('message-2', <>
  <path fill="currentColor" d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10H4a2 2 0 0 1-2-2v-8C2 6.477 6.477 2 12 2" className="duoicon-secondary-layer" opacity=".3"/>
  <path fill="currentColor" d="M15 10H9a1 1 0 0 0-.117 1.993L9 12h6a1 1 0 0 0 .117-1.993zm-3 4H9a1 1 0 1 0 0 2h3a1 1 0 1 0 0-2" className="duoicon-primary-layer"/>
</>)

export const PayloadIcon = duo('file', <>
  <path fill="currentColor" fillRule="evenodd" d="M12 2v6.5a1.5 1.5 0 0 0 1.5 1.5H20v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" className="duoicon-secondary-layer" opacity=".3"/>
  <path fill="currentColor" fillRule="evenodd" d="M14 2.043c.379.08.726.269 1 .543L19.414 7c.274.274.463.621.543 1H14zm-2.346 9.656l-.894 1.535l-1.737.376a.4.4 0 0 0-.213.658l1.184 1.325l-.18 1.768a.4.4 0 0 0 .56.406L12 17.051l1.626.716a.4.4 0 0 0 .56-.406l-.18-1.768l1.184-1.325a.4.4 0 0 0-.213-.658l-1.737-.376l-.894-1.535a.4.4 0 0 0-.692 0" className="duoicon-primary-layer"/>
</>)

export const MediaIcon = duo('slideshow', <>
  <path fill="currentColor" d="M21 3a1 1 0 1 1 0 2v11a2 2 0 0 1-2 2h-5.055l2.293 2.293a1 1 0 0 1-1.414 1.414l-2.829-2.828l-2.828 2.828a1 1 0 0 1-1.414-1.414L10.046 18H5a2 2 0 0 1-2-2V5a1 1 0 1 1 0-2z" className="duoicon-secondary-layer" opacity=".3"/>
  <path fill="currentColor" d="M8 11a1 1 0 0 0-1 1v1a1 1 0 1 0 2 0v-1a1 1 0 0 0-1-1m4-2a1 1 0 0 0-1 1v3a1 1 0 1 0 2 0v-3a1 1 0 0 0-1-1m4-2a1 1 0 0 0-.993.883L15 8v5a1 1 0 0 0 1.993.117L17 13V8a1 1 0 0 0-1-1" className="duoicon-primary-layer"/>
</>)

export const EmbedIcon = duo('box', <>
  <path fill="currentColor" d="M21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9z" className="duoicon-secondary-layer" opacity=".3"/>
  <path fill="currentColor" d="M20 3a2 2 0 0 1 2 2v3H2V5a2 2 0 0 1 2-2zm-6 10h-4a1 1 0 1 0 0 2h4a1 1 0 1 0 0-2" className="duoicon-primary-layer"/>
</>)

export const WebhookIcon = duo('target', <>
  <path fill="currentColor" d="M12 2a1 1 0 0 1 .993.883L13 3v.055a9.005 9.005 0 0 1 7.911 7.674l.034.271H21a1 1 0 0 1 .117 1.993L21 13h-.055a9.005 9.005 0 0 1-7.674 7.911l-.271.034V21a1 1 0 0 1-1.993.117L11 21v-.055a9.005 9.005 0 0 1-7.911-7.674L3.055 13H3a1 1 0 0 1-.117-1.993L3 11h.055a9.005 9.005 0 0 1 7.674-7.911L11 3.055V3a1 1 0 0 1 1-1" className="duoicon-secondary-layer" opacity=".3"/>
  <path fill="currentColor" d="M12 7c-3.849 0-6.255 4.167-4.33 7.5A5 5 0 0 0 12 17c3.849 0 6.255-4.167 4.33-7.5A5 5 0 0 0 12 7" className="duoicon-primary-layer"/>
</>)

export const IconWorld = duo('world', <>
  <path fill="currentColor" d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12S6.477 2 12 2" className="duoicon-secondary-layer" opacity=".3"/>
  <path fill="currentColor" d="M12 4a7.99 7.99 0 0 0-6.335 3.114l-.165.221V9.02c0 1.25.775 2.369 1.945 2.809l.178.06l1.29.395c1.373.42 2.71-.697 2.577-2.096l-.019-.145l-.175-1.049a1 1 0 0 1 .656-1.108l.108-.03l.612-.14a2.667 2.667 0 0 0 1.989-3.263A8 8 0 0 0 12 4m2 9.4l-1.564 1.251a.5.5 0 0 0-.041.744l1.239 1.239c.24.24.415.538.508.864l.175.613c.147.521.52.948 1.017 1.163a8 8 0 0 0 2.533-1.835l-.234-1.877a2 2 0 0 0-1.09-1.54l-1.47-.736A1 1 0 0 0 14 13.4" className="duoicon-primary-layer"/>
</>)

export const IconBook = duo('book', <>
  <path fill="currentColor" fillRule="evenodd" d="M6 2a2 2 0 0 0-2 2v1a1 1 0 1 0 0 2v2a1 1 0 1 0 0 2v2a1 1 0 1 0 0 2v2a1 1 0 1 0 0 2v1a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z" className="duoicon-secondary-layer" opacity=".3"/>
  <path fill="currentColor" fillRule="evenodd" d="M8.5 6A1.5 1.5 0 0 0 7 7.5v1A1.5 1.5 0 0 0 8.5 10h7A1.5 1.5 0 0 0 17 8.5v-1A1.5 1.5 0 0 0 15.5 6z" className="duoicon-primary-layer"/>
</>)

export const IconDownload = duo('disk', <>
  <path fill="currentColor" d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12S6.477 2 12 2" className="duoicon-secondary-layer" opacity=".3"/>
  <path fill="currentColor" d="M11.44 6.507a1 1 0 0 0-1.276-.61a7 7 0 0 0-3.73 3.1A1 1 0 1 0 8.166 10a5.02 5.02 0 0 1 2.665-2.216a1 1 0 0 0 .61-1.276zM12 10c-1.54 0-2.502 1.667-1.732 3c.357.619 1.017 1 1.732 1c1.54 0 2.502-1.667 1.732-3A2 2 0 0 0 12 10" className="duoicon-primary-layer"/>
</>)

export const IconAttachment = duo('folder-upload', <>
  <path fill="currentColor" d="M20 6h-8l-1.41-1.41C10.21 4.21 9.7 4 9.17 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2" className="duoicon-secondary-layer" opacity=".3"/>
  <path fill="currentColor" d="M13 13v3c0 .55-.45 1-1 1s-1-.45-1-1v-3H9.21c-.45 0-.67-.54-.35-.85l2.8-2.79c.2-.2.51-.19.71 0l2.79 2.79c.3.31.08.85-.36.85z" className="duoicon-primary-layer"/>
</>)

// Local extensions for actions missing from the Duoicons set.
function arrow(angle: number) {
  return duo('Arrow', <g transform={`rotate(${angle} 12 12)`}>
    <rect x="2" y="10.5" width="16" height="3" rx="1.5" opacity="var(--arrow-opacity, .48)" />
    <path d="m13 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
  </g>)
}

export const IconArrowRight = arrow(0)
export const IconArrowUp = arrow(-90)
export const IconArrowUpRight = arrow(-45)

function chevron(angle: number) {
  return duo('Chevron', <g transform={`rotate(${angle} 12 12)`} fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
    <path d="m5 9 7 7" />
    <path d="m12 16 7-7" />
  </g>)
}

export const IconChevronDown = chevron(0)
export const IconChevronLeft = chevron(90)
export const IconChevronRight = chevron(-90)
export const IconX = duo('Close', <>
  <circle cx="12" cy="12" r="10" opacity=".3"/>
  <path d="m8.5 8.5 7 7m0-7-7 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
</>)
export const IconTrash = duo('Trash', <>
  <path d="M4 7h16l-1.2 12q-.3 3-3.3 3h-7q-3 0-3.3-3z" opacity=".3"/>
  <path d="M8 5q0-3 3-3h2q3 0 3 3h4a1.4 1.4 0 0 1 0 2.8H4A1.4 1.4 0 0 1 4 5Z"/>
  <path d="M10 11v6m4-6v6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/>
</>)
export const IconGripVertical = duo('Grip', <>
  {[5,12,19].map(y => <g key={y}><circle cx="8" cy={y} r="2.3"/><circle cx="16" cy={y} r="2.3" opacity=".55"/></g>)}
</>)
export const IconHash = duo('Channel', <g stroke="currentColor" strokeLinecap="round" strokeWidth="2.8">
  <path d="M4 9h17M3 15h17" opacity=".45"/><path d="M10 3 6 21M18 3l-4 18"/>
</g>)
export const IconLink = duo('Link', <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
  <path d="M8 10 6 12a5 5 0 0 0 7 7l2-2M9 7l2-2a5 5 0 0 1 7 7l-2 2" opacity=".5"/>
  <path d="m9 15 6-6"/>
</g>)
export const IconEraser = duo('Erase', <>
  <path d="m3 13 10-10q1.5-1.5 3 0l5 5q1.5 1.5 0 3L11 21H8l-5-5q-1.5-1.5 0-3" opacity=".35"/>
  <path d="m8 8 5-5q1.5-1.5 3 0l5 5q1.5 1.5 0 3l-5 5zM9 19h11a1.3 1.3 0 1 1 0 2.6H9z"/>
</>)

export const IconPaperPlane = duo('PaperPlane', <>
  <path className="duoicon-secondary-layer" d="M2 10 21 2q2-1 1 2l-7 17q-.6 1.6-1.7 0L9 15l-7-3q-2-1 0-2Z"/>
  <path d="M9 15 22 2 12 16l-3 5Z"/>
</>)
