import { Fragment } from "react";

/**
 * Minimal, safe Markdown renderer for admin-edited content pages:
 * headings (#, ##, ###), paragraphs, bullet and numbered lists, **bold** and
 * [links](/path). Output is React elements — no raw HTML is ever injected.
 */
function inline(text: string, keyBase: string) {
  const parts: React.ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\[(.+?)\]\(((?:https?:\/\/|\/)[^\s)]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[1]) parts.push(<strong key={`${keyBase}-b${i++}`} className="font-semibold text-ink-900">{m[1]}</strong>);
    else
      parts.push(
        <a key={`${keyBase}-a${i++}`} href={m[3]} className="text-gold-700 underline underline-offset-2" {...(m[3].startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {m[2]}
        </a>,
      );
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export function Markdown({ source }: { source: string }) {
  const blocks = source.replace(/\r\n/g, "\n").split(/\n{2,}/);
  return (
    <div className="space-y-4 text-[15px] leading-8 text-ink-700">
      {blocks.map((block, bi) => {
        const lines = block.split("\n").filter((l) => l.trim());
        const out: React.ReactNode[] = [];
        let list: { ordered: boolean; items: string[] } | null = null;
        const flush = () => {
          if (!list) return;
          const Tag = list.ordered ? "ol" : "ul";
          out.push(
            <Tag key={`l${bi}-${out.length}`} className={list.ordered ? "list-decimal space-y-1 ps-6" : "list-disc space-y-1 ps-6 marker:text-gold-500"}>
              {list.items.map((it, ii) => (
                <li key={ii}>{inline(it, `${bi}-${ii}`)}</li>
              ))}
            </Tag>,
          );
          list = null;
        };
        lines.forEach((line, li) => {
          const t = line.trim();
          const h = /^(#{1,3})\s+(.*)$/.exec(t);
          const ul = /^[-*]\s+(.*)$/.exec(t);
          const ol = /^\d+[.)]\s+(.*)$/.exec(t);
          if (h) {
            flush();
            const level = h[1].length;
            const cls = level === 1 ? "text-2xl" : level === 2 ? "text-xl" : "text-lg";
            const Tag = level === 1 ? "h2" : level === 2 ? "h2" : "h3";
            out.push(<Tag key={`h${bi}-${li}`} className={`${cls} mt-2 font-bold text-ink-900`}>{inline(h[2], `h${bi}${li}`)}</Tag>);
          } else if (ul || ol) {
            const ordered = Boolean(ol);
            if (list && list.ordered !== ordered) flush();
            list ??= { ordered, items: [] };
            list.items.push((ul ?? ol)![1]);
          } else {
            flush();
            out.push(<p key={`p${bi}-${li}`}>{inline(t, `p${bi}${li}`)}</p>);
          }
        });
        flush();
        return <Fragment key={bi}>{out}</Fragment>;
      })}
    </div>
  );
}
