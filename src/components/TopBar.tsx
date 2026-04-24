import { ArrowLeft, CircleAlert, MapPinned, Settings2 } from 'lucide-react';
import { Link } from 'react-router-dom';

interface TopBarProps {
  appName: string;
  backHref?: string;
  backLabel?: string;
  onInfoClick?: () => void;
  schoolName?: string;
  schoolMeta?: string[];
  showAdminLink?: boolean;
}

function TopBar({
  appName,
  backHref,
  backLabel,
  onInfoClick,
  schoolName,
  schoolMeta,
  showAdminLink = true,
}: TopBarProps) {
  const safeSchoolMeta = schoolMeta?.filter(Boolean) ?? [];

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="topbar-left">
          {backHref ? (
            <Link className="back-link" to={backHref}>
              <ArrowLeft size={17} />
              {backLabel}
            </Link>
          ) : null}
          <Link className="brand-link" to="/" aria-label={appName}>
            <img
              className="brand-logo"
              src="/gangneung-city-logo.png"
              alt="솔향강릉"
            />
          </Link>
        </div>

        <div className="topbar-right">
          {schoolName ? (
            <div className="topbar-school">
              <div className="topbar-school-row">
                <div className="topbar-pill topbar-school-pill">
                  <MapPinned size={15} />
                  <span>{schoolName}</span>
                </div>
                {safeSchoolMeta.length ? (
                  <div className="topbar-school-meta">
                    {safeSchoolMeta.map((meta) => (
                      <span key={meta} className="topbar-school-chip">
                        {meta}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}

          {showAdminLink ? (
            <Link className="topbar-circle" to="/admin" aria-label="관리자 페이지 열기">
              <Settings2 size={18} />
            </Link>
          ) : null}

          {onInfoClick ? (
            <button
              type="button"
              className="topbar-circle"
              aria-label="안내 열기"
              onClick={onInfoClick}
            >
              <CircleAlert size={18} />
            </button>
          ) : null}
        </div>
      </div>
    </header>
  );
}

export default TopBar;
