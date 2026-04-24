import { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';

import type { Notice } from '../types';

interface NoticeModalProps {
  notice: Notice;
  open: boolean;
  onClose: () => void;
}

type NoticeTab = 'website' | 'developer';

const DEFAULT_WEBSITE_INFO = [
  { label: '서비스 명', value: '솔이랑 향이랑 강릉 대탐험' },
  { label: '버전', value: '1.0' },
  { label: '지도 도구', value: 'Kakao Maps' },
  { label: '자료 출처', value: '강릉교육지원청 자료집' },
];

const DEFAULT_DEVELOPER_INFO = {
  heading: '개발자 정보',
  roleLines: ['숲실초등학교 교사', 'SWEET&AIDA 회원'],
  contact: 'hahadi84@gmail.com',
};

function NoticeModal({ notice, open, onClose }: NoticeModalProps) {
  const [activeTab, setActiveTab] = useState<NoticeTab>('website');
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const websiteInfo = notice.websiteInfo ?? DEFAULT_WEBSITE_INFO;
  const developerInfo = notice.developerInfo ?? DEFAULT_DEVELOPER_INFO;

  const tabs = useMemo(
    () => [
      { id: 'website' as const, label: '웹사이트 정보' },
      { id: 'developer' as const, label: '개발자 정보' },
    ],
    [],
  );

  useEffect(() => {
    if (!open) {
      previousFocusRef.current?.focus();
      previousFocusRef.current = null;
      return;
    }

    if (!previousFocusRef.current) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab') {
        return;
      }

      const dialog = dialogRef.current;
      if (!dialog) {
        return;
      }

      const focusableElements = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          [
            'a[href]',
            'button:not([disabled])',
            'textarea:not([disabled])',
            'input:not([disabled])',
            'select:not([disabled])',
            '[tabindex]:not([tabindex="-1"])',
          ].join(','),
        ),
      ).filter((element) => element.offsetParent !== null);

      if (!focusableElements.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, open]);

  if (!open) {
    return null;
  }

  return (
    <div className="notice-backdrop" role="presentation" onClick={onClose}>
      <div
        ref={dialogRef}
        className="notice-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="notice-title"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="notice-header">
          <div>
            <h2 id="notice-title">안내 사항</h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="icon-button"
            aria-label="안내 닫기"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <div className="notice-tab-row" role="tablist" aria-label="안내 정보 구분">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`notice-tab-button${
                activeTab === tab.id ? ' active' : ''
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'website' ? (
          <div className="notice-panel" role="tabpanel">
            <div className="notice-info-grid">
              {websiteInfo.map((item) => (
                <div key={item.label} className="notice-info-row">
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>

            <div className="notice-body">
              {notice.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        ) : (
          <div className="notice-panel" role="tabpanel">
            <div className="notice-developer">
              <h3>{developerInfo.heading}</h3>
              <div className="notice-role-list">
                {developerInfo.roleLines.map((line) => (
                  <div key={line} className="notice-role-card">
                    {line}
                  </div>
                ))}
              </div>
              <p className="notice-contact">
                contact: <a href={`mailto:${developerInfo.contact}`}>{developerInfo.contact}</a>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default NoticeModal;
