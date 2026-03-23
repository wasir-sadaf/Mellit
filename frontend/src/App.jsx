import { useMemo, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

const initialForm = {
  userEmail: "",
  userAppPassword: "",
  toEmail: "",
  topic: "",
  tone: "formal",
  extraDetails: ""
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function App() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [draftSubject, setDraftSubject] = useState("");
  const [draftBody, setDraftBody] = useState("");
  const [status, setStatus] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const isDirty = useMemo(() => {
    const formDirty = Object.values(form).some((value) => value.trim?.() || value !== "formal");
    return formDirty || draftSubject.trim() || draftBody.trim();
  }, [form, draftSubject, draftBody]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validateGenerate = () => {
    const nextErrors = {};

    if (!form.topic.trim()) {
      nextErrors.topic = "Email topic is required.";
    }

    if (!form.tone.trim()) {
      nextErrors.tone = "Select a tone.";
    }

    return nextErrors;
  };

  const validateSend = () => {
    const nextErrors = {};

    if (!form.userEmail.trim()) {
      nextErrors.userEmail = "Your email address is required.";
    } else if (!emailRegex.test(form.userEmail)) {
      nextErrors.userEmail = "Enter a valid email address.";
    }

    if (!form.userAppPassword.trim()) {
      nextErrors.userAppPassword = "Gmail app password is required.";
    }

    if (!form.toEmail.trim()) {
      nextErrors.toEmail = "Recipient email is required.";
    } else if (!emailRegex.test(form.toEmail)) {
      nextErrors.toEmail = "Enter a valid recipient email.";
    }

    if (!draftSubject.trim()) {
      nextErrors.subject = "Subject is required before sending.";
    }

    if (!draftBody.trim()) {
      nextErrors.body = "Generate or type an email body before sending.";
    }

    return nextErrors;
  };

  const handleGenerate = async () => {
    setStatus(null);
    const nextErrors = validateGenerate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsGenerating(true);

    try {
      const response = await fetch(`${API_BASE}/api/email/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          topic: form.topic,
          tone: form.tone,
          extraDetails: form.extraDetails
        })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.message || "Something went wrong. Try again.");
      }

      setDraftSubject(payload.subject || "");
      setDraftBody(payload.body || "");
      setStatus({ type: "success", message: payload.message || "Draft ready." });
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSend = async () => {
    setStatus(null);
    const nextErrors = validateSend();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSending(true);

    try {
      const response = await fetch(`${API_BASE}/api/email/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          userEmail: form.userEmail,
          userAppPassword: form.userAppPassword,
          toEmail: form.toEmail,
          subject: draftSubject,
          body: draftBody
        })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.message || "Something went wrong. Try again.");
      }

      setStatus({ type: "success", message: payload.message || "Email sent successfully." });
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    } finally {
      setIsSending(false);
    }
  };

  const handleReset = () => {
    setForm(initialForm);
    setErrors({});
    setDraftSubject("");
    setDraftBody("");
    setStatus(null);
  };

  return (
    <div className="min-h-screen bg-aurora text-slate-50">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-12 lg:flex-row">
        <section className="w-full lg:w-[42%]">
          <div className="fade-in glass-card rounded-3xl p-8">
            <div className="mb-6">
              <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Mellit</p>
              <h1 className="mt-3 font-display text-4xl font-semibold text-white">
                Generate and refine professional emails with Gemini.
              </h1>
              <p className="mt-3 text-slate-300">
                Generate a draft first, edit it on the right, then send when it feels perfect.
              </p>
            </div>

            <form className="space-y-5" onSubmit={(event) => event.preventDefault()}>
              <div>
                <label className="text-sm font-medium text-slate-200">Your email</label>
                <input
                  type="email"
                  name="userEmail"
                  value={form.userEmail}
                  onChange={handleChange}
                  placeholder="you@gmail.com"
                  className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400"
                />
                {errors.userEmail && (
                  <p className="mt-2 text-xs text-rose-300">{errors.userEmail}</p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-slate-200">Gmail app password</label>
                <input
                  type="password"
                  name="userAppPassword"
                  value={form.userAppPassword}
                  onChange={handleChange}
                  placeholder="16-character app password"
                  className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400"
                />
                {errors.userAppPassword && (
                  <p className="mt-2 text-xs text-rose-300">{errors.userAppPassword}</p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-slate-200">Recipient email</label>
                <input
                  type="email"
                  name="toEmail"
                  value={form.toEmail}
                  onChange={handleChange}
                  placeholder="recipient@company.com"
                  className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400"
                />
                {errors.toEmail && <p className="mt-2 text-xs text-rose-300">{errors.toEmail}</p>}
              </div>

              <div>
                <label className="text-sm font-medium text-slate-200">Email topic</label>
                <input
                  type="text"
                  name="topic"
                  value={form.topic}
                  onChange={handleChange}
                  placeholder="Project update and next steps"
                  className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400"
                />
                {errors.topic && <p className="mt-2 text-xs text-rose-300">{errors.topic}</p>}
              </div>

              <div>
                <label className="text-sm font-medium text-slate-200">Tone</label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {["formal", "casual", "persuasive"].map((toneOption) => (
                    <label
                      key={toneOption}
                      className={`flex cursor-pointer items-center justify-center rounded-xl border px-3 py-2 text-xs font-semibold uppercase tracking-wide transition ${
                        form.tone === toneOption
                          ? "border-cyan-300 bg-cyan-400/20 text-cyan-100"
                          : "border-slate-700 bg-slate-900/70 text-slate-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="tone"
                        value={toneOption}
                        checked={form.tone === toneOption}
                        onChange={handleChange}
                        className="sr-only"
                      />
                      {toneOption}
                    </label>
                  ))}
                </div>
                {errors.tone && <p className="mt-2 text-xs text-rose-300">{errors.tone}</p>}
              </div>

              <div>
                <label className="text-sm font-medium text-slate-200">Extra details</label>
                <textarea
                  name="extraDetails"
                  value={form.extraDetails}
                  onChange={handleChange}
                  placeholder="Key points, deadlines, or context (optional)."
                  rows="4"
                  className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="inline-flex items-center justify-center rounded-xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-cyan-200"
                >
                  {isGenerating ? "Generating..." : "Generate Draft"}
                </button>
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={isSending || !draftBody.trim()}
                  className="inline-flex items-center justify-center rounded-xl border border-cyan-300 px-5 py-3 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-400/20 disabled:cursor-not-allowed disabled:border-slate-700 disabled:text-slate-500"
                >
                  {isSending ? "Sending..." : "Send Email"}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={!isDirty}
                  className="rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500 disabled:cursor-not-allowed disabled:text-slate-500"
                >
                  Reset
                </button>
              </div>

              {status && (
                <div
                  className={`rounded-xl border px-4 py-3 text-sm ${
                    status.type === "success"
                      ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-100"
                      : "border-rose-400/40 bg-rose-400/10 text-rose-100"
                  }`}
                >
                  {status.message}
                </div>
              )}
            </form>
          </div>
        </section>

        <section className="flex-1">
          <div className="fade-in glass-card rounded-3xl p-8">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-2xl text-white">Editable draft</h2>
              <span className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300">
                Review before sending
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-500">Subject</label>
                <input
                  type="text"
                  value={draftSubject}
                  onChange={(event) => setDraftSubject(event.target.value)}
                  placeholder="Subject line appears here"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400"
                />
                {errors.subject && <p className="mt-2 text-xs text-rose-300">{errors.subject}</p>}
              </div>

              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-500">Email body</label>
                <textarea
                  rows="12"
                  value={draftBody}
                  onChange={(event) => setDraftBody(event.target.value)}
                  placeholder="Generate a draft to start editing here."
                  className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-4 text-sm text-slate-100 outline-none transition focus:border-cyan-400"
                />
                {errors.body && <p className="mt-2 text-xs text-rose-300">{errors.body}</p>}
              </div>
            </div>

            <div className="mt-6 grid gap-4 text-sm text-slate-300 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <p className="text-xs uppercase tracking-widest text-slate-500">Security note</p>
                <p className="mt-2">
                  We only use your Gmail app password to send this message. It is never stored.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <p className="text-xs uppercase tracking-widest text-slate-500">Tip</p>
                <p className="mt-2">
                  Tweak the greeting or closing to match your relationship with the recipient.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
