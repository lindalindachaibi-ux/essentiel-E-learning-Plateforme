"use client";

import { useRef } from "react";
import LessonContent from "./LessonContent";

const toolbarButtonClass = "border border-olive-200 bg-white px-3 py-2 text-sm font-semibold text-olive-800 hover:border-gold-500 hover:bg-gold-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-olive-700";

export default function LessonContentEditor({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function wrapSelection(before: string, after: string) {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.slice(start, end) || "texte";
    const updated = `${value.slice(0, start)}${before}${selectedText}${after}${value.slice(end)}`;
    onChange(updated);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + selectedText.length);
    });
  }

  function toggleList(marker: "- " | "1. ") {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = value.lastIndexOf("\n", textarea.selectionStart - 1) + 1;
    const selectedEnd = textarea.selectionEnd;
    const lineEnd = value.indexOf("\n", selectedEnd);
    const end = lineEnd === -1 ? value.length : lineEnd;
    const selectedLines = value.slice(start, end);
    const lines = selectedLines.split("\n");
    const prefix = marker === "- " ? /^\s*[-*]\s+/ : /^\s*\d+\.\s+/;
    const remove = lines.filter((line) => line.trim()).every((line) => prefix.test(line));
    const updatedLines = lines.map((line, index) => {
      if (!line.trim()) return line;
      if (remove) return line.replace(prefix, "");
      return `${marker === "1. " ? `${index + 1}. ` : marker}${line}`;
    });
    const updated = `${value.slice(0, start)}${updatedLines.join("\n")}${value.slice(end)}`;
    onChange(updated);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(start, start + updatedLines.join("\n").length);
    });
  }

  return (
    <div className="md:col-span-2">
      <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-olive-700">Contenu de la leçon</span>
      <div className="mt-2 flex flex-wrap items-center gap-2 border border-olive-200 bg-[#f7f6ef] p-2" aria-label="Mise en forme du contenu">
        <button type="button" className={toolbarButtonClass} title="Mettre en gras" aria-label="Mettre en gras" onMouseDown={(event) => event.preventDefault()} onClick={() => wrapSelection("**", "**")}><strong>G</strong></button>
        <button type="button" className={toolbarButtonClass} title="Mettre en italique" aria-label="Mettre en italique" onMouseDown={(event) => event.preventDefault()} onClick={() => wrapSelection("*", "*")}><em>I</em></button>
        <button type="button" className={toolbarButtonClass} title="Liste à puces" aria-label="Liste à puces" onMouseDown={(event) => event.preventDefault()} onClick={() => toggleList("- ")}>• Liste</button>
        <button type="button" className={toolbarButtonClass} title="Liste numérotée" aria-label="Liste numérotée" onMouseDown={(event) => event.preventDefault()} onClick={() => toggleList("1. ")}>1. Liste</button>
        <span className="mx-1 h-6 border-l border-olive-300" aria-hidden="true" />
        <span className="text-xs font-semibold text-olive-700">Couleur</span>
        {([
          ["red", "Rouge", "bg-red-600"],
          ["black", "Noir", "bg-black"],
          ["green", "Vert", "bg-green-700"],
        ] as const).map(([color, label, swatch]) => (
          <button key={color} type="button" className="flex h-8 items-center gap-2 border border-olive-200 bg-white px-2 text-xs text-ink hover:border-gold-500" title={`Appliquer la couleur ${label.toLowerCase()}`} aria-label={`Appliquer la couleur ${label.toLowerCase()}`} onMouseDown={(event) => event.preventDefault()} onClick={() => wrapSelection(`[[${color}]]`, `[[/${color}]]`)}>
            <span className={`h-3 w-3 rounded-full ${swatch}`} aria-hidden="true" />{label}
          </button>
        ))}
      </div>
      <textarea ref={textareaRef} rows={7} value={value} onChange={(event) => onChange(event.target.value)} className="mt-0 w-full border border-t-0 border-olive-200 bg-white px-3 py-2.5 text-sm leading-7 text-ink outline-none focus:border-olive-500" />
      <div className="mt-3 border-l-2 border-gold-500 bg-white px-4 py-3">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-olive-700">Aperçu</p>
        {value.trim() ? <LessonContent content={value} className="max-w-3xl text-sm leading-7 text-ink/75" /> : <p className="text-sm text-ink/45">Le contenu mis en forme apparaîtra ici.</p>}
      </div>
    </div>
  );
}