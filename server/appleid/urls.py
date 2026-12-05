from django.urls import path

from .views import AppleIDRequestDetailView, AppleIDRequestListCreateView

urlpatterns = [
    path("requests/", AppleIDRequestListCreateView.as_view()),
    path("requests/<int:request_id>/", AppleIDRequestDetailView.as_view()),
]
