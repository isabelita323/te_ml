# Desplegar el tasador en Railway

El tasador contiene dos servicios y ambos deben desplegarse desde el mismo repositorio:

1. Crea un servicio llamado `backend` desde el repositorio y configura su **Root Directory** como `/ml_models/linear_regression/backend`.
2. Crea otro servicio llamado `frontend` desde el mismo repositorio y configura su **Root Directory** como `/ml_models/linear_regression/frontend`.
3. En `backend`, genera un dominio público si quieres consultar la API desde fuera de Railway. El frontend se comunica por la red privada.
4. En `frontend`, agrega estas variables de entorno:
   - `SECRET_KEY`: una clave secreta aleatoria, distinta de la clave de desarrollo (obligatoria en producción).
   - `API_URL`: `http://${{backend.RAILWAY_PRIVATE_DOMAIN}}:${{backend.PORT}}`
   - `ALLOWED_HOSTS`: el dominio público asignado a `frontend`, sin `https://`.
   - `CSRF_TRUSTED_ORIGINS`: el origen público de `frontend`, con `https://` (por ejemplo, `https://frontend-production.up.railway.app`).
5. Despliega ambos servicios. Railway construye cada servicio con el Dockerfile de su directorio raíz y comprueba `/healthz`.

El backend escucha en el puerto `PORT` que Railway proporciona. El frontend reenvía las predicciones a la API de backend por el dominio privado; no uses la URL privada en el navegador. El historial de consultas se guarda en el navegador.

## Pruebas locales

Desde cada directorio de servicio, instala sus requisitos con `python -m pip install -r requirements.txt`. Inicia primero el backend con `uvicorn main:app --reload --port 8000`; después inicia el frontend desde su directorio con `python manage.py runserver 8001`. Para que el frontend llame al backend local, configura `API_URL=http://127.0.0.1:8000`.
