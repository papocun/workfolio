/* ============================================================
   WORKFOLIO — Site identity shared by metadata, structured data
   and the llms.txt files. Plain data: safe to import on the server.
   ============================================================ */

export const SITE_URL = 'https://datafolio.me';

export const JOB_TITLE = 'Data Engineer';

/** Meta, Open Graph and Twitter description. */
export const SITE_DESCRIPTION =
  'Divyanshu Tiwari is a data engineer building ETL/ELT data pipelines, cloud infrastructure and AI-powered systems.';

/** Link preview image. A page that sets its own openGraph has to repeat it: Next.js replaces the parent's, it does not merge. */
export const SHARE_IMAGE = { url: '/favicon.png', width: 512, height: 512, alt: 'Divyanshu Tiwari' };

/** The homepage introduction, as plain text (the page renders it with a link on "chess"). */
export const INTRO_TEXT =
  "i'm a data engineer based in india, interested in how data moves, how systems scale, and what happens when things break. this is my little corner of the internet, where i build things, experiment with ideas and document what i learn. away from the terminal, you'll probably find me playing chess, reading books or dreaming about the mountains.";

/** While true, /resume shows a locked page and the build leaves the resume files out (scripts/sync-private-content.mjs). */
export const RESUME_LOCKED: boolean = false;
