interface HtmlPreviewFrameProps {
  html: string;
  height?: number;
  title?: string;
}

// Renders untrusted lesson HTML in a sandboxed iframe (no same-origin, no top navigation)
// so a simulator can run its own scripts without touching the admin app or parent page.
export function HtmlPreviewFrame({ html, height = 420, title = "معاينة المحاكي" }: HtmlPreviewFrameProps) {
  if (!html.trim()) {
    return (
      <div
        className="flex items-center justify-center border border-dashed border-slate-300 rounded-lg text-slate-400 text-sm bg-slate-50"
        style={{ height }}
      >
        لا يوجد محتوى لمعاينته بعد
      </div>
    );
  }

  return (
    <iframe
      title={title}
      srcDoc={html}
      sandbox="allow-scripts allow-forms"
      className="w-full border border-slate-300 rounded-lg bg-white"
      style={{ height }}
    />
  );
}
