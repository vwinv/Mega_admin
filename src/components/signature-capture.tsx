"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent,
} from "react";

type SignatureCaptureProps = {
  value: string;
  onChange: (dataUrl: string) => void;
  name?: string;
};

export function SignatureCapture({
  value,
  onChange,
  name = "signatureData",
}: SignatureCaptureProps) {
  const [mode, setMode] = useState<"draw" | "upload">("draw");
  const [drawing, setDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputId = useId();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.strokeStyle = "#111";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, []);

  function point(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function clearDraw() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    onChange("");
  }

  function onUpload(file: File | null) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      onChange(result);
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="space-y-3">
      <input type="hidden" name={name} value={value} />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode("draw")}
          className={
            mode === "draw"
              ? "rounded-full bg-[var(--panel)] px-4 py-2 text-xs font-semibold text-white"
              : "rounded-full border border-[var(--border)] px-4 py-2 text-xs font-semibold hover:bg-[var(--surface-hover)]"
          }
        >
          Dessiner
        </button>
        <button
          type="button"
          onClick={() => setMode("upload")}
          className={
            mode === "upload"
              ? "rounded-full bg-[var(--panel)] px-4 py-2 text-xs font-semibold text-white"
              : "rounded-full border border-[var(--border)] px-4 py-2 text-xs font-semibold hover:bg-[var(--surface-hover)]"
          }
        >
          Importer une image
        </button>
      </div>

      {mode === "draw" ? (
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <p className="text-sm font-medium">Pad de signature</p>
            <button
              type="button"
              onClick={clearDraw}
              className="text-xs font-semibold text-[var(--accent)]"
            >
              Effacer
            </button>
          </div>
          <canvas
            ref={canvasRef}
            width={800}
            height={220}
            className="h-44 w-full touch-none rounded-2xl border border-[var(--border)] bg-white"
            onPointerDown={(e) => {
              const canvas = canvasRef.current;
              const ctx = canvas?.getContext("2d");
              if (!canvas || !ctx) return;
              canvas.setPointerCapture(e.pointerId);
              setDrawing(true);
              const p = point(e);
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
            }}
            onPointerMove={(e) => {
              if (!drawing) return;
              const ctx = canvasRef.current?.getContext("2d");
              if (!ctx) return;
              const p = point(e);
              ctx.lineTo(p.x, p.y);
              ctx.stroke();
            }}
            onPointerUp={() => {
              setDrawing(false);
              const canvas = canvasRef.current;
              if (canvas) onChange(canvas.toDataURL("image/png"));
            }}
            onPointerLeave={() => {
              if (!drawing) return;
              setDrawing(false);
              const canvas = canvasRef.current;
              if (canvas) onChange(canvas.toDataURL("image/png"));
            }}
          />
          <p className="mt-2 text-xs text-[var(--muted)]">
            Dessinez votre signature avec la souris ou le doigt.
          </p>
        </div>
      ) : (
        <div>
          <label
            htmlFor={fileInputId}
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--border)] bg-white px-4 py-8 text-center hover:bg-[var(--surface-hover)]"
          >
            <span className="text-sm font-semibold">
              Choisir une image de signature
            </span>
            <span className="text-xs text-[var(--muted)]">
              PNG, JPG — fond transparent recommandé
            </span>
            <input
              id={fileInputId}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => onUpload(e.target.files?.[0] || null)}
            />
          </label>
          {value ? (
            <div className="mt-3 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={value}
                alt="Aperçu signature"
                className="mx-auto h-24 w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => onChange("")}
                className="mt-2 w-full text-xs font-semibold text-[var(--accent)]"
              >
                Retirer l&apos;image
              </button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
