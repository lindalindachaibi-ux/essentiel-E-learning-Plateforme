"use client";

import { useRef } from "react";
import LessonContent from "./LessonContent";
import { serializeLessonContent, type LessonTable } from "../lib/lesson-content";

const toolbarButtonClass = "border border-olive-200 bg-white px-3 py-2 text-sm font-semibold text-olive-800 hover:border-gold-500 hover:bg-gold-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-olive-700";

export default function LessonContentEditor({
  value,
  onChange,
  table,
  onTableChange,
}: {
  value: string;
  onChange: (value: string) => void;
  table: LessonTable | null;
  onTableChange: (table: LessonTable | null) => void;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function updateHeader(index: number, value: string) {
    if (!table) return;
    const headers = [...table.headers];
    headers[index] = value;
    onTableChange({ ...table, headers });
  }

  function updateCell(rowIndex: number, cellIndex: number, value: string) {
    if (!table) return;
    const rows = table.rows.map((row, index) =>
      index === rowIndex ? row.map((cell, column) => column === cellIndex ? value : cell) : row
    );
    onTableChange({ ...table, rows });
  }

  function addRow() {
    if (!table) return;
    onTableChange({ ...table, rows: [...table.rows, table.headers.map(() => "")] });
  }

  function removeRow() {
    if (!table || table.rows.length <= 1) return;
    onTableChange({ ...table, rows: table.rows.slice(0, -1) });
  }

  function addColumn() {
    if (!table) return;
    onTableChange({
      headers: [...table.headers, `Colonne ${table.headers.length + 1}`],
      rows: table.rows.map((row) => [...row, ""]),
    });
  }

  function removeColumn() {
    if (!table || table.headers.length <= 1) return;
    onTableChange({
      headers: table.headers.slice(0, -1),
      rows: table.rows.map((row) => row.slice(0, -1)),
    });
  }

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
        <button
          type="button"
          className={toolbarButtonClass}
          onClick={() => onTableChange(table ? null : { headers: ["Colonne 1", "Colonne 2"], rows: [["", ""]] })}
        >
          {table ? "Supprimer le tableau" : "+ Ajouter un tableau"}
        </button>
      </div>
      <textarea ref={textareaRef} rows={7} value={value} onChange={(event) => onChange(event.target.value)} className="mt-0 w-full border border-t-0 border-olive-200 bg-white px-3 py-2.5 text-sm leading-7 text-ink outline-none focus:border-olive-500" />
      {table && (
        <section className="mt-4 border border-olive-200 bg-white p-4" aria-label="Modifier le tableau de la leçon">
          <div className="flex flex-wrap gap-2">
            <button type="button" className={toolbarButtonClass} onClick={addRow}>+ Ajouter une ligne</button>
            <button type="button" className={toolbarButtonClass} onClick={removeRow} disabled={table.rows.length <= 1}>− Retirer la dernière ligne</button>
            <button type="button" className={toolbarButtonClass} onClick={addColumn}>+ Ajouter une colonne</button>
            <button type="button" className={toolbarButtonClass} onClick={removeColumn} disabled={table.headers.length <= 1}>− Retirer la dernière colonne</button>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[480px] border-collapse text-left text-sm">
              <thead>
                <tr>
                  {table.headers.map((header, index) => (
                    <th key={index} className="border border-olive-200 bg-olive-50 p-2">
                      <label className="block text-[10px] font-semibold uppercase text-olive-700">
                        En-tête {index + 1}
                        <input
                          value={header}
                          onChange={(event) => updateHeader(index, event.target.value)}
                          aria-label={`En-tête de la colonne ${index + 1}`}
                          className="mt-1 w-full border border-olive-200 bg-white px-2 py-1.5 text-sm font-normal normal-case text-ink"
                        />
                      </label>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex} className="border border-olive-200 p-2">
                        <input
                          value={cell}
                          onChange={(event) => updateCell(rowIndex, cellIndex, event.target.value)}
                          aria-label={`Ligne ${rowIndex + 1}, colonne ${cellIndex + 1}`}
                          className="w-full min-w-32 border border-olive-100 px-2 py-1.5 text-sm text-ink"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      <div className="mt-3 border-l-2 border-gold-500 bg-white px-4 py-3">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-olive-700">Aperçu</p>
        {value.trim() || table ? <LessonContent content={serializeLessonContent(value, table)} className="max-w-3xl text-sm leading-7 text-ink/75" /> : <p className="text-sm text-ink/45">Le contenu mis en forme apparaîtra ici.</p>}
      </div>
    </div>
  );
}