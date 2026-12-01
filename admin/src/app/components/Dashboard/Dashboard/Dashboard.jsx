"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/app/config";

export default function Dashboard() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [period, setPeriod] = useState("month");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("admin")) { router.push("/"); return; }
    let mounted = true;
    (async () => {
      try {
        const [orderRes, userRes, productRes] = await Promise.all([
          api.get("/api/orders/admin/"),
          api.get("/api/accounts/user/"),
          api.get("/api/catalog/product/"),
        ]);
        if (!mounted) return;
        setOrders(Array.isArray(orderRes.data) ? orderRes.data : []);
        setUsers(Array.isArray(userRes.data) ? userRes.data : []);
        setProducts(Array.isArray(productRes.data) ? productRes.data : []);
      } catch (e) {
        if (mounted) setError("دریافت اطلاعات داشبورد ناموفق بود. اتصال API و سطح دسترسی مدیر را بررسی کنید.");
      } finally { if (mounted) setLoading(false); }
    })();
    return () => { mounted = false; };
  }, [router]);

  const summary = useMemo(() => {
    const now = new Date();
    const start = new Date(now);
    if (period === "day") start.setHours(0,0,0,0);
    else if (period === "week") start.setDate(now.getDate() - 7);
    else start.setMonth(now.getMonth() - 1);
    const current = orders.filter(o => {
      const d = new Date(o.created_at || o.createdAt || 0);
      return d >= start && d <= now;
    });
    const paid = current.filter(o => ["paid","success","completed","successful"].includes(String(o.payment_status || o.status || "").toLowerCase()));
    return { count: current.length, revenue: paid.reduce((sum,o) => sum + Number(o.total_amount || 0),0), paidCount: paid.length };
  }, [orders, period]);

  const money = n => new Intl.NumberFormat("fa-IR").format(n || 0) + " تومان";
  const exportReport = () => {
    const rows = [["Order","Date","Customer","Amount","Payment status"], ...orders.map(o => [
      o.order_number || o.id, o.created_at || "", [o.user?.firstname,o.user?.lastname].filter(Boolean).join(" "),
      o.total_amount || 0, o.payment_status || o.status || ""
    ])];
    const csv = "\\uFEFF" + rows.map(row => row.map(value => `"${String(value ?? "").replaceAll('"','""')}"`).join(",")).join("\\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a"); link.href = url; link.download = "mr-apple-orders-report.csv"; link.click(); URL.revokeObjectURL(url);
  };
  const recent = [...orders].sort((a,b) => new Date(b.created_at || b.createdAt || 0) - new Date(a.created_at || a.createdAt || 0)).slice(0,6);

  return <div className="space-y-6" dir="rtl">
    <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
      <div><h1 className="text-2xl md:text-3xl font-bold text-gray-900">داشبورد مدیریت</h1><p className="text-gray-500 mt-2">نمای کلی عملکرد فروشگاه بر اساس اطلاعات ثبت‌شده</p></div>
      <select value={period} onChange={e=>setPeriod(e.target.value)} className="border rounded-xl bg-white px-4 py-2"><option value="day">امروز</option><option value="week">۷ روز اخیر</option><option value="month">۳۰ روز اخیر</option></select>
    </header>
    {error && <div role="alert" className="rounded-xl bg-red-50 text-red-700 p-4">{error}</div>}
    {loading ? <div className="p-12 text-center text-gray-500">در حال دریافت آمار...</div> : <>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[["درآمد پرداخت‌شده",money(summary.revenue),"💳"],["سفارش‌های بازه",summary.count.toLocaleString("fa-IR"),"🛒"],["کاربران",users.length.toLocaleString("fa-IR"),"👥"],["محصولات",products.length.toLocaleString("fa-IR"),"📦"]].map(([label,value,icon])=><article key={label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5"><div className="flex justify-between"><span className="text-gray-500">{label}</span><span className="text-2xl">{icon}</span></div><p className="text-2xl font-bold text-gray-900 mt-4">{value}</p></article>)}
      </div>
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-5 flex justify-between items-center"><h2 className="font-bold text-lg">گزارش سفارش‌ها</h2><div className="flex gap-3"><button onClick={exportReport} className="text-sm text-emerald-700">خروجی CSV گزارش</button><button onClick={()=>router.push("/dashboard")} className="text-sm text-blue-600">مدیریت سفارش‌ها</button></div></div>
        {recent.length ? <div className="overflow-x-auto"><table className="w-full text-sm text-right"><thead className="bg-gray-50 text-gray-500"><tr><th className="p-4">شماره سفارش</th><th className="p-4">مشتری</th><th className="p-4">مبلغ</th><th className="p-4">وضعیت پرداخت</th></tr></thead><tbody>{recent.map(o=><tr key={o.id} className="border-t"><td className="p-4 font-medium">{o.order_number || `#${o.id}`}</td><td className="p-4">{[o.user?.firstname,o.user?.lastname].filter(Boolean).join(" ") || o.user?.phone || "—"}</td><td className="p-4">{money(o.total_amount)}</td><td className="p-4">{o.payment_status || o.status || "نامشخص"}</td></tr>)}</tbody></table></div> : <p className="p-8 text-center text-gray-500">هنوز سفارشی ثبت نشده است.</p>}
      </section>
      <div className="grid sm:grid-cols-3 gap-4"><div className="rounded-2xl bg-slate-900 text-white p-5"><p className="text-slate-300 text-sm">سفارش‌های پرداخت‌شده در بازه</p><p className="text-2xl font-bold mt-2">{summary.paidCount.toLocaleString("fa-IR")}</p></div><div className="rounded-2xl bg-white border p-5"><p className="text-gray-500 text-sm">میانگین مبلغ سفارش پرداخت‌شده</p><p className="text-xl font-bold mt-2">{money(summary.paidCount ? summary.revenue/summary.paidCount : 0)}</p></div><div className="rounded-2xl bg-white border p-5"><p className="text-gray-500 text-sm">موجودی کل محصولات (تعداد)</p><p className="text-xl font-bold mt-2">{products.reduce((n,p)=>n+Number(p.quantity||0),0).toLocaleString("fa-IR")}</p></div></div>
    </>}
  </div>;
}
