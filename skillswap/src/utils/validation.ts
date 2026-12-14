import type { UserProfile } from "../types";

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  kind?: "pdf" | "document" | "video";
  name?: string;
  size?: string;
}

const ALLOWED_EXTENSIONS = ["pdf", "doc", "docx", "txt", "md", "mp4", "webm", "mov"];
const MAX_BYTES = 10 * 1024 * 1024;

export function validateAttachmentFile(file: File | null): FileValidationResult {
  if (!file) return { valid: false, error: "No file selected." };
  const ext = file.name.includes(".") ? file.name.split(".").pop()!.toLowerCase() : "";
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      error: `Unsupported format (.${ext || "unknown"}). Allowed: PDF, DOC, DOCX, TXT, MD, MP4, WEBM, MOV.`
    };
  }
  if (file.size > MAX_BYTES) {
    return { valid: false, error: "File exceeds the 10 MB safety limit." };
  }
  const kind: FileValidationResult["kind"] =
    ext === "pdf" ? "pdf" : ["mp4", "webm", "mov"].includes(ext) ? "video" : "document";
  const size =
    file.size < 1024 * 1024
      ? `${Math.max(1, Math.round(file.size / 1024))} KB`
      : `${(file.size / (1024 * 1024)).toFixed(1)} MB`;

  return { valid: true, kind, name: file.name, size };
}

export function calculateProfileCompletion(user: UserProfile | null): number {
  if (!user) return 0;
  let score = 0;
  if (user.fullName.trim().length >= 2) score += 20;
  if (user.email.includes("@")) score += 10;
  if (user.location.trim().length >= 2) score += 15;
  if (user.bio.trim().length >= 15) score += 20;
  if (user.teachSkills.length > 0) score += 20;
  if (user.learnSkills.length > 0) score += 15;
  return Math.min(100, score);
}

export function getInitials(name?: string): string {
  if (!name) return "SS";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
