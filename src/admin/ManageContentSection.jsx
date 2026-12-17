"use client";
import React, { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { adminRequest } from "../services/adminAuth";

const input =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#E25238] focus:outline-none";
const label = "block text-xs font-semibold text-slate-600";
const hint = "mt-1 text-[11px] font-normal text-slate-400";

// Paragraph fields: one paragraph per block, separated by an empty line.
const toParagraphText = (list = []) => list.join("\n\n");
const fromParagraphText = (text) =>
  text.split(/\n\s*\n/).map((item) => item.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean);

// Bullet field: one bullet per line.
const toLineText = (list = []) => list.join("\n");
const fromLineText = (text) =>
  text.split("\n").map((item) => item.trim()).filter(Boolean);

const toForm = (data) => ({
  heading: data.heading || "",
  paragraphs: toParagraphText(data.paragraphs),
  bullets: toLineText(data.bullets),
  closingParagraphs: toParagraphText(data.closingParagraphs),
  buttonLabel: data.buttonLabel || "",
  buttonUrl: data.buttonUrl || "",
  showButton: Boolean(data.showButton),
  isActive: Boolean(data.isActive),
});

export default function ManageContentSection({
  pageKey,
  sectionKey,
  title,
  description,
  pageUrl,
}) {
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const endpoint = `/content-sections/admin/${pageKey}/${sectionKey}`;

  useEffect(() => {
    let cancelled = false;
    setForm(null);
    adminRequest(endpoint)
      .then((result) => !cancelled && setForm(toForm(result.data)))
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [endpoint]);

  const patch = (key, value) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const result = await adminRequest(endpoint, {
        method: "PUT",
        body: JSON.stringify({
          ...form,
          paragraphs: fromParagraphText(form.paragraphs),
          bullets: fromLineText(form.bullets),
          closingParagraphs: fromParagraphText(form.closingParagraphs),
        }),
      });
      setForm(toForm(result.data));
      setNotice(result.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">
          {description}{" "}
          {pageUrl && (
            <a
              href={pageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#E25238] underline"
            >
              View page
            </a>
          )}
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {notice}
        </div>
      )}

      {!form ? (
        !error && (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading…
          </div>
        )
      ) : (
        <form
          onSubmit={submit}
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <label className={label}>
            Heading *
            <input
              className={input}
              value={form.heading}
              onChange={(e) => patch("heading", e.target.value)}
              maxLength={200}
              required
            />
          </label>

          <label className={label}>
            Paragraphs (before the bullet list)
            <p className={hint}>Leave an empty line between paragraphs.</p>
            <textarea
              className={input}
              rows={10}
              value={form.paragraphs}
              onChange={(e) => patch("paragraphs", e.target.value)}
            />
          </label>

          <label className={label}>
            Bullet points
            <p className={hint}>One bullet per line. Leave empty to hide the list.</p>
            <textarea
              className={input}
              rows={5}
              value={form.bullets}
              onChange={(e) => patch("bullets", e.target.value)}
            />
          </label>

          <label className={label}>
            Paragraphs (after the bullet list)
            <p className={hint}>Leave an empty line between paragraphs.</p>
            <textarea
              className={input}
              rows={4}
              value={form.closingParagraphs}
              onChange={(e) => patch("closingParagraphs", e.target.value)}
            />
          </label>

          <div className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 p-4 sm:grid-cols-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 sm:col-span-2">
              <input
                type="checkbox"
                checked={form.showButton}
                onChange={(e) => patch("showButton", e.target.checked)}
                className="h-4 w-4 accent-[#E25238]"
              />
              Show “View Sample” button
            </label>

            <label className={label}>
              Button label
              <input
                className={input}
                value={form.buttonLabel}
                onChange={(e) => patch("buttonLabel", e.target.value)}
                placeholder="View Sample"
                maxLength={60}
              />
            </label>

            <label className={label}>
              Sample link
              <input
                className={input}
                value={form.buttonUrl}
                onChange={(e) => patch("buttonUrl", e.target.value)}
                placeholder="/samples/campus-connect/download"
              />
              <p className={hint}>
                Visitors fill a short form before the sample opens.
              </p>
            </label>
          </div>

          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => patch("isActive", e.target.checked)}
              className="h-4 w-4 accent-[#E25238]"
            />
            Active (show this section on the website)
          </label>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-lg bg-[#E25238] px-4 py-2 text-sm font-semibold text-white hover:bg-[#c8432b] disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save changes
          </button>
        </form>
      )}
    </div>
  );
}
