function SvgIcon({ children, className = "h-5 w-5", viewBox = "0 0 24 24" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  );
}

export function GradientLogo({ className = "h-9 w-9" }) {
  return (
    <div
      className={`relative flex items-center justify-center rounded-full bg-gradient-to-br from-[#7c5cff] via-[#5f7cff] to-[#16c7b7] text-white shadow-lg ${className}`}
    >
      <span className="absolute inset-[6px] rounded-full bg-[#1c1630]" />
      <span className="relative h-3.5 w-3.5 rounded-full bg-gradient-to-br from-[#ff9e66] to-[#ff5d9e]" />
    </div>
  );
}

export function ChevronDownIcon(props) {
  return (
    <SvgIcon {...props}>
      <path d="m6 9 6 6 6-6" />
    </SvgIcon>
  );
}

export function SearchIcon(props) {
  return (
    <SvgIcon {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16.5 16.5 3.5 3.5" />
    </SvgIcon>
  );
}

export function BellIcon(props) {
  return (
    <SvgIcon {...props}>
      <path d="M15 17H5.5c1.1-1 1.5-2.5 1.5-4.1V10a5 5 0 0 1 10 0v2.9c0 1.6.4 3.1 1.5 4.1H15Z" />
      <path d="M10 20a2 2 0 0 0 4 0" />
    </SvgIcon>
  );
}

export function ClockIcon(props) {
  return (
    <SvgIcon {...props}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v5l3 2" />
    </SvgIcon>
  );
}

export function CalendarIcon(props) {
  return (
    <SvgIcon {...props}>
      <rect x="4" y="6" width="16" height="14" rx="2.5" />
      <path d="M8 4v4M16 4v4M4 10h16" />
    </SvgIcon>
  );
}

export function RoomIcon(props) {
  return (
    <SvgIcon {...props}>
      <path d="M5 7.5A2.5 2.5 0 0 1 7.5 5H14a3 3 0 0 1 3 3v10.5a.5.5 0 0 1-.8.4L12 16H7.5A2.5 2.5 0 0 1 5 13.5Z" />
      <path d="M17 9h2a2 2 0 0 1 2 2v5.5a.5.5 0 0 1-.8.4L17 14.8" />
    </SvgIcon>
  );
}

export function HashIcon(props) {
  return (
    <SvgIcon {...props}>
      <path d="M10 4 8 20M16 4l-2 16M5 9h14M4 15h14" />
    </SvgIcon>
  );
}

export function SpaceIcon(props) {
  return (
    <SvgIcon {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <path d="M8 12h8M12 8v8" />
    </SvgIcon>
  );
}

export function VideoIcon(props) {
  return (
    <SvgIcon {...props}>
      <rect x="3.5" y="6.5" width="11" height="11" rx="2.5" />
      <path d="m14.5 10 5-2.5v9l-5-2.5" />
    </SvgIcon>
  );
}

export function UsersIcon(props) {
  return (
    <SvgIcon {...props}>
      <path d="M8 14a4 4 0 1 1 0-8 4 4 0 0 1 0 8ZM16.5 12a3.5 3.5 0 1 0 0-7" />
      <path d="M3.5 19a5 5 0 0 1 9 0M15 19a4 4 0 0 1 5 0" />
    </SvgIcon>
  );
}

export function ExpandIcon(props) {
  return (
    <SvgIcon {...props}>
      <path d="M9 4H4v5M15 4h5v5M20 15v5h-5M4 15v5h5" />
      <path d="M9 4 4 9M15 4l5 5M20 15l-5 5M9 20l-5-5" />
    </SvgIcon>
  );
}

export function SettingsIcon(props) {
  return (
    <SvgIcon {...props}>
      <circle cx="12" cy="12" r="3.25" />
      <path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.5-2.4.6a7 7 0 0 0-1.7-1L14.5 3h-5L9 5.6a7 7 0 0 0-1.7 1L4.9 6 3 9.5 5 11a7.2 7.2 0 0 0 0 2l-2 1.5L4.9 18l2.4-.6a7 7 0 0 0 1.7 1l.5 2.6h5l.5-2.6a7 7 0 0 0 1.7-1l2.4.6 1.9-3.5-2-1.5c.1-.3.1-.7.1-1Z" />
    </SvgIcon>
  );
}

export function TargetIcon(props) {
  return (
    <SvgIcon {...props}>
      <circle cx="12" cy="12" r="7.5" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M12 2v3M22 12h-3M12 22v-3M2 12h3" />
    </SvgIcon>
  );
}

export function PlusIcon(props) {
  return (
    <SvgIcon {...props}>
      <path d="M12 5v14M5 12h14" />
    </SvgIcon>
  );
}

export function MinusIcon(props) {
  return (
    <SvgIcon {...props}>
      <path d="M5 12h14" />
    </SvgIcon>
  );
}

export function MicIcon(props) {
  return (
    <SvgIcon {...props}>
      <rect x="9" y="4" width="6" height="10" rx="3" />
      <path d="M6 11a6 6 0 1 0 12 0M12 17v3M9 20h6" />
    </SvgIcon>
  );
}

export function CameraIcon(props) {
  return (
    <SvgIcon {...props}>
      <rect x="3.5" y="7" width="13" height="10" rx="2.5" />
      <path d="m16.5 10 4-2v8l-4-2" />
    </SvgIcon>
  );
}

export function ShareIcon(props) {
  return (
    <SvgIcon {...props}>
      <path d="M12 16V5M8 9l4-4 4 4" />
      <path d="M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" />
    </SvgIcon>
  );
}

export function InviteIcon(props) {
  return (
    <SvgIcon {...props}>
      <path d="M9 14a4 4 0 1 1 0-8 4 4 0 0 1 0 8ZM15 8h6M18 5v6" />
      <path d="M3.5 19a5 5 0 0 1 9 0" />
    </SvgIcon>
  );
}

export function RecordIcon(props) {
  return (
    <SvgIcon {...props}>
      <circle cx="12" cy="12" r="5" fill="currentColor" stroke="none" />
    </SvgIcon>
  );
}

export function MoveIcon(props) {
  return (
    <SvgIcon {...props}>
      <path d="m12 3 3 3-3 3M12 3 9 6l3 3M12 21l3-3-3-3M12 21l-3-3 3-3M3 12l3-3 3 3M3 12l3 3 3-3M21 12l-3-3-3 3M21 12l-3 3-3-3" />
    </SvgIcon>
  );
}

export function HandIcon(props) {
  return (
    <SvgIcon {...props}>
      <path d="M8 11V5a1 1 0 1 1 2 0v4M10 9V4a1 1 0 1 1 2 0v5M12 9V5a1 1 0 1 1 2 0v4M14 10V7a1 1 0 1 1 2 0v6a4 4 0 0 1-4 4H9a4 4 0 0 1-3.5-2L4 12.5a1 1 0 1 1 1.7-1l1.1 1.9A1 1 0 0 0 8 14v-3Z" />
    </SvgIcon>
  );
}

export function SparkIcon(props) {
  return (
    <SvgIcon {...props}>
      <path d="m12 3 1.8 4.8L19 9.5l-4.2 2.7L13.5 17 12 12.2 10.5 17l-1.3-4.8L5 9.5l5.2-1.7Z" />
    </SvgIcon>
  );
}

export function ChatIcon(props) {
  return (
    <SvgIcon {...props}>
      <path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6A2.5 2.5 0 0 1 16.5 15H11l-4.5 4v-4H7.5A2.5 2.5 0 0 1 5 12.5Z" />
    </SvgIcon>
  );
}

export function AppsIcon(props) {
  return (
    <SvgIcon {...props}>
      <path d="M8 8h3v3H8ZM13 8h3v3h-3ZM8 13h3v3H8ZM13 13h3v3h-3Z" />
    </SvgIcon>
  );
}
