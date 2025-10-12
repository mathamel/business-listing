"use client";
import { useCallback } from "react";

type Props = {
  url: string;
  title?: string;
  text?: string;
  className?: string;
};

export default function ShareButton({ url, title, text, className }: Props) {
  const onShare = useCallback(async () => {
    try {
      if (typeof navigator !== "undefined" && (navigator as any).share) {
        await (navigator as any).share({ url, title, text });
        return;
      }
      await navigator.clipboard.writeText(url);
      alert("Link copied to clipboard");
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        alert("Link copied to clipboard");
      } catch (e) {
        console.error(e);
      }
    }
  }, [url, title, text]);

  return (
    <button type="button" onClick={onShare} className={className}>
      Share
    </button>
  );
}


