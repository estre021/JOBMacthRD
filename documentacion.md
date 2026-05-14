# CV-Api — Documentación Técnica

## 1. Descripción General

**CV-Api** es una REST API construida con FastAPI (Python) cuyo propósito principal es recibir el contenido de un currículum vitae y devolver una evaluación detallada del mismo, utilizando el modelo de IA **Gemini 2.5 Flash** de Google.

La API gestiona usuarios, autenticación mediante JWT y API Keys propias que actúan como credenciales de acceso. Cada llamada queda registrada en base de datos junto al número de tokens consumidos y el tiempo de respuesta. Los reportes PDF generados se almacenan en **Cloudinary** y sus URLs se persisten en la base de datos.

Adicionalmente, la API ofrece un endpoint de generación de **quizzes de perfil profesional** a partir de información personal, impulsado también por Gemini.


## 2. Endpoints de la API

### 2.1 Health Check

| Campo | Detalle |
|---|---|
| Método | `GET` |
| Ruta | `/` |
| Autenticación | Ninguna |
| Respuesta | `{ "up": true, "datetime": "<timestamp>" }` |

---

### 2.2 Registro de usuario

| Campo | Detalle |
|---|---|
| Método | `POST` |
| Ruta | `/api/register` |
| Autenticación | Ninguna |
| Body | `OAuth2PasswordRequestForm` (username, password) |
| Respuesta OK | `{ "created": true }` |
| Respuesta Error | `{ "error": "try again and check request" }` |

---

### 2.3 Login

| Campo | Detalle |
|---|---|
| Método | `POST` |
| Ruta | `/api/login` |
| Autenticación | Ninguna |
| Body | `OAuth2PasswordRequestForm` (username, password) |
| Respuesta OK | `{ "access_token": "<JWT>" }` |
| Notas | El token expira según `EXPIRE_TIME` (default: 60 min) |

---

### 2.4 Obtener API Key

| Campo | Detalle |
|---|---|
| Método | `GET` |
| Ruta | `/api/key` |
| Autenticación | `OAuth2PasswordRequestForm` (username, password) |
| Respuesta OK | `{ "api_key": "<hash>" }` |

---

### 2.5 Crear API Key

| Campo | Detalle |
|---|---|
| Método | `POST` |
| Ruta | `/api/key` |
| Autenticación | `OAuth2PasswordRequestForm` (username, password) |
| Descripción | Genera una nueva API Key (una por usuario) |
| Respuesta OK | `{ "created": true, "api_key": "<hash>" }` |
| Respuesta Error | `{ "error": "Invalid data to create api key" }` |

---

### 2.6 Dashboard de uso

| Campo | Detalle |
|---|---|
| Método | `GET` |
| Ruta | `/api/dashboard` |
| Autenticación | Bearer JWT (header `Authorization`) |
| Descripción | Retorna logs de uso: tokens usados, estado y tiempo de respuesta |
| Respuesta OK | `{ "data": [[tokens_used, status, response_time], ...] }` |

---

### 2.7 Evaluar CV ⭐

| Campo | Detalle |
|---|---|
| Método | `POST` |
| Ruta | `/api/curriculum` |
| Autenticación | Bearer Token (API Key en el header `Authorization`) |
| Rate Limit | 20 solicitudes cada 15 minutos |
| Body JSON | `{ "content": "<texto del CV>" }` |
| Descripción | Evalúa el CV con Gemini, genera un reporte PDF y lo sube a Cloudinary |
| Respuesta OK | `{ "result": { ...evaluación JSON... } }` |
| Respuesta Error | HTTP 501 con `{ "error": "...", "raw": "..." }` |

---

### 2.8 Generar Quiz de perfil profesional ⭐

| Campo | Detalle |
|---|---|
| Método | `POST` |
| Ruta | `/api/curriculum/quiz` |
| Autenticación | Bearer Token (API Key en el header `Authorization`) |
| Rate Limit | 5 solicitudes cada 2 minutos |
| Body JSON | `{ "content": "<información personal del candidato>" }` |
| Descripción | Genera un formulario adaptativo de perfil profesional con Gemini |
| Respuesta OK | `{ "result": { ...quiz JSON... } }` |

---

## 3. Estructura de las Respuestas de IA

### 3.1 Evaluación de CV (`/api/curriculum`)

El model recibe `role.md` como system prompt. La respuesta tiene esta forma:

```json
{
  "global_score": 85,
  "evaluation": {
    "structure_and_quality":   { "score": 90, "comment": "..." },
    "relevant_experience":     { "score": 80, "comment": "..." },
    "formation_and_education": { "score": 85, "comment": "..." },
    "habilities":              { "score": 88, "comment": "..." },
    "goals_and_impact":        { "score": 75, "comment": "..." },
    "adaption_for_position":   { "score": 82, "comment": "..." }
  },
  "suggestions": [
    "Cuantifica tus logros con métricas concretas.",
    "Agrega un resumen profesional al inicio del CV.",
    "Incluye certificaciones relevantes al puesto."
  ]
}
```

> **Nota:** El campo `document` (reporte Markdown + nombre de archivo) es procesado internamente: se convierte a PDF con `markdown-pdf`, se sube a Cloudinary y la URL se guarda en la tabla `documents`. Este campo **no se retorna al cliente**.

| Campo | Tipo | Descripción |
|---|---|---|
| `global_score` | number (0-100) | Puntuación global del CV |
| `evaluation.*.score` | number (0-100) | Puntuación por criterio |
| `evaluation.*.comment` | string | Comentario explicativo por criterio |
| `suggestions` | string[] | Sugerencias de mejora accionables |

El modelo responde **en el mismo idioma que el CV de entrada** (español, inglés, etc.).

---

### 3.2 Quiz de perfil profesional (`/api/curriculum/quiz`)

El modelo recibe `quiz_role.md` como system prompt y retorna un formulario adaptativo:

```json
{
  "form_title": "Perfil Profesional",
  "form_description": "Completa este formulario para ayudarnos a conocerte mejor.",
  "total_questions": 20,
  "sections": [
    {
      "section_id": 1,
      "section_title": "Datos Personales",
      "section_description": "Verificación y completado de datos personales.",
      "questions": [
        {
          "id": 1,
          "category": "Contacto",
          "type": "email",
          "label": "¿Cuál es tu correo electrónico?",
          "placeholder": "ejemplo@correo.com",
          "required": true,
          "optional_note": null,
          "prefilled": false,
          "prefilled_value": null,
          "options": null,
          "scale_min_label": null,
          "scale_max_label": null
        }
      ]
    }
  ]
}
```

**Tipos de pregunta disponibles:**

| Tipo | Descripción |
|---|---|
| `text` | Respuesta corta libre |
| `email` | Campo de email |
| `phone` | Teléfono con código de país |
| `date` | Fecha |
| `single_choice` | Selección única (3-5 opciones) |
| `multiple_choice` | Selección múltiple (3-6 opciones) |
| `open_text` | Respuesta larga / reflexiva |
| `scale` | Escala del 1 al 5 |
| `boolean` | Sí / No |

El quiz tiene dos secciones fijas:
- **Sección 1 — Datos Personales:** solo genera preguntas para los campos *faltantes* en el input. Si un campo ya existe, se marca como `prefilled: true`.
- **Sección 2 — Perfil Profesional:** siempre se genera completa (situación laboral, fortalezas, preferencias, metas, salario y disponibilidad).

## 4. Flujo Interno: Evaluación de CV

```
Cliente
  │
  ├─ POST /api/curriculum
  │   Authorization: Bearer <API_KEY>
  │   Body: { "content": "..." }
  │
  ▼
curriculum_router (routes/curriculum.py)
  │
  ├─ Valida API Key contra DB (validate_api_key)
  ├─ Aplica rate limiting (20 req / 15 min)
  │
  ▼
evaluate_cv_document (model/model.py)
  │
  ├─ Cuenta tokens (count_tokens)
  ├─ Registra log en DB (register_log)
  ├─ Llama a Gemini con role.md + contenido del CV
  ├─ Parsea respuesta JSON
  ├─ Actualiza log con tiempo de respuesta (update_log)
  │
  ├─ create_and_save_document()
  │     ├─ Convierte Markdown → PDF (markdown-pdf)
  │     └─ Sube PDF a Cloudinary (cdn.py)
  │           └─ Guarda URL en tabla documents (save_doc_url)
  │
  └─ Retorna evaluación JSON (sin el campo "document")
```

## 5. Flujo de Uso Típico

| Paso | Acción | Endpoint |
|---|---|---|
| 1 | Registrar un nuevo usuario | `POST /api/register` |
| 2 | Iniciar sesión y obtener JWT | `POST /api/login` |
| 3 | Crear una API Key | `POST /api/key` |
| 4a | Evaluar un CV | `POST /api/curriculum` |
| 4b | Generar quiz de perfil profesional | `POST /api/curriculum/quiz` |
| 5 | Ver estadísticas de uso | `GET /api/dashboard` |

---

*Documentación generada automáticamente por Claude · github.com/MyDiDev/CV-Api*
