from pathlib import Path

import cv2
import numpy as np
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt


MAX_FRAME_BYTES = 1_000_000
MAX_FRAME_PIXELS = 1280 * 720
CASCADE_PATH = Path(__file__).resolve().parents[1] / "haarcascade_frontalface_alt.xml"
face_cascade = cv2.CascadeClassifier(str(CASCADE_PATH))


def healthz(request):
    return JsonResponse({"status": "ok"})


@csrf_exempt
def detect(request):
    if request.method != "POST":
        return JsonResponse({"detail": "Method not allowed."}, status=405)

    if face_cascade.empty():
        return JsonResponse({"detail": "Face classifier could not be loaded."}, status=503)

    frame_file = request.FILES.get("frame")
    if frame_file is None:
        return JsonResponse({"detail": "Send an image in the 'frame' field."}, status=400)
    if frame_file.size > MAX_FRAME_BYTES:
        return JsonResponse({"detail": "Frame is too large."}, status=413)

    image_bytes = frame_file.read(MAX_FRAME_BYTES + 1)
    if len(image_bytes) > MAX_FRAME_BYTES:
        return JsonResponse({"detail": "Frame is too large."}, status=413)

    image = cv2.imdecode(np.frombuffer(image_bytes, dtype=np.uint8), cv2.IMREAD_COLOR)
    if image is None:
        return JsonResponse({"detail": "Frame must be a valid image."}, status=400)

    height, width = image.shape[:2]
    if width * height > MAX_FRAME_PIXELS:
        return JsonResponse({"detail": "Frame dimensions are too large."}, status=413)

    gray_image = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(
        gray_image,
        scaleFactor=1.1,
        minNeighbors=5,
        minSize=(40, 40),
    )
    return JsonResponse(
        {
            "width": width,
            "height": height,
            "faces": [
                {"x": int(x), "y": int(y), "width": int(face_width), "height": int(face_height)}
                for x, y, face_width, face_height in faces
            ],
        }
    )