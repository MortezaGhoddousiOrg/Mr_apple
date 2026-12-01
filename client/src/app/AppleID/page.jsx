"use client";

import { useState } from "react";
import styles from "./page.module.css";

const empty = { firstName:"", lastName:"", birthDate:"", email:"", phone:"", country:"" };
export default function AppleIDRegistration() {
  const [form,setForm] = useState(empty);
  const [submitted,setSubmitted] = useState(false);
  const [copied,setCopied] = useState(false);
  const change = e => { setForm(v=>({...v,[e.target.name]:e.target.value})); setSubmitted(false); };
  const submit = e => { e.preventDefault(); setSubmitted(true); };
  const copy = async () => {
    const text = `First name: ${form.firstName}\nLast name: ${form.lastName}\nDate of birth: ${form.birthDate}\nEmail: ${form.email}\nPhone: ${form.phone}\nCountry/Region: ${form.country}`;
    try { await navigator.clipboard.writeText(text); setCopied(true); } catch { setCopied(false); }
  };
  return <main className={styles.page} dir="rtl">
    <section className={styles.card}>
      <span className={styles.eyebrow}>MR APPLE · APPLE ACCOUNT</span>
      <h1>فرم آماده‌سازی ساخت Apple ID</h1>
      <p className={styles.intro}>اطلاعات متقاضی را وارد کنید تا برای تکمیل ثبت‌نام اپل آماده باشد. ساخت حساب و تعیین رمز عبور باید توسط خود مشتری در وب‌سایت رسمی اپل انجام شود.</p>
      <form onSubmit={submit} className={styles.form}>
        <label>نام<input name="firstName" value={form.firstName} onChange={change} required autoComplete="given-name"/></label>
        <label>نام خانوادگی<input name="lastName" value={form.lastName} onChange={change} required autoComplete="family-name"/></label>
        <label>تاریخ تولد<input name="birthDate" type="date" value={form.birthDate} onChange={change} required/></label>
        <label>ایمیل مورد استفاده<input name="email" type="email" value={form.email} onChange={change} required autoComplete="email"/></label>
        <label>شماره تماس<input name="phone" type="tel" value={form.phone} onChange={change} required autoComplete="tel"/></label>
        <label>کشور / منطقه<input name="country" value={form.country} onChange={change} required placeholder="مثلاً Greece"/></label>
        <button type="submit">بررسی و آماده‌سازی اطلاعات</button>
      </form>
      {submitted && <div className={styles.result}>
        <h2>اطلاعات متقاضی آماده است</h2>
        <dl>{Object.entries({نام:form.firstName, "نام خانوادگی":form.lastName,"تاریخ تولد":form.birthDate,ایمیل:form.email,"شماره تماس":form.phone,"کشور / منطقه":form.country}).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <button type="button" className={styles.secondary} onClick={copy}>{copied ? "اطلاعات کپی شد" : "کپی اطلاعات"}</button>
        <a href="https://account.apple.com/account" target="_blank" rel="noopener noreferrer">ادامه ثبت‌نام در وب‌سایت رسمی Apple</a>
      </div>}
      <p className={styles.privacy}>برای حفظ امنیت مشتری، رمز عبور، کد تأیید دومرحله‌ای یا اطلاعات پرداخت را در این فرم دریافت یا ذخیره نکنید.</p>
    </section>
  </main>;
}
