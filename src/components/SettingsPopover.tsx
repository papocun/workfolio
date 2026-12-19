'use client';

import React from 'react';
import Link from 'next/link';
import {
  X,
  LinkedinLogo,
  House,
  Moon,
  SpeakerHigh,
  ArrowUpRight,
} from '@phosphor-icons/react';
import { usePopover } from '@/components/animate-ui/components/headless/popover';
import { useTheme } from '@/components/ThemeProvider';
import { useSound } from '@/components/SoundProvider';
import { portfolioData } from '@/data/portfolioData';
import { trackContactClicked } from '@/lib/posthog';

function XLogoIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="currentColor"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

interface ToggleSwitchProps {
  checked: boolean;
  onChange: () => void;
  label: string;
  disabled?: boolean;
}

function ToggleSwitch({ checked, onChange, label, disabled = false }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border border-transparent p-0.5 transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D9BF0] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#16181C] select-none ${
        disabled ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'
      } ${
        checked
          ? 'bg-[#1D9BF0]'
          : 'bg-slate-200 dark:bg-[#2F3336] border-slate-300/80 dark:border-[#3E4347]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-2 pb-1 text-[10.5px] font-medium uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500">
      {children}
    </p>
  );
}

// One preference: icon, label and switch on a single row. Tapping the label also toggles.
function PreferenceRow({
  icon,
  label,
  checked,
  onToggle,
  switchLabel,
  disabled = false,
}: {
  icon: React.ReactNode;
  label: string;
  checked: boolean;
  onToggle: () => void;
  switchLabel: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2 px-2 py-1.5 select-none">
      <span
        onClick={disabled ? undefined : onToggle}
        className={`flex items-center gap-2.5 text-[13px] font-medium text-slate-700 dark:text-slate-300 ${
          disabled ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'
        }`}
      >
        <span className="text-slate-500 dark:text-slate-400" aria-hidden="true">
          {icon}
        </span>
        {label}
      </span>
      <ToggleSwitch checked={checked} onChange={onToggle} label={switchLabel} disabled={disabled} />
    </div>
  );
}

// Shared look of every row in the Links list.
const LINK_ROW_CLASS =
  'group flex items-center gap-2.5 w-full px-2 py-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100/90 dark:hover:bg-[#1E2732] hover:text-slate-950 dark:hover:text-white active:scale-[0.98] transition-[background-color,color,transform] duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D9BF0] select-none';

const LINK_ICON_CLASS =
  'flex h-4 w-4 items-center justify-center shrink-0 text-slate-500 dark:text-slate-400 transition-colors';

export function SettingsContent() {
  const { close } = usePopover();
  const { isDark, toggleTheme, isTransitioning } = useTheme();
  const { isSoundOn, toggleSound } = useSound();

  const socials = [
    {
      channel: 'twitter',
      label: 'Twitter/X',
      href: portfolioData.socials.twitter,
      icon: <XLogoIcon className="w-3.5 h-3.5" />,
      hover: 'group-hover:text-[#1D9BF0]',
    },
    {
      channel: 'linkedin',
      label: 'LinkedIn',
      href: portfolioData.socials.linkedin,
      icon: <LinkedinLogo size={15} weight="regular" />,
      hover: 'group-hover:text-[#0A66C2]',
    },
  ] as const;

  return (
    <div className="flex flex-col w-full">
      {/* Header */}
      <div className="flex items-center justify-between px-2 pb-2.5 mb-2.5 border-b border-slate-100 dark:border-[#2F3336]/80">
        <h2 className="text-[13.5px] font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          Settings
        </h2>
        <button
          type="button"
          onClick={close}
          aria-label="Close settings"
          className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1E2732] active:scale-[0.96] transition-[transform,colors] duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D9BF0] cursor-pointer"
        >
          <X size={13} weight="bold" aria-hidden="true" />
        </button>
      </div>

      {/* Preferences */}
      <section aria-label="Preferences">
        <SectionLabel>Preferences</SectionLabel>
        <PreferenceRow
          icon={<Moon size={15} weight="regular" />}
          label="Dark mode"
          checked={isDark}
          onToggle={toggleTheme}
          switchLabel="Toggle dark mode"
          disabled={isTransitioning}
        />
        <PreferenceRow
          icon={<SpeakerHigh size={15} weight="regular" />}
          label="Sound"
          checked={isSoundOn}
          onToggle={toggleSound}
          switchLabel="Toggle sound effects"
        />
      </section>

      <hr className="my-2.5 border-t border-slate-100 dark:border-[#2F3336]/80" />

      {/* Links: homepage first, then socials (open in a new tab) */}
      <nav aria-label="Links">
        <SectionLabel>Links</SectionLabel>
        <ul className="flex flex-col">
          <li>
            <Link
              href="/"
              onClick={close}
              draggable={false}
              onDragStart={(e) => e.preventDefault()}
              className={LINK_ROW_CLASS}
            >
              <span className={`${LINK_ICON_CLASS} group-hover:text-[#1D9BF0]`} aria-hidden="true">
                <House size={15} weight="regular" />
              </span>
              <span className="flex-1 text-[13px] font-medium truncate">Homepage</span>
            </Link>
          </li>
          {socials.map(({ channel, label, href, icon, hover }) => (
            <li key={channel}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                draggable={false}
                onDragStart={(e) => e.preventDefault()}
                onClick={() =>
                  trackContactClicked({ channel, location: 'settings_popover', url: href })
                }
                className={LINK_ROW_CLASS}
              >
                <span className={`${LINK_ICON_CLASS} ${hover}`} aria-hidden="true">
                  {icon}
                </span>
                <span className="flex-1 text-[13px] font-medium truncate">{label}</span>
                <ArrowUpRight
                  size={12}
                  weight="bold"
                  aria-hidden="true"
                  className="shrink-0 text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors"
                />
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

export default SettingsContent;
