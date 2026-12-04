import type { Metadata } from "next";
import AadhaarUploadForm from "@/components/portal/AadhaarUploadForm";

export const metadata: Metadata = {
  title: "Identity Verification – LabourConnect Worker Portal",
  description: "Upload your Aadhaar card documents to get verified on LabourConnect.",
};

/**
 * Worker Portal — Aadhaar Verification Page
 * Preview route: http://localhost:3000/portal/verify
 */
export default function VerifyPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 py-16">
      {/* Page header */}
      <div className="mb-10 text-center flex flex-col items-center gap-3">
        <a href="/" className="flex items-center gap-2 mb-2">
          <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black text-sm">
            LC
          </div>
          <span className="font-extrabold text-xl text-slate-900 tracking-tight">
            Labour<span className="text-blue-950 font-semibold">Connect</span>
          </span>
        </a>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Worker Verification Portal
        </h1>
        <p className="text-slate-500 text-sm max-w-sm leading-relaxed">
          Complete your identity verification to start accepting bookings on LabourConnect.
        </p>
      </div>

      {/* The reusable form */}
      <AadhaarUploadForm />
    </div>
  );
}


