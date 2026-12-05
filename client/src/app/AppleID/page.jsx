"use client";

import { useState } from "react";
import { api } from "@/app/config";
import styles from "./page.module.css";

const empty = {
  firstName: "",
  lastName: "",
  birthDate: "",
  email: "",
  phone: "",
  country: "",
};

const FIELD_LABELS = {
  first_name: "نام",
  last_name: "نام خانوادگی",
  birth_date: "تاریخ تولد",
  email: "ایمیل",
  phone: "شماره تماس",
  country: "کشور / منطقه",
};

function getErrorMessage(err) {
  if (err?.response?.status === 429) {
    return "تعداد درخواست‌های شما زیاد بوده است. لطفاً کمی بعد دوباره تلاش کنید.";
  }

  const data = err?.response?.data;
  if (data && typeof data === "object") {
    const [field, messages] = Object.entries(data)[0] || [];
    const first = Array.isArray(messages) ? messages[0] : messages;
    if (field && first) {
      return `${FIELD_LABELS[field] || field}: ${first}`;
    }
  }

  return "ثبت اطلاعات با مشکل مواجه شد. لطفاً دوباره تلاش کنید.";
}

export default function AppleIDRegistration() {
  const [form, setForm] = useState(empty);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const change = (e) => {
    setForm((v) => ({ ...v, [e.target.name]: e.target.value }));
    setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setError("");

    try {
      await api.post("/api/appleid/requests/", {
        first_name: form.firstName,
        last_name: form.lastName,
        birth_date: form.birthDate,
        email: form.email,
        phone: form.phone,
        country: form.country,
      });
      setSubmitted(true);
      setForm(empty);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <main className={styles.page} dir="rtl">
        <section className={styles.card}>
          <div className={styles.success} role="status">
            <span className={styles.successIcon} aria-hidden="true">
              ✓
            </span>
            <h1>اطلاعات شما ثبت شد</h1>
            <p>
              اطلاعات شما با موفقیت دریافت شد. پس از ساخت اپل آیدی، همکاران ما
              با شما تماس خواهند گرفت.
            </p>
            <p className={styles.thanks}>از اعتماد شما سپاسگزاریم.</p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.page} dir="rtl">
      <section className={styles.card}>
        <span className={styles.eyebrow}>MR APPLE · APPLE ACCOUNT</span>
        <h1>فرم درخواست ساخت Apple ID</h1>
        <p className={styles.intro}>
          اطلاعات زیر را وارد کنید. پس از ثبت، همکاران ما اپل آیدی شما را می‌سازند
          و پس از اتمام کار با شما تماس می‌گیرند.
        </p>
        <form onSubmit={submit} className={styles.form}>
          <label>
            نام
            <input
              name="firstName"
              value={form.firstName}
              onChange={change}
              required
              autoComplete="given-name"
            />
          </label>
          <label>
            نام خانوادگی
            <input
              name="lastName"
              value={form.lastName}
              onChange={change}
              required
              autoComplete="family-name"
            />
          </label>
          <label>
            تاریخ تولد
            <input
              name="birthDate"
              type="date"
              value={form.birthDate}
              onChange={change}
              required
            />
          </label>
          <label>
            ایمیل مورد استفاده
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={change}
              required
              autoComplete="email"
            />
          </label>
          <label>
            شماره تماس
            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={change}
              required
              autoComplete="tel"
            />
          </label>
          <label>
            کشور / منطقه
            <input
              name="country"
              value={form.country}
              onChange={change}
              required
              placeholder="مثلاً Greece"
            />
          </label>

          {error && (
            <div className={styles.error} role="alert">
              {error}
            </div>
          )}

          <button type="submit" disabled={submitting}>
            {submitting ? "در حال ثبت..." : "ثبت درخواست"}
          </button>
        </form>
        <p className={styles.privacy}>
          برای حفظ امنیت شما، رمز عبور، کد تأیید دومرحله‌ای یا اطلاعات پرداخت را
          در این فرم وارد نکنید.
        </p>
      </section>
    </main>
  );
}
