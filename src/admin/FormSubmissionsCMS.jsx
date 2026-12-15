"use client";
// import React, { useCallback, useEffect, useState } from "react";
// import {
//   Search,
//   Eye,
//   Trash2,
//   X,
//   RefreshCw,
//   ChevronLeft,
//   ChevronRight,
//   Mail,
//   Phone,
//   Building2,
//   CalendarDays,
//   FileText,
//   Loader2,
//   Filter,
//   CheckCircle2,
//   Clock,
//   Inbox,
// } from "lucide-react";
// import { adminRequest } from "../services/adminAuth.js";

// const FORM_TYPES = [
//   { value: "contact-us", label: "Contact Us" },
//   { value: "aia-membership", label: "AIA Membership" },
//   { value: "brochure-enquiry", label: "Brochure Enquiry" },
//   { value: "article-reader", label: "Article Reader Registration" },
// ];

// const STATUSES = [
//   { value: "new", label: "New" },
//   { value: "contacted", label: "Contacted" },
//   { value: "closed", label: "Closed" },
// ];

// const getFormLabel = (type) =>
//   FORM_TYPES.find((item) => item.value === type)?.label || type || "Unknown";

// const formatDate = (date) => {
//   if (!date) return "—";

//   return new Date(date).toLocaleString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//     hour: "2-digit",
//     minute: "2-digit",
//   });
// };

// const getStatusStyle = (status) => {
//   switch (status) {
//     case "contacted":
//       return "bg-blue-50 text-blue-700 border-blue-200";
//     case "closed":
//       return "bg-green-50 text-green-700 border-green-200";
//     default:
//       return "bg-orange-50 text-orange-700 border-orange-200";
//   }
// };

// const formatValue = (value) => {
//   if (value === null || value === undefined || value === "") {
//     return "—";
//   }

//   if (typeof value === "boolean") {
//     return value ? "Yes" : "No";
//   }

//   if (Array.isArray(value)) {
//     return value.length ? value.join(", ") : "—";
//   }

//   if (typeof value === "object") {
//     return JSON.stringify(value, null, 2);
//   }

//   return String(value);
// };

// const getDisplayName = (submission) => {
//   const data = submission?.data || {};

//   return (
//     data.fullName ||
//     data.name ||
//     data.companyName ||
//     data.email ||
//     "Unnamed Submission"
//   );
// };

// const getFieldLabel = (key) => {
//   const labels = {
//     companyName: "Company Name / Institution Name",
//     company: "Company Name / Institution Name",
//     website: "Website Link",
//   };

//   return labels[key] || key.replace(/([A-Z])/g, " $1");
// };

// export default function FormSubmissionsCMS() {
//   const [submissions, setSubmissions] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const [search, setSearch] = useState("");
//   const [formType, setFormType] = useState("");
//   const [status, setStatus] = useState("");

//   const [page, setPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const [total, setTotal] = useState(0);

//   const [selectedSubmission, setSelectedSubmission] = useState(null);
//   const [detailLoading, setDetailLoading] = useState(false);
//   const [actionLoading, setActionLoading] = useState(false);

//   const fetchSubmissions = useCallback(async () => {
//     try {
//       setLoading(true);
//       setError("");

//       const params = new URLSearchParams({
//         page: String(page),
//         limit: "10",
//       });

//       if (search.trim()) params.set("search", search.trim());
//       if (formType) params.set("formType", formType);
//       if (status) params.set("status", status);

//       const result = await adminRequest(
//         `/form-submissions?${params.toString()}`,
//       );

//       setSubmissions(result.data || []);
//       setTotal(result.total ?? result.count ?? 0);
//       setTotalPages(result.totalPages || 1);
//     } catch (err) {
//       setError(err.message || "Unable to load form submissions.");
//     } finally {
//       setLoading(false);
//     }
//   }, [page, search, formType, status]);

//   useEffect(() => {
//     fetchSubmissions();
//   }, [fetchSubmissions]);

//   const openSubmission = async (id) => {
//     try {
//       setDetailLoading(true);
//       setSelectedSubmission(null);

//       const result = await adminRequest(`/form-submissions/${id}`);

//       setSelectedSubmission(result.data);

//       // Refresh list because opening a submission may mark it as read.
//       fetchSubmissions();
//     } catch (err) {
//       setError(err.message || "Unable to load submission details.");
//     } finally {
//       setDetailLoading(false);
//     }
//   };

//   const updateStatus = async (id, nextStatus) => {
//     try {
//       setActionLoading(true);

//       await adminRequest(`/form-submissions/${id}/status`, {
//         method: "PATCH",
//         body: JSON.stringify({ status: nextStatus }),
//       });

//       if (selectedSubmission?._id === id) {
//         setSelectedSubmission((previous) => ({
//           ...previous,
//           status: nextStatus,
//         }));
//       }

//       await fetchSubmissions();
//     } catch (err) {
//       setError(err.message || "Unable to update submission status.");
//     } finally {
//       setActionLoading(false);
//     }
//   };

//   const deleteSubmission = async (submission) => {
//     const confirmed = window.confirm(
//       `Are you sure you want to delete the submission from ${getDisplayName(
//         submission,
//       )}? This action cannot be undone.`,
//     );

//     if (!confirmed) return;

//     try {
//       setActionLoading(true);

//       await adminRequest(`/form-submissions/${submission._id}`, {
//         method: "DELETE",
//       });

//       if (selectedSubmission?._id === submission._id) {
//         setSelectedSubmission(null);
//       }

//       await fetchSubmissions();
//     } catch (err) {
//       setError(err.message || "Unable to delete submission.");
//     } finally {
//       setActionLoading(false);
//     }
//   };

//   const handleFilterChange = (setter, value) => {
//     setter(value);
//     setPage(1);
//   };

//   const data = selectedSubmission?.data || {};

//   return (
//     <div className="space-y-6">
//       {/* Page heading */}
//       <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//         <div>
//           <div className="flex items-center gap-2">
//             <div className="w-10 h-10 rounded-xl bg-[#E25238]/10 text-[#E25238] flex items-center justify-center">
//               <Inbox className="w-5 h-5" />
//             </div>

//             <div>
//               <h2 className="text-xl sm:text-2xl font-semibold text-slate-800">
//                 Form Submissions
//               </h2>
//               <p className="text-sm text-slate-500">
//                 Manage all website inquiries in one place.
//               </p>
//             </div>
//           </div>
//         </div>

//         <button
//           type="button"
//           onClick={fetchSubmissions}
//           disabled={loading}
//           className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
//         >
//           <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
//           Refresh
//         </button>
//       </div>

//       {/* Total count */}
//       <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
//         <div className="bg-white border border-slate-200 rounded-2xl p-5">
//           <p className="text-sm text-slate-500">Filtered Submissions</p>
//           <p className="text-3xl font-semibold text-slate-800 mt-2">{total}</p>
//         </div>

//         <div className="bg-white border border-slate-200 rounded-2xl p-5">
//           <p className="text-sm text-slate-500">Current Page</p>
//           <p className="text-3xl font-semibold text-slate-800 mt-2">
//             {page}{" "}
//             <span className="text-base text-slate-400">/ {totalPages}</span>
//           </p>
//         </div>

//         <div className="bg-white border border-slate-200 rounded-2xl p-5">
//           <p className="text-sm text-slate-500">Forms Supported</p>
//           <p className="text-3xl font-semibold text-slate-800 mt-2">
//             {FORM_TYPES.length}
//           </p>
//         </div>
//       </div>

//       {/* Search and filters */}
//       <div className="bg-white border border-slate-200 rounded-2xl p-4">
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//           <div className="relative">
//             <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

//             <input
//               type="search"
//               value={search}
//               onChange={(e) => handleFilterChange(setSearch, e.target.value)}
//               placeholder="Search name, email, company..."
//               className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#E25238]"
//             />
//           </div>

//           <div className="relative">
//             <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />

//             <select
//               value={formType}
//               onChange={(e) => handleFilterChange(setFormType, e.target.value)}
//               className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#E25238] bg-white"
//             >
//               <option value="">All Form Types</option>
//               {FORM_TYPES.map((item) => (
//                 <option key={item.value} value={item.value}>
//                   {item.label}
//                 </option>
//               ))}
//             </select>
//           </div>

//           <select
//             value={status}
//             onChange={(e) => handleFilterChange(setStatus, e.target.value)}
//             className="w-full h-11 px-4 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#E25238] bg-white"
//           >
//             <option value="">All Statuses</option>
//             {STATUSES.map((item) => (
//               <option key={item.value} value={item.value}>
//                 {item.label}
//               </option>
//             ))}
//           </select>
//         </div>
//       </div>

//       {/* Error */}
//       {error && (
//         <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm flex items-start justify-between gap-3">
//           <span>{error}</span>
//           <button type="button" onClick={() => setError("")}>
//             <X className="w-4 h-4" />
//           </button>
//         </div>
//       )}

//       {/* Submissions table */}
//       <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
//         <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
//           <h3 className="font-semibold text-slate-800">All Submissions</h3>
//           <span className="text-xs text-slate-500">{total} result(s)</span>
//         </div>

//         {loading ? (
//           <div className="py-16 flex flex-col items-center justify-center text-slate-500">
//             <Loader2 className="w-8 h-8 animate-spin text-[#E25238] mb-3" />
//             <p className="text-sm">Loading submissions...</p>
//           </div>
//         ) : submissions.length === 0 ? (
//           <div className="py-16 flex flex-col items-center justify-center text-center px-4">
//             <Inbox className="w-10 h-10 text-slate-300 mb-3" />
//             <h3 className="font-semibold text-slate-700">No submissions found</h3>
//             <p className="text-sm text-slate-500 mt-1">
//               Website form submissions will appear here.
//             </p>
//           </div>
//         ) : (
//           <>
//             <div className="overflow-x-auto">
//               <table className="w-full min-w-[850px] text-left">
//                 <thead className="bg-slate-50">
//                   <tr className="text-[11px] uppercase tracking-wider text-slate-500">
//                     <th className="px-5 py-4 font-semibold">Submitted By</th>
//                     <th className="px-5 py-4 font-semibold">Form Type</th>
//                     <th className="px-5 py-4 font-semibold">
//                       Company Name / Institution Name
//                     </th>
//                     <th className="px-5 py-4 font-semibold">Date</th>
//                     <th className="px-5 py-4 font-semibold">Status</th>
//                     <th className="px-5 py-4 font-semibold text-right">Actions</th>
//                   </tr>
//                 </thead>

//                 <tbody className="divide-y divide-slate-100">
//                   {submissions.map((item) => (
//                     <tr
//                       key={item._id}
//                       className="hover:bg-slate-50/70 transition"
//                     >
//                       <td className="px-5 py-4">
//                         <div className="flex items-center gap-2">
//                           {!item.isRead && (
//                             <span
//                               className="w-2 h-2 rounded-full bg-[#E25238]"
//                               title="Unread"
//                             />
//                           )}

//                           <div>
//                             <p className="text-sm font-semibold text-slate-800">
//                               {getDisplayName(item)}
//                             </p>
//                             <p className="text-xs text-slate-500 mt-1">
//                               {item.data?.email || "No email"}
//                             </p>
//                           </div>
//                         </div>
//                       </td>

//                       <td className="px-5 py-4">
//                         <span className="inline-flex px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
//                           {getFormLabel(item.formType)}
//                         </span>
//                       </td>

//                      <td className="px-5 py-4 text-sm text-slate-600">
//   {item.data?.companyName ||
//     item.data?.company ||
//     "—"}
// </td>

//                       <td className="px-5 py-4 text-xs text-slate-500 whitespace-nowrap">
//                         {formatDate(item.createdAt)}
//                       </td>

//                       <td className="px-5 py-4">
//                         <span
//                           className={`inline-flex px-2.5 py-1 rounded-full border text-xs font-semibold capitalize ${getStatusStyle(
//                             item.status,
//                           )}`}
//                         >
//                           {item.status || "new"}
//                         </span>
//                       </td>

//                       <td className="px-5 py-4">
//                         <div className="flex items-center justify-end gap-2">
//                           <button
//                             type="button"
//                             onClick={() => openSubmission(item._id)}
//                             title="View details"
//                             className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 flex items-center justify-center"
//                           >
//                             <Eye className="w-4 h-4" />
//                           </button>

//                           <button
//                             type="button"
//                             onClick={() => deleteSubmission(item)}
//                             disabled={actionLoading}
//                             title="Delete submission"
//                             className="w-9 h-9 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center disabled:opacity-50"
//                           >
//                             <Trash2 className="w-4 h-4" />
//                           </button>
//                         </div>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>

//             {/* Pagination */}
//             <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between">
//               <p className="text-xs text-slate-500">
//                 Page {page} of {totalPages}
//               </p>

//               <div className="flex items-center gap-2">
//                 <button
//                   type="button"
//                   disabled={page <= 1}
//                   onClick={() => setPage((previous) => previous - 1)}
//                   className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center disabled:opacity-40 hover:bg-slate-50"
//                 >
//                   <ChevronLeft className="w-4 h-4" />
//                 </button>

//                 <button
//                   type="button"
//                   disabled={page >= totalPages}
//                   onClick={() => setPage((previous) => previous + 1)}
//                   className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center disabled:opacity-40 hover:bg-slate-50"
//                 >
//                   <ChevronRight className="w-4 h-4" />
//                 </button>
//               </div>
//             </div>
//           </>
//         )}
//       </div>

//       {/* Submission details modal */}
//       {(selectedSubmission || detailLoading) && (
//         <div
//           className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
//           onMouseDown={(e) => {
//             if (e.target === e.currentTarget) {
//               setSelectedSubmission(null);
//             }
//           }}
//         >
//           <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-hidden rounded-2xl shadow-2xl flex flex-col">
//             <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between">
//               <div>
//                 <h3 className="text-lg font-semibold text-slate-800">
//                   Submission Details
//                 </h3>
//                 <p className="text-xs text-slate-500 mt-1">
//                   Complete website form response
//                 </p>
//               </div>

//               <button
//                 type="button"
//                 onClick={() => setSelectedSubmission(null)}
//                 className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
//               >
//                 <X className="w-5 h-5 text-slate-600" />
//               </button>
//             </div>

//             {detailLoading ? (
//               <div className="py-16 flex justify-center">
//                 <Loader2 className="w-8 h-8 animate-spin text-[#E25238]" />
//               </div>
//             ) : selectedSubmission ? (
//               <>
//                 <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
//                   <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
//                     <div>
//                       <span className="text-xs text-slate-500">
//                         Form Category
//                       </span>
//                       <h4 className="text-lg font-semibold text-slate-800 mt-1">
//                         {getFormLabel(selectedSubmission.formType)}
//                       </h4>
//                     </div>

//                     <span
//                       className={`inline-flex w-fit px-3 py-1.5 rounded-full border text-xs font-semibold capitalize ${getStatusStyle(
//                         selectedSubmission.status,
//                       )}`}
//                     >
//                       {selectedSubmission.status || "new"}
//                     </span>
//                   </div>

//                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//                     <div className="p-4 rounded-xl bg-slate-50">
//                       <div className="flex items-center gap-2 text-slate-400 mb-2">
//                         <CalendarDays className="w-4 h-4" />
//                         <span className="text-xs font-semibold">
//                           Submitted On
//                         </span>
//                       </div>
//                       <p className="text-sm font-semibold text-slate-700">
//                         {formatDate(selectedSubmission.createdAt)}
//                       </p>
//                     </div>

//                     <div className="p-4 rounded-xl bg-slate-50">
//                       <div className="flex items-center gap-2 text-slate-400 mb-2">
//                         <FileText className="w-4 h-4" />
//                         <span className="text-xs font-semibold">
//                           Source Page
//                         </span>
//                       </div>
//                       <p className="text-sm font-semibold text-slate-700 break-all">
//                         {selectedSubmission.sourcePage || "—"}
//                       </p>
//                     </div>
//                   </div>

//                   <div>
//                     <h4 className="font-semibold text-slate-800 mb-3">
//                       Submitted Information
//                     </h4>

//                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//                       {Object.entries(data).map(([key, value]) => (
//                         <div
//                           key={key}
//                           className="p-3.5 rounded-xl border border-slate-200 min-w-0"
//                         >
//                           <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
//   {getFieldLabel(key)}
// </p>

//                           <p className="text-sm text-slate-700 font-medium break-words whitespace-pre-wrap">
//                             {formatValue(value)}
//                           </p>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 </div>

//                 <div className="p-4 sm:px-6 border-t border-slate-100 bg-slate-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
//                   <button
//                     type="button"
//                     onClick={() => deleteSubmission(selectedSubmission)}
//                     disabled={actionLoading}
//                     className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
//                   >
//                     <Trash2 className="w-4 h-4" />
//                     Delete
//                   </button>

//                   <div className="flex flex-wrap gap-2">
//                     {STATUSES.map((item) => (
//                       <button
//                         key={item.value}
//                         type="button"
//                         disabled={
//                           actionLoading ||
//                           selectedSubmission.status === item.value
//                         }
//                         onClick={() =>
//                           updateStatus(selectedSubmission._id, item.value)
//                         }
//                         className={`px-3 py-2 rounded-xl text-xs font-semibold border transition disabled:opacity-40 ${
//                           selectedSubmission.status === item.value
//                             ? "bg-slate-200 text-slate-500 border-slate-200"
//                             : "bg-white text-slate-700 border-slate-200 hover:border-[#E25238] hover:text-[#E25238]"
//                         }`}
//                       >
//                         {item.label}
//                       </button>
//                     ))}
//                   </div>
//                 </div>
//               </>
//             ) : null}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }


import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Eye,
  Trash2,
  X,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  FileText,
  Loader2,
  Filter,
  Inbox,
  ClipboardCheck,
  Globe,
  UserRound,
  Building2,
  Mail,
  Phone,
  Video,
  CheckCircle2,
  ChevronDown,
  Download,
  ExternalLink,
  UserCheck,
  BookOpen,
  Check,
  Clock,
} from "lucide-react";
import { adminRequest } from "../services/adminAuth.js";

const FORM_TYPES = [
  { value: "contact-us", label: "Contact Us" },
  { value: "aia-membership", label: "AIA Membership" },
  { value: "brochure-enquiry", label: "Brochure Enquiry" },
  { value: "article-reader", label: "Article Reader Registration" },
];

const STATUSES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "closed", label: "Closed" },
];

const TABS = [
  { value: "all", label: "All Submissions", icon: Inbox },
  { value: "website", label: "Website Forms", icon: Globe },
  { value: "assessment", label: "Self-Assessment", icon: ClipboardCheck },
  { value: "visitors", label: "Visitor Activity", icon: BookOpen },
];

const PAGE_LIMIT = 10;
const SELF_ASSESSMENT_ENDPOINT = "/self-assessment/admin/submissions";

const getFormLabel = (type) =>
  FORM_TYPES.find((item) => item.value === type)?.label || type || "Unknown";

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStatusStyle = (status) => {
  switch (status) {
    case "contacted":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "closed":
      return "bg-green-50 text-green-700 border-green-200";
    default:
      return "bg-orange-50 text-orange-700 border-orange-200";
  }
};

const formatValue = (value) => {
  if (value === null || value === undefined || value === "") return "—";

  if (typeof value === "boolean") return value ? "Yes" : "No";

  if (Array.isArray(value)) {
    return value.length ? value.join(", ") : "—";
  }

  if (typeof value === "object") {
    return JSON.stringify(value, null, 2);
  }

  return String(value);
};

const getDisplayName = (submission) => {
  if (submission?.submissionType === "assessment") {
    return (
      submission.participant?.name ||
      submission.participant?.email ||
      "Unnamed Participant"
    );
  }

  const data = submission?.data || {};

  return (
    data.fullName ||
    data.name ||
    data.companyName ||
    data.email ||
    "Unnamed Submission"
  );
};

const getEmail = (submission) =>
  submission?.submissionType === "assessment"
    ? submission.participant?.email || "No email"
    : submission?.data?.email || "No email";

const getCompany = (submission) =>
  submission?.submissionType === "assessment"
    ? submission.participant?.company || "—"
    : submission?.data?.companyName ||
    submission?.data?.company ||
    "—";

const getFieldLabel = (key) => {
  const labels = {
    companyName: "Company Name / Institution Name",
    company: "Company Name / Institution Name",
    website: "Website Link",
    fullName: "Full Name",
    countryCode: "Country Code",
    mobile: "Mobile Number",
    ceoEmail: "CEO Email",
  };

  return labels[key] || key.replace(/([A-Z])/g, " $1");
};

const ACTIVITY_TYPE_STYLES = {
  download: {
    label: "Download",
    icon: Download,
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200/80",
  },
  article_read: {
    label: "Extended Article Read",
    icon: BookOpen,
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200/80",
  },
  ad_click: {
    label: "Sponsored Ad Click",
    icon: ExternalLink,
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200/80",
  },
  form_submission: {
    label: "Form Submission",
    icon: UserCheck,
    badgeClass: "bg-orange-50 text-[#C7432B] border-orange-200/80",
  },
};

const ACTIVITY_STATUS_OPTIONS = [
  {
    value: "completed",
    label: "Completed",
    pillClass: "bg-emerald-50 text-emerald-700 border-emerald-200/90 hover:bg-emerald-100/70",
    menuClass: "text-emerald-700",
    icon: Check,
  },
  {
    value: "in_progress",
    label: "In Progress",
    pillClass: "bg-blue-50 text-blue-700 border-blue-200/90 hover:bg-blue-100/70",
    menuClass: "text-blue-700",
    icon: Clock,
  },
  {
    value: "pending",
    label: "Pending",
    pillClass: "bg-amber-50 text-amber-700 border-amber-200/90 hover:bg-amber-100/70",
    menuClass: "text-amber-600",
    icon: null,
  },
  {
    value: "not_applicable",
    label: "Not Applicable",
    pillClass: "bg-rose-50 text-rose-600 border-rose-200/90 hover:bg-rose-100/70",
    menuClass: "text-rose-600",
    icon: X,
  },
];

function getDownloadSourceLabel(activity) {
  if (!activity) return "";
  if (activity.type === "article_read") return "Article";
  if (activity.type !== "download") return "";

  const mod = String(activity.module || "").toLowerCase();
  const details = String(activity.details || "").toLowerCase();

  if (mod === "event") {
    if (details.includes("(zip)")) return "Event ZIP Download";
    if (details.includes("event information") || details.includes("information (pdf)")) {
      return "Full Event Download";
    }
    return "Event PDF Download";
  }
  if (mod === "article") return "Article PDF Download";
  if (mod === "pillar-footprint") return "Brochure PDF Download";
  if (mod === "sample") return "Sample PDF Download";

  if (details.includes("(zip)")) return "Event ZIP Download";
  if (details.includes("event information") || details.includes("information (pdf)")) {
    return "Full Event Download";
  }
  if (details.includes("event")) return "Event PDF Download";
  return "";
}

function ActivityTypeBadge({ activity }) {
  const config = ACTIVITY_TYPE_STYLES[activity?.type] || ACTIVITY_TYPE_STYLES.form_submission;
  const Icon = config.icon;
  const sourceLabel = getDownloadSourceLabel(activity);

  return (
    <div className="flex flex-col items-start gap-1">
      <span
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${config.badgeClass}`}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" />
        {activity?.type === "article_read" ? config.label : activity?.label || config.label}
      </span>
      {sourceLabel && (
        <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 whitespace-nowrap">
          {sourceLabel}
        </span>
      )}
    </div>
  );
}

function ActivityStatusDropdown({ visitorId, activity, onChangeStatus }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, right: 0 });
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  const currentStatus =
    ACTIVITY_STATUS_OPTIONS.find((item) => item.value === activity?.status) ||
    ACTIVITY_STATUS_OPTIONS[0];
  const CurrentIcon = currentStatus.icon;

  useEffect(() => {
    if (!open) return;

    const handleClose = (e) => {
      if (
        btnRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleViewportChange = () => setOpen(false);

    document.addEventListener("mousedown", handleClose);
    window.addEventListener("scroll", handleViewportChange, true);
    window.addEventListener("resize", handleViewportChange);

    return () => {
      document.removeEventListener("mousedown", handleClose);
      window.removeEventListener("scroll", handleViewportChange, true);
      window.removeEventListener("resize", handleViewportChange);
    };
  }, [open]);

  const toggleMenu = () => {
    if (saving || !visitorId || !activity?._id) return;
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const approxMenuHeight = 165;
      const openUpward = rect.bottom + approxMenuHeight > window.innerHeight - 16;
      setMenuPos({
        top: openUpward ? Math.max(12, rect.top - approxMenuHeight) : rect.bottom + 6,
        right: Math.max(12, window.innerWidth - rect.right),
      });
    }
    setOpen((prev) => !prev);
  };

  const handleSelect = async (nextValue) => {
    setOpen(false);
    if (!onChangeStatus || nextValue === currentStatus.value) return;
    try {
      setSaving(true);
      await onChangeStatus(visitorId, activity._id, nextValue);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={toggleMenu}
        disabled={saving || !visitorId || !activity?._id}
        className={`inline-flex items-center justify-between gap-2 min-w-[140px] rounded-lg border px-2.5 py-1 text-xs font-semibold transition disabled:opacity-60 ${currentStatus.pillClass}`}
      >
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          {CurrentIcon ? (
            <CurrentIcon className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
          )}
          {saving ? "Saving..." : currentStatus.label}
        </span>
        <ChevronDown className="w-3.5 h-3.5 shrink-0 opacity-70" />
      </button>

      {open && (
        <div
          ref={menuRef}
          style={{ top: `${menuPos.top}px`, right: `${menuPos.right}px` }}
          className="fixed z-[220] w-44 rounded-xl border border-slate-200 bg-white py-1.5 shadow-xl"
        >
          {ACTIVITY_STATUS_OPTIONS.map((option) => {
            const Icon = option.icon;
            const active = option.value === currentStatus.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => handleSelect(option.value)}
                className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-semibold transition hover:bg-slate-50 ${option.menuClass} ${
                  active ? "bg-slate-50/90" : ""
                }`}
              >
                {Icon ? (
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0 mx-[3px]" />
                )}
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}

function VisitorActivityPanel({ visitorId, activities = [], onChangeActivityStatus }) {
  return (
    <div className="rounded-xl border border-slate-200/90 bg-slate-50/90 p-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2.5 text-sm">
        <span className="font-medium text-slate-500">Visitor ID:</span>
        <span className="inline-flex items-center rounded-md bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
          {visitorId || "Not Assigned"}
        </span>
        <span className="text-slate-300">|</span>
        <span className="font-semibold text-slate-800">
          Activity History ({activities.length})
        </span>
      </div>

      {activities.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 bg-white px-4 py-5 text-center text-xs text-slate-500">
          No tracked visitor activity recorded for this submission yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[700px] text-left">
            <thead className="bg-slate-50/90 border-b border-slate-100">
              <tr className="text-[11px] uppercase tracking-wider text-slate-500">
                <th className="px-4 py-2.5 font-semibold">Date &amp; Time</th>
                <th className="px-4 py-2.5 font-semibold">Activity Type</th>
                <th className="px-4 py-2.5 font-semibold">Details</th>
                <th className="px-4 py-2.5 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {activities.map((activity, idx) => (
                <tr
                  key={activity._id || `${activity.type}-${idx}`}
                  className={activity.isNew ? "bg-amber-50/50 hover:bg-amber-50/80" : "hover:bg-slate-50/60"}
                >
                  <td className="px-4 py-2.5 text-slate-600 whitespace-nowrap">
                    {formatDate(activity.createdAt)}
                  </td>
                  <td className="px-4 py-2.5">
                    <ActivityTypeBadge activity={activity} />
                  </td>
                  <td className="px-4 py-2.5 font-medium text-slate-800">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>{activity.details || "—"}</span>
                      {activity.isNew && (
                        <span className="inline-flex items-center rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                          New
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <ActivityStatusDropdown
                      visitorId={visitorId}
                      activity={activity}
                      onChangeStatus={onChangeActivityStatus}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const getAssessmentStatusLabel = (status) =>
  STATUSES.find((item) => item.value === status)?.label || "New";

const normalizeAssessment = (item) => ({
  ...item,
  submissionType: "assessment",
});

const normalizeWebsiteSubmission = (item) => ({
  ...item,
  submissionType: "website",
});

export default function FormSubmissionsCMS() {
  const [activeTab, setActiveTab] = useState("all");

  const [submissions, setSubmissions] = useState([]);
  const [unreadVisitorsCount, setUnreadVisitorsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [formType, setFormType] = useState("");
  const [status, setStatus] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [expandedRowKeys, setExpandedRowKeys] = useState({});

  useEffect(() => {
    adminRequest("/form-submissions/visitors?limit=100")
      .then((res) => {
        const count = (res?.data || []).filter((v) => v?.hasUnreadActivity).length;
        setUnreadVisitorsCount(count);
      })
      .catch(() => {});
  }, [submissions]);

  const markActivitiesSeen = useCallback(async (visitorId) => {
    if (!visitorId) return;
    setSubmissions((prev) =>
      prev.map((row) =>
        row.visitorId === visitorId
          ? { ...row, hasUnreadActivity: false, unreadActivityCount: 0 }
          : row
      )
    );
    try {
      await adminRequest(
        `/form-submissions/visitor/${encodeURIComponent(visitorId)}/activities/seen`,
        { method: "PATCH" }
      );
    } catch {
      // Best-effort UI ack
    }
  }, []);

  const toggleRowExpanded = (rowKey, item = null) => {
    const currentlyExpanded = Boolean(expandedRowKeys[rowKey]);
    setExpandedRowKeys((prev) => ({
      ...prev,
      [rowKey]: !prev[rowKey],
    }));
    if (!currentlyExpanded && item?.hasUnreadActivity && item?.visitorId) {
      markActivitiesSeen(item.visitorId);
    }
  };

  const fetchSubmissions = useCallback(async ({ silent = false } = {}) => {
    try {
      if (!silent) setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_LIMIT),
      });

      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);

      if (activeTab === "website") {
        if (formType) params.set("formType", formType);

        const result = await adminRequest(
          `/form-submissions?${params.toString()}`,
        );

        setSubmissions(
          (result.data || []).map(normalizeWebsiteSubmission),
        );
        setTotal(result.total ?? result.count ?? 0);
        setTotalPages(result.totalPages || 1);
        return;
      }

      if (activeTab === "visitors") {
        const result = await adminRequest(
          `/form-submissions/visitors?${params.toString()}`,
        );

        setSubmissions(
          (result.data || []).map((item) => ({
            ...item,
            submissionType: "visitor",
            data: {
              fullName: item.name || "",
              email: item.email || "",
              companyName: item.company || "",
              phone: item.phone || "",
            },
          })),
        );
        setTotal(result.total ?? result.count ?? 0);
        setTotalPages(result.totalPages || 1);
        return;
      }

      if (activeTab === "assessment") {
        const result = await adminRequest(
          `${SELF_ASSESSMENT_ENDPOINT}?${params.toString()}`,
        );

        setSubmissions(
          (result.data || []).map(normalizeAssessment),
        );
        setTotal(result.total ?? result.count ?? 0);
        setTotalPages(result.totalPages || 1);
        return;
      }

      /*
       * All Submissions:
       * Fetch both collections, merge and sort by submission date.
       * Pagination is applied after merging so both submission types
       * appear together in chronological order.
       */
      const allParams = new URLSearchParams({
        page: "1",
        limit: "1000",
      });

      if (search.trim()) allParams.set("search", search.trim());
      if (status) allParams.set("status", status);

      const websiteParams = new URLSearchParams(allParams);
      if (formType) websiteParams.set("formType", formType);

      const requests = [
        adminRequest(`/form-submissions?${websiteParams.toString()}`),
      ];

      // A selected website form type should not hide assessment records
      // only when no form type is selected.
      if (!formType) {
        requests.push(
          adminRequest(
            `${SELF_ASSESSMENT_ENDPOINT}?${allParams.toString()}`,
          ),
        );
      }

      const results = await Promise.all(requests);

      const websiteRecords = (results[0]?.data || []).map(
        normalizeWebsiteSubmission,
      );

      const assessmentRecords = (results[1]?.data || []).map(
        normalizeAssessment,
      );

      const merged = [...websiteRecords, ...assessmentRecords].sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime(),
      );

      const startIndex = (page - 1) * PAGE_LIMIT;
      const paginatedRecords = merged.slice(
        startIndex,
        startIndex + PAGE_LIMIT,
      );

      setSubmissions(paginatedRecords);
      setTotal(merged.length);
      setTotalPages(Math.max(1, Math.ceil(merged.length / PAGE_LIMIT)));
    } catch (err) {
      setError(err.message || "Unable to load form submissions.");
      setSubmissions([]);
      setTotal(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [activeTab, page, search, formType, status]);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  useEffect(() => {
    const refreshSilently = () => {
      if (document.visibilityState === "hidden") return;
      fetchSubmissions({ silent: true });
    };
    window.addEventListener("focus", refreshSilently);
    document.addEventListener("visibilitychange", refreshSilently);
    return () => {
      window.removeEventListener("focus", refreshSilently);
      document.removeEventListener("visibilitychange", refreshSilently);
    };
  }, [fetchSubmissions]);

  const openSubmission = async (submission) => {
    try {
      setDetailLoading(true);
      setSelectedSubmission(null);
      if (submission?.hasUnreadActivity && submission?.visitorId) {
        markActivitiesSeen(submission.visitorId);
      }

      const isAssessment = submission.submissionType === "assessment";
      const isVisitor = submission.submissionType === "visitor";

      const endpoint = isAssessment
        ? `${SELF_ASSESSMENT_ENDPOINT}/${submission._id}`
        : isVisitor
          ? `/form-submissions/visitors/${submission._id}`
          : `/form-submissions/${submission._id}`;

      const result = await adminRequest(endpoint);

      const detail = isAssessment
        ? normalizeAssessment(result.data)
        : normalizeWebsiteSubmission(result.data);

      setSelectedSubmission(detail);

      // Opening a record may mark it as read.
      fetchSubmissions();
    } catch (err) {
      setError(err.message || "Unable to load submission details.");
    } finally {
      setDetailLoading(false);
    }
  };

  const updateStatus = async (submission, nextStatus) => {
    try {
      setActionLoading(true);

      const isAssessment = submission.submissionType === "assessment";

      const endpoint = isAssessment
        ? `${SELF_ASSESSMENT_ENDPOINT}/${submission._id}/status`
        : `/form-submissions/${submission._id}/status`;

      await adminRequest(endpoint, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });

      if (selectedSubmission?._id === submission._id) {
        setSelectedSubmission((previous) => ({
          ...previous,
          status: nextStatus,
        }));
      }

      await fetchSubmissions();
    } catch (err) {
      setError(err.message || "Unable to update submission status.");
    } finally {
      setActionLoading(false);
    }
  };

  const updateActivityStatus = async (visitorId, activityId, nextStatus) => {
    try {
      await adminRequest(
        `/form-submissions/visitor/${encodeURIComponent(visitorId)}/activities/${activityId}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      const patchActivities = (list = []) =>
        list.map((act) =>
          String(act._id) === String(activityId) ? { ...act, status: nextStatus } : act
        );

      setSubmissions((prev) =>
        prev.map((row) =>
          row.visitorId === visitorId
            ? { ...row, activities: patchActivities(row.activities) }
            : row
        )
      );

      setSelectedSubmission((prev) =>
        prev && prev.visitorId === visitorId
          ? { ...prev, activities: patchActivities(prev.activities) }
          : prev
      );
    } catch (err) {
      setError(err.message || "Unable to update activity status.");
    }
  };

  const deleteSubmission = async (submission) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the submission from ${getDisplayName(
        submission,
      )}? This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);

      const isAssessment = submission.submissionType === "assessment";
      const isVisitor = submission.submissionType === "visitor";

      const endpoint = isAssessment
        ? `${SELF_ASSESSMENT_ENDPOINT}/${submission._id}`
        : isVisitor
          ? `/form-submissions/visitors/${submission._id}`
          : `/form-submissions/${submission._id}`;

      await adminRequest(endpoint, {
        method: "DELETE",
      });

      if (selectedSubmission?._id === submission._id) {
        setSelectedSubmission(null);
      }

      await fetchSubmissions();
    } catch (err) {
      setError(err.message || "Unable to delete submission.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleFilterChange = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab);
    setPage(1);
    setFormType("");
    setSearch("");
    setStatus("");
    setSelectedSubmission(null);
  };

  const isAssessmentDetail =
    selectedSubmission?.submissionType === "assessment";

  const websiteData = selectedSubmission?.data || {};
  const participant = selectedSubmission?.participant || {};
  const assessmentResponses = selectedSubmission?.responses || [];
  const sourceVideo = selectedSubmission?.sourceVideo || {};

  const tabTitle =
    activeTab === "assessment"
      ? "Self-Assessment Submissions"
      : activeTab === "website"
        ? "Website Form Submissions"
        : "All Submissions";

  const emptyMessage =
    activeTab === "assessment"
      ? "Self-Assessment submissions will appear here."
      : "Website form submissions will appear here.";

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E25238]/10 text-[#E25238] flex items-center justify-center shrink-0">
            <Inbox className="w-5 h-5" />
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-slate-800">
              Form Submissions
            </h2>
            <p className="text-sm text-slate-500">
              Manage website inquiries and manufacturer assessments.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchSubmissions}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white border border-slate-200 rounded-2xl p-2">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.value;
            const showVisitorBadge =
              tab.value === "visitors" && unreadVisitorsCount > 0;

            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => handleTabChange(tab.value)}
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition ${active
                  ? "bg-[#E25238] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-50"
                  }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {showVisitorBadge && (
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active
                        ? "bg-white text-[#E25238]"
                        : "bg-amber-500 text-white animate-pulse"
                    }`}
                  >
                    {unreadVisitorsCount} New
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-sm text-slate-500">Filtered Submissions</p>
          <p className="text-3xl font-semibold text-slate-800 mt-2">
            {total}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-sm text-slate-500">Current Page</p>
          <p className="text-3xl font-semibold text-slate-800 mt-2">
            {page}{" "}
            <span className="text-base text-slate-400">
              / {totalPages}
            </span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-sm text-slate-500">
            {activeTab === "assessment"
              ? "Assessment Type"
              : activeTab === "website"
                ? "Website Form Types"
                : "Submission Sources"}
          </p>
          <p className="text-3xl font-semibold text-slate-800 mt-2">
            {activeTab === "assessment"
              ? "01"
              : activeTab === "website"
                ? FORM_TYPES.length
                : "02"}
          </p>
        </div>
      </div>

      {/* Search and filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4">
        <div
          className={`grid grid-cols-1 ${activeTab === "website"
            ? "md:grid-cols-3"
            : "md:grid-cols-2"
            } gap-3`}
        >
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

            <input
              type="search"
              value={search}
              onChange={(e) =>
                handleFilterChange(setSearch, e.target.value)
              }
              placeholder={
                activeTab === "assessment"
                  ? "Search name, email, company, mobile, Visitor ID..."
                  : "Search name, email, company, Visitor ID..."
              }
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#E25238]"
            />
          </div>

          {activeTab === "website" && (
            <div className="relative">
              <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />

              <select
                value={formType}
                onChange={(e) =>
                  handleFilterChange(setFormType, e.target.value)
                }
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#E25238] bg-white"
              >
                <option value="">All Form Types</option>
                {FORM_TYPES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <select
            value={status}
            onChange={(e) =>
              handleFilterChange(setStatus, e.target.value)
            }
            className="w-full h-11 px-4 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#E25238] bg-white"
          >
            <option value="">All Statuses</option>
            {STATUSES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm flex items-start justify-between gap-3">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Submissions table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="font-semibold text-slate-800">{tabTitle}</h3>
            <p className="text-xs text-slate-500 mt-1">
              View and manage submitted information.
            </p>
          </div>

          <span className="text-xs text-slate-500">
            {total} result(s)
          </span>
        </div>

        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center text-slate-500">
            <Loader2 className="w-8 h-8 animate-spin text-[#E25238] mb-3" />
            <p className="text-sm">Loading submissions...</p>
          </div>
        ) : submissions.length === 0 ? (
          <div className="py-16 flex flex-col items-center justify-center text-center px-4">
            <Inbox className="w-10 h-10 text-slate-300 mb-3" />
            <h3 className="font-semibold text-slate-700">
              No submissions found
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              {emptyMessage}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1020px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-4 font-semibold">Submitted By</th>
                    <th className="px-5 py-4 font-semibold">Submission Type</th>
                    <th className="px-5 py-4 font-semibold">
                      Company Name / Institution Name
                    </th>
                    <th className="px-5 py-4 font-semibold">Date</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold">Activity</th>
                    <th className="px-5 py-4 font-semibold text-right">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {submissions.map((item) => {
                    const isAssessment =
                      item.submissionType === "assessment";
                    const isVisitorRow =
                      item.submissionType === "visitor";
                    const isStandaloneForm =
                      isAssessment || item.formType === "contact-us";
                    const rowKey = `${item.submissionType}-${item._id}`;
                    const isExpanded =
                      !isStandaloneForm && Boolean(expandedRowKeys[rowKey]);
                    const downloadsCount = item.activitySummary?.downloads ?? 0;
                    const articleReadsCount = item.activitySummary?.articleReads ?? 0;
                    const adClicksCount = item.activitySummary?.adClicks ?? 0;

                    return (
                      <React.Fragment key={rowKey}>
                        <tr
                          className="hover:bg-slate-50/70 transition"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              {!isStandaloneForm ? (
                                <button
                                  type="button"
                                  onClick={() => toggleRowExpanded(rowKey, item)}
                                  aria-expanded={isExpanded}
                                  title={isExpanded ? "Collapse activity history" : "Expand activity history"}
                                  className="w-6 h-6 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center shrink-0 transition"
                                >
                                  {isExpanded ? (
                                    <ChevronDown className="w-4 h-4" />
                                  ) : (
                                    <ChevronRight className="w-4 h-4" />
                                  )}
                                </button>
                              ) : (
                                <span className="w-6 h-6 shrink-0" />
                              )}

                              {(!item.isRead || item.hasUnreadActivity) && (
                                <span
                                  className={`w-2 h-2 rounded-full shrink-0 ${
                                    item.hasUnreadActivity
                                      ? "bg-amber-500 animate-pulse"
                                      : "bg-[#E25238]"
                                  }`}
                                  title={item.hasUnreadActivity ? "New tracking activity" : "Unread"}
                                />
                              )}

                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="text-sm font-semibold text-slate-800">
                                    {getDisplayName(item)}
                                  </p>
                                  {item.hasUnreadActivity && (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                                      Updated
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-slate-500 mt-1">
                                  {getEmail(item)}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${isAssessment
                                ? "bg-[#E25238]/10 text-[#C7432B]"
                                : "bg-slate-100 text-slate-700"
                                }`}
                            >
                              {isAssessment ? (
                                <ClipboardCheck className="w-3.5 h-3.5" />
                              ) : (
                                <Globe className="w-3.5 h-3.5" />
                              )}
                              {isAssessment
                                ? "Self-Assessment"
                                : isVisitorRow
                                  ? `Visitor · ${item.visitorId || ""}`
                                  : getFormLabel(item.formType)}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-sm text-slate-600">
                            {getCompany(item)}
                          </td>

                          <td className="px-5 py-4 text-xs text-slate-500 whitespace-nowrap">
                            {formatDate(item.createdAt)}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex px-2.5 py-1 rounded-full border text-xs font-semibold capitalize ${getStatusStyle(
                                item.status,
                              )}`}
                            >
                              {item.status || "new"}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            {isStandaloneForm ? (
                              <div className="flex flex-wrap items-center gap-1.5">
                                {(item.enquiryId || item.assessmentId) ? (
                                  <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                                    {item.enquiryId || item.assessmentId}
                                  </span>
                                ) : (
                                  <span className="text-xs text-slate-400">—</span>
                                )}
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => toggleRowExpanded(rowKey, item)}
                                title="View visitor activity timeline"
                                className="inline-flex flex-wrap items-center gap-1.5 text-left focus:outline-none"
                              >
                                <span className="inline-flex items-center gap-1 rounded-md border border-blue-200/80 bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                                  <Download className="w-3 h-3" />
                                  {downloadsCount}
                                </span>
                                {articleReadsCount > 0 && (
                                  <span className="inline-flex items-center gap-1 rounded-md border border-teal-200/80 bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-700">
                                    <BookOpen className="w-3 h-3" />
                                    {articleReadsCount}
                                  </span>
                                )}
                                <span className="inline-flex items-center gap-1 rounded-md border border-purple-200/80 bg-purple-50 px-2 py-0.5 text-xs font-semibold text-purple-700">
                                  <ExternalLink className="w-3 h-3" />
                                  {adClicksCount}
                                </span>
                                {item.hasUnreadActivity && (
                                  <span className="inline-flex items-center rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                                    +{Math.max(1, item.unreadActivityCount || 0)} New
                                  </span>
                                )}
                              </button>
                            )}
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => openSubmission(item)}
                                title="View details"
                                className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 flex items-center justify-center"
                              >
                                <Eye className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() => deleteSubmission(item)}
                                disabled={actionLoading}
                                title="Delete submission"
                                className="w-9 h-9 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center disabled:opacity-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr className="bg-slate-50/40">
                            <td colSpan={7} className="px-6 pb-4 pt-1">
                              <VisitorActivityPanel
                                visitorId={item.visitorId}
                                activities={item.activities || []}
                                onChangeActivityStatus={updateActivityStatus}
                              />
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between">
              <p className="text-xs text-slate-500">
                Page {page} of {totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((previous) => previous - 1)}
                  className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center disabled:opacity-40 hover:bg-slate-50"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((previous) => previous + 1)}
                  className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center disabled:opacity-40 hover:bg-slate-50"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Submission details modal */}
      {(selectedSubmission || detailLoading) && (
        <div
          className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedSubmission(null);
            }
          }}
        >
          <div className="bg-white w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl shadow-2xl flex flex-col">
            <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-800">
                  Submission Details
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {isAssessmentDetail
                    ? "Manufacturer self-assessment response"
                    : "Complete website form response"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSubmission(null)}
                className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>

            {detailLoading ? (
              <div className="py-16 flex justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-[#E25238]" />
              </div>
            ) : selectedSubmission ? (
              <>
                <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
                  {/* Submission header */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <span className="text-xs text-slate-500">
                        Submission Category
                      </span>
                      <h4 className="text-lg font-semibold text-slate-800 mt-1">
                        {isAssessmentDetail
                          ? "Manufacturer Self-Assessment"
                          : getFormLabel(selectedSubmission.formType)}
                      </h4>
                    </div>

                    <span
                      className={`inline-flex w-fit px-3 py-1.5 rounded-full border text-xs font-semibold capitalize ${getStatusStyle(
                        selectedSubmission.status,
                      )}`}
                    >
                      {selectedSubmission.status || "new"}
                    </span>
                  </div>

                  {/* Submission metadata */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-4 rounded-xl bg-slate-50">
                      <div className="flex items-center gap-2 text-slate-400 mb-2">
                        <CalendarDays className="w-4 h-4" />
                        <span className="text-xs font-semibold">
                          Submitted On
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-700">
                        {formatDate(selectedSubmission.createdAt)}
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50">
                      <div className="flex items-center gap-2 text-slate-400 mb-2">
                        <FileText className="w-4 h-4" />
                        <span className="text-xs font-semibold">
                          {isAssessmentDetail ? "Submission ID" : "Source Page"}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-700 break-all">
                        {isAssessmentDetail
                          ? selectedSubmission._id
                          : selectedSubmission.sourcePage || "—"}
                      </p>
                    </div>
                  </div>

                  {/* Visitor Activity History inside Modal */}
                  {!isAssessmentDetail &&
                    selectedSubmission.formType !== "contact-us" && (
                      <VisitorActivityPanel
                        visitorId={selectedSubmission.visitorId}
                        activities={selectedSubmission.activities || []}
                        onChangeActivityStatus={updateActivityStatus}
                      />
                    )}

                  {isAssessmentDetail ? (
                    <>
                      {/* Participant information */}
                      <section>
                        <div className="flex items-center gap-2 mb-3">
                          <UserRound className="w-4 h-4 text-[#E25238]" />
                          <h4 className="font-semibold text-slate-800">
                            Participant Information
                          </h4>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {[
                            {
                              label: "Full Name",
                              value: participant.name,
                            },
                            {
                              label: "Function / Department",
                              value: participant.function,
                            },
                            {
                              label: "Company",
                              value: participant.company,
                            },
                            {
                              label: "Email Address",
                              value: participant.email,
                            },
                            {
                              label: "Country Code",
                              value: participant.countryCode,
                            },
                            {
                              label: "Mobile Number",
                              value: participant.mobile,
                            },
                            {
                              label: "Website",
                              value: participant.website,
                            },
                          ].map((field) => (
                            <div
                              key={field.label}
                              className="p-3.5 rounded-xl border border-slate-200 min-w-0"
                            >
                              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                                {field.label}
                              </p>
                              <p className="text-sm text-slate-700 font-medium break-words">
                                {formatValue(field.value)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </section>

                      {/* Assessment responses */}
                      <section>
                        <div className="flex items-center gap-2 mb-3">
                          <ClipboardCheck className="w-4 h-4 text-[#E25238]" />
                          <h4 className="font-semibold text-slate-800">
                            Assessment Responses
                          </h4>
                          <span className="ml-auto text-xs text-slate-500">
                            {assessmentResponses.length} responses
                          </span>
                        </div>

                        {assessmentResponses.length === 0 ? (
                          <div className="p-5 rounded-xl bg-slate-50 text-sm text-slate-500 text-center">
                            No assessment responses available.
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {assessmentResponses.map((response, index) => (
                              <div
                                key={`${response.sectionId || response.sectionNumber || index}`}
                                className="border border-slate-200 rounded-xl p-4"
                              >
                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                                  <div>
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E25238]">
                                      Section{" "}
                                      {response.sectionNumber || index + 1}
                                    </p>
                                    <h5 className="font-semibold text-slate-800 mt-1">
                                      {response.sectionTitle ||
                                        `Assessment Section ${index + 1}`}
                                    </h5>
                                  </div>

                                  <span className="inline-flex w-fit items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-50 border border-green-100 text-green-700 text-xs font-semibold">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Answer Submitted
                                  </span>
                                </div>

                                <div className="mt-3">
                                  <p className="text-xs font-semibold text-slate-500 mb-1">
                                    Question
                                  </p>
                                  <p className="text-sm text-slate-700 leading-relaxed">
                                    {response.question || "—"}
                                  </p>
                                </div>

                                <div className="mt-3 p-3 rounded-lg bg-[#E25238]/5 border border-[#E25238]/10">
                                  <p className="text-xs font-semibold text-[#C7432B] mb-1">
                                    Selected Answer
                                  </p>
                                  <p className="text-sm font-semibold text-slate-800">
                                    {formatValue(response.selectedOption)}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </section>

                      {/* Source video */}
                      <section>
                        <div className="flex items-center gap-2 mb-3">
                          <Video className="w-4 h-4 text-[#E25238]" />
                          <h4 className="font-semibold text-slate-800">
                            Source Video
                          </h4>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="p-3.5 rounded-xl border border-slate-200">
                            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                              Video Title
                            </p>
                            <p className="text-sm font-semibold text-slate-700">
                              {sourceVideo.videoTitle || "—"}
                            </p>
                          </div>

                          <div className="p-3.5 rounded-xl border border-slate-200">
                            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                              Video ID
                            </p>
                            <p className="text-sm font-medium text-slate-700 break-all">
                              {sourceVideo.videoId || "—"}
                            </p>
                          </div>
                        </div>
                      </section>
                    </>
                  ) : (
                    /* Existing website form details */
                    <section>
                      <h4 className="font-semibold text-slate-800 mb-3">
                        Submitted Information
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {Object.entries(websiteData).map(([key, value]) => (
                          <div
                            key={key}
                            className="p-3.5 rounded-xl border border-slate-200 min-w-0"
                          >
                            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                              {getFieldLabel(key)}
                            </p>

                            <p className="text-sm text-slate-700 font-medium break-words whitespace-pre-wrap">
                              {formatValue(value)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </div>

                {/* Modal footer */}
                <div className="p-4 sm:px-6 border-t border-slate-100 bg-slate-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => deleteSubmission(selectedSubmission)}
                    disabled={actionLoading}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>

                  <div className="flex flex-wrap gap-2">
                    {STATUSES.map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        disabled={
                          actionLoading ||
                          selectedSubmission.status === item.value
                        }
                        onClick={() =>
                          updateStatus(selectedSubmission, item.value)
                        }
                        className={`px-3 py-2 rounded-xl text-xs font-semibold border transition disabled:opacity-40 ${selectedSubmission.status === item.value
                          ? "bg-slate-200 text-slate-500 border-slate-200"
                          : "bg-white text-slate-700 border-slate-200 hover:border-[#E25238] hover:text-[#E25238]"
                          }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}