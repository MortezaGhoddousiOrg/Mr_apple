"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/app/config";
import { useNotification } from "@/app/Context/NotificationContext";

const STATUS_CONFIG = {
  new: {
    label: "جدید",
    color: "bg-yellow-50 text-yellow-700 border-yellow-200",
  },
  contacted: {
    label: "تماس گرفته شد",
    color: "bg-blue-50 text-blue-700 border-blue-200",
  },
  completed: {
    label: "ساخته شد",
    color: "bg-green-50 text-green-700 border-green-200",
  },
  cancelled: {
    label: "لغو شده",
    color: "bg-red-50 text-red-700 border-red-200",
  },
};

const STATUS_OPTIONS = Object.entries(STATUS_CONFIG).map(([value, cfg]) => ({
  value,
  label: cfg.label,
}));

const formatDateTime = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("fa-IR", { dateStyle: "short", timeStyle: "short" });
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || {
    label: status,
    color: "bg-gray-50 text-gray-700 border-gray-200",
  };
  return (
    <span
      className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium border ${cfg.color}`}
    >
      {cfg.label}
    </span>
  );
}

export default function AppleIDRequests() {
  const { setNotif } = useNotification();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [selected, setSelected] = useState(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const notify = (message, type = "success") =>
    setNotif({ id: Date.now(), message, type });

  const fetchRequests = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/api/appleid/requests/");
      setRequests(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(
        "دریافت درخواست‌ها ناموفق بود. اتصال به سرور و سطح دسترسی مدیر را بررسی کنید.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const counts = useMemo(() => {
    const result = { all: requests.length };
    for (const r of requests) result[r.status] = (result[r.status] || 0) + 1;
    return result;
  }, [requests]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (!q) return true;
      return [r.first_name, r.last_name, r.phone, r.email, r.country]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [requests, statusFilter, search]);

  const patchRequest = async (id, payload) => {
    const res = await api.patch(`/api/appleid/requests/${id}/`, payload);
    setRequests((list) => list.map((r) => (r.id === id ? res.data : r)));
    return res.data;
  };

  const handleStatusChange = async (req, status) => {
    try {
      await patchRequest(req.id, { status });
      notify("وضعیت درخواست به‌روزرسانی شد");
    } catch {
      notify("تغییر وضعیت ناموفق بود", "error");
    }
  };

  const openDetails = (req) => {
    setSelected(req);
    setNoteDraft(req.admin_note || "");
  };

  const handleSaveNote = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const updated = await patchRequest(selected.id, {
        admin_note: noteDraft,
      });
      setSelected(updated);
      notify("یادداشت ذخیره شد");
    } catch {
      notify("ذخیره یادداشت ناموفق بود", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/api/appleid/requests/${toDelete.id}/`);
      setRequests((list) => list.filter((r) => r.id !== toDelete.id));
      if (selected?.id === toDelete.id) setSelected(null);
      setToDelete(null);
      notify("درخواست حذف شد");
    } catch {
      notify("حذف درخواست ناموفق بود", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            درخواست‌های ساخت اپل آیدی
          </h1>
          <p className="text-gray-500 mt-2">
            اطلاعاتی که مشتریان در فرم «ساخت اپل آیدی» سایت ثبت کرده‌اند
          </p>
        </div>
        <button
          onClick={fetchRequests}
          disabled={loading}
          className="self-start sm:self-auto px-4 py-2 rounded-xl border bg-white text-sm hover:bg-gray-50 disabled:opacity-50"
        >
          بروزرسانی
        </button>
      </header>

      <div className="flex flex-wrap gap-2">
        {[{ value: "all", label: "همه" }, ...STATUS_OPTIONS].map((opt) => (
          <button
            key={opt.value}
            onClick={() => setStatusFilter(opt.value)}
            className={`px-4 py-2 rounded-xl text-sm border transition ${
              statusFilter === opt.value
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            {opt.label}{" "}
            <span className="opacity-70">
              ({(counts[opt.value] || 0).toLocaleString("fa-IR")})
            </span>
          </button>
        ))}
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="جستجو بر اساس نام، شماره تماس، ایمیل یا کشور..."
        className="w-full border rounded-xl bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-200"
      />

      {error && (
        <div role="alert" className="rounded-xl bg-red-50 text-red-700 p-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-gray-500">
          در حال دریافت درخواست‌ها...
        </div>
      ) : visible.length === 0 ? (
        <div className="bg-white rounded-2xl border p-12 text-center text-gray-500">
          {requests.length === 0
            ? "هنوز درخواستی ثبت نشده است."
            : "درخواستی با این فیلتر پیدا نشد."}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="p-4">نام و نام خانوادگی</th>
                  <th className="p-4">شماره تماس</th>
                  <th className="p-4">ایمیل</th>
                  <th className="p-4">کشور / منطقه</th>
                  <th className="p-4">تاریخ ثبت</th>
                  <th className="p-4">وضعیت</th>
                  <th className="p-4">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((req) => (
                  <tr key={req.id} className="border-t align-middle">
                    <td className="p-4 font-medium whitespace-nowrap">
                      {req.first_name} {req.last_name}
                    </td>
                    <td className="p-4 whitespace-nowrap" dir="ltr">
                      <a
                        href={`tel:${req.phone}`}
                        className="text-blue-600 hover:underline"
                      >
                        {req.phone}
                      </a>
                    </td>
                    <td className="p-4" dir="ltr">
                      {req.email}
                    </td>
                    <td className="p-4">{req.country}</td>
                    <td className="p-4 whitespace-nowrap text-gray-500">
                      {formatDateTime(req.created_at)}
                    </td>
                    <td className="p-4">
                      <select
                        value={req.status}
                        onChange={(e) =>
                          handleStatusChange(req, e.target.value)
                        }
                        className="border rounded-lg bg-white px-2 py-1.5 text-xs"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-3 whitespace-nowrap">
                        <button
                          onClick={() => openDetails(req)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          جزئیات
                        </button>
                        <button
                          onClick={() => setToDelete(req)}
                          className="text-red-500 hover:text-red-700"
                        >
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">
                  {selected.first_name} {selected.last_name}
                </h3>
                <div className="mt-2">
                  <StatusBadge status={selected.status} />
                </div>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
                aria-label="بستن"
              >
                ×
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              {[
                ["نام", selected.first_name],
                ["نام خانوادگی", selected.last_name],
                ["تاریخ تولد", selected.birth_date, true],
                ["ایمیل", selected.email, true],
                ["شماره تماس", selected.phone, true],
                ["کشور / منطقه", selected.country],
                ["تاریخ ثبت", formatDateTime(selected.created_at)],
                ["آخرین تغییر", formatDateTime(selected.updated_at)],
              ].map(([label, value, ltr]) => (
                <div key={label} className="bg-gray-50 rounded-xl p-3">
                  <dt className="text-xs text-gray-500">{label}</dt>
                  <dd
                    className="mt-1 text-gray-900 break-all"
                    dir={ltr ? "ltr" : undefined}
                    style={ltr ? { textAlign: "right" } : undefined}
                  >
                    {value || "—"}
                  </dd>
                </div>
              ))}
            </dl>

            <label className="block mt-5 text-sm font-medium text-gray-700">
              یادداشت داخلی
              <textarea
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                rows={4}
                maxLength={2000}
                placeholder="مثلاً: ساعت ۱۰ تماس گرفته شد، اپل آیدی ساخته شد..."
                className="mt-2 w-full border rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-200"
              />
            </label>

            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setSelected(null)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 py-2.5 rounded-xl font-medium transition"
              >
                بستن
              </button>
              <button
                onClick={handleSaveNote}
                disabled={saving || noteDraft === (selected.admin_note || "")}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl font-medium transition disabled:opacity-50"
              >
                {saving ? "در حال ذخیره..." : "ذخیره یادداشت"}
              </button>
            </div>
          </div>
        </div>
      )}

      {toDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 text-center">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              حذف درخواست
            </h3>
            <p className="text-gray-500 mb-6">
              درخواست «{toDelete.first_name} {toDelete.last_name}» برای همیشه
              حذف می‌شود. ادامه می‌دهید؟
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setToDelete(null)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 py-2.5 rounded-xl font-medium transition"
              >
                انصراف
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2.5 rounded-xl font-medium transition disabled:opacity-50"
              >
                {deleting ? "در حال حذف..." : "حذف"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
