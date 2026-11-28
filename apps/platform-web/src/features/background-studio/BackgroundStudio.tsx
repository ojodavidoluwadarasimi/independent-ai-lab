import { Clipboard, Download, ImagePlus, RotateCcw, Undo2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { Button } from "../../components/ui/Button";
import { buildCss, buildSvg, DEFAULT_PARAMS, sanitize, svgToDataUri, type StudioParams } from "./compose";
import { copyText, download, renderPng } from "./export";
import { readPixels } from "./image-input";
import { extractPalette, type Palette } from "./palette";

const SLIDERS: Array<{ key: keyof Omit<StudioParams, "colors">; label: string; min: number; max: number; step?: number }> = [
  { key: "intensity", label: "Colour intensity", min: 0, max: 100 },
  { key: "angle", label: "Gradient direction", min: 0, max: 360 },
  { key: "glow", label: "Glow size", min: 0, max: 100 },
  { key: "blur", label: "Blur", min: 0, max: 100 },
  { key: "texture", label: "Texture", min: 0, max: 100 },
  { key: "layers", label: "Layers", min: 1, max: 6, step: 1 },
];

export function BackgroundStudio() {
  const [params, setParams] = useState<StudioParams>(DEFAULT_PARAMS);
  const [history, setHistory] = useState<StudioParams[]>([]);
  const [palette, setPalette] = useState<Palette | null>(null);
  const [refUrl, setRefUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const urlRef = useRef<string | null>(null);

  const safe = useMemo(() => sanitize(params), [params]);
  const svg = useMemo(() => buildSvg(safe), [safe]);
  const css = useMemo(() => buildCss(safe), [safe]);

  useEffect(() => () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);

  const change = useCallback((next: StudioParams) => {
    setHistory((h) => [...h.slice(-19), params]);
    setParams(next);
  }, [params]);

  const flash = (m: string) => { setNote(m); setTimeout(() => setNote(null), 1800); };

  const loadFile = useCallback(async (file: File | null | undefined) => {
    if (!file) return;
    setError(null);
    try {
      const { url, pixels } = await readPixels(file);
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = url;
      setRefUrl(url);
      const p = extractPalette(pixels);
      if (p.dominant.length === 0) throw new Error("No usable colours were found in that image.");
      setPalette(p);
      change({ ...params, colors: [...p.dominant, ...p.complementary].slice(0, 6) });
    } catch (e) {
      setError(e instanceof Error ? e.message : "That image could not be used.");
    }
  }, [change, params]);

  // paste an image from the clipboard
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const item = [...(e.clipboardData?.items ?? [])].find((i) => i.type.startsWith("image/"));
      const file = item?.getAsFile();
      if (file) { e.preventDefault(); void loadFile(file); }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [loadFile]);

  const onDrop = (e: DragEvent) => { e.preventDefault(); setOver(false); void loadFile(e.dataTransfer.files?.[0]); };
  const onPick = (e: ChangeEvent<HTMLInputElement>) => { void loadFile(e.target.files?.[0]); e.target.value = ""; };

  const setColor = (i: number, hex: string) => change({ ...params, colors: params.colors.map((c, k) => (k === i ? hex : c)) });
  const undo = () => setHistory((h) => { const prev = h[h.length - 1]; if (prev) setParams(prev); return h.slice(0, -1); });
  const reset = () => { change(DEFAULT_PARAMS); setPalette(null); setRefUrl(null); setError(null); };

  const exportPng = async () => {
    try { download("background.png", await renderPng(safe)); }
    catch (e) { setError(e instanceof Error ? e.message : "PNG export failed."); }
  };

  return (
    <div className="studio">
      <div className="studio-controls">
        <div className="drop" data-over={over} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={onDrop}>
          <ImagePlus aria-hidden style={{ color: "var(--accent-strong)" }} />
          <p style={{ marginTop: 8 }}>Drop an image, <strong>paste</strong> one (Ctrl or Cmd + V), or</p>
          <label className="btn small" style={{ marginTop: 10, cursor: "pointer" }}>
            Choose a file
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={onPick} className="sr-only" />
          </label>
          {refUrl && <img className="ref-img" src={refUrl} alt="Your reference image" />}
          <p style={{ fontSize: "0.78rem", marginTop: 10 }}>Palette extraction and composition run in your browser. The image is never uploaded.</p>
        </div>
        {error && <p className="error-row" role="alert">{error}</p>}

        {palette && (
          <div>
            <strong style={{ fontSize: "0.9rem" }}>Dominant colours</strong>
            <div className="swatches">{palette.dominant.map((c) => <button key={c} type="button" className="swatch" style={{ background: c }} aria-label={`Use ${c}`} title={c} onClick={() => change({ ...params, colors: [c, ...params.colors.filter((x) => x !== c)].slice(0, 6) })} />)}</div>
            <strong style={{ fontSize: "0.9rem", display: "block", marginTop: 14 }}>Generated complements</strong>
            <div className="swatches">{palette.complementary.map((c) => <button key={c} type="button" className="swatch" style={{ background: c }} aria-label={`Use ${c}`} title={c} onClick={() => change({ ...params, colors: [...params.colors.slice(0, 5), c] })} />)}</div>
          </div>
        )}

        <div>
          <strong style={{ fontSize: "0.9rem" }}>Colours in use</strong>
          <div className="swatches labelled">
            {params.colors.map((c, i) => (
              <label key={i} className="swatch" style={{ background: c }} title={`Edit colour ${i + 1}`}>
                <span>{c}</span>
                <input type="color" value={c} onChange={(e) => setColor(i, e.target.value)} className="sr-only" aria-label={`Colour ${i + 1}`} />
              </label>
            ))}
          </div>
        </div>

        {SLIDERS.map((s) => (
          <div className="field" key={s.key}>
            <label htmlFor={`s-${s.key}`}>{s.label}<span>{params[s.key]}</span></label>
            <input id={`s-${s.key}`} type="range" min={s.min} max={s.max} step={s.step ?? 1} value={params[s.key]} onChange={(e) => change({ ...params, [s.key]: Number(e.target.value) })} />
          </div>
        ))}
        <div className="row">
          <Button small onClick={undo} disabled={history.length === 0}><Undo2 size={15} aria-hidden /> Undo</Button>
          <Button small variant="ghost" onClick={reset}><RotateCcw size={15} aria-hidden /> Reset</Button>
        </div>
      </div>

      <div className="stack" style={{ ["--gap" as string]: "14px" }}>
        <div className="preview" role="img" aria-label="Live preview of the generated background">
          <img src={svgToDataUri(svg)} alt="" />
        </div>
        <div className="row">
          <Button variant="primary" onClick={async () => { flash((await copyText(css)) ? "CSS copied" : "Copy is not available here"); }}><Clipboard size={16} aria-hidden /> Copy CSS</Button>
          <Button onClick={() => download("background.css", new Blob([`.bg {\n  ${css.replace(/\n/g, "\n  ")}\n}\n`], { type: "text/css" }))}><Download size={16} aria-hidden /> CSS</Button>
          <Button onClick={() => download("background.svg", new Blob([svg], { type: "image/svg+xml" }))}><Download size={16} aria-hidden /> SVG</Button>
          <Button onClick={exportPng}><Download size={16} aria-hidden /> PNG</Button>
          <span role="status" aria-live="polite" style={{ color: "var(--accent-strong)", fontSize: "0.88rem" }}>{note}</span>
        </div>
        <pre aria-label="Generated CSS">{css.length > 900 ? `${css.slice(0, 900)}\n…` : css}</pre>
        <p style={{ fontSize: "0.85rem" }}>
          This studio composes a <strong>new</strong> background from the reference palette using CSS gradients and SVG. It does not stretch or copy your image.
          An image generation model is a future extension point (see the Docs page). It is not active, and nothing here pretends otherwise.
        </p>
      </div>
    </div>
  );
}
