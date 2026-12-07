# PASO ♡ — Tienda de calzado (Taller React 1)

Aplicación web de una tienda de calzado ficticia llamada **PASO**, desarrollada como taller práctico de **React**. Incluye una landing con catálogo filtrable, páginas de autenticación (login, registro y recuperación de contraseña) y está configurada como **PWA** (Progressive Web App) instalable.

> Eslogan de la marca: *"Encuentra tu estilo, un paso a la vez"*.

## Demo en vivo

🔗 [Ver la aplicación desplegada en Vercel](https://computervision-git-main-isabellazambranomartinez-4822.vercel.app/)

---

## Características

- **Landing page** con portada, catálogo, sección de beneficios y suscripción a novedades.
- **Catálogo de 8 productos** filtrable por categoría (Tenis, Tacones, Sandalias, Botas, Casual).
- **Buscador** en el encabezado, sincronizado con la URL (`/productos?buscar=...`).
- **Filtros por URL** (`/productos?categoria=Tenis`), por lo que los enlaces se pueden compartir.
- **Detalle de producto** mediante el parámetro `?producto=<id>`.
- **Autenticación (solo interfaz):** inicio de sesión, registro con validación de contraseñas y recuperación de cuenta.
- **Diseño responsive** con Bootstrap y navbar colapsable en móvil.
- **PWA:** service worker con actualización automática y manifiesto para instalar la app.
- **Ejemplo de props** en la ruta `/props` (componente `Avatar` reutilizable).

## Tecnologías

| Herramienta | Uso |
| --- | --- |
| [React 19](https://react.dev/) | Interfaz de usuario |
| [Vite](https://vite.dev/) | Servidor de desarrollo y build |
| [React Router DOM 7](https://reactrouter.com/) | Enrutamiento y parámetros de búsqueda |
| [Bootstrap](https://getbootstrap.com/) | Estilos y componentes responsive |
| [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) | Soporte PWA (service worker y manifiesto) |
| [Oxlint](https://oxc.rs/docs/guide/usage/linter) | Análisis estático del código |
| styled-components | Instalada como dependencia (los estilos actuales usan objetos `style` en línea) |

## Requisitos previos

- [Node.js](https://nodejs.org/) (se recomienda una versión LTS reciente)
- npm (incluido con Node.js)

## Instalación y uso

```bash
# 1. Clonar el repositorio
git clone <URL-DEL-REPOSITORIO>
cd taller_reac1

# 2. Instalar dependencias
npm install

# 3. Iniciar el servidor de desarrollo
npm run dev
```

La aplicación quedará disponible en la URL que indique Vite en la consola (normalmente `http://localhost:5173`).

### Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo con recarga en caliente (HMR) |
| `npm run build` | Genera la versión de producción en `dist/` |
| `npm run preview` | Sirve localmente la versión de producción |
| `npm run lint` | Revisa el código con Oxlint |

> Para probar la PWA (service worker e instalación) usa `npm run build` seguido de `npm run preview`.

## Rutas de la aplicación

| Ruta | Componente | Descripción |
| --- | --- | --- |
| `/` | `Main` | Página de inicio con portada y catálogo |
| `/productos` | `Main` | Catálogo completo (admite `?buscar=`, `?categoria=` y `?producto=`) |
| `/login` | `Login` | Inicio de sesión |
| `/registro` | `Registro` | Creación de cuenta |
| `/recuperar` | `Recuperar` | Recuperación de contraseña |
| `/props` | `Profile` | Ejemplo de paso de props |
| `*` | — | Cualquier ruta desconocida redirige a `/` |

## Estructura del proyecto

```
taller_reac1/
├── public/
│   └── logo-1200x581.png        # Imagen usada en las capturas del manifiesto PWA
├── src/
│   ├── assets/                  # Imágenes y logos
│   ├── features/
│   │   ├── auth/
│   │   │   └── components/
│   │   │       ├── Login.jsx
│   │   │       ├── Registro.jsx
│   │   │       └── Recuperar.jsx
│   │   └── landing/
│   │       └── components/
│   │           ├── Header.jsx   # Navbar, menú de categorías y buscador
│   │           ├── Main.jsx     # Portada, catálogo, beneficios y suscripción
│   │           ├── Footer.jsx   # Enlaces y datos de la marca
│   │           └── Props.jsx    # Ejemplo de props (Avatar)
│   ├── App.jsx                  # Definición de rutas
│   └── main.jsx                 # Punto de entrada
├── index.html
├── vite.config.js               # Configuración de Vite y PWA
├── .oxlintrc.json               # Reglas de lint
└── package.json
```

La organización sigue un enfoque **por funcionalidades (`features`)**: cada módulo agrupa sus propios componentes.

## Conceptos de React aplicados

- Componentes funcionales y composición.
- **Estado** con `useState` (formularios, filtros, menús desplegables).
- **Props** (`Avatar`, `onSubmit` en los formularios de autenticación).
- **Renderizado condicional** (mensaje de confirmación en `Recuperar`, error de contraseñas en `Registro`, vista de detalle de producto).
- **Renderizado de listas** con `map` y `key`.
- **Formularios controlados** con validaciones nativas (`required`, `minLength`, `type="email"`).
- **React Router:** `NavLink`, `useNavigate`, `useSearchParams` y rutas comodín.

## Estado actual y limitaciones

Este proyecto es un taller académico, por lo que algunas partes son simulaciones:

- El **login, registro y recuperación** aún no están conectados a un servicio de autenticación; al enviar el formulario se muestra un aviso (o un mensaje de confirmación) pero no se envían datos a ningún servidor.
- La **suscripción al boletín** no envía el correo a ningún servicio.
- Los **productos** están definidos como datos locales dentro de `Main.jsx` y las imágenes provienen de Unsplash.
- No hay **carrito de compras** ni pasarela de pago.
- Los **iconos de la PWA** (`favicon.svg` y `pwa-512x512.png`) están referenciados en `vite.config.js` y `index.html`, pero no se encuentran en la carpeta `public/`. Agrégalos para que la instalación de la PWA funcione correctamente.

## Posibles mejoras

- Conectar la autenticación a un backend o servicio (Firebase, Supabase, etc.).
- Mover los productos a una API o archivo de datos independiente.
- Agregar carrito de compras y lista de favoritos.
- Migrar a TypeScript y añadir pruebas.

## Licencia

Proyecto con fines educativos. Define aquí la licencia que prefieras (por ejemplo, MIT).

---

Hecho con ♡ para el taller de React.
