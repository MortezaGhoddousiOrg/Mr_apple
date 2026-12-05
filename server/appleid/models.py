from django.db import models


class AppleIDRequest(models.Model):
    """درخواست ساخت Apple ID که مشتری از سایت ثبت می‌کند."""

    STATUS_NEW = "new"
    STATUS_CONTACTED = "contacted"
    STATUS_COMPLETED = "completed"
    STATUS_CANCELLED = "cancelled"
    STATUS_CHOICES = [
        (STATUS_NEW, "جدید"),
        (STATUS_CONTACTED, "تماس گرفته شد"),
        (STATUS_COMPLETED, "ساخته شد"),
        (STATUS_CANCELLED, "لغو شده"),
    ]

    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    birth_date = models.DateField()
    email = models.EmailField(max_length=255)
    phone = models.CharField(max_length=20)
    country = models.CharField(max_length=100)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_NEW)
    admin_note = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "appleid_requests"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.phone})"
