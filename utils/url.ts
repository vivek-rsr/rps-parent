// utils/url.ts

// Links that come from the server are only opened if they are plain web links.
export function isHttpUrl(value?: string | null): value is string {
  return !!value && /^https?:\/\//i.test(value.trim());
}

// Phones cannot show a PDF inside a WebView on their own, so previews go
// through Google's document viewer. The PDF must be reachable on the web.
export function getPdfViewerUrl(pdfUrl: string): string {
  return `https://docs.google.com/gview?embedded=1&url=${encodeURIComponent(pdfUrl)}`;
}