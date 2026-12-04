"use client";

import { useState, useRef, DragEvent, ChangeEvent } from "react";
import {
  ArrowRight,
  Upload,
  FileCheck2,
  AlertCircle,
  ShieldCheck,
  X,
  CheckCircle2,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

// ─── Types ────────────────────────────────────────────────────────────────────
interface FileSlotState {
  file: File | null;
  preview: string | null;
  dragOver: boolean;
  error: string | null;
}

interface FormState {
  aadhaarNumber: string;
  front: FileSlotState;
  back: FileSlotState;
  submitting: boolean;
  submitted: boolean;
  globalError: string | null;
  uploadedPaths: { front: string | null; back: string | null };
}

const emptySlot = (): FileSlotState => ({
  file: null,
  preview: null,
  dragOver: false,
  error: null,
});

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX_SIZE_MB = 5;

function validateFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type))
    return "Only JPG, PNG, WEBP, or PDF files are accepted.";
  if (file.size > MAX_SIZE_MB * 1024 * 1024)
    return `File must be under ${MAX_SIZE_MB}MB.`;
  return null;
}

// ─── Generate a unique file path ─────────────────────────────────────────────
function buildFilePath(side: "front" | "back", file: File): string {
  const ext = file.name.split(".").pop() ?? "jpg";
  // Path format: aadhaar/{timestamp}_{side}.{ext}
  // When auth is wired: aadhaar/{worker_id}/{timestamp}_{side}.{ext}
  const timestamp = Date.now();
  const random = Math.random().toString(36).slice(2, 8);
  return `aadhaar/${timestamp}_${random}_${side}.${ext}`;
}

// ─── Upload a single file to Supabase Storage ──────────────────────────────
async function uploadToSupabase(
  file: File,
  side: "front" | "back"
): Promise<{ path: string | null; error: string | null }> {
  const filePath = buildFilePath(side, file);

  const { data, error } = await supabase.storage
    .from("aadhaar-docs")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false, // never overwrite — unique paths guarantee this
    });

  if (error) {
    console.error(`[Supabase] Upload failed (${side}):`, error.message);
    return { path: null, error: error.message };
  }

  return { path: data.path, error: null };
}

// ─── Drag-and-Drop File Slot ──────────────────────────────────────────────────
function FileUploadSlot({
  label,
  sublabel,
  slotKey,
  state,
  disabled,
  onChange,
}: {
  label: string;
  sublabel: string;
  slotKey: "front" | "back";
  state: FileSlotState;
  disabled: boolean;
  onChange: (slotKey: "front" | "back", file: File | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (disabled) return;
    const file = e.dataTransfer.files?.[0] ?? null;
    onChange(slotKey, file);
  };

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    onChange(slotKey, file);
    e.target.value = "";
  };

  const isUploaded = !!state.file;

  return (
    <div className="flex flex-col gap-2 flex-1">
      <p className="text-slate-700 text-sm font-semibold">{label}</p>
      <p className="text-slate-400 text-xs -mt-1">{sublabel}</p>

      <div
        role="button"
        tabIndex={0}
        aria-label={`Upload ${label}`}
        onClick={() => !isUploaded && !disabled && inputRef.current?.click()}
        onKeyDown={(e) =>
          e.key === "Enter" && !isUploaded && !disabled && inputRef.current?.click()
        }
        onDragOver={(e) => { e.preventDefault(); }}
        onDrop={handleDrop}
        className={`
          relative flex flex-col items-center justify-center gap-3
          min-h-[160px] rounded-[20px] border-2 border-dashed
          transition-all duration-200 select-none
          ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}
          ${
            isUploaded
              ? "border-emerald-200 bg-emerald-50"
              : state.dragOver
              ? "border-blue-300 bg-blue-50/60"
              : state.error
              ? "border-red-200 bg-red-50/40"
              : "border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-slate-100/60"
          }
        `}
      >
        {isUploaded ? (
          <div className="flex flex-col items-center gap-2 px-4 text-center">
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
              <FileCheck2 size={18} className="text-emerald-600" strokeWidth={2} />
            </div>
            <p className="text-emerald-700 font-semibold text-sm truncate max-w-[160px]">
              {state.file!.name}
            </p>
            <p className="text-emerald-500 text-xs">
              {(state.file!.size / 1024).toFixed(0)} KB
            </p>
            {!disabled && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onChange(slotKey, null); }}
                className="mt-1 flex items-center gap-1.5 text-xs text-slate-400 hover:text-red-500 transition-colors"
              >
                <X size={12} /> Remove
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 px-6 text-center pointer-events-none">
            <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-sm">
              <Upload size={18} className="text-slate-400" strokeWidth={2} />
            </div>
            <p className="text-slate-600 text-sm font-medium">Click to upload</p>
            <p className="text-slate-400 text-xs leading-relaxed">
              or drag & drop here
              <br />
              JPG, PNG, PDF — max {MAX_SIZE_MB}MB
            </p>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept={ALLOWED_TYPES.join(",")}
          className="hidden"
          onChange={handleFile}
          disabled={disabled}
        />
      </div>

      {state.error && (
        <p className="flex items-center gap-1.5 text-red-500 text-xs font-medium">
          <AlertCircle size={12} strokeWidth={2.5} />
          {state.error}
        </p>
      )}
    </div>
  );
}

// ─── Main Form Component ──────────────────────────────────────────────────────
export default function AadhaarUploadForm() {
  const [form, setForm] = useState<FormState>({
    aadhaarNumber: "",
    front: emptySlot(),
    back: emptySlot(),
    submitting: false,
    submitted: false,
    globalError: null,
    uploadedPaths: { front: null, back: null },
  });

  // Current upload step label for the spinner
  const [uploadStep, setUploadStep] = useState<string>("Uploading securely...");

  // ── Aadhaar number handler — digits only, max 12 ──
  const handleAadhaarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 12);
    setForm((prev) => ({ ...prev, aadhaarNumber: digits, globalError: null }));
  };

  // ── File slot change handler ──
  const handleFileChange = (slotKey: "front" | "back", file: File | null) => {
    if (!file) {
      setForm((prev) => ({ ...prev, [slotKey]: emptySlot() }));
      return;
    }
    const error = validateFile(file);
    const preview = error || file.type === "application/pdf" ? null : URL.createObjectURL(file);
    setForm((prev) => ({
      ...prev,
      globalError: null,
      [slotKey]: { file, preview, dragOver: false, error },
    }));
  };

  // ── Submit — uploads both files to Supabase Storage ──
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // ── Validation ──
    if (form.aadhaarNumber.length !== 12) {
      setForm((prev) => ({ ...prev, globalError: "Please enter a valid 12-digit Aadhaar number." }));
      return;
    }
    if (!form.front.file) {
      setForm((prev) => ({ ...prev, globalError: "Please upload the front side of your Aadhaar card." }));
      return;
    }
    if (!form.back.file) {
      setForm((prev) => ({ ...prev, globalError: "Please upload the back side of your Aadhaar card." }));
      return;
    }
    if (form.front.error || form.back.error) {
      setForm((prev) => ({ ...prev, globalError: "Please fix the file errors before submitting." }));
      return;
    }

    setForm((prev) => ({ ...prev, submitting: true, globalError: null }));

    try {
      // ── Step 1: Upload front image ──
      setUploadStep("Uploading front side...");
      const { path: frontPath, error: frontError } = await uploadToSupabase(
        form.front.file!,
        "front"
      );
      if (frontError) throw new Error(`Front upload failed: ${frontError}`);

      // ── Step 2: Upload back image ──
      setUploadStep("Uploading back side...");
      const { path: backPath, error: backError } = await uploadToSupabase(
        form.back.file!,
        "back"
      );
      if (backError) throw new Error(`Back upload failed: ${backError}`);

      // ── Step 3: Update workers table in the database ──
      // TODO: Replace the placeholder worker_id below with the actual authenticated user's UUID
      // once Supabase Phone Auth (OTP) is wired up. Example:
      //
      //   const { data: { user } } = await supabase.auth.getUser();
      //   const worker_id = user?.id;
      //
      //   const { error: dbError } = await supabase
      //     .from("workers")
      //     .update({
      //       aadhaar_number: form.aadhaarNumber,
      //       aadhaar_doc_url: frontPath,          // store front path; back can be a separate column
      //       verification_status: "pending",
      //     })
      //     .eq("id", worker_id);
      //
      //   if (dbError) throw new Error(dbError.message);

      console.log("[Supabase] Upload success:", { frontPath, backPath });

      setForm((prev) => ({
        ...prev,
        submitting: false,
        submitted: true,
        uploadedPaths: { front: frontPath, back: backPath },
      }));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setForm((prev) => ({
        ...prev,
        submitting: false,
        globalError: message,
      }));
    }
  };

  // ─── Success Screen ───────────────────────────────────────────────────────
  if (form.submitted) {
    return (
      <div className="bg-white rounded-[32px] border border-slate-100 p-10 flex flex-col items-center gap-6 text-center max-w-lg mx-auto">
        <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center">
          <ShieldCheck size={28} className="text-emerald-600" strokeWidth={2} />
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="text-slate-900 font-extrabold text-2xl tracking-tight">
            Submitted for Verification
          </h3>
          <p className="text-slate-500 text-sm leading-relaxed max-w-sm">
            Your Aadhaar documents have been securely uploaded to our servers.
            Our team will verify them within{" "}
            <span className="text-slate-700 font-semibold">24–48 hours</span>.
            You'll be notified once verified.
          </p>
        </div>

        {/* Uploaded file path badges */}
        {form.uploadedPaths.front && (
          <div className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 text-left flex flex-col gap-1.5">
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest mb-1">
              Stored at (Supabase)
            </p>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
              <p className="text-slate-600 text-xs font-mono truncate">
                {form.uploadedPaths.front}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
              <p className="text-slate-600 text-xs font-mono truncate">
                {form.uploadedPaths.back}
              </p>
            </div>
          </div>
        )}

        <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-emerald-50 border border-emerald-100">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span className="text-emerald-700 text-xs font-semibold">Documents Received</span>
        </div>
      </div>
    );
  }

  // ─── Formatted Aadhaar display: XXXX XXXX XXXX ───────────────────────────
  const maskedAadhaar = form.aadhaarNumber
    .replace(/(\d{4})(?=\d)/g, "$1 ")
    .trim();

  const progress = [
    form.aadhaarNumber.length === 12,
    !!form.front.file && !form.front.error,
    !!form.back.file && !form.back.error,
  ].filter(Boolean).length;

  // ─── Main Form ─────────────────────────────────────────────────────────────
  return (
    <div className="bg-white rounded-[32px] border border-slate-100 p-8 sm:p-10 max-w-2xl mx-auto w-full">
      {/* ── Header ── */}
      <div className="flex flex-col gap-4 mb-8">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center">
              <ShieldCheck size={20} className="text-blue-600" strokeWidth={2} />
            </div>
            <div>
              <h2 className="text-slate-900 font-extrabold text-xl tracking-tight leading-tight">
                Identity Verification
              </h2>
              <p className="text-slate-400 text-xs font-medium mt-0.5">
                Aadhaar Card Upload
              </p>
            </div>
          </div>

          {/* Progress pills */}
          <div className="hidden sm:flex items-center gap-1.5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={`h-1.5 w-6 rounded-full transition-all duration-300 ${
                  i < progress ? "bg-blue-600" : "bg-slate-200"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="h-px bg-slate-100" />

        <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-2xl px-4 py-3">
          <AlertCircle size={15} className="text-blue-500 shrink-0 mt-0.5" strokeWidth={2} />
          <p className="text-blue-700 text-xs leading-relaxed">
            Your Aadhaar details are encrypted and stored securely in our private
            cloud. We never share your information with third parties.
          </p>
        </div>
      </div>

      {/* ── Form ── */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-8" noValidate>

        {/* ── Field 1: Aadhaar Number ── */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="aadhaar-number"
            className="text-slate-700 text-sm font-semibold"
          >
            Aadhaar Number
            <span className="text-red-400 ml-0.5">*</span>
          </label>
          <p className="text-slate-400 text-xs -mt-1">
            Enter your 12-digit Aadhaar UID as printed on the card
          </p>
          <div
            className={`relative flex items-center bg-slate-50 border rounded-2xl overflow-hidden transition-all duration-200 focus-within:ring-4 focus-within:ring-blue-500/10 ${
              form.aadhaarNumber.length === 12
                ? "border-emerald-200 focus-within:border-emerald-300"
                : "border-slate-200 focus-within:border-blue-300"
            }`}
          >
            <input
              id="aadhaar-number"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={14}
              placeholder="XXXX XXXX XXXX"
              value={maskedAadhaar}
              onChange={handleAadhaarChange}
              disabled={form.submitting}
              className="flex-1 bg-transparent px-5 py-4 text-slate-900 font-mono text-base tracking-widest placeholder-slate-300 outline-none disabled:opacity-60"
            />
            <span
              className={`pr-5 text-xs font-semibold tabular-nums transition-colors ${
                form.aadhaarNumber.length === 12 ? "text-emerald-500" : "text-slate-300"
              }`}
            >
              {form.aadhaarNumber.length}/12
            </span>
          </div>
        </div>

        {/* ── Fields 2 & 3: File Upload Slots ── */}
        <div className="flex flex-col gap-2">
          <p className="text-slate-700 text-sm font-semibold">
            Aadhaar Card Images
            <span className="text-red-400 ml-0.5">*</span>
          </p>
          <p className="text-slate-400 text-xs -mt-1">
            Upload both sides of your physical Aadhaar card clearly
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mt-1">
            <FileUploadSlot
              label="Front Side"
              sublabel="Name, photo, DOB, UID"
              slotKey="front"
              state={form.front}
              disabled={form.submitting}
              onChange={handleFileChange}
            />
            <FileUploadSlot
              label="Back Side"
              sublabel="Address, barcode, QR code"
              slotKey="back"
              state={form.back}
              disabled={form.submitting}
              onChange={handleFileChange}
            />
          </div>
        </div>

        {/* ── Global error banner ── */}
        {form.globalError && (
          <div className="flex items-center gap-2.5 bg-red-50 border border-red-100 rounded-2xl px-4 py-3">
            <AlertCircle size={14} className="text-red-500 shrink-0" strokeWidth={2.5} />
            <p className="text-red-600 text-sm font-medium">{form.globalError}</p>
          </div>
        )}

        {/* ── Submit button ── */}
        <button
          type="submit"
          disabled={form.submitting}
          className="flex items-center justify-center gap-2.5 w-full py-4 rounded-full bg-slate-900 text-white text-sm font-bold tracking-wide hover:bg-slate-700 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:bg-slate-900 shadow-sm"
        >
          {form.submitting ? (
            <>
              <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              {uploadStep}
            </>
          ) : (
            <>
              Submit for Verification
              <ArrowRight size={15} strokeWidth={2.5} />
            </>
          )}
        </button>

        {/* ── Fine print ── */}
        <p className="text-center text-slate-400 text-xs leading-relaxed -mt-3">
          By submitting, you agree to our{" "}
          <a
            href="/terms"
            className="text-slate-600 underline underline-offset-2 hover:text-slate-900 transition-colors"
          >
            Terms of Service
          </a>{" "}
          and{" "}
          <a
            href="/privacy"
            className="text-slate-600 underline underline-offset-2 hover:text-slate-900 transition-colors"
          >
            Privacy Policy
          </a>
          .
        </p>
      </form>
    </div>
  );
}
