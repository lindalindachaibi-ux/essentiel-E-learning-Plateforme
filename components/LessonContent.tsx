import type { ReactNode } from "react";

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
  const lines = content.split("\n");
  const blocks: ReactNode[] = [];
  let paragraph: string[] = [];
  let listType: "ul" | "ol" | null = null;
  let listItems: string[] = [];

  function flushParagraph() {
    if (paragraph.length) {
      blocks.push(<p key={`p-${blocks.length}`}>{paragraph.map((line, index) => <span key={index}>{index > 0 && <br />}{renderInline(line, `p-${blocks.length}-${index}`)}</span>)}</p>);
      paragraph = [];
    }
  }

  function flushList() {
    if (!listType || !listItems.length) return;
    const items = listItems.map((item, index) => <li key={index}>{renderInline(item, `list-${blocks.length}-${index}`)}</li>);
    blocks.push(listType === "ul" ? <ul key={`list-${blocks.length}`} className="list-disc pl-6">{items}</ul> : <ol key={`list-${blocks.length}`} className="list-decimal pl-6">{items}</ol>);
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

  return <div className={`space-y-3 ${className}`}>{blocks}</div>;
}