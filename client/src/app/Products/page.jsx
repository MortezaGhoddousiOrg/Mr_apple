"use client";

import style from "@/app/Products/page.module.css";
import { useState, useEffect, useMemo } from "react";
import Service from "../Components/Service/Service";
import { useRouter } from "next/navigation";
import { api } from "../config";
import { MEDIA_URL } from "../config";

import Image from "next/image";

export default function Products({ setNotif }) {
  const [product, setProduct] = useState([]);
  const [childCategories, setChildCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sort, setSort] = useState("default");
  const [warrantyOnly, setWarrantyOnly] = useState(false);

  useEffect(() => {
    const axioshome = async () => {
      try {
        const [productResponse, categoryResponse] = await Promise.all([
          api.get("/api/catalog/product/"),
          api.get("/api/category/child/"),
        ]);
        setProduct(productResponse.data || []);
        setChildCategories(categoryResponse.data || []);
      } catch (err) {
        console.log(err);
      }
    };

    axioshome();
  }, []);

  const router = useRouter();

  const categories = Object.values(
    product.reduce((acc, item) => {
      const parent = item.category?.parent;

      if (!parent) return acc;

      if (!acc[parent.id]) {
        acc[parent.id] = {
          id: parent.id,
          title: parent.title,
          products: [],
        };
      }

      acc[parent.id].products.push(item);

      return acc;
    }, {}),
  );

  const visibleProducts = useMemo(() => {
    let list = product.filter((item) => item.status === "active");
    if (selectedCategory !== "all") {
      list = list.filter((item) => String(item.category?.id) === String(selectedCategory));
    }
    if (search.trim()) {
      const term = search.trim().toLocaleLowerCase("fa");
      list = list.filter((item) =>
        [item.name, item.descriptions, item.product_code, item.category?.title, item.category?.parent?.title]
          .filter(Boolean).some((value) => String(value).toLocaleLowerCase("fa").includes(term))
      );
    }
    if (warrantyOnly) {
      list = list.filter((item) => item.variants?.some((variant) => Number(variant.warranty_months) > 0));
    }
    if (sort === "cheap") list.sort((a, b) => Number(a.sell_price || 0) - Number(b.sell_price || 0));
    if (sort === "expensive") list.sort((a, b) => Number(b.sell_price || 0) - Number(a.sell_price || 0));
    return list;
  }, [product, search, selectedCategory, sort, warrantyOnly]);

  const visibleCategories = categories.map((category) => ({
    ...category,
    products: visibleProducts.filter((item) => item.category?.parent?.id === category.id),
  })).filter((category) => category.products.length);

  return (
    <div className={style.productBody}>
      <section className={style.heroProducts}>
        <div className={style.heroContent}>
          <h1 className={style.heroTitle}>محصولات </h1>
          <p className={style.heroDescription}>
            مستر اپل دنیایی از جدیدترین و خاص‌ترین محصولات اپل را یکجا برای شما
            فراهم کرده است؛ از آیفون‌های پرچمدار تا اکسسوری‌های حرفه‌ای. تنوع
            بالا، انتخاب راحت، تجربه‌ای متفاوت.
          </p>

          <div className={style.heroFeatures}>
            <div className={style.heroFeatureItem}>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>طراحی نوآورانه و مدرن</span>
            </div>

            <div className={style.heroFeatureItem}>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>عملکرد بی‌نظیر و سریع</span>
            </div>

            <div className={style.heroFeatureItem}>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>کیفیت ساخت سطح بالا</span>
            </div>
          </div>
        </div>

        <div className={style.heroImageContainer}>
          <Image
            src="/image-product/highlights_design_startframe__dvaw74n1gkq6_medium_2x.jpg"
            alt="Product Hero Image"
            fill
            className={style.heroImage}
          />
        </div>
      </section>

      {product.length === 0 ? (
        <div className={style.box}>
          <h2 className={style.title}>هیچ دسته بندی برای محصولات وجود نداره</h2>
          <p className={style.description}>
            متأسفانه هیچ محصولی برای نمایش وجود ندارد. لطفاً کمی بعد دوباره تلاش
            کنید یا فیلترهای جستجو را تغییر دهید.
          </p>
        </div>
      ) : (
        <>
        <div className={style.catalogTools}>
          <input aria-label="جستجوی محصولات" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="جستجو بر اساس نام، مدل یا توضیحات محصول..." />
          <select aria-label="مرتب‌سازی" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="default">مرتب‌سازی پیش‌فرض</option><option value="cheap">ارزان‌ترین</option><option value="expensive">گران‌ترین</option>
          </select>
          <label><input type="checkbox" checked={warrantyOnly} onChange={(e) => setWarrantyOnly(e.target.checked)} /> فقط محصولات دارای گارانتی</label>
        </div>
        <section className={style.categoryNavigation} aria-label="دسته‌بندی محصولات">
          <div className={style.categoryNavigationTrack}>
            <button
              type="button"
              className={`${style.categoryTile} ${selectedCategory === "all" ? style.selectedCategoryTile : ""}`}
              onClick={() => setSelectedCategory("all")}
            >
              <span className={style.categoryTileImage}>⌘</span>
              <span>همه محصولات</span>
            </button>
            {childCategories.map((category) => (
              <button
                type="button"
                key={category.id}
                className={`${style.categoryTile} ${String(selectedCategory) === String(category.id) ? style.selectedCategoryTile : ""}`}
                onClick={() => setSelectedCategory(String(category.id))}
              >
                <span className={style.categoryTileImage}>
                  {category.image ? (
                    <img src={`${MEDIA_URL}${category.image}`} alt="" />
                  ) : (
                    <span></span>
                  )}
                </span>
                <span>{category.title}</span>
              </button>
            ))}
          </div>
        </section>
        {visibleProducts.length === 0 ? <div className={style.box}><h2 className={style.title}>محصولی پیدا نشد</h2><p className={style.description}>عبارت جستجو یا فیلترها را تغییر دهید.</p></div> : <div className="ref">
          {visibleCategories.map((category) => (
            <Service
              key={category.id}
              title={category.title}
              button="بیشتر"
              setNotif={setNotif}
              onMoreClick={() => router.push(`/Category/${category.title}`)}
              data={category.products.map((item) => ({
                id: item.id,
                image: `${MEDIA_URL}${
                  item.images?.find((img) => img.is_main)?.image ||
                  item.images?.[0]?.image ||
                  ""
                }`,
                title: item.name,
                description: item.descriptions,
                price: item.sell_price,
                category: item.category,
                status: item.status,
                discount: item.discount,
              }))}
            />
          ))}
        </div>}
        </>
      )}
    </div>
  );
}
