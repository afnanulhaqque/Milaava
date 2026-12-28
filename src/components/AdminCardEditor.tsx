import { useEffect, useRef, useState } from "react";
import { Download, RotateCcw, Save, Search, X } from "lucide-react";
import {
  cardTemplates,
  makeCardHtmlAdminEditable,
  readAdminCardEdits,
  resetAdminCardEdit,
  saveAdminCardEdit,
  type CardTemplate,
} from "@/data/card-templates";

const CATEGORIES = ["All", ...Array.from(new Set(cardTemplates.map((t) => t.category))).sort()];

export function AdminCardEditor() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<CardTemplate | null>(null);
  const [editorHtml, setEditorHtml] = useState<string>("");
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [statusMessage, setStatusMessage] = useState("");
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const edits = readAdminCardEdits();
    const flags: Record<string, boolean> = {};
    for (const id of Object.keys(edits)) flags[id] = true;
    setSavedIds(flags);
  }, []);

  const filtered = cardTemplates.filter((t) => {
    const matchesCat = selectedCategory === "All" || t.category === selectedCategory;
    const matchesSearch =
      !search.trim() ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.eventFolder.toLowerCase().includes(search.toLowerCase()) ||
      t.id.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  async function openEditor(template: CardTemplate) {
    setEditing(template);
    setStatusMessage("Loading template...");
    const edits = readAdminCardEdits();
    if (edits[template.id]) {
      setEditorHtml(makeCardHtmlAdminEditable(edits[template.id]));
      setStatusMessage("Loaded your saved edits. Click any text on the card to edit.");
      return;
    }

    try {
      const res = await fetch(template.htmlPath);
      const html = await res.text();
      setEditorHtml(makeCardHtmlAdminEditable(html));
      setStatusMessage("Click any text on the card (name, city, date, venue, etc.) to edit.");
    } catch {
      setStatusMessage("Failed to load template HTML.");
    }
  }

  function handleSave() {
    if (!editing || !iframeRef.current?.contentDocument) return;
    const doc = iframeRef.current.contentDocument;
    // Clone and strip designMode helper script before saving
    const serialized = "<!DOCTYPE html>\n" + doc.documentElement.outerHTML;
    saveAdminCardEdit(editing.id, serialized);
    setSavedIds((prev) => ({ ...prev, [editing.id]: true }));
    setStatusMessage(
      `Saved changes to "${editing.title}". Customers will see the updated card as read-only.`,
    );
  }

  async function handleReset() {
    if (!editing) return;
    resetAdminCardEdit(editing.id);
    setSavedIds((prev) => {
      const next = { ...prev };
      delete next[editing.id];
      return next;
    });
    const res = await fetch(editing.htmlPath);
    const html = await res.text();
    setEditorHtml(makeCardHtmlAdminEditable(html));
    setStatusMessage(`Reset "${editing.title}" to original template.`);
  }

  function downloadTemplateImage(tpl: CardTemplate) {
    if (!tpl.previewImage) return;
    const a = document.createElement("a");
    a.href = tpl.previewImage;
    a.download = `${tpl.id}.png`;
    a.click();
  }

  async function downloadTemplatePdf(tpl: CardTemplate) {
    const edits = readAdminCardEdits();
    const rawHtml = edits[tpl.id] ?? (await fetch(tpl.htmlPath).then((r) => r.text()));
    const printWin = window.open("", "_blank", "width=650,height=920");
    if (!printWin) return;
    const pdfStyle = `<style>@page { size: 600px 860px; margin: 0; } body { margin: 0; }</style>`;
    const html = rawHtml.replace(/<\/head>/i, `${pdfStyle}</head>`);
    printWin.document.open();
    printWin.document.write(html);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => printWin.print(), 400);
  }

  function handleDownloadPdf() {
    if (!editing || !iframeRef.current?.contentDocument) return;
    const doc = iframeRef.current.contentDocument;
    const printWin = window.open("", "_blank", "width=650,height=920");
    if (!printWin) {
      setStatusMessage("Popup blocked — please allow popups to download as PDF.");
      return;
    }
    const pdfStyle = `<style>@page { size: 600px 860px; margin: 0; } body { margin: 0; }</style>`;
    const html =
      "<!DOCTYPE html>\n" +
      doc.documentElement.outerHTML.replace(/<\/head>/i, `${pdfStyle}</head>`);
    printWin.document.open();
    printWin.document.write(html);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
      printWin.print();
    }, 400);
    setStatusMessage(`Opened print-to-PDF for "${editing.title}". Choose "Save as PDF".`);
  }

  function handleDownloadPng() {
    if (!editing || !iframeRef.current?.contentDocument) return;
    const doc = iframeRef.current.contentDocument;
    const cloned = doc.documentElement.cloneNode(true) as HTMLElement;
    cloned.querySelectorAll("script").forEach((s) => s.remove());
    const serialized = new XMLSerializer().serializeToString(cloned);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="860"><foreignObject width="100%" height="100%">${serialized}</foreignObject></svg>`;
    const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 600;
      canvas.height = 860;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, 600, 860);
        const pngUrl = canvas.toDataURL("image/png");
        const a = document.createElement("a");
        a.href = pngUrl;
        a.download = `${editing.id}.png`;
        a.click();
        setStatusMessage(`Downloaded "${editing.title}" as PNG.`);
      }
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setStatusMessage("Could not render PNG directly. Use Download PDF instead.");
    };
    img.src = url;
  }

  function handleDownload() {
    if (!editing || !iframeRef.current?.contentDocument) return;
    const doc = iframeRef.current.contentDocument;
    const serialized = "<!DOCTYPE html>\n" + doc.documentElement.outerHTML;
    const blob = new Blob([serialized], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${editing.id}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Card Templates Library ({cardTemplates.length})</h2>
          <p className="text-sm text-muted-foreground">
            Admin only: click any template to edit name, city, date, venue, and all card details.
            Customers can only view and choose templates.
          </p>
        </div>
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search cards..."
            className="w-full rounded-md border bg-background py-2 pl-9 pr-3 text-sm"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
              selectedCategory === cat
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-background hover:bg-muted"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {filtered.map((tpl) => (
          <div
            key={tpl.id}
            className="group overflow-hidden rounded-lg border bg-card transition hover:shadow-md"
          >
            <div className="relative aspect-[600/860] w-full overflow-hidden bg-muted">
              {tpl.previewImage ? (
                <img
                  src={tpl.previewImage}
                  alt={tpl.title}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              ) : null}
              {savedIds[tpl.id] ? (
                <span className="absolute right-2 top-2 rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-medium text-white">
                  Edited
                </span>
              ) : null}
            </div>
            <div className="space-y-2 p-3">
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {tpl.category}
              </p>
              <h3 className="line-clamp-2 text-sm font-medium">{tpl.title}</h3>
              <button
                type="button"
                onClick={() => void openEditor(tpl)}
                className="w-full rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90"
              >
                Edit Card Details
              </button>
              <div className="flex gap-1.5">
                {tpl.previewImage ? (
                  <button
                    type="button"
                    onClick={() => downloadTemplateImage(tpl)}
                    className="flex-1 rounded-md border px-2 py-1 text-[11px] font-medium hover:bg-muted"
                  >
                    PNG
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => void downloadTemplatePdf(tpl)}
                  className="flex-1 rounded-md border px-2 py-1 text-[11px] font-medium hover:bg-muted"
                >
                  PDF
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-background shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
              <div>
                <h3 className="text-base font-semibold">{editing.title}</h3>
                <p className="text-xs text-muted-foreground">{statusMessage}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
                >
                  <Save className="h-3.5 w-3.5" /> Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => void handleReset()}
                  className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted"
                >
                  <Download className="h-3.5 w-3.5" /> PNG
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted"
                >
                  <Download className="h-3.5 w-3.5" /> PDF
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted"
                >
                  <Download className="h-3.5 w-3.5" /> HTML
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="inline-flex items-center gap-1 rounded-md border px-2 py-1.5 text-xs hover:bg-muted"
                  aria-label="Close editor"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex flex-1 items-center justify-center overflow-auto bg-stone-200 p-4">
              {editorHtml ? (
                <iframe
                  ref={iframeRef}
                  title={`Edit ${editing.title}`}
                  srcDoc={editorHtml}
                  sandbox="allow-same-origin allow-scripts"
                  className="h-[860px] w-[600px] shrink-0 rounded bg-white shadow-xl"
                />
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
