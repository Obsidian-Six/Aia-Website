"use client";
import React, { useEffect, useState } from "react";
import { Mail, Phone, MapPin, Pencil, Trash2, Plus, Loader2 } from "lucide-react";
import { adminRequest } from "../services/adminAuth";

const TYPES = [
  { value: "email", label: "Email", icon: Mail },
  { value: "phone", label: "Phone", icon: Phone },
  { value: "address", label: "Address", icon: MapPin },
];

const TITLE_HINTS = { email: "Email", phone: "Mobile", address: "Office" };

const empty = {
  type: "email",
  title: "Email",
  description: "",
  value: "",
  order: 0,
  isActive: true,
};

const input =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#E25238] focus:outline-none";
const label = "block text-xs font-semibold text-slate-600";

const sortItems = (list) =>
  [...list].sort(
    (a, b) =>
      (a.order ?? 0) - (b.order ?? 0) ||
      String(a.createdAt).localeCompare(String(b.createdAt))
  );

export default function ManageContactDetails() {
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
    adminRequest("/contact-details/admin")
      .then((result) => !cancelled && setItems(sortItems(result.data || [])))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const patch = (key, value) =>
    setForm((current) => ({ ...current, [key]: value }));

  const changeType = (type) =>
    setForm((current) => ({
      ...current,
      type,
      // Swap the title only if it still holds the previous type's default
      title:
        !current.title || current.title === TITLE_HINTS[current.type]
          ? TITLE_HINTS[type]
          : current.title,
    }));

  const resetForm = () => {
    setForm(empty);
    setEditingId(null);
  };

  const startEdit = (item) => {
    setEditingId(item._id);
    setForm({
      type: item.type,
      title: item.title,
      description: item.description || "",
      value: item.value,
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
        editingId ? `/contact-details/${editingId}` : "/contact-details",
        {
          method: editingId ? "PUT" : "POST",
          body: JSON.stringify({ ...form, order: Number(form.order) || 0 }),
        }
      );
      setItems((current) =>
        sortItems([
          ...current.filter(({ _id }) => _id !== result.data._id),
          result.data,
        ])
      );
      setNotice(result.message);
      resetForm();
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
      const result = await adminRequest(`/contact-details/${item._id}`, {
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
    if (!window.confirm(`Delete "${item.title}: ${item.value}"?`)) return;
    setError("");
    setNotice("");
    setDeletingId(item._id);
    try {
      const result = await adminRequest(`/contact-details/${item._id}`, {
        method: "DELETE",
      });
      setItems((current) => current.filter(({ _id }) => _id !== item._id));
      if (editingId === item._id) resetForm();
      setNotice(result.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const valuePlaceholder = {
    email: "director@aia-india.org",
    phone: "+91 011-41659981",
    address: "Street, City\nState PIN",
  }[form.type];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Contact Us Details</h2>
        <p className="mt-1 text-sm text-slate-500">
          Manage the email, phone numbers and office addresses shown on the
          Contact Us page. Only active entries appear on the website.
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
          {editingId ? "Edit contact detail" : "Add contact detail"}
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className={label}>
            Type
            <select
              className={input}
              value={form.type}
              onChange={(e) => changeType(e.target.value)}
            >
              {TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </label>

          <label className={label}>
            Title
            <input
              className={input}
              value={form.title}
              onChange={(e) => patch("title", e.target.value)}
              placeholder="e.g. Mobile, Office Delhi"
              maxLength={80}
              required
            />
          </label>

          <label className={`${label} sm:col-span-2`}>
            {form.type === "address" ? "Address" : form.type === "phone" ? "Phone number" : "Email address"}
            {form.type === "address" ? (
              <textarea
                className={input}
                rows={3}
                value={form.value}
                onChange={(e) => patch("value", e.target.value)}
                placeholder={valuePlaceholder}
                maxLength={500}
                required
              />
            ) : (
              <input
                className={input}
                type={form.type === "email" ? "email" : "tel"}
                value={form.value}
                onChange={(e) => patch("value", e.target.value)}
                placeholder={valuePlaceholder}
                required
              />
            )}
          </label>

          <label className={`${label} sm:col-span-2`}>
            Description (small text under the title)
            <input
              className={input}
              value={form.description}
              onChange={(e) => patch("description", e.target.value)}
              placeholder="e.g. Mon–Fri from 10am to 5pm."
              maxLength={200}
            />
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
            {editingId ? "Save changes" : "Add detail"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex items-center gap-2 p-6 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading…
          </div>
        ) : items.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            No contact details yet. Add one above.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {items.map((item) => {
              const Icon =
                TYPES.find((type) => type.value === item.type)?.icon || Mail;
              return (
                <li
                  key={item._id}
                  className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center ${item.isActive ? "" : "opacity-60"}`}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#D92F1D] text-white">
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900">
                      {item.title}
                      <span className="ml-2 text-xs font-normal text-slate-400">
                        order {item.order ?? 0}
                      </span>
                    </p>
                    {item.description && (
                      <p className="text-xs text-slate-500">
                        {item.description}
                      </p>
                    )}
                    <p className="whitespace-pre-line break-words text-sm text-[#D93C2D]">
                      {item.value}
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
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
