# Changelog

## v0.6.0 - Buzón y Mesa de Intercambios Online con Límite Mensual [SUB-20-2]

### Añadido
- Modelos tipados (`src/app/core/models/trade.models.ts`) y servicio reactivo `TradeService` (`src/app/core/services/trade.service.ts`) con Signals (`monthlyWebTradesLeft`, `incoming`, `outgoing`, `history`, `partners`) conectado a `/trades/offer`, `/trades/pending`, `/trades/accept`, `/trades/reject` y `/trades/partners`.
- Nueva ruta protegida `/trades` (`src/app/app.routes.ts`) y componente `Trades` (`src/app/trades/`) con:
  - Indicador permanente de cupo mensual (`X/3 disponibles`) y alertas visuales de último intercambio o bloqueo al alcanzar `0/3`.
  - Bandeja de ofertas recibidas y enviadas con **previsualización comparativa** lado a lado (sprites, nombres, nivel y stats totales) y acciones para aceptar, rechazar o cancelar.
  - Mesa de nueva oferta con selección de tu Digimon (bloqueando visualmente los que están `isWalking`), buscador de entrenadores por username y comparativa previa al envío.
- Contador de intercambios mensuales disponibles y acceso directo `Trades` en el perfil (`src/app/profile/profile.html`, `profile.ts`).
- Suite de 3 pruebas unitarias en `src/app/core/services/trade.service.spec.ts` cubriendo carga de pendientes, aceptación con descuento de cupo y rechazo/cancelación.

### Archivos creados y modificados
- `src/app/core/models/trade.models.ts`, `src/app/core/services/trade.service.ts`, `trade.service.spec.ts` - Modelos, servicio HTTP y tests de intercambios.
- `src/app/trades/trades.ts`, `trades.html`, `trades.css` - Componente completo de Buzón y Mesa de Intercambios.
- `src/app/profile/profile.ts`, `profile.html` y `src/app/app.routes.ts` - Contador mensual en perfil y registro de ruta `/trades`.

---

## v0.5.0 - Pantalla de Mapas de Granja, Digimons Independientes y Textura Reactiva [SUB-15-2] [SUB-15-3]

### Añadido
- Nueva ruta protegida `/farms` y componente completo `Farms` (`src/app/farms/`) con diseño responsive a pantalla completa sin scroll, mostrando los 4 escenarios oficiales (*Pradera Digital*, *Llanura de Bestias*, *Nido Celeste*, *Volcán del Dragón*), sus miniaturas locales (`public/assets/farms/*.png`), descripción y contador de Digimons asignados a cada mapa.
- Componente `FarmBackgroundSelectorComponent` (`src/app/shared/components/farm/farm-background-selector.ts`) con vista previa de miniaturas y suite de pruebas unitarias (`farm-background-selector.spec.ts`).
- Botón de acceso directo en el HUD de la granja (`src/app/shared/components/farm/farm-toolbar.ts`) con miniatura del escenario activo para navegar a `/farms`.
- Filtrado independiente de Digimons por mapa en `FarmCanvasComponent` (`farm-canvas.ts`) y `FarmToolbarComponent` (`(d.farmMap ?? 'default') === activeThemeId()`), con actualización reactiva de la textura de fondo y entidades en el Canvas 2D mediante Signals.
- Selector **Mapa en Granja** en la ficha de cada Digimon (`src/app/digimon/digimon.html`, `digimon.ts`, `digimon.service.ts`) conectado a `PATCH /api/v1/digimons/:id` con rollback automático si falla la petición.

### Archivos creados y modificados
- `src/app/farms/farms.ts`, `farms.html`, `farms.css` - Pantalla de selección de mapas de la Digigranja.
- `src/app/shared/components/farm/farm-background-selector.ts`, `farm-background-selector.css`, `farm-background-selector.spec.ts` - Selector visual de fondos y prueba unitaria.
- `src/app/shared/components/farm/farm-toolbar.ts`, `farm-toolbar.css` - Botón con miniatura hacia `/farms` y contador filtrado por mapa.
- `src/app/shared/components/farm/farm-canvas.ts` - Renderizado reactivo de textura de fondo y filtrado de entidades por mapa.
- `src/app/core/models/farm.models.ts`, `digimon.models.ts` y `src/app/core/services/farm.service.ts`, `digimon.service.ts` - Soporte de `thumbnailUrl` y `farmMap`.
- `src/app/digimon/digimon.ts`, `digimon.html`, `digimon.css` y `src/app/app.routes.ts` - Selector de mapa por Digimon y registro de `/farms`.

---

## v0.4.0 - Tienda Virtual, Filtrado por Tipo y Selector de Cantidades [SUB-14-3]

### Añadido
- Modelos tipados (`src/app/core/models/shop.models.ts`) y servicio `ShopService` (`src/app/core/services/shop.service.ts`) con Angular Signals (`items`, `balance`, `isLoading`, `isBuying`) conectado a `GET /shop/items`, `GET /users/balance` y `POST /shop/buy`.
- Pantalla completa de Tienda (`src/app/store/`) con monedero en vivo de **Bits** y **Digirubíes** (renombrando los iconos a `public/assets/currencies/bits.png` y `digirubies.png`).
- Menús independientes gobernados por un único estado reactivo (`activeSection`) entre las pestañas superiores (`Mega Oferta`, `Recursos`, `Tienda de eventos`) y laterales (`Paquetes de inicio`, `Paquetes de Digimon`, `Paquetes de recursos`, `Paquetes de granjero`, `Paquetes de coleccionista`).
- Sub-filtro por tipo de objeto dentro de `Recursos` (`Todos`, `Comida`, `Curación`, `Chips`, `Paseo`, `Huevos`).
- Tarjeta destacada para `Mega Oferta` y modal de confirmación de compra con desglose de contenido de paquetes, selector de cantidades (`-` / `+`) para productos apilables, cálculo dinámico del total y feedback sonoro (`success` / `error`) mediante `AudioService`.
- Suite de 3 pruebas unitarias en `src/app/core/services/shop.service.spec.ts` verificando carga de catálogo, consulta de saldo y actualización automática tras la compra.

### Archivos creados y modificados
- `src/app/core/models/shop.models.ts` - Interfaces de productos, saldo y respuestas de compra.
- `src/app/core/services/shop.service.ts` - Servicio HTTP reactivo de la tienda.
- `src/app/core/services/shop.service.spec.ts` - Pruebas unitarias con `HttpTestingController`.
- `src/app/store/store.ts`, `store.html`, `store.css` - Componente de tienda, filtros y modal de confirmación.
- `public/assets/currencies/bits.png` y `public/assets/currencies/digirubies.png` - Iconos unificados de divisas.

---

## v0.3.0 - Servicio de Audio con Control de Mute y Ganancia [SUB-12-1]

### Añadido
- Modelos tipados y catálogo extensible de audio (`src/app/core/models/audio.models.ts`) con soporte para canales independientes de música ambiental (BGM) y efectos de sonido (SFX).
- Configuración inicial en `SFX_CATALOG` para los efectos disponibles (`click`, `feed`, `error`, `success`) en formato `.mp3`, dejando tipados y preparados sin errores los eventos futuros (`train`, `rest`, `level_up`, `evolution`, `hatch`).
- Servicio reactivo `AudioService` (`src/app/core/services/audio.service.ts`) basado en Angular Signals (`masterVolume`, `musicVolume`, `sfxVolume`, `isMasterMuted`, `isMusicMuted`, `isSfxMuted`, `effectiveMusicVolume`, `effectiveSfxVolume`).
- Persistencia automática de preferencias sonoras en `localStorage` (`dg_audio_preferences`) con validación y acotamiento seguro en rango `[0, 1]`.
- Control de ganancia independiente y multiplicación de ganancia maestra para música de fondo en bucle suave (`playBgm`, `pauseBgm`, `resumeBgm`, `stopBgm`) y efectos de baja latencia mediante clonación de nodos HTMLAudioElement y precarga (`preloadSfx`).
- Gestión transparente de la política de reproducción automática de navegadores (*Autoplay Policy*) con desbloqueo en la primera interacción del usuario (`pointerdown`, `keydown`, `touchstart`) y respaldo sintetizado retro con Web Audio API (`OscillatorNode` + `GainNode`) cuando un archivo aún no está disponible.
- Estructura de directorios lista en `public/assets/audio/bgm/` y `public/assets/audio/sfx/`.
- Suite de 9 pruebas unitarias automatizadas en `src/app/core/services/audio.service.spec.ts` cubriendo persistencia, clamping, mute independiente, autoplay unlock y degradación segura.

### Archivos creados
- `src/app/core/models/audio.models.ts` - Tipos de pistas/efectos, preferencias por defecto y catálogos `SFX_CATALOG` y `BGM_CATALOG`
- `src/app/core/services/audio.service.ts` - Servicio global de audio con Signals, Web Audio API y sincronización en `localStorage`
- `src/app/core/services/audio.service.spec.ts` - Pruebas unitarias con Vitest y TestBed
- `public/assets/audio/bgm/.gitkeep` - Directorio destinado a las pistas de música ambiental en formato `.mp3`
- `public/assets/audio/sfx/.gitkeep` - Directorio destinado a los efectos de sonido en formato `.mp3`

---

## v0.2.3 - Interceptor HTTP de Autorización Bearer y Protección de Rutas [SUB-02-3]

### Añadido
- Interceptor HTTP funcional `authInterceptor` (`src/app/core/interceptors/auth.interceptor.ts`) para inyección automática de la cabecera `Authorization: Bearer <token>` en todas las peticiones salientes
- Registro de `withInterceptors([authInterceptor])` en la configuración global de `provideHttpClient` en `src/app/app.config.ts`
- Guardia de enrutamiento funcional `authGuard` (`src/app/core/guards/auth.guard.ts`) para control de acceso a vistas protegidas
- Protección de la ruta `/home` con `canActivate: [authGuard]` para impedir accesos anónimos y redirigir al login
- Método `getProfile` en `AuthService` para la consulta del perfil del usuario autenticado contra `/auth/me`

### Archivos creados
- `src/app/core/interceptors/auth.interceptor.ts` - Interceptor de cabecera Bearer
- `src/app/core/guards/auth.guard.ts` - Guardia de navegación para rutas protegidas

### Archivos modificados
- `src/app/app.config.ts` - Inclusión de `withInterceptors([authInterceptor])`
- `src/app/app.routes.ts` - Aplicación de `authGuard` a la ruta `/home`
- `src/app/core/services/auth.service.ts` - Incorporación del método `getProfile`

---

## v0.2.2 - Servicio de Autenticación y Formularios Reactivos de Login y Registro [SUB-02-2]

### Añadido
- Servicio `AuthService` (`src/app/core/services/auth.service.ts`) para la comunicación HTTP con los endpoints de login y registro
- Gestión reactiva del estado de usuario autenticado mediante Signals de Angular (`currentUser`, `isAuthenticated`)
- Persistencia del token JWT y de la sesión del usuario en `localStorage`
- Configuración de variables de entorno de desarrollo (`src/environments/environment.ts`) con la URL base de la API REST
- Configuración de `provideHttpClient()` en `src/app/app.config.ts`
- Modelos TypeScript tipados para autenticación (`src/app/core/models/auth.models.ts`)
- Validador personalizado `passwordsMatchValidator` para comprobar coincidencia entre contraseñas en el registro
- Estilos visuales para mensajes de error de campo (`.field-error`) y alertas del servidor (`.auth-alert-error`)
- Estado de carga e inhabilitación temporal de botones durante peticiones en vuelo para prevenir envíos duplicados

### Modificado
- Vista de **Login** (`src/app/login/`): migración de `FormsModule` a `ReactiveFormsModule`, validaciones de campos requeridos y longitud, captura de errores HTTP y redirección automática tras autenticación exitosa
- Vista de **Registro** (`src/app/register/`): migración a formulario reactivo con validación de formato de email, longitud mínima, confirmación de contraseña y gestión de respuestas de conflicto

### Archivos creados
- `src/environments/environment.ts` - Configuración de entorno local y endpoints de la API
- `src/app/core/models/auth.models.ts` - Interfaces tipadas de datos de autenticación
- `src/app/core/services/auth.service.ts` - Servicio de consumo HTTP y gestión de sesión

### Archivos modificados
- `src/app/app.config.ts` - Inclusión de `provideHttpClient` en los proveedores de la aplicación
- `src/app/login/login.ts` - Controlador reactivo del formulario de inicio de sesión
- `src/app/login/login.html` - Plantilla con vinculación reactiva, alertas y mensajes de error
- `src/app/login/login.css` - Estilos para alertas de error y estado deshabilitado del botón
- `src/app/register/register.ts` - Controlador reactivo del formulario de registro y validador de contraseña
- `src/app/register/register.html` - Plantilla con vinculación reactiva y mensajes de validación
- `src/app/register/register.css` - Estilos para alertas de error y validaciones

---

## v0.2.1 - Corrección Arquitectónica: Desacoplamiento de Prisma y Limpieza de Persistencia [SUB-02-1]

### Modificado
- Desacoplamiento completo de la capa de persistencia en el cliente web según los requisitos de arquitectura por capas del proyecto (Sección 1 y 2 de las rúbricas)
- Saneamiento de `package.json` mediante la eliminación de dependencias de servidor y ORM no aplicables a un cliente Angular en navegador
- Reducción del árbol de dependencias (`node_modules`) mediante `npm prune`, eliminando 174 paquetes huérfanos para aligerar el proyecto
- Delegación formal del acceso a datos hacia la API REST del backend, dejando el cliente preparado para el consumo mediante `AuthService` y `HttpClient`

### Eliminado
- `prisma.config.ts` - Archivo de configuración de Prisma eliminado del frontend
- `prisma/` - Directorio de esquema y contratos de Prisma 8 (`contract.prisma`, `contract.json`, `contract.d.ts`) eliminado
- `migrations/` - Snapshots y migraciones de base de datos eliminadas del cliente web

### Archivos modificados
- `package.json` - Retirada de dependencias `@prisma/client`, `@prisma/orm-postgres` y `prisma`

### Archivos eliminados
- `prisma.config.ts`
- `prisma/contract.prisma`
- `prisma/contract.json`
- `prisma/contract.d.ts`
- `migrations/app/20261109T1709_init_users_credentials/migration.json`
- `migrations/app/20261109T1709_init_users_credentials/migration.ts`
- `migrations/app/20261109T1709_init_users_credentials/ops.json`
- `migrations/snapshots/ee291a282e27fa83b06404ab7f87c15c276844be823174f3494305a68562b723/contract.d.ts`
- `migrations/snapshots/ee291a282e27fa83b06404ab7f87c15c276844be823174f3494305a68562b723/contract.json`

---

## v0.2.0 - Pantallas de Login y Registro, Fondo DGHome, Iconos Reutilizables y Enrutamiento

### Añadido
- Vista completa de **Login** (`/login`) con formulario de acceso (email/username + password), enlaces de navegación y accesos sociales
- Vista completa de **Registro** (`/register`) con campos para username, email, contraseña y repetición de contraseña
- Vista principal de **Home** (`/home`) con cabecera interactiva, barra lateral de navegación y área de mapa
- Componente standalone reutilizable **`<app-icon>`** (`src/app/shared/components/icon/`) para centralizar y unificar todos los iconos vectoriales de la aplicación
- Configuración de enrutador Angular en `src/app/app.routes.ts` con redirección por defecto a `/login` y navegación fluida entre vistas
- Imagen de fondo temática de DGHome (`public/bg-dghome.jpg`) integrada en las vistas de autenticación

### Vistas y navegación
- `GET /` - Redirección automática a `/login`
- `GET /login` - Pantalla de inicio de sesión con enlaces a registro y recuperación
- `GET /register` - Pantalla de alta de nuevos usuarios con enlace a login
- `GET /home` - Pantalla principal con layout de navegación lateral y superior

### Componentes y diseño
- **Componente Reutilizable `<app-icon>`**:
  - Sustitución de bloques SVG inline repetitivos por etiquetas semánticas y legibles (`<app-icon name="user" />`)
  - Soporte de 12 iconos vectoriales con tipado estricto `IconName`: `logo-dino`, `banner`, `home`, `user`, `settings`, `lock`, `mail`, `bell`, `map`, `facebook`, `twitter`, `apple`
  - Escalado automático y control de dimensiones dinámicas
- **Paleta de colores pixel-art y metálica (fiel a los diseños)**:
  - Cabecera y barra lateral en azul celeste degradado (`#80d0ff` a `#5ab8f5`)
  - Botones de navegación y botones de acción en plateado metálico degradado (`#eef3f7` a `#b0bec9`) con bordes marinos (`#1a3a52`)
  - Botones de barra lateral en degradado verde menta / aguamarina (`#c8f0e4` a `#68c4a4`) con bordes verde oscuro (`#1a4a5a`)
  - Tarjeta de autenticación oscura semitransparente (`rgba(10, 14, 22, 0.88)`) con sombras difuminadas

### Archivos creados
- `src/app/shared/components/icon/icon.ts` - Lógica y tipado del componente reutilizable de iconos
- `src/app/shared/components/icon/icon.html` - Catálogo de vectores SVG gestionados mediante `@switch` nativo
- `src/app/shared/components/icon/icon.css` - Estilos de alineación y display del icono
- `src/app/login/login.ts` - Componente del controlador de inicio de sesión
- `src/app/login/login.html` - Plantilla maquetada del login con tarjeta de acceso
- `src/app/login/login.css` - Estilos visuales de la vista de login
- `src/app/register/register.ts` - Componente del controlador de registro
- `src/app/register/register.html` - Plantilla del formulario de registro
- `src/app/register/register.css` - Estilos visuales de la vista de registro
- `src/app/home/home.ts` - Componente de la vista principal Home
- `src/app/home/home.html` - Plantilla con layout de cabecera, sidebar y mapa
- `src/app/home/home.css` - Estilos del layout general y botones
- `public/bg-dghome.jpg` - Fondo de DGHome para las vistas de autenticación

---

## v0.1.0 - Proyecto base

### Añadido
- Inicialización del proyecto Angular 22 con **Standalone Components**
- Configuración de TypeScript (`tsconfig.json` y `tsconfig.app.json`)
- Configuración de Angular CLI (`angular.json`) con rutas de assets y estilos globales
- Estructura base de enrutamiento y contenedor raíz (`src/app/app.ts`)
- Configuración de exclusión de Git (`.gitignore`)
- Scripts de desarrollo (`npm start`), compilación (`npm run build`) y pruebas (`npm test`)

### Scripts configurados
```bash
npm start     # Servidor local de desarrollo (ng serve)
npm run build # Compilación de producción optimizada
npm test      # Ejecución de pruebas unitarias
```

### Archivos creados
- `package.json` - Definición del proyecto y dependencias de Angular
- `angular.json` - Configuración de compilación y empaquetado de Angular CLI
- `tsconfig.json` - Configuración base del compilador TypeScript
- `tsconfig.app.json` - Configuración de compilación para la aplicación Angular
- `src/index.html` - Documento HTML base con fuentes tipográficas Inter
- `src/main.ts` - Bootstrap de la aplicación Angular standalone
- `src/styles.css` - Estilos globales de reseteo
- `.gitignore` - Reglas de exclusión para dependencias y temporales
