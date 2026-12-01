from decimal import Decimal
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone

from category.models import CategoryParent, CategoryChild
from catalog.models import Products, ProductVariant
from accounts.models import Users as CustomerProfile
from orders.models import Orders, OrderItems, Payments, Cart
from education.models import News, Tutorial


class Command(BaseCommand):
    help = "Create repeatable demo data for local Mr Apple development."

    def handle(self, *args, **options):
        User = get_user_model()
        self.stdout.write(self.style.NOTICE("Seeding Mr Apple demo data..."))

        category_data = {
            "آیفون": ["iPhone 18 Pro", "iPhone 18", "iPhone 17", "iPhone کارکرده"],
            "آیپد": ["iPad Pro", "iPad Air", "iPad mini"],
            "مک": ["MacBook Pro", "MacBook Air", "iMac"],
            "لوازم جانبی": ["قاب و محافظ", "شارژر و کابل", "هدفون"],
            "اپل واچ": ["Apple Watch Ultra", "Apple Watch Series"]
        }
        children = []
        for parent_title, child_titles in category_data.items():
            parent, _ = CategoryParent.objects.get_or_create(title=parent_title)
            for child_title in child_titles:
                child, _ = CategoryChild.objects.get_or_create(parent=parent, title=child_title)
                children.append(child)

        products_data = [
            ("IPH18P-256", "iPhone 18 Pro 256GB", 145000000, 159000000, 8, "iPhone 18 Pro"),
            ("IPH18P-512", "iPhone 18 Pro 512GB", 165000000, 179000000, 5, "iPhone 18 Pro"),
            ("IPH18-256", "iPhone 18 256GB", 112000000, 124000000, 12, "iPhone 18"),
            ("IPH17P-256", "iPhone 17 Pro 256GB", 125000000, 139000000, 7, "iPhone 17"),
            ("IPH17-128", "iPhone 17 128GB", 89000000, 99000000, 15, "iPhone 17"),
            ("IPADPRO-11", "iPad Pro 11-inch", 98000000, 109000000, 6, "iPad Pro"),
            ("IPADAIR-256", "iPad Air 256GB", 62000000, 69900000, 9, "iPad Air"),
            ("MBP-M4-14", "MacBook Pro M4 14-inch", 185000000, 199000000, 4, "MacBook Pro"),
            ("MBA-M3-13", "MacBook Air M3 13-inch", 98000000, 108000000, 8, "MacBook Air"),
            ("IMAC-M4", "iMac M4 24-inch", 132000000, 145000000, 3, "iMac"),
            ("CASE-IPH18", "Protective Case for iPhone 18", 1800000, 2500000, 30, "قاب و محافظ"),
            ("USB-C-20W", "Apple USB-C 20W Adapter", 1900000, 2600000, 40, "شارژر و کابل"),
            ("AIRPODS-PRO", "AirPods Pro", 11500000, 12900000, 16, "هدفون"),
            ("WATCH-ULTRA", "Apple Watch Ultra", 42000000, 46500000, 5, "Apple Watch Ultra"),
            ("WATCH-SER", "Apple Watch Series", 23500000, 26900000, 11, "Apple Watch Series"),
        ]
        product_objects = []
        for code, name, buy, sell, qty, child_title in products_data:
            child = CategoryChild.objects.filter(title=child_title).first()
            if child is None:
                raise RuntimeError(f"Demo category '{child_title}' could not be created")
            product, _ = Products.objects.update_or_create(
                product_code=code,
                defaults={
                    "name": name,
                    "buy_price": Decimal(buy),
                    "sell_price": Decimal(sell),
                    "discount": Decimal("5.00") if len(product_objects) % 4 == 0 else Decimal("0.00"),
                    "quantity": qty,
                    "descriptions": f"{name} - محصول نمونه برای تست جستجو، فیلتر، سبد خرید و سفارش.",
                    "more_description": "این اطلاعات صرفاً داده آزمایشی محیط توسعه است.",
                    "feature": {"storage": "256GB", "condition": "new", "demo": True},
                    "status": "active",
                    "category_id": child,
                },
            )
            product_objects.append(product)

            ProductVariant.objects.update_or_create(
                product=product,
                color="مشکی تیتانیومی" if len(product_objects) % 2 else "نقره‌ای",
                duration_months=12,
                condition="new",
                warranty="official",
                defaults={
                    "warranty_months": 12 if len(product_objects) % 3 else 0,
                    "price": sell,
                    "discount": Decimal("0.00"),
                    "quantity": max(qty, 1),
                    "is_active": True,
                },
            )
            ProductVariant.objects.update_or_create(
                product=product,
                color="آبی",
                duration_months=6,
                condition="used" if len(product_objects) % 3 == 0 else "new",
                warranty="store",
                defaults={
                    "warranty_months": 6,
                    "price": max(sell - 5000000, 1),
                    "discount": Decimal("3.00"),
                    "quantity": max(qty // 2, 1),
                    "is_active": True,
                },
            )

        demo_users = []
        for index in range(1, 9):
            phone = f"091200000{index:02d}"
            username = f"demo-customer-{index}"
            user, created = User.objects.get_or_create(
                phone=phone,
                defaults={
                    "username": username,
                    "firstname": ["علی", "مریم", "رضا", "سارا", "امیر", "نگار", "محمد", "نیلوفر"][index - 1],
                    "lastname": f"آزمایشی {index}",
                    "email": f"customer{index}@example.test",
                    "profile_completed": True,
                    "is_active": True,
                },
            )
            if created:
                user.set_password("DemoPass123!")
                user.save(update_fields=["password"])
            demo_users.append(user)
            CustomerProfile.objects.get_or_create(
                phone=phone,
                defaults={
                    "firstname": user.firstname or "کاربر",
                    "lastname": user.lastname or f"آزمایشی {index}",
                    "email": user.email,
                    "role": "customer",
                    "status": "active",
                    "postal_code": f"12345{index:05d}",
                    "address": "آدرس نمونه - فقط برای تست محلی",
                },
            )

        admin, created = User.objects.get_or_create(
            phone="09129999999",
            defaults={"username": "demo-admin", "firstname": "Demo", "lastname": "Admin", "is_staff": True, "is_active": True},
        )
        admin.username = "demo-admin"
        admin.is_staff = True
        admin.is_active = True
        if created or not admin.has_usable_password():
            admin.set_password("DemoAdmin123!")
        admin.save()

        statuses = ["pending", "paid", "processing", "completed", "cancelled"]
        for index in range(5):
            user = demo_users[index]
            order, _ = Orders.objects.get_or_create(
                user=user,
                total_amount=product_objects[index].sell_price * (index + 1),
                status=statuses[index],
                defaults={"product_status": "در حال بررسی" if index < 3 else "تکمیل شده"},
            )
            OrderItems.objects.get_or_create(
                order=order,
                product=product_objects[index],
                defaults={
                    "variant": product_objects[index].variants.first(),
                    "quantity": index + 1,
                    "price": int(product_objects[index].sell_price or 0),
                },
            )
            Payments.objects.get_or_create(
                order=order,
                defaults={
                    "gateway": "Demo Gateway",
                    "status": "success" if statuses[index] in ("paid", "processing", "completed") else "pending",
                    "ref_id": f"DEMO-REF-{order.id:06d}",
                    "paid_at": timezone.now() if statuses[index] in ("paid", "processing", "completed") else None,
                },
            )

        Cart.objects.get_or_create(
            user=demo_users[0],
            product=product_objects[5],
            variant=product_objects[5].variants.first(),
            defaults={"quantity": 1},
        )

        for index in range(1, 4):
            News.objects.get_or_create(
                title=f"خبر آزمایشی مستر اپل {index}",
                defaults={
                    "description": "این یک خبر نمونه برای بررسی بخش آموزش و اخبار در محیط توسعه است.",
                    "publish_date": timezone.localdate().isoformat(),
                    "type": "news",
                    "tags": ["demo", "apple", "local"],
                },
            )
            Tutorial.objects.get_or_create(
                title=f"آموزش آزمایشی آیفون {index}",
                defaults={
                    "description": "محتوای نمونه برای تست نمایش آموزش‌ها در سایت.",
                    "publish_date": timezone.localdate().isoformat(),
                    "type": "tutorial",
                    "tags": ["demo", "tutorial"],
                },
            )

        self.stdout.write(self.style.SUCCESS(
            f"Done: {CategoryParent.objects.count()} parent categories, "
            f"{CategoryChild.objects.count()} child categories, "
            f"{Products.objects.filter(product_code__in=[row[0] for row in products_data]).count()} demo products, "
            f"{ProductVariant.objects.count()} variants, {User.objects.count()} users, "
            f"{Orders.objects.count()} orders."
        ))
        self.stdout.write("Demo admin login: phone=09129999999 | password=DemoAdmin123!")
        self.stdout.write("Demo customer password (newly created users): DemoPass123!")
        self.stdout.write(self.style.WARNING("Use these credentials only in your local development database."))
