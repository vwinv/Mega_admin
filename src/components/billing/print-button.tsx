"use client";

function sanitizeFileName(value: string) {
  return value
    .replace(/[\\/:*?"<>|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function PrintButton({
  className = "rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]",
  label = "Imprimer",
  fileName,
}: {
  className?: string;
  label?: string;
  /** Nom proposé à l’enregistrement PDF (via document.title). */
  fileName?: string;
}) {
  function handlePrint() {
    const previousTitle = document.title;
    if (fileName) {
      document.title = sanitizeFileName(fileName);
    }
    const restore = () => {
      document.title = previousTitle;
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    window.print();
    // Fallback si afterprint n’est pas déclenché
    window.setTimeout(restore, 1500);
  }

  return (
    <button
      type="button"
      onClick={handlePrint}
      className={`print:hidden ${className}`}
    >
      {label}
    </button>
  );
}
