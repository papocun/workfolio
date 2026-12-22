/** Class names shared by RICOCHET's screens, in the site's existing type and colour styles. */

export const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--c-accent)';
export const muted = 'text-slate-500 dark:text-[#9CA3AF]';
export const strong = 'text-slate-900 dark:text-slate-100';

export const primaryButton = `inline-flex h-10 items-center justify-center rounded-full! bg-slate-900 px-8 text-[14px] font-medium text-white transition-[opacity,transform] duration-150 hover:opacity-85 active:scale-[0.98] cursor-pointer select-none dark:bg-slate-100 dark:text-slate-950 ${focusRing}`;

export const textButton = `py-1 text-[13px] font-mono! text-slate-500 transition-colors duration-150 hover:text-slate-900 cursor-pointer select-none dark:text-[#9CA3AF] dark:hover:text-white ${focusRing}`;
