# CV-Api — Documentación Técnica

> Repositorio: [github.com/MyDiDev/CV-Api](https://github.com/MyDiDev/CV-Api)

---

## 1. Descripción General

**CV-Api** es una REST API construida con FastAPI (Python) cuyo propósito principal es recibir el contenido de un currículum vitae y devolver una evaluación detallada del mismo, utilizando el modelo de IA **Gemini 2.5 Flash** de Google.

La API gestiona usuarios, autenticación mediante JWT, y API Keys propias que actúan como credenciales de acceso al endpoint de análisis. Cada llamada queda registrada en base de datos junto al número de tokens consumidos y el tiempo de respuesta.

---

## 2. Stack Tecnológico

| Tecnología | Versión / Detalle | Rol en el proyecto |
|---|---|---|
| Python | 3.10+ | Lenguaje principal |
| FastAPI | `fastapi[standard]` | Framework web / HTTP |
| PostgreSQL | Cualquier versión | Base de datos relacional |
| psycopg | 3.x | Driver PostgreSQL para Python |
| Google GenAI (Gemini) | `gemini-2.5-flash` | Motor de evaluación de CVs |
| PyJWT | latest | Generación y validación de JWT |
| pwdlib[argon2] | latest | Hashing seguro de contraseñas |
| python-dotenv | latest | Variables de entorno |

---

## 3. Arquitectura del Proyecto

El proyecto sigue una arquitectura en capas con separación clara de responsabilidades:

| Capa | Carpeta / Archivo | Responsabilidad |
|---|---|---|
| Entrada (HTTP) | `src/routes/` | Define los endpoints FastAPI (auth, user, curriculum) |
| Lógica de negocio | `src/model/model.py` | Comunicación con la API de Gemini y evaluación del CV |
| Acceso a datos | `src/data/db.py` | Todas las operaciones CRUD contra PostgreSQL |
| DTOs / Schemas | `src/dto/` | Modelos Pydantic para validación de datos |
| Servicios | `src/services/tokenizer.py` | Generación y decodificación de tokens JWT |
| Entry point | `src/app.py` | Instancia FastAPI, CORS, registro de routers |

### 3.1 Estructura de directorios

```
CV-Api/
├── src/
│   ├── app.py                  # Entry point de la aplicación
│   ├── data/
│   │   └── db.py               # Capa de acceso a datos (PostgreSQL)
│   ├── dto/
│   │   ├── cv.py               # DTO del currículum
│   │   ├── logs.py             # DTO de logs de uso
│   │   └── user.py             # DTO de usuario y API Key
│   ├── model/
│   │   └── model.py            # Integración con Gemini AI
│   ├── routes/
│   │   ├── auth.py             # Endpoints de autenticación
│   │   ├── curriculum.py       # Endpoint de evaluación de CV
│   │   └── user.py             # Endpoints de API Keys
│   └── services/
│       └── tokenizer.py        # Manejo de JWT
├── requirements.txt
└── README.md
```

---

## 4. Endpoints de la API

### 4.1 Health Check

| Campo | Detalle |
|---|---|
| Método | `GET` |
| Ruta | `/` |
| Autenticación | Ninguna |
| Descripción | Verifica que el servicio esté activo |
| Respuesta | `{ "up": true, "datetime": "<timestamp>" }` |

---

### 4.2 Registro de usuario

| Campo | Detalle |
|---|---|
| Método | `POST` |
| Ruta | `/api/register` |
| Autenticación | Ninguna |
| Body | `OAuth2PasswordRequestForm` (username, password) |
| Respuesta OK | `{ "created": true }` |
| Respuesta Error | `{ "error": "try again and check request" }` |

---

### 4.3 Login

| Campo | Detalle |
|---|---|
| Método | `POST` |
| Ruta | `/api/login` |
| Autenticación | Ninguna |
| Body | `OAuth2PasswordRequestForm` (username, password) |
| Respuesta OK | `{ "access_token": "<JWT>" }` |
| Notas | El token expira según `EXPIRE_TIME` (default: 60 min) |

---

### 4.4 Obtener API Key

| Campo | Detalle |
|---|---|
| Método | `GET` |
| Ruta | `/api/key` |
| Autenticación | `OAuth2PasswordRequestForm` |
| Descripción | Retorna la API Key existente del usuario |
| Respuesta OK | `{ "api_key": "<hash>" }` |

---

### 4.5 Crear API Key

| Campo | Detalle |
|---|---|
| Método | `POST` |
| Ruta | `/api/key` |
| Autenticación | `OAuth2PasswordRequestForm` |
| Descripción | Genera una nueva API Key para el usuario (una por usuario) |
| Respuesta OK | `{ "created": true, "api_key": "<hash>" }` |
| Respuesta Error | `{ "error": "Invalid data to create api key" }` |

---

### 4.6 Evaluar CV ⭐ (endpoint principal)

| Campo | Detalle |
|---|---|
| Método | `POST` |
| Ruta | `/api/curriculum` |
| Autenticación | Bearer Token (API Key en el header `Authorization`) |
| Body JSON | `{ "content": "<texto del CV>" }` |
| Descripción | Envía el contenido del CV a Gemini 2.5 Flash para evaluación |
| Respuesta OK | `{ "result": { ...evaluación JSON... } }` |
| Respuesta Error | `{ "error": "...", "raw": "..." }` |

---

## 5. Estructura de la Respuesta de Evaluación

El modelo Gemini retorna un JSON con la siguiente estructura:

```json
{
  "global_score": 85,
  "evaluation": {
    "structure_and_quality": {
      "score": 90,
      "comment": "El CV está bien organizado y es fácil de leer."
    },
    "relevant_experience": {
      "score": 80,
      "comment": "Buena experiencia en el área, aunque podría detallar más los logros."
    },
    "formation_and_education": {
      "score": 85,
      "comment": "Formación académica sólida y relevante."
    },
    "habilities": {
      "score": 88,
      "comment": "Buen conjunto de habilidades técnicas y blandas."
    },
    "goals_and_impact": {
      "score": 75,
      "comment": "Los logros están presentes pero podrían cuantificarse mejor."
    },
    "adaption_for_position": {
      "score": 82,
      "comment": "Buen ajuste al perfil buscado."
    }
  },
  "suggestions": [
    "Cuantifica tus logros con métricas concretas (ej: 'aumenté ventas un 30%').",
    "Agrega un resumen profesional al inicio del CV.",
    "Incluye certificaciones relevantes al puesto."
  ]
}
```

| Campo | Tipo | Descripción |
|---|---|---|
| `global_score` | number (0-100) | Puntuación global del CV |
| `evaluation.*.score` | number (0-100) | Puntuación por criterio |
| `evaluation.*.comment` | string | Comentario explicativo por criterio |
| `suggestions` | string[] | Sugerencias de mejora accionables |

---

## 6. Modelos de Datos (DTOs)

### 6.1 UserDTO

```python
class UserDTO(BaseModel):
    id: int | None = None
    username: str | None = None
    email: str | None = None
    password: str | None = None
    role: str | None = None
    dateRegistered: str | None = None
```

### 6.2 APIKey

```python
class APIKey(BaseModel):
    id: int | None = None
    owner_id: int | None = None
    key_hash: str | None = None
    rate_limit: int | None = None
    usage_count: int | None = None
    created_at: datetime | None = None
```

### 6.3 Log

```python
class Log(BaseModel):
    id: int | None = None
    api_key_id: int | None = None
    request_timestamp: datetime | None = None
    tokens_used: int | None = None
    status: str | None = None
    response_time: int | None = None
```

---

## 7. Configuración y Variables de Entorno

Crea un archivo `.env` dentro de `src/` con las siguientes variables:

```env
POSTGRES_CONNECTION_STRING=postgresql://user:pass@localhost:5432/cvapi
API_KEY=AIza...                  # Google Generative AI API Key
SECRET_KEY=mi_clave_secreta      # Clave para firmar JWT
ALGORITHIM=HS256                 # Algoritmo JWT
EXPIRE_TIME=60                   # Expiración del token en minutos
```

| Variable | Descripción |
|---|---|
| `POSTGRES_CONNECTION_STRING` | Cadena de conexión a PostgreSQL |
| `API_KEY` | API Key de Google Generative AI (Gemini) |
| `SECRET_KEY` | Clave secreta para firmar los tokens JWT |
| `ALGORITHIM` | Algoritmo JWT (nota: hay un typo en el código, debe respetarse tal cual) |
| `EXPIRE_TIME` | Tiempo de expiración del JWT en minutos (default: 60) |

---

## 8. Seguridad

### Autenticación de usuarios
- Las contraseñas se almacenan con hashing **Argon2** via `pwdlib`.
- El login devuelve un **JWT** firmado con el algoritmo y clave configurados.
- El JWT incluye `iat` (issued at) y `exp` (expiration) automáticamente.

### Autenticación de API Keys
- Las API Keys son hashes **SHA-256** generados con bytes aleatorios (`os.urandom(32)`).
- Se almacena el hash directamente en la base de datos.
- El endpoint `/api/curriculum` valida la API Key contra la DB antes de procesar cualquier solicitud.

### CORS
- Actualmente configurado con `allow_origins=["*"]` (todos los orígenes).
- **Se recomienda restringir `allow_origins` en producción.**

---

## 9. Observaciones y Mejoras Sugeridas

### 9.1 Bugs identificados

| # | Archivo | Descripción |
|---|---|---|
| 1 | `db.py` | `create_user` tiene un `INSERT` con 3 parámetros pero la query solo especifica 2 columnas (`username`, `password_hash`). Falta definir la tercera columna o eliminar el parámetro extra. |
| 2 | `db.py` | En `update_user`, el `UPDATE` usa la columna `password` pero en el `INSERT` se usa `password_hash`. Puede causar errores según el esquema real de la tabla. |
| 3 | `model.py` | La variable `end` se usa en `update_task_log` antes de ser asignada si ocurre una excepción temprana (antes del `end = time.time()`). |
| 4 | `routes/user.py` | El endpoint `GET /api/key` usa `OAuth2PasswordRequestForm`, lo cual no es estándar HTTP para métodos GET. |
| 5 | `services/tokenizer.py` | Typo en variable de entorno: `ALGORITHIM` en lugar de `ALGORITHM`. Debe mantenerse consistente con el `.env`. |

### 9.2 Mejoras recomendadas

- Reemplazar el uso de `OAuth2PasswordRequestForm` en rutas protegidas por validación con JWT.
- Implementar rate limiting real utilizando el campo `rate_limit` de la tabla `ApiKeys`.
- Completar los endpoints de estadísticas mencionados en el comentario del código (`/api/usage`, logs, tokens consumidos).
- Agregar manejo global de excepciones con `@app.exception_handler`.
- Agregar `Dockerfile` y `docker-compose.yml` para facilitar el despliegue.
- Crear un archivo `.env.example` con todas las variables documentadas.
- Agregar migraciones de base de datos (ej. con Alembic).

---

## 10. Flujo de Uso Típico

```
1. POST /api/register       → Crear cuenta de usuario
        ↓
2. POST /api/login          → Obtener JWT
        ↓
3. POST /api/key            → Generar API Key
        ↓
4. POST /api/curriculum     → Enviar CV con API Key como Bearer Token
        ↓
5.   ← Recibir evaluación JSON con puntajes y sugerencias
```

| Paso | Acción | Endpoint |
|---|---|---|
| 1 | Registrar un nuevo usuario | `POST /api/register` |
| 2 | Iniciar sesión y obtener JWT | `POST /api/login` |
| 3 | Crear una API Key | `POST /api/key` |
| 4 | Enviar el texto del CV con la API Key | `POST /api/curriculum` |
| 5 | Recibir evaluación con puntajes y sugerencias | *(respuesta del paso 4)* |

---

*Documentación generada automáticamente por Claude · github.com/MyDiDev/CV-Api*
