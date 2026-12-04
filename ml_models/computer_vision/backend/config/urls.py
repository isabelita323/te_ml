from django.urls import path

from . import views


urlpatterns = [
    path("healthz", views.healthz, name="healthz"),
    path("api/detect", views.detect, name="detect"),
]