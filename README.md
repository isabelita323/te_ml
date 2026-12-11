# Taller de Machine Learning con Python

Repositorio de práctica de **ciencia de datos y Machine Learning** con Python. Reúne tres proyectos de modelos de ML, cada uno con su propia interfaz, y cuadernos de Jupyter para aprender a cargar datos desde distintas fuentes.

## Demo en vivo

| Proyecto | Plataforma | Enlace |
| --- | --- | --- |
| Detector de rostros | Vercel | [Abrir demo](https://computervision-git-main-isabellazambranomartinez-4822.vercel.app/) |
| Tasador de viviendas (frontend) | Railway | [Abrir demo](https://frontend-production-5435073d.up.railway.app/) |
| Tasador de viviendas (API backend) | Railway | [Abrir API](https://backend-production-a838faea.up.railway.app/) · [Documentación interactiva](https://backend-production-a838faea.up.railway.app/docs) |

> En el detector de rostros, el navegador pedirá permiso para usar la cámara.

---

## Contenido

| Proyecto | Técnica | Interfaz | Carpeta |
| --- | --- | --- | --- |
| **Detector de rostros** | Visión por computador (Haar Cascade, OpenCV) | Django + JavaScript | `ml_models/computer_vision` |
| **Tasador de viviendas** | Regresión lineal (scikit-learn) | FastAPI (API) + Django (web) | `ml_models/linear_regression` |
| **Diagnóstico clínico** | Random Forest (scikit-learn) | Streamlit | `ml_models/random_forest` |
| **Carga de datos** | Pandas | Cuadernos Jupyter | `data_load` |

## Estructura del repositorio

```
te_ml/
├── DEPLOYMENT.md                     # Guía para desplegar el tasador en Railway
├── data_load/
│   ├── 1.load_excel.ipynb            # Carga y limpieza de datos desde Excel
│   ├── 2.load_csv.ipynb              # (vacío por ahora)
│   ├── 3.load_api.ipynb              # (vacío por ahora)
│   ├── 4.load_webscraping.ipynb      # (vacío por ahora)
│   └── data/dataset_ventas.xlsx      # 1000 registros de ventas
└── ml_models/
    ├── computer_vision/
    │   ├── camara/                   # App Django: vistas, plantilla, JS y CSS
    │   ├── detector/                 # Configuración del proyecto Django
    │   ├── haarcascade_frontalface_default.xml
    │   ├── main.ipynb                # Prototipo en cuaderno (imagen y video)
    │   └── requirements.txt
    ├── linear_regression/
    │   ├── backend/                  # API FastAPI + modelo entrenado
    │   └── frontend/                 # App Django "tasador"
    └── random_forest/
        ├── 1.Crear_dataset.py        # Genera el dataset sintético
        ├── 2.Entrenar_modelo.py      # Entrena y evalúa el modelo
        ├── 3.Predecir_enfermedad.py  # App Streamlit
        ├── data/                     # dataset_medico_ampliado.csv
        └── models/                   # modelo_random_forest_ampliado.pkl
```

## Requisitos previos

- [Python 3.12](https://www.python.org/downloads/) (versión indicada en `computer_vision/.python-version`)
- `pip` y, recomendado, un entorno virtual por proyecto:

```bash
python -m venv virtual
# Windows
virtual\Scripts\activate
# macOS / Linux
source virtual/bin/activate
```

---

## 1. Detector de rostros (Computer Vision)

🔗 **Demo:** [Detector de rostros en Vercel](https://computervision-git-main-isabellazambranomartinez-4822.vercel.app/)

Aplicación web que usa la cámara del navegador, envía cada fotograma al servidor y devuelve la imagen con un rectángulo sobre cada rostro detectado, junto con el contador de rostros.

**Cómo funciona**

1. El navegador captura el video con `getUserMedia` y envía fotogramas en base64 a `POST /detectar/`.
2. La vista de Django decodifica la imagen, la convierte a escala de grises y aplica `detectMultiScale` con el clasificador **Haar Cascade** de OpenCV.
3. Dibuja los rectángulos y responde con el número de rostros y la imagen procesada.
4. La vista valida el formato de la imagen y limita su tamaño (4 MB).

**Ejecución local**

```bash
cd ml_models/computer_vision
pip install -r requirements.txt
python manage.py runserver
```

Abre `http://127.0.0.1:8000` y pulsa **Activar cámara**.

**Rutas**

| Ruta | Método | Descripción |
| --- | --- | --- |
| `/` | GET | Página con la cámara y el contador |
| `/detectar/` | POST | Recibe una imagen y devuelve rostros detectados |

**Variables de entorno (opcionales)**

| Variable | Descripción |
| --- | --- |
| `SECRET_KEY` o `DJANGO_SECRET_KEY` | Clave secreta de Django |
| `DEBUG` | `True` por defecto; usa `False` en producción |
| `ALLOWED_HOSTS` | Por defecto: `localhost,127.0.0.1,.vercel.app` |

> El acceso a la cámara solo funciona en `localhost` o bajo **HTTPS**, como en el despliegue de Vercel.

---

## 2. Tasador de viviendas (Regresión lineal)

🔗 **Demo:**

- 🌐 Frontend (web): [frontend-production-5435073d.up.railway.app](https://frontend-production-5435073d.up.railway.app/)
- ⚙️ Backend (API): [backend-production-a838faea.up.railway.app](https://backend-production-a838faea.up.railway.app/)
- 📖 Documentación de la API: [/docs](https://backend-production-a838faea.up.railway.app/docs)

Modelo de regresión lineal que estima el **precio de una vivienda (COP)** a partir de su **superficie en m²**. Se compone de dos servicios independientes.

**Backend (FastAPI)**

| Ruta | Método | Descripción |
| --- | --- | --- |
| `/healthz` | GET | Comprobación de estado |
| `/predict` | GET | Tabla de predicciones para áreas de 70 a 150 m² |
| `/predict` | POST | Predice el precio para un área: `{"area": 100}` |

Ejemplo de uso contra el despliegue en Railway:

```bash
curl -X POST https://backend-production-a838faea.up.railway.app/predict \
  -H "Content-Type: application/json" \
  -d '{"area": 100}'
```

**Frontend (Django):** formulario web que reenvía la consulta al backend y muestra el precio estimado. El historial de consultas se guarda en el navegador.

**Entrenamiento del modelo**

```bash
cd ml_models/linear_regression/backend
pip install -r requirements.txt
python train.py        # genera model/linear_regression_model.joblib
```

**Ejecución local** (dos terminales)

```bash
# Terminal 1: backend
cd ml_models/linear_regression/backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Terminal 2: frontend
cd ml_models/linear_regression/frontend
pip install -r requirements.txt
# Windows (PowerShell): $env:API_URL="http://127.0.0.1:8000"
# macOS / Linux:        export API_URL=http://127.0.0.1:8000
python manage.py runserver 8001
```

Abre `http://127.0.0.1:8001`. La documentación interactiva de la API está en `http://127.0.0.1:8000/docs`.

**Despliegue:** consulta [`DEPLOYMENT.md`](DEPLOYMENT.md) para publicar ambos servicios en Railway con Docker. Los servicios actuales están publicados en:

| Servicio | URL |
| --- | --- |
| Frontend | https://frontend-production-5435073d.up.railway.app/ |
| Backend | https://backend-production-a838faea.up.railway.app/ |

---

## 3. Diagnóstico clínico (Random Forest)

Clasificador que, a partir de **34 variables clínicas** (signos vitales, factores de riesgo y síntomas), predice uno de cinco diagnósticos: **infarto, neumonía, gripe, ansiedad y gastroenteritis**.

El flujo se divide en tres scripts numerados:

| Paso | Script | Qué hace |
| --- | --- | --- |
| 1 | `1.Crear_dataset.py` | Genera un dataset **sintético** de 5000 pacientes (aprox. 1000 por clase) |
| 2 | `2.Entrenar_modelo.py` | Entrena un `RandomForestClassifier` (200 árboles, 70 % entrenamiento / 30 % prueba) e imprime exactitud, reporte de clasificación, matriz de confusión e importancia de variables |
| 3 | `3.Predecir_enfermedad.py` | Aplicación **Streamlit** con pestañas para ingresar los datos y ver el diagnóstico |

**Ejecución**

```bash
cd ml_models/random_forest
pip install -r requirements.txt

python 1.Crear_dataset.py       # opcional: ya se incluye el dataset
python 2.Entrenar_modelo.py     # opcional: ya se incluye el modelo
streamlit run 3.Predecir_enfermedad.py
```

> ⚠️ **Aviso:** es un proyecto **educativo** entrenado con datos generados artificialmente. No debe usarse para diagnósticos médicos reales.

---

## Carga de datos (`data_load`)

Cuadernos de Jupyter para practicar la carga y preparación de datos con **Pandas**.

- **`1.load_excel.ipynb`:** lectura de `dataset_ventas.xlsx` (columnas: `fecha`, `ciudad`, `categoria`, `producto`, `cantidad`, `precio_unitario`, `total_venta`), manejo de valores faltantes y duplicados, y retos de codificación, normalización y balanceo de clases.
- **`2.load_csv.ipynb`, `3.load_api.ipynb`, `4.load_webscraping.ipynb`:** reservados para cargar datos desde CSV, APIs y web scraping.

Para abrirlos:

```bash
pip install jupyter pandas openpyxl
jupyter notebook
```

## Tecnologías

| Herramienta | Uso |
| --- | --- |
| Python 3.12 | Lenguaje principal |
| [scikit-learn](https://scikit-learn.org/) | Regresión lineal y Random Forest |
| [OpenCV](https://opencv.org/) | Detección de rostros |
| [Django](https://www.djangoproject.com/) | Interfaces web (detector y tasador) |
| [FastAPI](https://fastapi.tiangolo.com/) + Uvicorn | API del modelo de regresión |
| [Streamlit](https://streamlit.io/) + Plotly | Aplicación del diagnóstico clínico |
| Pandas / NumPy / Joblib | Manejo de datos y persistencia de modelos |
| Docker, Railway, Vercel | Despliegue |

## Limitaciones

- El modelo de regresión se entrena con muy pocos datos de ejemplo (9 puntos), por lo que sirve solo para fines didácticos.
- El dataset clínico es sintético: el rendimiento del modelo no refleja casos reales.
- El detector Haar Cascade funciona mejor con rostros frontales y buena iluminación.
- Los cuadernos de carga de CSV, API y web scraping aún están vacíos.

## Posibles mejoras

- Añadir más variables al tasador (habitaciones, estrato, ubicación) y datos reales.
- Reemplazar Haar Cascade por un detector moderno (por ejemplo, DNN de OpenCV o MediaPipe).
- Incluir pruebas automáticas y una variable de entorno `DEBUG=False` por defecto en producción.
- Completar los cuadernos de `data_load`.

## Licencia

Proyecto con fines educativos. Define aquí la licencia que prefieras (por ejemplo, MIT).
