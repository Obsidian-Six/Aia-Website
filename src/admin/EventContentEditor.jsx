"use client";
// import React from "react";

// const input = "w-full rounded-xl border border-gray-300 px-4 py-3 text-sm";
// const action = "rounded-lg border px-3 py-2 text-sm font-semibold text-[#E25238]";
// const kinds = {
//   highlights: "Event Highlights",
//   takeaways: "Key Takeaways",
//   resources: "Presentations & Resources",
//   videos: "Video Recordings",
// };

// export function loadEventContent(content) {
//   const loaded = Object.fromEntries(
//     Object.keys(kinds).map((key) => [
//       key,
//       (content?.[key] || []).map((item) => ({
//         ...item,
//         key: item._id || crypto.randomUUID(),
//       })),
//     ]),
//   );

//   return { ...loaded, originalResources: loaded.resources };
// }

// export function appendEventContent(formData, content) {
//   const payload = {};

//   for (const key of Object.keys(kinds)) {
//     if (key === "resources" && content.resources === content.originalResources) {
//       continue;
//     }

//     payload[key] = content[key].map(
//       ({ file, title, description, type, url, _id }, index) => {
//         if (!title?.trim()) {
//           throw new Error(`${kinds[key]} requires a title for each entry.`);
//         }

//         if (file && key === "resources" && type !== "link") {
//           formData.append(`eventResource_${index}`, file);
//         }

//         return {
//           title,
//           description,
//           type,
//           url,
//           _id: _id == null ? undefined : String(_id),
//         };
//       },
//     );
//   }

//   formData.append("eventContent", JSON.stringify(payload));
// }

// export default function EventContentEditor({ value, onChange }) {
//   return (
//     <section className="space-y-6 rounded-xl border bg-slate-50 p-5">
//       {Object.entries(kinds).map(([key, label]) => {
//         const update = (entries) => onChange({ ...value, [key]: entries });
//         return (
//           <fieldset key={key} className="space-y-3">
//             <legend className="text-lg font-semibold text-[#263247]">
//               {key === "highlights" ? "Pre-event" : "Post-event"} — {label}
//             </legend>
//             {key === "resources" ? (
//             <>
//               <label className="block space-y-1 text-sm font-medium">
//                 <span>Add PDFs from your computer</span>
//                 <input
//                   className="block w-full text-sm"
//                   type="file"
//                   accept=".pdf,application/pdf"
//                   multiple
//                   onChange={(event) => {
//                     const files = Array.from(event.target.files);
//                     if (!files.length) return;
//                     update([...value.resources, ...files.map((file) => ({
//                       key: crypto.randomUUID(),
//                       title: file.name.replace(/\.pdf$/i, "").trim() || file.name,
//                       description: "",
//                       type: "pdf",
//                       file,
//                     }))]);
//                     event.target.value = "";
//                   }}
//                 />
//               </label>
//                 {value.resources.filter((item) => item.type === "pdf").map((item) => (
//                   <div key={item.key} className="flex items-center justify-between gap-3 rounded-lg border bg-white p-3">
//                     <span className="min-w-0 break-all text-sm">{item.file?.name || item.fileName || item.title}</span>
//                     <button type="button" className={action} onClick={() => update(value.resources.filter((entry) => entry.key !== item.key))}>
//                       Remove
//                     </button>
//                   </div>
//                 ))}
//               </>
//             ) : (
//               <>
//             {value[key].map((item) => {
//               const patch = (changes) => update(value[key].map((entry) => entry.key === item.key ? { ...entry, ...changes } : entry));
//               return (
//                 <div key={item.key} className="space-y-3 rounded-xl border bg-white p-4">
//                   <label className="block text-sm">Title
//                     <input className={input} value={item.title || ""} onChange={(e) => patch({ title: e.target.value })} />
//                   </label>
//                   <label className="block text-sm">Description (optional)
//                     <textarea className={input} rows={2} value={item.description || ""} onChange={(e) => patch({ description: e.target.value })} />
//                   </label>
//                   {key === "videos" && (
//                     <label className="block text-sm">YouTube URL
//                       <input className={input} type="url" value={item.url || ""} onChange={(e) => patch({ url: e.target.value })} />
//                     </label>
//                   )}
//                   <button type="button" className={action} onClick={() => update(value[key].filter((entry) => entry.key !== item.key))}>Remove entry</button>
//                 </div>
//               );
//             })}
//             <button type="button" className={action} onClick={() => update([...value[key], {
//               key: crypto.randomUUID(), title: "", description: "",
//             }])}>Add {key === "highlights" ? "highlight" : key === "takeaways" ? "takeaway" : "recording"}</button>
//               </>
//             )}
//           </fieldset>
//         );
//       })}
//     </section>
//   );
// }


// import React from "react";

// const input = "w-full rounded-xl border border-gray-300 px-4 py-3 text-sm";
// const action = "rounded-lg border px-3 py-2 text-sm font-semibold text-[#E25238]";
// const kinds = {
//   highlights: "Event Highlights",
//   takeaways: "Key Takeaways",
//   resources: "Presentations & Resources",
//   videos: "Video Recordings",
// };

// export function loadEventContent(content) {
//   const loaded = Object.fromEntries(Object.keys(kinds).map((key) => [
//     key, (content?.[key] || []).map((item) => ({ ...item, key: item._id || crypto.randomUUID() })),
//   ]));
//   return { ...loaded, originalResources: loaded.resources };
// }

// export function appendEventContent(formData, content) {
//   const payload = {};
//   for (const key of ["highlights", "takeaways", "videos"]) {
//     payload[key] = content[key].map(({ title, description, url }) => {
//       if (!title?.trim()) throw new Error(`${kinds[key]} requires a title for each entry.`);
//       return { title, description, url };
//     });
//   }

//   const selectedKeys = new Set(content.resources.map((item) => item.key));
//   const removed = (content.originalResources || []).filter((item) => !selectedKeys.has(item.key));
//   const selected = content.resources.filter((item) => item.file);
//   if (selected.length || removed.length) {
//     payload.removedResourceIds = removed
//       .filter((item) => item._id != null)
//       .map((item) => String(item._id));
//     const legacy = removed.filter((item) => item._id == null);
//     if (legacy.length) {
//       payload.removedLegacyPdfs = legacy.map(({ publicId, fileName, title }) => ({
//         publicId, fileName, title,
//       }));
//     }
//     // payload.resources = selected.map(({ file, title }, index) => {
//     //   formData.append(`eventResource_${index}`, file);
//     //   return { title, type: "pdf" };
//     // });
//     payload.resources = selected.map(({ file, title, type }, index) => {
//   formData.append(`eventResource_${index}`, file);
//   return { title, type };
// });
//   }

//   formData.append("eventContent", JSON.stringify(payload));
// }

// export default function EventContentEditor({ value, onChange }) {
//   return (
//     <section className="space-y-6 rounded-xl border bg-slate-50 p-5">
//       {Object.entries(kinds).map(([key, label]) => {
//         const update = (entries) => onChange({ ...value, [key]: entries });
//         return (
//           <fieldset key={key} className="space-y-3">
//             <legend className="text-lg font-semibold text-[#263247]">
//               {key === "highlights" ? "Pre-event" : "Post-event"} — {label}
//             </legend>
//             {key === "resources" ? (
//             <>
//               <label className="block space-y-1 text-sm font-medium">
//                 {/* <span>Add PDFs from your computer</span>
//                 <input
//                   className="block w-full text-sm"
//                   type="file"
//                   accept=".pdf,application/pdf"
//                   multiple
//                   onChange={(event) => {
//                     const files = Array.from(event.target.files);
//                     if (!files.length) return;
//                     update([...value.resources, ...files.map((file) => ({
//                       key: crypto.randomUUID(),
//                       title: file.name.replace(/\.pdf$/i, "").trim() || file.name,
//                       description: "",
//                       type: "pdf",
//                       file,
//                     }))]);
//                     event.target.value = "";
//                   }}
//                 /> */}
//                 <span>Add PDFs or PowerPoint files from your computer</span>
// <input
//   className="block w-full text-sm"
//   type="file"
//   accept=".pdf,.ppt,.pptx"
//   multiple
//   onChange={(event) => {
//     const files = Array.from(event.target.files || []);
//     const supported = files.filter((file) => /\.(pdf|pptx?)$/i.test(file.name));

//     if (supported.length) {
//       update([
//         ...value.resources,
//         ...supported.map((file) => ({
//           key: crypto.randomUUID(),
//           title: file.name.replace(/\.(pdf|pptx?)$/i, "").trim() || file.name,
//           description: "",
//           type: /\.pdf$/i.test(file.name) ? "pdf" : "presentation",
//           file,
//         })),
//       ]);
//     }

//     event.target.value = "";
//   }}
// />
//               </label>
//                 {value.resources.filter((item) =>  ["pdf", "presentation"].includes(item.type) === "pdf").map((item) => (
//                   <div key={item.key} className="flex items-center justify-between gap-3 rounded-lg border bg-white p-3">
//                     <span className="min-w-0 break-all text-sm">{item.file?.name || item.fileName || item.title}</span>
//                     <button type="button" className={action} onClick={() => update(value.resources.filter((entry) => entry.key !== item.key))}>
//                       Remove
//                     </button>
//                   </div>
//                 ))}
//               </>
//             ) : (
//               <>
//             {value[key].map((item) => {
//               const patch = (changes) => update(value[key].map((entry) => entry.key === item.key ? { ...entry, ...changes } : entry));
//               return (
//                 <div key={item.key} className="space-y-3 rounded-xl border bg-white p-4">
//                   <label className="block text-sm">Title
//                     <input className={input} value={item.title || ""} onChange={(e) => patch({ title: e.target.value })} />
//                   </label>
//                   <label className="block text-sm">Description (optional)
//                     <textarea className={input} rows={2} value={item.description || ""} onChange={(e) => patch({ description: e.target.value })} />
//                   </label>
//                   {key === "videos" && (
//                     <label className="block text-sm">YouTube URL
//                       <input className={input} type="url" value={item.url || ""} onChange={(e) => patch({ url: e.target.value })} />
//                     </label>
//                   )}
//                   <button type="button" className={action} onClick={() => update(value[key].filter((entry) => entry.key !== item.key))}>Remove entry</button>
//                 </div>
//               );
//             })}
//             <button type="button" className={action} onClick={() => update([...value[key], {
//               key: crypto.randomUUID(), title: "", description: "",
//             }])}>Add {key === "highlights" ? "highlight" : key === "takeaways" ? "takeaway" : "recording"}</button>
//               </>
//             )}
//           </fieldset>
//         );
//       })}
//     </section>
//   );
// }


import React from "react";
import { getAdminToken } from "../services/adminAuth";
import {
  SERVERLESS_SAFE_FILE_BYTES,
  uploadMediaDirectToCloudinary,
} from "../utils/directCloudinaryUpload";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "/api").replace(/\/+$/, "");

const input = "w-full rounded-xl border border-gray-300 px-4 py-3 text-sm";
const action = "rounded-lg border px-3 py-2 text-sm font-semibold text-[#E25238]";
const kinds = {
  highlights: "Event Highlights",
  takeaways: "Key Takeaways",
  resources: "Presentations & Resources",
  videos: "Video Recordings",
};

const stripDocExtension = (value = "") => String(value || "").trim().replace(/\.(pdf|pptx?)$/i, "").trim();

export function loadEventContent(content) {
  const loaded = Object.fromEntries(Object.keys(kinds).map((key) => [
    key,
    (content?.[key] || []).map((item) => ({
      ...item,
      ...(key === "resources" && ["pdf", "presentation"].includes(item.type)
        ? { title: stripDocExtension(item.title || item.fileName) }
        : {}),
      key: item._id || crypto.randomUUID(),
    })),
  ]));
  return { ...loaded, originalResources: loaded.resources };
}

export async function appendEventContent(formData, content, { allowDraft = false } = {}) {
  const payload = {};
  for (const key of ["highlights", "takeaways", "videos"]) {
    const entries = content[key].filter(
      ({ title, description, url }) => !allowDraft || Boolean(title?.trim() || description?.trim() || url?.trim())
    );
    payload[key] = entries.map(({ title, description, url }) => {
      if (!title?.trim()) {
        if (allowDraft) return { title: "Untitled", description, url };
        throw new Error(`${kinds[key]} requires a title for each entry.`);
      }
      return { title, description, url };
    });
  }

  const selectedKeys = new Set(content.resources.map((item) => item.key));
  const originalByKey = new Map((content.originalResources || []).map((item) => [item.key, item]));
  const removed = (content.originalResources || []).filter((item) => !selectedKeys.has(item.key));
  const selected = content.resources.filter((item) => item.file);
  const renamedResources = content.resources
    .filter((item) => !item.file && selectedKeys.has(item.key) && originalByKey.has(item.key))
    .map((item) => {
      const original = originalByKey.get(item.key);
      const cleanTitle = stripDocExtension(item.title);
      if (!cleanTitle) {
        throw new Error("Each uploaded PDF needs a display name.");
      }
      const originalTitle = stripDocExtension(original?.title || original?.fileName);
      if (cleanTitle === originalTitle) return null;
      return {
        _id: item._id,
        publicId: item.publicId,
        fileName: item.fileName,
        title: cleanTitle,
      };
    })
    .filter(Boolean);

  if (selected.length || removed.length) {
    payload.removedResourceIds = removed
      .filter((item) => item._id != null)
      .map((item) => String(item._id));
    const legacy = removed.filter((item) => item._id == null);
    if (legacy.length) {
      payload.removedLegacyPdfs = legacy.map(({ publicId, fileName, title }) => ({
        publicId, fileName, title,
      }));
    }
    const totalSelectedBytes = selected.reduce(
      (sum, item) => sum + (item.file?.size || 0),
      0
    );
    const useDirectForBatch =
      totalSelectedBytes > Math.min(SERVERLESS_SAFE_FILE_BYTES, 2 * 1024 * 1024);

    payload.resources = await Promise.all(
      selected.map(async ({ file, title }, index) => {
        const cleanTitle = stripDocExtension(title) || stripDocExtension(file.name) || "Document";
        if (useDirectForBatch || file.size > SERVERLESS_SAFE_FILE_BYTES) {
          const uploaded = await uploadMediaDirectToCloudinary({
            file,
            folder: "AIA-Project-Assets/Events/Resources",
            resourceType: "raw",
            apiBaseUrl: API_URL,
            token: getAdminToken(),
          });
          return {
            title: cleanTitle,
            type: "pdf",
            directUrl: uploaded.url,
            directPublicId: uploaded.publicId,
            fileName: cleanTitle,
          };
        }
        formData.append(`eventResource_${index}`, file);
        return { title: cleanTitle, type: "pdf" };
      })
    );
  }
  if (renamedResources.length) {
    payload.renamedResources = renamedResources;
  }

  formData.append("eventContent", JSON.stringify(payload));
}

export default function EventContentEditor({ value, onChange }) {
  const [resourceError, setResourceError] = React.useState("");

  return (
    <section className="space-y-6 rounded-xl border bg-slate-50 p-5">
      {Object.entries(kinds).map(([key, label]) => {
        const update = (entries) => onChange({ ...value, [key]: entries });
        return (
          <fieldset key={key} className="space-y-3">
            <legend className="text-lg font-semibold text-[#263247]">
              {key === "highlights" ? "Pre-event" : "Post-event"} — {label}
            </legend>
            {key === "resources" ? (
              <>
                <label className="block space-y-1 text-sm font-medium">
                  <span>Add PDFs from your computer (PDF only)</span>
                  <input
                    className="block w-full text-sm"
                    type="file"
                    accept="application/pdf,.pdf"
                    multiple
                    onChange={(event) => {
                      const allFiles = Array.from(event.target.files || []);
                      const files = allFiles.filter(
                        (file) =>
                          /\.pdf$/i.test(file.name) &&
                          (!file.type || file.type === "application/pdf") &&
                          file.size <= 20 * 1024 * 1024
                      );
                      event.target.value = "";
                      setResourceError(
                        files.length < allFiles.length
                          ? "Only PDF files up to 20 MB are allowed. Invalid or oversized files were skipped."
                          : ""
                      );
                      if (!files.length) return;
                      update([...value.resources, ...files.map((file) => ({
                        key: crypto.randomUUID(),
                        title: stripDocExtension(file.name) || "Document",
                        description: "",
                        type: "pdf",
                        file,
                      }))]);
                    }}
                  />
                </label>
                {resourceError && <p role="alert" className="text-sm text-red-700">{resourceError}</p>}
                {value.resources.filter((item) => ["pdf", "presentation"].includes(item.type)).map((item) => {
                  const patch = (changes) => update(value.resources.map((entry) => (
                    entry.key === item.key ? { ...entry, ...changes } : entry
                  )));
                  return (
                    <div key={item.key} className="space-y-2 rounded-lg border bg-white p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="min-w-0 break-all text-xs text-slate-500">
                          {item.file?.name ? `Selected file: ${item.file.name}` : "Saved PDF"}
                        </span>
                        <button type="button" className={action} onClick={() => update(value.resources.filter((entry) => entry.key !== item.key))}>
                          Remove
                        </button>
                      </div>
                      <label className="block text-sm font-medium text-[#263247]">
                        PDF Display Name (shown on website without .pdf)
                        <input
                          className={`${input} mt-1`}
                          type="text"
                          value={item.title || ""}
                          placeholder="Enter PDF display name"
                          onChange={(e) => patch({ title: e.target.value })}
                        />
                      </label>
                    </div>
                  );
                })}
              </>
            ) : (
              <>
                {value[key].map((item) => {
                  const patch = (changes) => update(value[key].map((entry) => entry.key === item.key ? { ...entry, ...changes } : entry));
                  return (
                    <div key={item.key} className="space-y-3 rounded-xl border bg-white p-4">
                      <label className="block text-sm">Title
                        <input className={input} value={item.title || ""} onChange={(e) => patch({ title: e.target.value })} />
                      </label>
                      <label className="block text-sm">Description (optional)
                        <textarea className={input} rows={2} value={item.description || ""} onChange={(e) => patch({ description: e.target.value })} />
                      </label>
                      {key === "videos" && (
                        <label className="block text-sm">YouTube URL
                          <input className={input} type="url" value={item.url || ""} onChange={(e) => patch({ url: e.target.value })} />
                        </label>
                      )}
                      <button type="button" className={action} onClick={() => update(value[key].filter((entry) => entry.key !== item.key))}>Remove entry</button>
                    </div>
                  );
                })}
                <button type="button" className={action} onClick={() => update([...value[key], {
                  key: crypto.randomUUID(), title: "", description: "",
                }])}>Add {key === "highlights" ? "highlight" : key === "takeaways" ? "takeaway" : "recording"}</button>
              </>
            )}
          </fieldset>
        );
      })}
    </section>
  );
}
