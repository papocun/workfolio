/**
 * Type and spacing shared by every page, so sections keep one rhythm: 64px between
 * sections on phones and 96px above that, 28px under a heading, and 24-32px
 * around list rows. The horizontal boundaries are `.site-shell` in globals.css.
 */
export const sectionRule = 'border-t border-slate-200/80 dark:border-[#2F3336]/60 my-8 sm:my-12';
export const sectionHeading =
  'text-[clamp(28px,3.4vw,38px)] font-bold leading-[1.15] text-slate-900 dark:text-slate-100 tracking-[-0.04em] mb-7 text-balance';
/** Rows in a divided list. The outer edges carry no padding, so it never adds to the section spacing. */
export const listRow = 'py-6 sm:py-8 first:pt-0 last:pb-0';
/** Title of a page. */
export const pageTitle =
  'text-[clamp(40px,5.4vw,60px)] font-extrabold leading-none tracking-[-0.045em] text-slate-900 dark:text-slate-100';
/** Title of a row or card. */
export const rowTitle = 'text-[18px] sm:text-[21px] leading-[1.25] tracking-[-0.02em]';
/** Text under a row or card title. */
export const rowText = 'text-[16px] sm:text-[17px] leading-[1.55]';
/** Paragraph under a page title. */
export const leadText = 'text-[clamp(18px,1.5vw,22px)] leading-[1.5]';
/** Longest comfortable line for body text. */
export const proseMeasure = 'max-w-[60ch] lg:max-w-[76ch]';
/** A lead paragraph on top; from 1280px the two after it share the row, so long text uses the column. */
export const proseColumns = 'grid gap-5 sm:gap-6 max-w-[60ch] lg:max-w-[76ch] xl:max-w-none xl:grid-cols-2 xl:gap-x-16';
