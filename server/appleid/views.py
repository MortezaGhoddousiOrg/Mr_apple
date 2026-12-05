from django.shortcuts import get_object_or_404
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from authuser.authentication import AdminJWTAuthentication

from .models import AppleIDRequest
from .serializers import AppleIDRequestAdminSerializer, AppleIDRequestCreateSerializer


class AppleIDSubmitThrottle(AnonRateThrottle):
    """جلوگیری از اسپم فرم عمومی."""

    scope = "appleid_submit"
    rate = "10/hour"


class AppleIDRequestListCreateView(APIView):
    """
    POST  -> عمومی: مشتری فرم ساخت اپل آیدی را ثبت می‌کند
    GET   -> فقط ادمین: لیست درخواست‌ها
    """

    def get_authenticators(self):
        if self.request.method == "GET":
            return [AdminJWTAuthentication()]
        return []

    def get_permissions(self):
        if self.request.method == "GET":
            return [IsAdminUser()]
        return [AllowAny()]

    def get_throttles(self):
        if self.request.method == "POST":
            return [AppleIDSubmitThrottle()]
        return []

    def get(self, request):
        queryset = AppleIDRequest.objects.all()
        status_filter = request.query_params.get("status")
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        return Response(AppleIDRequestAdminSerializer(queryset, many=True).data)

    def post(self, request):
        serializer = AppleIDRequestCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=400)
        serializer.save()
        return Response({"message": "Request received"}, status=201)


class AppleIDRequestDetailView(APIView):
    authentication_classes = [AdminJWTAuthentication]
    permission_classes = [IsAdminUser]

    def patch(self, request, request_id):
        obj = get_object_or_404(AppleIDRequest, id=request_id)

        new_status = request.data.get("status")
        if new_status is not None:
            valid = {value for value, _ in AppleIDRequest.STATUS_CHOICES}
            if new_status not in valid:
                return Response({"error": "Invalid status"}, status=400)
            obj.status = new_status

        if "admin_note" in request.data:
            obj.admin_note = str(request.data.get("admin_note") or "")[:2000]

        if new_status is None and "admin_note" not in request.data:
            return Response({"error": "status or admin_note is required"}, status=400)

        obj.save()
        return Response(AppleIDRequestAdminSerializer(obj).data)

    def delete(self, request, request_id):
        obj = get_object_or_404(AppleIDRequest, id=request_id)
        obj.delete()
        return Response({"message": "Request deleted"})
