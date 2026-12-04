"use client";

import { useState } from "react";
import { HelpCircle, X, Send } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

export default function TicketFAB({ userRole, userId }: { userRole: 'worker' | 'customer', userId: string }) {
  const [open, setOpen] = useState(false);
  const [issueType, setIssueType] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueType || !description) return;
    
    setLoading(true);
    const { data: { session } } = await supabase.auth.getSession();
    const ticketUserId = session?.user.id || userId;
    const { error } = await supabase.from("tickets").insert({
      issue_type: issueType,
      description,
      user_id: ticketUserId,
      status: "open",
    });

    if (error) {
      toast.error(error.message || "Ticket submission failed.");
      setLoading(false);
      return;
    }

    setLoading(false);
    setOpen(false);
    setIssueType("");
    setDescription("");
    toast.success("Ticket Submitted!", {
      description: "Our support team will get back to you shortly."
    });
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:scale-110 hover:bg-blue-600 transition-all z-40"
      >
        <HelpCircle size={24} />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 z-10 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-black text-slate-900">Need Help?</h2>
                <p className="text-sm text-slate-500">Raise a support ticket.</p>
              </div>
              <button onClick={() => setOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                <X size={20} className="text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-slate-700">Issue Type</label>
                <select
                  value={issueType}
                  onChange={(e) => setIssueType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                  required
                >
                  <option value="">Select an issue...</option>
                  <option value="Payment Issue">Payment Issue</option>
                  <option value="Profile Update">Profile Update</option>
                  <option value="Booking Dispute">Booking Dispute</option>
                  <option value="Technical Glitch">Technical Glitch</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-bold text-slate-700">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Please describe your issue in detail..."
                  className="w-full h-32 bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-900 focus:outline-none focus:border-blue-500 resize-none"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading || !issueType || !description}
                className="w-full py-4 rounded-xl bg-slate-900 text-white font-bold hover:bg-blue-600 disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-2"
              >
                {loading ? <span className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" /> : <><Send size={16} /> Submit Ticket</>}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
