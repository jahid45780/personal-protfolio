import { api } from "@/lib/api";

const CONTENT_TYPES = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
} as const;

export type ResumeFormat = keyof typeof CONTENT_TYPES;

function filenameFromDisposition(disposition: string, format: ResumeFormat): string {
  const encoded = disposition.match(/filename\*\s*=\s*UTF-8''([^;]+)/i)?.[1]?.trim().replace(/^"|"$/g, "");
  const plain = disposition.match(/filename\s*=\s*(?:"((?:\\.|[^"])*)"|([^;]+))/i);
  let name = "";
  try {
    name = encoded ? decodeURIComponent(encoded) : (plain?.[1] || plain?.[2] || "").trim().replace(/\\([\\"])/g, "$1");
  } catch {
    name = "";
  }
  name = name.split(/[\\/]/).pop()?.replace(/[\u0000-\u001f<>:"|?*]/g, "-").replace(/[. ]+$/g, "") || "";
  name = name.replace(/\.(pdf|docx)$/i, "").trim();
  return `${name || "MD-Jahid-Hossain-Resume"}.${format}`;
}

function hasExpectedSignature(bytes: Uint8Array, format: ResumeFormat): boolean {
  if (format === "pdf") return bytes.length >= 5 && String.fromCharCode(...bytes.slice(0, 5)) === "%PDF-";
  return bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && [0x03, 0x05, 0x07].includes(bytes[2]) && [0x04, 0x06, 0x08].includes(bytes[3]);
}

export async function downloadResumeFile(format: ResumeFormat): Promise<void> {
  const { blob, contentType, contentDisposition } = await api.download(`/resume/download/${format}`);
  if (contentType !== CONTENT_TYPES[format] || blob.size === 0) {
    throw new Error(`The ${format.toUpperCase()} resume response was invalid. Please try again later.`);
  }
  const signature = new Uint8Array(await blob.slice(0, 8).arrayBuffer());
  if (!hasExpectedSignature(signature, format)) {
    throw new Error(`The server returned an invalid ${format.toUpperCase()} file. Please try again later.`);
  }
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filenameFromDisposition(contentDisposition, format);
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
