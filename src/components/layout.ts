/**
 * Spacing shared by every page, so sections keep one rhythm: 44px between
 * sections on phones and 72px above that, 24-28px under a heading, and 20-24px
 * around list rows. The horizontal boundaries are `.site-shell` in globals.css.
 */
export const sectionRule = 'border-t border-slate-200/80 dark:border-[#2F3336]/60 my-[22px] sm:my-9';
export const sectionHeading =
  'text-[22px] sm:text-[24px] font-semibold leading-8 text-slate-900 dark:text-slate-100 tracking-[-0.04em] mb-6 sm:mb-7 text-balance';
/** Rows in a divided list. The outer edges carry no padding, so it never adds to the section spacing. */
export const listRow = 'py-5 sm:py-6 first:pt-0 last:pb-0';
/** Longest comfortable line for body text. */
export const proseMeasure = 'max-w-[60ch] lg:max-w-[76ch]';
/** A lead paragraph on top; from 1280px the two after it share the row, so long text uses the column. */
export const proseColumns = 'grid gap-5 sm:gap-6 max-w-[60ch] lg:max-w-[76ch] xl:max-w-none xl:grid-cols-2 xl:gap-x-16';
