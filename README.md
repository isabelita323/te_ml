# te_ml

Repositorio de práctica de **Machine Learning y ciencia de datos con Python**. Reúne cuatro trabajos independientes:

| Módulo | Qué hace | Tecnologías |
|---|---|---|
| [`data_load/`](data_load) | Carga y limpieza de datos con Pandas | Pandas, openpyxl, Jupyter |
| [`ml_models/linear_regression/`](ml_models/linear_regression) | **Tasador de viviendas**: predice el precio según el área en m² | scikit-learn, FastAPI, Django, Docker, Railway |
| [`ml_models/random_forest/`](ml_models/random_forest) | **Diagnóstico clínico asistido**: clasifica 5 enfermedades a partir de 34 variables | scikit-learn, Streamlit, Plotly |
| [`ml_models/computer_vision/`](ml_models/computer_vision) | **Detección de rostros** en imagen y en cámara en tiempo real | OpenCV (clasificador Haar) |

> Cada módulo tiene su propio `requirements.txt` y se ejecuta por separado. Se recomienda crear un entorno virtual por módulo.

---

## Estructura del proyecto

```
te_ml/
├── DEPLOYMENT.md                     # Guía de despliegue del tasador en Railway
├── data_load/
│   ├── 1.load_excel.ipynb            # Carga de Excel, nulos y duplicados
│   ├── 2.load_csv.ipynb              # (vacío por ahora)
│   ├── 3.load_api.ipynb              # (vacío por ahora)
│   ├── 4.load_webscraping.ipynb      # (vacío por ahora)
│   └── data/dataset_ventas.xlsx      # 1000 ventas de ejemplo
└── ml_models/
    ├── linear_regression/
    │   ├── backend/                  # API FastAPI + modelo entrenado
    │   └── frontend/                 # App web Django (Tasador de Viviendas)
    ├── random_forest/
    │   ├── 1.Crear_dataset.py        # Genera el dataset sintético
    │   ├── 2.Entrenar_modelo.py      # Entrena y evalúa el modelo
    │   ├── 3.Predecir_enfermedad.py  # Interfaz Streamlit
    │   ├── data/ y models/
    │   └── requirements.txt
    └── computer_vision/
        ├── main.ipynb                # Detección de rostros
        ├── faces.webp                # Imagen de ejemplo
        └── haarcascade_frontalface_alt.xml
```

---

## 1. Carga de datos (`data_load`)

El notebook `1.load_excel.ipynb` explica Pandas y recorre el flujo básico sobre `dataset_ventas.xlsx` (columnas: `fecha`, `ciudad`, `categoria`, `producto`, `cantidad`, `precio_unitario`, `total_venta`):

- Lectura del Excel con `pd.read_excel` y exploración (`head`, `info`, `describe`, `shape`).
- Detección y tratamiento de valores faltantes (`isnull`, `dropna`, `fillna`, relleno con la media).
- Conteo y eliminación de duplicados.
- Retos propuestos: codificación de variables categóricas (LabelEncoder / One-Hot), normalización y estandarización, balanceo con SMOTE y dataset final listo para entrenar.

**Ejecutar**

```bash
cd data_load
pip install pandas openpyxl jupyter
jupyter notebook 1.load_excel.ipynb
```

> Los notebooks 2 (CSV), 3 (API) y 4 (web scraping) están creados pero todavía sin contenido.

---

## 2. Tasador de viviendas (`ml_models/linear_regression`)

Modelo de **regresión lineal** que estima el precio de una vivienda (en COP) a partir de su superficie en m². Se compone de dos servicios:

- **Backend (FastAPI)**: carga el modelo `linear_regression_model.joblib` y expone la API.
- **Frontend (Django)**: formulario web "Tasador de Viviendas" que envía el área al backend y muestra el precio estimado. El historial de consultas se guarda en el navegador.

### Entrenamiento

`backend/train.py` ajusta un `LinearRegression` con 9 puntos de ejemplo (70 a 150 m²) y guarda el modelo en `backend/model/linear_regression_model.joblib`. Los datos son de demostración, no reales.

### API del backend

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/healthz` | Comprobación de estado |
| `GET` | `/predict` | Precios de ejemplo para áreas de 70 a 150 m² (de 10 en 10) |
| `POST` | `/predict` | Predice el precio. Cuerpo: `{"area": 100}` (el área debe ser mayor que 0) |

Ejemplo:

```bash
curl -X POST http://127.0.0.1:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"area": 100}'
# {"area":100.0,"precio":1408555555.55...}
```

### Ejecutar en local

Abre dos terminales.

```bash
# Terminal 1: backend
cd ml_models/linear_regression/backend
python -m pip install -r requirements.txt
python train.py                      # opcional: regenera el modelo
uvicorn main:app --reload --port 8000
```

```bash
# Terminal 2: frontend
cd ml_models/linear_regression/frontend
python -m pip install -r requirements.txt
export DEBUG=true                    # Windows (PowerShell): $env:DEBUG="true"
export API_URL=http://127.0.0.1:8000
python manage.py runserver 8001
```

Abre <http://127.0.0.1:8001>.

### Variables de entorno del frontend

| Variable | Uso |
|---|---|
| `DEBUG` | `true` para desarrollo. En producción déjala sin definir (activa HTTPS, HSTS y cookies seguras) |
| `SECRET_KEY` | Obligatoria en producción |
| `API_URL` | URL del backend (por defecto `http://127.0.0.1:8000`) |
| `ALLOWED_HOSTS` | Dominios permitidos, separados por comas |
| `CSRF_TRUSTED_ORIGINS` | Orígenes públicos con `https://`, separados por comas |

### Despliegue

Ambos servicios incluyen `Dockerfile` y `railway.json` (con healthcheck en `/healthz`) para desplegarse en **Railway** desde el mismo repositorio. Los pasos completos están en [`DEPLOYMENT.md`](DEPLOYMENT.md).

---

## 3. Diagnóstico clínico con Random Forest (`ml_models/random_forest`)

Clasificador **Random Forest** que, a partir de 34 variables clínicas, estima cuál de estas 5 condiciones es más probable: **infarto, neumonía, gripe, ansiedad y gastroenteritis**.

Las variables incluyen datos demográficos, signos vitales (frecuencia cardíaca, presión, saturación de oxígeno, temperatura), factores de riesgo y síntomas cardiacos, respiratorios, neuropsiquiátricos y gastrointestinales.

### Flujo de trabajo

Los scripts se ejecutan en orden:

```bash
cd ml_models/random_forest
python -m pip install -r requirements.txt

python 1.Crear_dataset.py                 # genera data/dataset_medico_ampliado.csv (5000 registros)
python 2.Entrenar_modelo.py               # entrena y guarda models/modelo_random_forest_ampliado.pkl
streamlit run 3.Predecir_enfermedad.py    # abre la interfaz web
```

1. **Crear dataset**: genera 5000 pacientes sintéticos (1000 por enfermedad) con reglas clínicas simplificadas para cada diagnóstico.
2. **Entrenar modelo**: división 70 % entrenamiento / 30 % prueba (estratificada), `RandomForestClassifier` con 200 árboles. Imprime exactitud, reporte de clasificación, matriz de confusión e importancia de variables.
3. **Predecir**: interfaz Streamlit con pestañas (signos vitales, factores de riesgo, síntomas cardiorrespiratorios y otros síntomas). Muestra el diagnóstico más probable, la confianza, un gráfico con la probabilidad de cada enfermedad y una recomendación.

### Resultados y advertencias

- Con el dataset incluido, el modelo alcanza una exactitud de **100 %** en el conjunto de prueba. Es esperable: los datos son **sintéticos** y siguen reglas muy marcadas, así que no refleja el desempeño que tendría con pacientes reales.
- ⚠️ **Proyecto educativo.** No es un dispositivo médico ni sustituye el criterio de un profesional de la salud.

---

## 4. Visión por computador (`ml_models/computer_vision`)

El notebook `main.ipynb` introduce la visión artificial y aplica un **clasificador en cascada de Haar** (`haarcascade_frontalface_alt.xml`) para detectar rostros:

1. Carga la imagen `faces.webp` y la convierte a escala de grises.
2. Detecta rostros con `detectMultiScale` (`scaleFactor=1.1`, `minNeighbors=5`, `minSize=(40, 40)`).
3. Dibuja un rectángulo sobre cada rostro y muestra el resultado con Matplotlib.
4. Repite la detección **en tiempo real** con la cámara; pulsa `q` para salir.

```bash
cd ml_models/computer_vision
pip install -r requirements.txt jupyter     # opencv-python>=4.14,<5 y matplotlib
jupyter notebook main.ipynb
```

La última sección necesita una cámara conectada y permisos de acceso.

---

## Requisitos generales

- Python 3.12 (la versión usada en los `Dockerfile`)
- `pip` y, opcionalmente, Jupyter para los notebooks
- Docker, solo si quieres construir las imágenes del tasador

## Notas del proyecto

- Los datos del tasador y del modelo clínico son de demostración.
- Los notebooks `2.load_csv`, `3.load_api` y `4.load_webscraping` están pendientes de desarrollar.
