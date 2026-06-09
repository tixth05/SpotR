"use client";

export function GoBackButton() {
  return (
    <button
      onClick={() => window.history.back()}
      className="w-full sm:flex-1 rounded-xl border border-white/10 bg-white/5 px-6 py-3 text-center text-sm font-bold text-white transition-all duration-200 hover:bg-white/10 hover:scale-[1.03] active:scale-[0.98]"
    >
      Go Back
    </button>
  );
}
