# Arquitectura de Kinetia: cómo se conecta todo

Este documento explica **qué hace cada carpeta** y **en qué orden se llaman entre sí**.
Los diagramas están en Mermaid: se ven directo en GitHub o en VS Code (extensión
"Markdown Preview Mermaid Support").

---

## 1. La idea en una imagen

Hay tres piezas. Cada una solo habla con la que tiene al lado:

```mermaid
flowchart LR
  subgraph NAV["NAVEGADOR (src/)"]
    direction TB
    P["pages y features<br/>(pantallas)"] --> H["hooks y context<br/>(lógica de la pantalla)"]
    H --> A["lib/api.ts<br/>(envía las peticiones)"]
  end

  subgraph SRV["SERVIDOR (backend/src/)"]
    direction TB
    R["routes<br/>(qué URL existe)"] --> M["middlewares<br/>(sesión, permisos)"]
    M --> C["controllers<br/>(reciben y validan)"]
    C --> S["services<br/>(reglas de negocio + SQL)"]
    S --> D["config/db.ts<br/>(conexión)"]
  end

  A -- "HTTP: /api/..." --> R
  D -- "SQL" --> DB[("MySQL<br/>kinetia-registro<br/>database/kinetia_schema.sql")]
```

**Regla de oro:** una capa solo llama a la siguiente. La pantalla nunca toca la base de datos,
y el controller nunca escribe SQL: eso lo hace el service.

---

## 2. Qué hay en cada carpeta

### Frontend (`src/`)

| Carpeta / archivo | Para qué sirve | Quién lo usa |
|---|---|---|
| `main.tsx` | Punto de entrada: arranca React | el navegador |
| `app/App.tsx` | Define las rutas (`/login`, `/`) | `main.tsx` |
| `app/guards.tsx` | Porteros: `RutaPrivada` (exige sesión) y `RutaPublica` (login) | `App.tsx` |
| `app/navegacion.ts` | Lista de opciones del menú hamburguesa | `SidebarContent` |
| `components/layout/` | Estructura con sesión iniciada: barra superior fija (botón hamburguesa, logo y menú del usuario) y debajo el menú lateral (laptop, se desliza al ocultarse) o el cajón (celular) | `App.tsx` |
| `features/usuarios/` | Registrar usuario (solo admin, solo alta): formulario, validación, API y pantalla de confirmación. Ruta `/usuario/nuevo` protegida por `RutaAdmin`; los roles salen de `tbRol` vía `/api/catalogos` | `features/catalogos`, `lib/validaciones` |
| `features/cuenta/` | Cambiar la contraseña del usuario: ventana, validación y API. Se abre desde el menú del usuario de la barra superior | `components/layout` |
| `pages/` | Pantallas sueltas (por ahora `InicioPage`: citas de hoy por hora y accesos rápidos) | `App.tsx` |
| `features/pacientes/` | Registro de paciente nuevo y el buscador de pacientes (`PacienteSelector`, reutilizable) | `App.tsx` |
| `features/ventas/` | Pagos: la lista de segundos abonos pendientes (`/pago`) y el formulario de nuevo pago (`/pago/nuevo`) con paquete, monto, comprobante, motivo y primera cita | `App.tsx` |
| `features/agenda/` | Calendario de la semana (`/agenda`, lunes a sábado) con las citas: semana completa en laptop, un día a la vez en celular, y flechas para cambiar de semana. También da `AgendaDeHoy` (citas de hoy por hora) a la pantalla de inicio | `App.tsx` |
| `features/citas/` | Formulario para agendar citas (`/cita/nueva`): qué sesión usa el paciente, quién atiende, fecha y hora. `SeleccionHorario` y `SelectorHora` también los usa el formulario de pagos | `App.tsx`, `features/ventas` |
| `features/catalogos/` | Pide una sola vez los combos (canales, paquetes, etc.); `ConCatalogos` muestra carga o error | formularios |
| `lib/useConsulta.ts` | Hook único para pedir datos que cambian (búsquedas, cupos, pagos pendientes) | `features/*` |
| `lib/fechas.ts` | Cálculos de fechas (sumar días, lunes de la semana, día de la semana, fecha larga, nombres de días) sin sorpresas de zona horaria | `features/agenda` |
| `lib/formularios.ts` | Reparte los errores del servidor entre campos y lleva la vista al primer error | hooks de formularios |
| `features/auth/` | Todo lo del login, junto en un solo lugar | `App.tsx` |
| ↳ `pages/LoginPage.tsx` | Arma la pantalla: panel de marca + formulario | `App.tsx` |
| ↳ `components/` | Piezas visuales del login (`LoginForm`, `BrandPanel`) | `LoginPage` |
| ↳ `hooks/useLoginForm.ts` | Lógica del formulario: valores, validar, enviar | `LoginForm` |
| ↳ `schemas/login.schema.ts` | Reglas de validación (zod) del formulario | `useLoginForm` |
| ↳ `context/AuthProvider.tsx` | Guarda quién inició sesión y comparte `iniciarSesion` / `cerrarSesion` | toda la app |
| ↳ `auth.api.ts` | Las llamadas HTTP del login (`/auth/login`, `/auth/me`) | `AuthProvider` |
| ↳ `token-storage.ts` | Guarda y lee el token en el navegador | `AuthProvider`, `lib/api.ts` |
| `lib/api.ts` | Cliente HTTP único: agrega el token y traduce los errores | todos los `*.api.ts` |
| `components/ui/` | Piezas reutilizables: botón, campos, combo, archivo, alerta, tarjeta, sección | pantallas |
| `components/brand/Logo.tsx` | El logo de Kinetia | pantallas |
| `index.css` | Colores y tipografía de la marca | toda la app |

### Backend (`backend/src/`)

| Carpeta / archivo | Para qué sirve | Quién lo usa |
|---|---|---|
| `index.ts` | Enciende el servidor en el puerto 3001 | `npm run dev` |
| `app.ts` | Arma Express: CORS, JSON, rutas y manejo de errores | `index.ts` |
| `routes/` | Dice qué URL llama a qué controller (y qué permisos pide) | `app.ts` |
| `middlewares/auth.ts` | `autenticar` (¿hay sesión?) y `autorizar` (¿tiene el rol?) | `routes` |
| `middlewares/errores.ts` | Convierte cualquier error en una respuesta JSON clara | `app.ts` |
| `controllers/` | Reciben la petición, validan con zod y llaman al service | `routes` |
| `schemas/` | Reglas de validación (DNI de 8 dígitos, fechas, montos...) | `controllers` |
| `services/` | **El cerebro**: reglas de negocio y consultas SQL | `controllers` |
| `config/db.ts` | Conexión a MySQL y transacciones | `services` |
| `config/negocio.ts` | Números del negocio (10 sesiones, 6 meses, 7 días, 1 hora) | `services` |
| `config/upload.ts` | Dónde y cómo se guardan comprobantes y logo | `routes` |
| `config/env.ts` | Lee y valida el archivo `.env` | todo el backend |
| `errors/AppError.ts` | Error "esperado" con su código HTTP (400, 404, 409...) | `services`, `middlewares` |
| `docs/` | La descripción de la API (OpenAPI) que muestra Swagger en `/swagger`: rutas por área y los datos que recibe y devuelve cada una | `app.ts` |
| `utils/` | Ayudas pequeñas (códigos P0001/V0001, búsquedas, fechas) | `services` |

### Otras carpetas de la raíz

| Carpeta | Contenido |
|---|---|
| `database/` | `kinetia_schema.sql`: todas las tablas, vistas y datos iniciales, en un solo archivo |
| `logo/` | Imágenes del logo (el frontend las importa de aquí) |
| `backend/uploads/comprobantes/` | Capturas de pago subidas (privadas, no públicas) |
| `docs/` | Esta documentación |

---

## 3. Secuencia: iniciar sesión (de la pantalla a la base de datos)

Es el recorrido completo. Los números indican el orden.

```mermaid
sequenceDiagram
  autonumber
  actor U as Usuario
  participant LF as LoginForm.tsx
  participant UH as useLoginForm.ts
  participant ZS as login.schema.ts
  participant AP as AuthProvider.tsx
  participant AA as auth.api.ts
  participant LA as lib/api.ts
  participant RT as routes/auth.routes.ts
  participant CT as auth.controller.ts
  participant SC as schemas/auth.schema.ts
  participant SV as auth.service.ts
  participant DB as config/db.ts
  participant MY as MySQL

  U->>LF: Escribe usuario y contraseña y pulsa Ingresar
  LF->>UH: enviar()
  UH->>ZS: safeParse(valores)
  alt Faltan datos
    ZS-->>UH: errores por campo
    UH-->>LF: muestra "Ingresa tu usuario"
  else Datos completos
    UH->>AP: iniciarSesion(credenciales)
    AP->>AA: iniciarSesion()
    AA->>LA: apiFetch POST /auth/login
    LA->>RT: HTTP POST /api/auth/login
    RT->>CT: login(req, res)
    CT->>SC: loginSchema.parse(body)
    CT->>SV: iniciarSesion(usuario, password)
    SV->>DB: select usuario por nombre
    DB->>MY: SELECT ... FROM tbUsuario JOIN tbRol
    MY-->>DB: fila con password_hash
    DB-->>SV: usuario
    SV->>SV: bcrypt.compare(password, hash)
    alt Clave incorrecta
      SV-->>CT: AppError 401
      CT-->>LA: 401 "Usuario o contraseña incorrectos"
      LA-->>UH: lanza ApiError
      UH-->>LF: muestra la alerta roja
    else Clave correcta
      SV-->>CT: token JWT + datos del usuario
      CT-->>LA: 200 con el token
      LA-->>AP: respuesta
      AP->>AP: guarda token (token-storage.ts) y estado "autenticado"
      AP-->>UH: usuario
      UH-->>LF: alIngresar(usuario)
      LF-->>U: navega a "/" (InicioPage)
    end
  end
```

**En palabras:**
1. La pantalla (`LoginForm`) no sabe nada de HTTP: solo le pasa lo escrito a su hook `useLoginForm`.
2. El hook valida primero en el navegador (rápido, sin molestar al servidor).
3. Si todo está bien, pide a `AuthProvider` iniciar sesión, que usa `auth.api.ts` y este a `lib/api.ts`.
4. En el servidor el pedido pasa por **routes → controller → service → db → MySQL**, y la respuesta vuelve por el mismo camino.
5. Solo el **service** decide si la contraseña es correcta.

---

## 4. Secuencia: abrir la app y proteger las pantallas

Qué pasa cuando alguien entra a la página (o la recarga):

```mermaid
sequenceDiagram
  autonumber
  actor U as Usuario
  participant MN as main.tsx
  participant AP as App.tsx
  participant AU as AuthProvider.tsx
  participant TS as token-storage.ts
  participant GD as guards.tsx
  participant LA as lib/api.ts
  participant BE as Backend /api/auth/me

  U->>MN: Abre la página
  MN->>AP: renderiza la app
  AP->>AU: envuelve todas las rutas
  AU->>TS: obtener() token guardado
  alt No hay token
    TS-->>AU: null
    AU->>GD: estado "anonimo"
    GD-->>U: RutaPrivada redirige a /login
  else Hay token
    TS-->>AU: token
    AU->>GD: estado "cargando"
    GD-->>U: PantallaCarga
    AU->>LA: obtenerPerfil()
    LA->>BE: GET /api/auth/me con Authorization Bearer
    alt Token válido
      BE-->>AU: datos del usuario
      AU->>GD: estado "autenticado"
      GD-->>U: muestra la pantalla pedida
    else Token vencido o inválido
      BE-->>LA: 401
      LA->>AU: alExpirarSesion() limpia el token
      AU->>GD: estado "anonimo"
      GD-->>U: redirige a /login
    end
  end
```

---

## 5. Secuencia: una petición normal al backend (ejemplo: registrar un pago)

Es el patrón que seguirán **todas** las pantallas nuevas (pacientes, pagos, citas):

```mermaid
sequenceDiagram
  autonumber
  participant FE as Pantalla (frontend)
  participant AP as app.ts
  participant RT as routes/venta.routes.ts
  participant AU as middlewares/auth.ts
  participant UP as config/upload.ts (multer)
  participant CT as venta.controller.ts
  participant SC as schemas/venta.schema.ts
  participant SV as venta.service.ts
  participant CS as cita.service.ts
  participant DB as config/db.ts
  participant MY as MySQL
  participant ER as middlewares/errores.ts

  FE->>AP: POST /api/ventas con datos y comprobante
  AP->>AP: cors y express.json
  AP->>RT: /api/ventas
  RT->>AU: autenticar (valida el token JWT)
  AU-->>RT: req.usuario = id y rol
  RT->>UP: subirComprobante guarda el archivo con nombre único
  UP-->>RT: req.file
  RT->>CT: registrar(req, res)
  CT->>SC: crearVentaSchema.parse(datos)
  CT->>SV: registrar(datos, archivo, idUsuario)
  SV->>DB: withTransaction (BEGIN)
  SV->>MY: valida paciente, paquete, precio, convenio y comprobante
  SV->>CS: validarHorarioDisponible (cupo, horario, fisioterapeuta)
  SV->>MY: INSERT tbVenta y asigna código V0001
  SV->>MY: INSERT patologías de la venta
  SV->>CS: agendarEnTransaccion (primera cita)
  CS->>MY: INSERT tbCita
  SV->>DB: COMMIT
  SV-->>CT: venta creada
  CT-->>FE: 201 con la venta
  Note over SV,ER: Si algo falla antes del COMMIT: ROLLBACK, se borra el comprobante<br/>y el error pasa por errores.ts, que responde 400, 404 o 409
```

**Por qué todo va en una transacción:** o se guarda la venta **y** su cita, o no se guarda nada.
Así nunca queda un pago sin cita.

---

## 6. Dónde toco si quiero...

| Quiero... | Voy a... |
|---|---|
| Cambiar un precio | Tabla `tbPaquetePrecio` (base de datos) |
| Cambiar "10 sesiones", "6 meses", "7 días", "1 hora" | `backend/src/config/negocio.ts` |
| Cambiar el horario o el cupo de 3 por hora | Tabla `tbHorarioAtencion` |
| Agregar un motivo de cancelación, canal o convenio | Su tabla de catálogo (`tbMotivoCancelacion`, `tbCanalCaptacion`, `tbConvenio`) |
| Cambiar los colores de la marca | `src/index.css` |
| Crear un endpoint nuevo | `schemas/` → `services/` → `controllers/` → `routes/` (en ese orden) |
| Crear una pantalla nueva | Carpeta `src/features/<nombre>/` (pages, components, hooks, `*.api.ts`), su ruta en `app/App.tsx` y su opción en `app/navegacion.ts` |

## 7. Cómo se corre en tu computadora

Dos terminales, las dos encendidas a la vez:

| Terminal | Carpeta | Comando | Queda en |
|---|---|---|---|
| Backend | `backend/` | `npm run dev` | http://localhost:3001 |
| Frontend | raíz | `npm run dev` | http://localhost:5173 |

Con el backend encendido, la documentación interactiva de la API está en http://localhost:3001/swagger (solo en desarrollo: con `NODE_ENV=production` no se muestra).

En desarrollo, Vite reenvía todo lo que empiece con `/api` al backend (el "proxy"). Por eso
el frontend llama a `/api/...` y nunca escribe `localhost:3001`.
