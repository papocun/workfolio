import type React from 'react';
import type { MDXComponents } from 'mdx/types';
import CodeBlock from '@/components/writing/CodeBlock';
import { getAssetPath } from '@/lib/assetPath';

// Elements in writing posts. Typography lives in globals.css under .writing-prose;
// these add behaviour: external links, captions, scrolling code and tables.

function A({ href = '', ...props }: React.ComponentProps<'a'>) {
  const external = /^https?:\/\//.test(href);
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...props}
    />
  );
}

/** `![alt](src "caption")` becomes a figure; the title text is the caption. */
function Img({ src, alt = '', title }: React.ComponentProps<'img'>) {
  const url = typeof src === 'string' ? getAssetPath(src) : undefined;
  return (
    <span className="writing-figure">
      {/* Static export: next/image would ship unoptimised anyway. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={alt} loading="lazy" decoding="async" />
      {title && <span className="writing-caption">{title}</span>}
    </span>
  );
}

function Table(props: React.ComponentProps<'table'>) {
  return (
    <div className="writing-table">
      <table {...props} />
    </div>
  );
}

/** A highlighted note: `<Callout>Key takeaway</Callout>` in a post. */
function Callout({ children }: { children: React.ReactNode }) {
  return <aside className="writing-callout">{children}</aside>;
}

const components: MDXComponents = {
  a: A,
  img: Img,
  pre: CodeBlock,
  table: Table,
  Callout,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
