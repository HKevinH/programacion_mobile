# 📱 Mobile Frontend — Ionic + Angular

Aplicación móvil construida con **Ionic 8 + Angular 20**, siguiendo **Clean Architecture** estricta, preparada para escalar a nivel empresarial.

---

## 📋 Tabla de Contenidos

- [Requisitos](#-requisitos)
- [Instalación](#-instalación)
- [Scripts Disponibles](#-scripts-disponibles)
- [Arquitectura](#-arquitectura-clean-architecture)
- [Estructura de Carpetas](#-estructura-de-carpetas)
- [Flujo de Dependencias](#-flujo-de-dependencias)
- [Cómo Crear un Nuevo Feature](#-cómo-crear-un-nuevo-feature)
- [Autenticación](#-autenticación)
- [Temas (Dark / Light)](#-temas-dark--light)
- [Convenciones de Código](#-convenciones-de-código)
- [Reglas Estrictas](#-reglas-estrictas)

---

## 🛠 Requisitos

| Herramienta | Versión mínima |
|-------------|---------------|
| Node.js     | 18.x          |
| npm         | 9.x           |
| Angular CLI | 20.x          |
| Ionic CLI   | 8.x           |

---

## 🚀 Instalación

```bash
# Clonar el repositorio
git clone <url-del-repo>
cd mobile/frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run start
# → http://localhost:8100
```

---

## 📜 Scripts Disponibles

| Comando           | Descripción                            |
|-------------------|----------------------------------------|
| `npm run start`   | Servidor de desarrollo (port 8100)     |
| `npm run build`   | Build de producción                    |
| `npm run test`    | Ejecutar tests unitarios               |
| `npm run lint`    | Ejecutar ESLint                        |

---

## 🏗 Arquitectura (Clean Architecture)

El proyecto sigue **Clean Architecture** con 4 capas bien definidas. Las dependencias siempre apuntan **hacia adentro** (de afuera hacia el dominio):

```
┌─────────────────────────────────────────────┐
│              PRESENTATION                   │
│   Pages, Components, State, Guards          │
│                    ↓                        │
│              APPLICATION                    │
│   Use Cases, DTOs, Validators               │
│                    ↓                        │
│                DOMAIN                       │
│   Entities, Repositories (abstract),        │
│   Value Objects                             │
│                    ↑                        │
│            INFRASTRUCTURE                   │
│   HTTP Repos, Interceptors, Mappers,        │
│   Token Service                             │
└─────────────────────────────────────────────┘
```

### Capas explicadas

| Capa | Responsabilidad | Depende de | Ejemplo |
|------|----------------|------------|---------|
| **Domain** | Entidades puras, contratos (interfaces/abstractas), Value Objects | Nada (es el centro) | `User`, `AuthRepository` (abstract), `Email` VO |
| **Application** | Casos de uso, DTOs, validaciones | Solo Domain | `LoginUserUseCase`, `AuthValidators` |
| **Infrastructure** | Implementaciones concretas (HTTP, Storage, APIs) | Domain + Application | `HttpAuthRepository`, `TokenService`, `AuthInterceptor` |
| **Presentation** | UI, estado reactivo, guards, formularios | Application + Domain | `LoginPage`, `AuthState`, `AuthGuard` |

---

## 📁 Estructura de Carpetas

```
src/app/
├── core/                          ← Servicios globales singleton
│   ├── core.module.ts             ← HttpClient, Interceptor, ErrorHandler, Auth providers
│   └── services/
│       ├── api.service.ts         ← Cliente HTTP centralizado
│       ├── theme.service.ts       ← Gestión de temas dark/light
│       ├── socket.service.ts      ← Cliente WebSocket (Socket.IO)
│       ├── loading.service.ts     ← Loading overlay global
│       └── error-handler.service.ts ← Manejo centralizado de errores
│
├── shared/                        ← Componentes, pipes y directivas reutilizables
│   └── shared.module.ts           ← Re-exporta CommonModule, FormsModule, IonicModule
│
├── home/                          ← Layout principal con Bottom Tabs
│   ├── tabs-layout/               ← Componente de barra inferior
│   ├── home.module.ts
│   └── home-routing.module.ts     ← Rutas de tabs (groups, chats, profile)
│
├── features/                      ← Features organizados por dominio
│   ├── auth/                      ← Feature de autenticación
│   │   ├── domain/
│   │   │   ├── entities/          ← User, AuthSession
│   │   │   ├── repositories/      ← AuthRepository (abstracto)
│   │   │   └── value-objects/     ← Email, Password
│   │   ├── application/
│   │   │   ├── dtos/              ← AuthResponseDto, LoginRequestDto
│   │   │   ├── use-cases/         ← RegisterUser, LoginUser, LogoutUser
│   │   │   └── validators/        ← AuthValidators
│   │   ├── infrastructure/
│   │   │   ├── interceptors/      ← AuthInterceptor (Bearer token)
│   │   │   ├── mappers/           ← AuthMapper (DTO → Entity)
│   │   │   ├── repositories/      ← HttpAuthRepository
│   │   │   └── services/          ← TokenService (localStorage)
│   │   └── presentation/
│   │       ├── guards/            ← AuthGuard, NoAuthGuard
│   │       ├── state/             ← AuthState (BehaviorSubject)
│   │       └── pages/
│   │           ├── login/
│   │           └── register/
│   │
│   ├── groups/                    ← Feature de grupos
│   │   └── presentation/
│   │       └── pages/groups/
│   │
│   ├── chats/                     ← Feature de chats
│   │   └── presentation/
│   │       └── pages/chats/
│   │
│   └── profile/                   ← Feature de perfil
│       └── presentation/
│           └── pages/profile/
│
├── app.module.ts                  ← Módulo raíz
├── app-routing.module.ts          ← Rutas principales con guards
└── app.component.ts               ← Componente raíz (inicializa tema)
```

---

## 🔄 Flujo de Dependencias

### Flujo de una petición (ej. Login)

```
LoginPage (form submit)
    ↓
AuthState.login(email, password)           ← Presentation: maneja estado
    ↓
LoginUserUseCase.execute(email, password)  ← Application: valida, delega
    ↓
AuthRepository.login(params)               ← Domain: contrato abstracto
    ↓
HttpAuthRepository.login(params)           ← Infrastructure: HTTP real
    ↓
ApiService.post('/auth/login', body)       ← Core: HTTP centralizado
    ↓
AuthInterceptor                            ← Agrega Bearer token automáticamente
    ↓
AuthMapper.toDomainSession(dto)            ← Infrastructure: DTO → Entity
    ↓
TokenService.setTokens(access, refresh)    ← Infrastructure: persiste en localStorage
    ↓
AuthState.onAuthSuccess(session)           ← Presentation: actualiza estado
    ↓
Router.navigate(['/home'])                 ← Navegación
```

### Inversión de Dependencias

```typescript
// Domain define el contrato (puerto):
export abstract class AuthRepository {
  abstract login(params: LoginParams): Observable<AuthSession>;
}

// Infrastructure implementa el contrato (adaptador):
export class HttpAuthRepository extends AuthRepository {
  login(params: LoginParams): Observable<AuthSession> {
    return this.api.post<AuthResponseDto>('/auth/login', params).pipe(
      map(dto => AuthMapper.toDomainSession(dto)),
    );
  }
}

// CoreModule conecta ambos:
{ provide: AuthRepository, useClass: HttpAuthRepository }
```

---

## 🆕 Cómo Crear un Nuevo Feature

### 1. Crear la estructura de carpetas

```
src/app/features/mi-feature/
├── domain/
│   ├── entities/
│   │   └── mi-entidad.entity.ts
│   └── repositories/
│       └── mi-feature.repository.ts    ← abstract class
│
├── application/
│   ├── dtos/
│   │   └── mi-feature.dto.ts
│   └── use-cases/
│       └── mi-accion.use-case.ts
│
├── infrastructure/
│   ├── mappers/
│   │   └── mi-feature.mapper.ts
│   └── repositories/
│       └── http-mi-feature.repository.ts
│
└── presentation/
    ├── mi-feature.module.ts
    └── pages/
        └── mi-page/
            ├── mi-page.page.ts
            ├── mi-page.page.html
            └── mi-page.page.scss
```

### 2. Definir la entidad (Domain)

```typescript
// domain/entities/producto.entity.ts
export interface Producto {
  readonly id: string;
  readonly nombre: string;
  readonly precio: number;
}
```

### 3. Definir el repositorio abstracto (Domain)

```typescript
// domain/repositories/producto.repository.ts
export abstract class ProductoRepository {
  abstract getAll(): Observable<Producto[]>;
  abstract getById(id: string): Observable<Producto>;
}
```

### 4. Crear el caso de uso (Application)

```typescript
// application/use-cases/get-productos.use-case.ts
@Injectable()
export class GetProductosUseCase {
  constructor(private readonly repo: ProductoRepository) {}

  execute(): Observable<Producto[]> {
    return this.repo.getAll();
  }
}
```

### 5. Implementar el repositorio HTTP (Infrastructure)

```typescript
// infrastructure/repositories/http-producto.repository.ts
@Injectable()
export class HttpProductoRepository extends ProductoRepository {
  constructor(private readonly api: ApiService) { super(); }

  getAll(): Observable<Producto[]> {
    return this.api.get<ApiResponse<Producto[]>>('/productos').pipe(
      map(res => res.data),
    );
  }
}
```

### 6. Crear el módulo y registrar providers

```typescript
// presentation/mi-feature.module.ts
@NgModule({
  imports: [CommonModule, IonicModule, RouterModule.forChild(routes)],
  declarations: [MiPage],
  providers: [
    { provide: ProductoRepository, useClass: HttpProductoRepository },
    GetProductosUseCase,
  ],
})
export class MiFeatureModule {}
```

### 7. Agregar la ruta

```typescript
// En home-routing.module.ts o app-routing.module.ts:
{
  path: 'mi-feature',
  loadChildren: () =>
    import('../features/mi-feature/presentation/mi-feature.module')
      .then(m => m.MiFeatureModule),
}
```

---

## 🔐 Autenticación

### Cómo funciona

- El **token se inyecta automáticamente** en cada petición HTTP mediante `AuthInterceptor`
- Los tokens se guardan en `localStorage` via `TokenService`
- El `AuthGuard` protege rutas que requieren sesión → redirige a `/auth/login`
- El `NoAuthGuard` bloquea acceso a login/register si ya hay sesión → redirige a `/home`

### Endpoints excluidos del interceptor

Los siguientes endpoints **NO** reciben el header `Authorization`:
- `/auth/login`
- `/auth/register`
- `/auth/refresh`

### Manejo de 401

Si el servidor responde con **401 Unauthorized**, el interceptor:
1. Limpia los tokens del `localStorage`
2. El `AuthGuard` detecta que no hay sesión y redirige al login

---

## 🎨 Temas (Dark / Light)

### ThemeService

```typescript
// Cambiar tema
this.themeService.toggleTheme();
this.themeService.setTheme('dark');

// Observar cambios
this.themeService.theme$.subscribe(mode => ...);

// Leer tema actual
const isDark = this.themeService.isDark;
```

### Variables CSS disponibles

Todos los componentes deben usar estas variables para ser compatibles con ambos temas:

```scss
// Fondos
var(--app-background)       // Fondo principal
var(--app-surface)          // Fondo de cards, items
var(--app-surface-hover)    // Hover en superficies

// Textos
var(--app-text-primary)     // Texto principal
var(--app-text-secondary)   // Texto secundario
var(--app-text-muted)       // Texto deshabilitado

// Bordes y sombras
var(--app-border)           // Bordes
var(--app-shadow)           // Sombra base
var(--app-shadow-lg)        // Sombra elevada

// Gradientes
var(--app-gradient-primary) // Gradiente principal (botones)
var(--app-gradient-accent)  // Gradiente de acento

// Radios
var(--app-radius)           // Radio grande (cards)
var(--app-radius-sm)        // Radio pequeño (inputs, botones)
```

### Regla de oro

> ❌ **NUNCA** usar colores hardcodeados (`#ffffff`, `rgb(0,0,0)`)
>
> ✅ **SIEMPRE** usar variables CSS (`var(--app-text-primary)`, `var(--ion-color-primary)`)

---

## 📐 Convenciones de Código

### Nomenclatura de archivos

| Tipo | Patrón | Ejemplo |
|------|--------|---------|
| Entidad | `nombre.entity.ts` | `user.entity.ts` |
| Repositorio (abstract) | `nombre.repository.ts` | `auth.repository.ts` |
| Repositorio (HTTP) | `http-nombre.repository.ts` | `http-auth.repository.ts` |
| Caso de uso | `accion-nombre.use-case.ts` | `login-user.use-case.ts` |
| DTO | `nombre.dto.ts` | `auth.dto.ts` |
| Value Object | `nombre.vo.ts` | `email.vo.ts` |
| Mapper | `nombre.mapper.ts` | `auth.mapper.ts` |
| Guard | `nombre.guard.ts` | `auth.guard.ts` |
| Interceptor | `nombre.interceptor.ts` | `auth.interceptor.ts` |
| Page | `nombre.page.ts` | `login.page.ts` |
| Service | `nombre.service.ts` | `theme.service.ts` |
| State | `nombre.state.ts` | `auth.state.ts` |

### Nomenclatura de clases

```typescript
// Entidades: interfaz con nombre simple
export interface User { ... }
export interface AuthSession { ... }

// Repositorios: abstract class como token de inyección
export abstract class AuthRepository { ... }
export class HttpAuthRepository extends AuthRepository { ... }

// Casos de uso: verbo + sustantivo + UseCase
export class LoginUserUseCase { ... }
export class GetProductosUseCase { ... }

// Value Objects: nombre simple como clase
export class Email { ... }
export class Password { ... }

// State: nombre + State
export class AuthState { ... }
```

### Barrel exports

Cada carpeta debe tener un `index.ts` que exporte todo su contenido:

```typescript
// features/auth/domain/entities/index.ts
export * from './user.entity';
export * from './auth-session.entity';
```

---

## 🚫 Reglas Estrictas

### ❌ PROHIBIDO

1. **Llamar a HttpClient directamente desde un componente**
   ```typescript
   // ❌ MAL
   constructor(private http: HttpClient) {}
   this.http.get('/users');

   // ✅ BIEN — usar ApiService a través del repositorio
   constructor(private readonly useCase: GetUsersUseCase) {}
   this.useCase.execute();
   ```

2. **Importar Infrastructure desde Domain**
   ```typescript
   // ❌ MAL — domain/entities/user.entity.ts
   import { HttpClient } from '@angular/common/http';

   // ✅ BIEN — domain nunca importa nada de infrastructure
   ```

3. **Lógica de negocio en componentes**
   ```typescript
   // ❌ MAL — validar en el componente
   if (email.includes('@') && password.length > 8) { ... }

   // ✅ BIEN — delegar a use case / validator
   this.loginUseCase.execute(email, password);
   ```

4. **Usar colores hardcodeados**
   ```scss
   // ❌ MAL
   color: #333333;
   background: white;

   // ✅ BIEN
   color: var(--app-text-primary);
   background: var(--app-surface);
   ```

5. **Importar módulos de feature en AppModule**
   ```typescript
   // ❌ MAL — imports directos de features en AppModule
   imports: [AuthModule, GroupsModule]

   // ✅ BIEN — lazy loading via routing
   { path: 'auth', loadChildren: () => import('...').then(m => m.AuthModule) }
   ```

### ✅ OBLIGATORIO

1. **Tipado fuerte** — No usar `any`. Definir interfaces/tipos para todo
2. **`readonly`** en propiedades de entidades y servicios inyectados
3. **`standalone: false`** en todos los componentes (usamos NgModules)
4. **Reactive Forms** para formularios (no template-driven)
5. **`async` pipe** en templates para observables (no `.subscribe()` manual en templates)
6. **`takeUntil(destroy$)`** para suscripciones manuales en componentes
7. **Barrel exports** (`index.ts`) en cada carpeta

---

## 🌐 Environments

| Archivo | Uso |
|---------|-----|
| `src/environments/environment.ts` | Desarrollo local |
| `src/environments/environment.prod.ts` | Producción |

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
  wsUrl: 'http://localhost:3000',
  firebase: { ... },
};
```

---

## 📱 Navegación

```
/auth/login       → Pantalla de inicio de sesión
/auth/register    → Pantalla de registro
/home/groups      → Tab: Grupos
/home/chats       → Tab: Chats
/home/profile     → Tab: Perfil (con toggle de tema y logout)
```

### Guards

| Ruta | Guard | Comportamiento |
|------|-------|----------------|
| `/home/*` | `AuthGuard` | Si NO hay sesión → redirige a `/auth/login` |
| `/auth/*` | `NoAuthGuard` | Si YA hay sesión → redirige a `/home` |

---

## 🧪 Testing

```bash
# Ejecutar todos los tests
npm test

# Ejecutar con watch mode
ng test --watch
```

---

## 📦 Build para Producción

```bash
# Build web
npm run build

# Sincronizar con Capacitor (Android/iOS)
npx cap sync
```

---

> **Última actualización:** Febrero 2026
