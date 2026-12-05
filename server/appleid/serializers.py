import re

from rest_framework import serializers

from .models import AppleIDRequest


class AppleIDRequestCreateSerializer(serializers.ModelSerializer):
    """ورودی فرم عمومی سایت. فقط فیلدهای مشتری پذیرفته می‌شود."""

    class Meta:
        model = AppleIDRequest
        fields = ["first_name", "last_name", "birth_date", "email", "phone", "country"]

    def validate_phone(self, value):
        value = value.strip()
        digits = re.sub(r"[\s\-+()]", "", value)
        if not digits.isdigit() or not 7 <= len(digits) <= 15:
            raise serializers.ValidationError("شماره تماس معتبر نیست.")
        return value

    def validate_first_name(self, value):
        return value.strip()

    def validate_last_name(self, value):
        return value.strip()

    def validate_country(self, value):
        return value.strip()


class AppleIDRequestAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = AppleIDRequest
        fields = [
            "id",
            "first_name",
            "last_name",
            "birth_date",
            "email",
            "phone",
            "country",
            "status",
            "admin_note",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "first_name",
            "last_name",
            "birth_date",
            "email",
            "phone",
            "country",
            "created_at",
            "updated_at",
        ]
