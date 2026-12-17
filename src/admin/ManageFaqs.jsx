"use client";
import React, { useEffect, useState } from "react";
import { HelpCircle, Pencil, Trash2, Plus, Loader2, ExternalLink } from "lucide-react";
import { adminRequest } from "../services/adminAuth";

const empty = {
  question: "",
  answer: "",
  order: 0,
  isActive: true,
};

const input =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#E25238] focus:outline-none";
const label = "block text-xs font-semibold text-slate-600";

const PAGES = [
  { href: "/membership", label: "Membership" },
  { href: "/service-providers", label: "Service Providers" },
  { href: "/technology-providers", label: "Technology Providers" },
];

const sortItems = (list) =>
  [...list].sort(
    (a, b) =>
      (a.order ?? 0) - (b.order ?? 0) ||
      String(a.createdAt).localeCompare(String(b.createdAt))
  );

const nextOrder = (list) =>
  list.reduce((max, item) => Math.max(max, Number(item.order) || 0), 0) + 1;

export default function ManageFaqs() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let cancelled = false;
    adminRequest("/faqs/admin")
      .then((result) => {
        if (cancelled) return;
        const list = sortItems(result.data || []);
        setItems(list);
        setForm({ ...empty, order: nextOrder(list) });
      })
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const patch = (key, value) =>
    setForm((current) => ({ ...current, [key]: value }));

  const resetForm = (list = items) => {
    setForm({ ...empty, order: nextOrder(list) });
    setEditingId(null);
  };

  const startEdit = (item) => {
    setEditingId(item._id);
    setForm({
      question: item.question,
      answer: item.answer,
      order: item.order ?? 0,
      isActive: item.isActive,
    });
    setError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const result = await adminRequest(
        editingId ? `/faqs/${editingId}` : "/faqs",
        {
          method: editingId ? "PUT" : "POST",
          body: JSON.stringify({ ...form, order: Number(form.order) || 0 }),
        }
      );
      const list = sortItems([
        ...items.filter(({ _id }) => _id !== result.data._id),
        result.data,
      ]);
      setItems(list);
      setNotice(result.message);
      resetForm(list);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (item) => {
    setError("");
    setNotice("");
    try {
      const result = await adminRequest(`/faqs/${item._id}`, {
        method: "PUT",
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      setItems((current) =>
        current.map((entry) => (entry._id === item._id ? result.data : entry))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete this FAQ?\n\n"${item.question}"`)) return;
    setError("");
    setNotice("");
    setDeletingId(item._id);
    try {
      const result = await adminRequest(`/faqs/${item._id}`, {
        method: "DELETE",
      });
      const list = items.filter(({ _id }) => _id !== item._id);
      setItems(list);
      if (editingId === item._id) resetForm(list);
      setNotice(result.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const activeCount = items.filter((item) => item.isActive).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">FAQs</h2>
        <p className="mt-1 text-sm text-slate-500">
          One FAQ list for the whole website. Only active FAQs appear, in
          display order. Shown on:{" "}
          {PAGES.map((page, index) => (
            <React.Fragment key={page.href}>
              {index > 0 && ", "}
              <a
                href={page.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 font-semibold text-[#E25238] hover:underline"
              >
                {page.label}
                <ExternalLink className="h-3 w-3" />
              </a>
            </React.Fragment>
          ))}
          .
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

      <form
        onSubmit={submit}
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h3 className="text-sm font-bold text-slate-800">
          {editingId ? "Edit FAQ" : "Add FAQ"}
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className={`${label} sm:col-span-2`}>
            Question
            <input
              className={input}
              value={form.question}
              onChange={(e) => patch("question", e.target.value)}
              placeholder="e.g. Who can apply for AIA membership?"
              maxLength={500}
              required
            />
          </label>

          <label className={`${label} sm:col-span-2`}>
            Answer
            <textarea
              className={input}
              rows={5}
              value={form.answer}
              onChange={(e) => patch("answer", e.target.value)}
              placeholder="Write the answer shown when the question is opened."
              maxLength={5000}
              required
            />
            <span className="mt-1 block text-right font-normal text-slate-400">
              {form.answer.length}/5000
            </span>
          </label>

          <label className={label}>
            Display order
            <input
              className={input}
              type="number"
              value={form.order}
              onChange={(e) => patch("order", e.target.value)}
            />
          </label>

          <label className="flex items-center gap-2 self-end pb-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => patch("isActive", e.target.checked)}
              className="h-4 w-4 accent-[#E25238]"
            />
            Active (show on website)
          </label>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-lg bg-[#E25238] px-4 py-2 text-sm font-semibold text-white hover:bg-[#c8432b] disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              !editingId && <Plus className="h-4 w-4" />
            )}
            {editingId ? "Save changes" : "Add FAQ"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => resetForm()}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {!loading && items.length > 0 && (
          <div className="border-b border-slate-100 px-4 py-3 text-xs font-semibold text-slate-500">
            {items.length} FAQ{items.length === 1 ? "" : "s"} · {activeCount}{" "}
            active
          </div>
        )}
        {loading ? (
          <div className="flex items-center gap-2 p-6 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading…
          </div>
        ) : items.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            No FAQs yet. Add one above. The FAQ section stays hidden on the
            website until at least one FAQ is active.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {items.map((item) => (
              <li
                key={item._id}
                className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-start ${item.isActive ? "" : "opacity-60"}`}
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#D92F1D] text-white">
                  <HelpCircle size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {item.question}
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      order {item.order ?? 0}
                    </span>
                  </p>
                  <p className="mt-1 line-clamp-2 whitespace-pre-line break-words text-xs text-slate-500">
                    {item.answer}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleActive(item)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${item.isActive ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}
                    title="Click to toggle"
                  >
                    {item.isActive ? "Active" : "Inactive"}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="rounded-lg border border-slate-300 p-2 text-slate-600 hover:text-[#E25238]"
                    title="Edit"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(item)}
                    disabled={deletingId === item._id}
                    className="rounded-lg border border-slate-300 p-2 text-slate-600 hover:text-red-600 disabled:opacity-60"
                    title="Delete"
                  >
                    {deletingId === item._id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
