import type { ReactNode } from "react";
import { parseLessonContent } from "../lib/lesson-content";

const colorClasses = {
  red: "text-red-700",
  black: "text-black",
  green: "text-green-700",
} as const;

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const pattern = /\*\*([\s\S]+?)\*\*|\*([^*\n]+?)\*|\[\[(red|black|green)\]\]([\s\S]+?)\[\[\/\3\]\]/g;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
    const key = `${keyPrefix}-${match.index}`;
    const children = renderInline(match[1] ?? match[2] ?? match[4], key);

    if (match[1] !== undefined) parts.push(<strong key={key}>{children}</strong>);
    else if (match[2] !== undefined) parts.push(<em key={key}>{children}</em>);
    else parts.push(<span key={key} className={colorClasses[match[3] as keyof typeof colorClasses]}>{children}</span>);
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts;
}

export default function LessonContent({ content, className = "" }: { content: string; className?: string }) {
  const { text, table } = parseLessonContent(content);
  const lines = text.split("\n");
  const blocks: ReactNode[] = [];
  let paragraph: string[] = [];
  let listType: "ul" | "ol" | null = null;
  let listItems: string[] = [];

  function flushParagraph() {
    if (paragraph.length) {
      blocks.push(<p key={`p-${blocks.length}`} className="max-w-[72ch]">{paragraph.map((line, index) => <span key={index}>{index > 0 && <br />}{renderInline(line, `p-${blocks.length}-${index}`)}</span>)}</p>);
      paragraph = [];
    }
  }

  function flushList() {
    if (!listType || !listItems.length) return;
    const items = listItems.map((item, index) => <li key={index} className="pl-1 leading-7">{renderInline(item, `list-${blocks.length}-${index}`)}</li>);
    const listClassName = "max-w-[72ch] space-y-2 rounded-r-sm border-l-2 border-olive/25 bg-sage/25 py-3 pl-7 pr-4 marker:text-olive";
    blocks.push(listType === "ul" ? <ul key={`list-${blocks.length}`} className={`list-disc ${listClassName}`}>{items}</ul> : <ol key={`list-${blocks.length}`} className={`list-decimal ${listClassName}`}>{items}</ol>);
    listType = null;
    listItems = [];
  }

  lines.forEach((line) => {
    const bullet = line.match(/^\s*[-*]\s+(.+)$/);
    const numbered = line.match(/^\s*\d+\.\s+(.+)$/);
    const nextListType = bullet ? "ul" : numbered ? "ol" : null;

    if (nextListType) {
      flushParagraph();
      if (listType !== nextListType) flushList();
      listType = nextListType;
      listItems.push((bullet ?? numbered)![1]);
      return;
    }

    flushList();
    if (line.trim()) paragraph.push(line);
    else flushParagraph();
  });

  flushList();
  flushParagraph();

  return (
    <div className={`lesson-content space-y-5 [&_strong]:font-semibold [&_strong]:text-olive-deep [&_em]:text-olive ${className}`}>
      {blocks}
      {table && (
        <div className="max-w-full overflow-x-auto">
          <table className="w-full min-w-[360px] border-collapse border border-olive-300 text-left text-sm">
            <thead className="bg-olive-100 text-olive-900">
              <tr>
                {table.headers.map((header, index) => (
                  <th key={index} scope="col" className="border border-olive-300 px-3 py-2 font-semibold">
                    {header || `Colonne ${index + 1}`}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className={rowIndex % 2 === 0 ? "bg-white" : "bg-olive-50"}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="border border-olive-200 px-3 py-2 align-top">
                      {cell || <span aria-label="Cellule vide">&nbsp;</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}