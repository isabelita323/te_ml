import json
import os

import requests
from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.csrf import ensure_csrf_cookie


@ensure_csrf_cookie
def index(request):
    return render(request, "tasador/index.html")


def health_check(request):
    return JsonResponse({"status": "ok"})


def predict(request):
    if request.method != "POST":
        return JsonResponse({"detail": "Method not allowed"}, status=405)

    try:
        payload = json.loads(request.body)
        area = float(payload["area"])
        if not 0 < area < float("inf"):
            raise ValueError("Area must be a positive finite number.")
    except (json.JSONDecodeError, KeyError, TypeError, ValueError):
        return JsonResponse({"detail": "Enter a valid positive area."}, status=400)

    api_url = os.environ.get("API_URL", "http://127.0.0.1:8000").rstrip("/")
    try:
        response = requests.post(
            f"{api_url}/predict",
            json={"area": area},
            timeout=10,
        )
        response.raise_for_status()
    except requests.RequestException:
        return JsonResponse({"detail": "Prediction service is unavailable."}, status=502)

    return JsonResponse(response.json())