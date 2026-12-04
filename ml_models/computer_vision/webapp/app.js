const apiBaseUrl = (window.CAMERA_API_URL || "").replace(/\/$/, "");
const video = document.querySelector("#camera-video");
const canvas = document.querySelector("#detection-canvas");
const context = canvas.getContext("2d");
const cameraSelect = document.querySelector("#camera-select");
const startButton = document.querySelector("#start-camera");
const stopButton = document.querySelector("#stop-camera");
const apiState = document.querySelector("#api-state");
const apiLabel = document.querySelector("#api-label");
const cameraLabel = document.querySelector("#camera-label");
const cameraIndicator = document.querySelector("#camera-indicator");
const frameLabel = document.querySelector("#frame-label");
const faceCount = document.querySelector("#face-count");
const resolutionLabel = document.querySelector("#resolution-label");
const standby = document.querySelector("#standby");
const errorMessage = document.querySelector("#error-message");
const captureCanvas = document.createElement("canvas");
const captureContext = captureCanvas.getContext("2d");

let stream = null;
let captureTimer = null;
let requestInFlight = false;
let apiAvailable = false;

function setApiStatus(online, message) {
  apiAvailable = online;
  apiState.classList.toggle("is-online", online);
  apiState.classList.toggle("is-offline", !online);
  apiLabel.textContent = message;
}

async function checkApi() {
  if (!apiBaseUrl) {
    setApiStatus(false, "API sin configurar");
    return false;
  }

  try {
    const response = await fetch(`${apiBaseUrl}/healthz`, { cache: "no-store" });
    if (!response.ok) throw new Error("API no disponible");
    setApiStatus(true, "API conectada");
    return true;
  } catch {
    setApiStatus(false, "API desconectada");
    return false;
  }
}

async function refreshCameras() {
  const devices = await navigator.mediaDevices.enumerateDevices();
  const cameras = devices.filter((device) => device.kind === "videoinput");
  const selectedId = cameraSelect.value;
  cameraSelect.replaceChildren();

  cameras.forEach((camera, index) => {
    const option = document.createElement("option");
    option.value = camera.deviceId;
    option.textContent = camera.label || `Cámara ${index + 1}`;
    cameraSelect.append(option);
  });

  if (cameras.some((camera) => camera.deviceId === selectedId)) cameraSelect.value = selectedId;
  cameraSelect.disabled = cameras.length < 2 || Boolean(stream);
}

async function startCamera() {
  errorMessage.textContent = "";
  startButton.disabled = true;

  if (!apiAvailable && !(await checkApi())) {
    errorMessage.textContent = "No hay conexión con Django. Verifica la API y su origen permitido.";
    startButton.disabled = false;
    return;
  }

  if (!navigator.mediaDevices?.getUserMedia) {
    errorMessage.textContent = "Este navegador no permite abrir la cámara. Usa una página HTTPS.";
    startButton.disabled = false;
    return;
  }

  try {
    const videoConstraint = cameraSelect.value
      ? { deviceId: { exact: cameraSelect.value }, width: { ideal: 640 }, height: { ideal: 480 } }
      : { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } };
    stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraint, audio: false });
    video.srcObject = stream;
    await video.play();
    await refreshCameras();

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    captureCanvas.width = Math.min(video.videoWidth, 640);
    captureCanvas.height = Math.round(video.videoHeight * (captureCanvas.width / video.videoWidth));
    document.querySelector("#camera-stage").style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;
    video.classList.add("is-visible");
    standby.hidden = true;
    cameraLabel.textContent = "Cámara activa";
    cameraIndicator.classList.add("is-live");
    frameLabel.textContent = "ANÁLISIS ACTIVO";
    resolutionLabel.textContent = `${video.videoWidth} × ${video.videoHeight}`;
    startButton.disabled = true;
    stopButton.disabled = false;
    captureTimer = window.setInterval(sendFrame, 500);
    sendFrame();
  } catch (error) {
    stopCamera();
    errorMessage.textContent = error.name === "NotAllowedError"
      ? "Permite el acceso a la cámara en el navegador para continuar."
      : "No se pudo iniciar la cámara. Comprueba que esté disponible.";
    startButton.disabled = false;
  }
}

function stopCamera() {
  if (captureTimer) window.clearInterval(captureTimer);
  captureTimer = null;
  if (stream) stream.getTracks().forEach((track) => track.stop());
  stream = null;
  requestInFlight = false;
  video.pause();
  video.srcObject = null;
  video.classList.remove("is-visible");
  standby.hidden = false;
  context.clearRect(0, 0, canvas.width, canvas.height);
  cameraSelect.disabled = false;
  startButton.disabled = false;
  stopButton.disabled = true;
  cameraLabel.textContent = "Cámara apagada";
  cameraIndicator.classList.remove("is-live");
  frameLabel.textContent = "EN ESPERA";
  faceCount.textContent = "0";
  resolutionLabel.textContent = "-- × --";
  document.querySelector("#camera-stage").style.aspectRatio = "4 / 3";
}

function canvasBlob(targetCanvas) {
  return new Promise((resolve, reject) => {
    targetCanvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("No se pudo preparar el fotograma."));
    }, "image/jpeg", 0.72);
  });
}

function drawFaces(faces, frameWidth, frameHeight) {
  context.clearRect(0, 0, canvas.width, canvas.height);
  const scaleX = canvas.width / frameWidth;
  const scaleY = canvas.height / frameHeight;
  context.lineWidth = Math.max(2, canvas.width / 420);
  context.strokeStyle = "#c9ef54";
  context.fillStyle = "#c9ef54";
  context.font = `500 ${Math.max(11, canvas.width / 55)}px 'DM Mono', monospace`;

  faces.forEach((face, index) => {
    const x = face.x * scaleX;
    const y = face.y * scaleY;
    const width = face.width * scaleX;
    const height = face.height * scaleY;
    context.strokeRect(x, y, width, height);
    context.fillText(`FACE ${String(index + 1).padStart(2, "0")}`, x, Math.max(14, y - 7));
  });
}

async function sendFrame() {
  if (!stream || requestInFlight || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
  requestInFlight = true;
  frameLabel.textContent = "ANALIZANDO…";

  try {
    captureContext.drawImage(video, 0, 0, captureCanvas.width, captureCanvas.height);
    const frame = await canvasBlob(captureCanvas);
    const formData = new FormData();
    formData.append("frame", frame, "frame.jpg");

    const response = await fetch(`${apiBaseUrl}/api/detect`, { method: "POST", body: formData });
    if (!response.ok) throw new Error(`Detección fallida (${response.status})`);
    const result = await response.json();
    if (!stream) return;
    faceCount.textContent = String(result.faces.length);
    drawFaces(result.faces, result.width, result.height);
    frameLabel.textContent = "ANÁLISIS ACTIVO";
    errorMessage.textContent = "";
  } catch {
    if (stream) {
      frameLabel.textContent = "ERROR DE API";
      errorMessage.textContent = "No se pudo analizar el fotograma. Revisa la conexión con Django.";
    }
  } finally {
    requestInFlight = false;
  }
}

startButton.addEventListener("click", startCamera);
stopButton.addEventListener("click", stopCamera);
cameraSelect.addEventListener("change", async () => {
  if (!stream) return;
  stopCamera();
  await startCamera();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && stream) stopCamera();
});

checkApi();