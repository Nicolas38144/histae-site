"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const LegalMarkdown = dynamic(() => import("./legal-markdown"));

type Content = { markdown: string; version: string; sha256: string };
type Labels = { loading: string; unavailable: string; fallback: string };
type Props = { slug: string; language: string; title: string; labels: Labels; backup: Content };
const edition = /^ed-[0-9a-f]{40}$/;

async function readContent(slug: string, language: string, version: string | null, signal: AbortSignal) {
  const params = new URLSearchParams({ slug, language });
  if (version) params.set("version", version);
  const response = await fetch("/api/public/legal?" + params, {
    signal, credentials: "omit", redirect: "error", cache: "no-store",
  });
  if (!response.ok) throw new Error();
  const data = await response.json();
  if (data?.slug !== slug || data.language !== language || !edition.test(data.version) ||
      (version && data.version !== version) || typeof data.markdown !== "string" ||
      !data.markdown.startsWith("# ") || !/^[a-f0-9]{64}$/.test(data.sha256)) throw new Error();
  const bytes = new TextEncoder().encode(data.markdown);
  if (bytes.length > 65536) throw new Error();
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  if (Array.from(digest, byte => byte.toString(16).padStart(2, "0")).join("") !== data.sha256) throw new Error();
  return data as Content;
}

export function LegalReader({ slug, language, title, labels, backup }: Props) {
  const [content, setContent] = useState<Content | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const path = window.location.pathname.split("/").filter(Boolean);
    const requested = path.length === 4 ? path[3] : null;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    let active = true;
    readContent(slug, language, requested, controller.signal).then(result => {
      if (active) setContent(result);
    }).catch(() => {
      if (!active) return;
      setFailed(true);
      // A pinned link must never display another edition, even on an outage.
      if (!requested || requested === backup.version) setContent(backup);
    }).finally(() => window.clearTimeout(timeout));
    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [slug, language, backup]);

  if (!content) return (
    <article lang={language} data-legal-reader={slug}>
      <h1>{title}</h1>
      <p role="status">{failed ? labels.unavailable : labels.loading}</p>
    </article>
  );
  return <>
    {failed && <p role="alert">{labels.fallback}</p>}
    <p style={{ overflowWrap: "anywhere" }}>
      <a href={`/${language}/legal/${slug}/${content.version}/`}>{content.version}</a>
      {" · SHA-256 "}{content.sha256}
    </p>
    <article className="legal-document" lang={language}>
      <LegalMarkdown title={title} markdown={content.markdown} />
    </article>
  </>;
}
