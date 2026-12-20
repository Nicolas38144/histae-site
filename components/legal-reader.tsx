"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const LegalMarkdown = dynamic(() => import("./legal-markdown"));

type Labels = { loading: string; unavailable: string; retry: string };
type Props = { slug: string; language: string; title: string; labels: Labels };
const edition = /^ed-[0-9a-f]{40}$/;

async function readVerifiedMarkdown(slug: string, language: string, version: string | null, signal: AbortSignal): Promise<string> {
  if (version !== null && !edition.test(version)) throw new Error();
  const params = new URLSearchParams({ slug, language });
  if (version) params.set("version", version);
  const response = await fetch("/api/public/legal?" + params, {
    signal, credentials: "omit", redirect: "error", cache: "no-store",
  });
  if (!response.ok) throw new Error();
  const data = await response.json();
  if (data?.slug !== slug || data.language !== language ||
      typeof data.version !== "string" || !edition.test(data.version) ||
      (version && data.version !== version) || typeof data.markdown !== "string" ||
      !data.markdown.startsWith("# ") ||
      typeof data.sha256 !== "string" || !/^[a-f0-9]{64}$/.test(data.sha256)) throw new Error();
  const bytes = new TextEncoder().encode(data.markdown);
  if (bytes.length > 65536) throw new Error();
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  if (Array.from(digest, byte => byte.toString(16).padStart(2, "0")).join("") !== data.sha256) throw new Error();
  return data.markdown;
}

export function LegalReader({ slug, language, title, labels }: Props) {
  const [markdown, setMarkdown] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  function retry() {
    setFailed(false);
    setAttempt(previous => previous + 1);
  }

  useEffect(() => {
    const path = window.location.pathname.split("/").filter(Boolean);
    const requested = path.length > 3 ? path.slice(3).join("/") : null;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    let active = true;
    readVerifiedMarkdown(slug, language, requested, controller.signal).then(result => {
      if (active) setMarkdown(result);
    }).catch(() => {
      if (active) setFailed(true);
    }).finally(() => window.clearTimeout(timeout));
    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [slug, language, attempt]);

  if (!markdown) return (
    <article lang={language} data-legal-reader={slug}>
      <h1>{title}</h1>
      <p role="status">{failed ? labels.unavailable : labels.loading}</p>
      {failed && <button type="button" className="text-link" onClick={retry}>{labels.retry}</button>}
    </article>
  );
  return (
    <article className="legal-document" lang={language}>
      <LegalMarkdown title={title} markdown={markdown} />
    </article>
  );
}
