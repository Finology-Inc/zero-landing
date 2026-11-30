import type { JobId } from "@/lib/jobs";

export type Held = JobId | "check" | "log" | "clock" | "lock";

type Props = {
  /** 몸 색. 기본은 글자색(검정)입니다. */
  color?: string;
  /** 눈 색. 색이 있는 몸에는 흰색, 검정 몸에는 배경색을 씁니다. */
  eye?: string;
  /** 손에 든 물건. */
  holds?: Held;
  wave?: boolean;
  className?: string;
  title?: string;
};

const HELD: Record<Held, React.ReactNode> = {
  spend: <path d="M-5.5 5.5 V0 M0 5.5 V-6 M5.5 5.5 V-2" />,
  loan: <path d="M-5 -5 L5 5 M5 -1.5 V5 H-1.5" />,
  tax: (
    <>
      <rect x="-5" y="-6.5" width="10" height="13" rx="1.8" />
      <path d="M-2 -2.5 H2 M-2 1.5 H2" />
    </>
  ),
  gains: <path d="M-6 4 L-2 -0.5 L1.5 2.5 L6 -4.5 M2.5 -4.5 H6 V-1" />,
  subs: <path d="M-4.5 -4.5 L4.5 4.5 M4.5 -4.5 L-4.5 4.5" />,
  salary: <path d="M-5 5 V-1 M0 5 V-5.5 M5 5 V1.5" />,
  card: (
    <>
      <rect x="-6.5" y="-4.5" width="13" height="9" rx="1.8" />
      <path d="M-6.5 -1 H6.5" />
    </>
  ),
  hidden: (
    <>
      <circle cx="-1.5" cy="-1.5" r="4" />
      <path d="M1.8 1.8 L6 6" />
    </>
  ),
  bills: (
    <>
      <rect x="-5.5" y="-4.5" width="11" height="10" rx="1.8" />
      <path d="M-5.5 -1 H5.5 M-2.5 -6.5 V-3.5 M2.5 -6.5 V-3.5" />
    </>
  ),
  jeonse: <path d="M-6.5 0.5 L0 -6 L6.5 0.5 M-4.3 -0.5 V6 H4.3 V-0.5" />,
  cheongyak: (
    <>
      <circle cx="-2.6" cy="-2.6" r="3.4" />
      <path d="M-0.2 -0.2 L6 6 M3.4 3.4 L5.4 1.4" />
    </>
  ),
  insurance: <path d="M0 -6 V6 M-6 0 H6" />,
  fine: <path d="M0 -6 V1.5 M0 5.5 V5.6" />,
  check: <path d="M-5.5 0.5 L-1.5 4.5 L6 -4" />,
  log: <path d="M-5 -4 H5 M-5 0 H5 M-5 4 H1.5" />,
  clock: (
    <>
      <circle r="6.5" />
      <path d="M0 -3.2 V0.5 L2.6 2.4" />
    </>
  ),
  lock: (
    <>
      <rect x="-5.5" y="-1" width="11" height="7.5" rx="1.8" />
      <path d="M-3.2 -1 V-3.3 a3.2 3.2 0 0 1 6.4 0 V-1" />
    </>
  ),
};

export function Bean({
  color = "var(--ink)",
  eye = "var(--paper)",
  holds,
  wave,
  className,
  title,
}: Props) {
  return (
    <svg
      viewBox={holds ? "0 0 122 100" : "0 0 100 100"}
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <g fill={color}>
        <ellipse cx="38" cy="89" rx="10" ry="5.5" />
        <ellipse cx="62" cy="89" rx="10" ry="5.5" />
        <circle cx="15" cy="56" r="6.5" />
        <circle className={wave ? "bean-hand" : undefined} cx="86" cy="48" r="6.5" />
        <rect x="20" y="10" width="60" height="74" rx="30" transform="rotate(-6 50 50)" />
      </g>
      <g className="bean-eyes" fill={eye}>
        <ellipse cx="42" cy="40" rx="5" ry="8.5" />
        <ellipse cx="60" cy="38" rx="5" ry="8.5" />
      </g>
      {holds && (
        <g transform="translate(102 38)">
          <circle r="16" fill="#fff" stroke={color} strokeWidth="3" />
          <g
            fill="none"
            stroke={color}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {HELD[holds]}
          </g>
        </g>
      )}
    </svg>
  );
}
