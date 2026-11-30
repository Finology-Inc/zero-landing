/** 휴대폰 틀. 안에 들어가는 화면은 children으로 받습니다. */
export function Phone({
  children,
  className,
  label,
}: {
  children: React.ReactNode;
  className?: string;
  label: string;
}) {
  return (
    <div className={className ? `phone ${className}` : "phone"} role="group" aria-label={label}>
      <div className="phone-screen">
        <div className="phone-status" aria-hidden="true">
          <span>9:41</span>
          <span className="phone-island" />
          <svg viewBox="0 0 62 14" className="phone-icons">
            <rect x="0" y="9" width="3" height="5" rx="1" />
            <rect x="5" y="6" width="3" height="8" rx="1" />
            <rect x="10" y="3" width="3" height="11" rx="1" />
            <rect x="15" y="0" width="3" height="14" rx="1" />
            <rect x="37" y="1" width="22" height="12" rx="3.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
            <rect x="39" y="3" width="15" height="8" rx="2" />
            <rect x="60" y="5" width="2" height="4" rx="1" />
          </svg>
        </div>
        {children}
      </div>
    </div>
  );
}
