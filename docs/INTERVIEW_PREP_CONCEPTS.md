# 🧠 Guía de Conceptos: Repaso Técnico para la Entrevista

Esta guía está enfocada en los conceptos específicos que necesitas dominar para una entrevista de **perfil Semi-Senior** según los requisitos de tu prueba técnica.

---

## 🎯 Nivel Semi-Senior: ¿Qué se espera de ti?

Un Semi-Senior no solo escribe código que funciona, sino que:
- **Piensa en escalabilidad** (¿qué pasa si esto crece 10x?)
- **Estructura bien el código** (separación de responsabilidades)
- **Maneja errores profesionalmente** (no crashea ante lo inesperado)
- **Documenta y comunica** (README claro, commits descriptivos)
- **Va más allá del requisito mínimo** (Bonus: tests, Docker, paginación)

---

## 🏗️ 1. Arquitectura Modular (Backend - NestJS)

### ¿Qué es un Módulo en NestJS?
Una forma de agrupar funcionalidades relacionadas. En tu caso, `TasksModule` agrupa:
- El **Controller** (maneja las rutas HTTP)
- El **Service** (lógica de negocio)
- El **Schema/Model** (estructura de MongoDB con Mongoose)

### ¿Por qué es importante?
Porque permite escalar. Si mañana agregas `UsersModule` o `NotificationsModule`, no afectas el código de `TasksModule`.

### Inyección de Dependencias (DI)
NestJS inyecta automáticamente el `TasksService` en el `TasksController`. Esto significa:
- **Fácil testeo:** Puedes mockear el servicio sin tocar el controller.
- **Bajo acoplamiento:** El controller no instancia manualmente el servicio.

---

## 🗄️ 2. MongoDB + Mongoose

### ¿Por qué MongoDB para esta prueba?
- **Flexibilidad del esquema:** Si necesitas agregar campos nuevos a las tareas sin romper lo existente.
- **Rapidez de prototipado:** Ideal para un MVP de 4-6 horas.

### Conceptos clave de Mongoose
- **Schema:** Define la estructura del documento (`title: String`, `completed: Boolean`).
- **Model:** Te da métodos como `.find()`, `.create()`, `.findByIdAndUpdate()`.
- **Validaciones:** Puedes definir campos requeridos directamente en el Schema.

### Diferencia entre SQL y NoSQL (te lo pueden preguntar)
| SQL (Relacional) | NoSQL (MongoDB) |
|---|---|
| Estructura fija (tablas, columnas) | Documentos flexibles (JSON) |
| Relaciones mediante Foreign Keys | Documentos anidados o referencias |
| Escalabilidad vertical | Escalabilidad horizontal |

---

## 🎨 3. Flutter - Arquitectura Frontend

### ¿Por qué separar por capas?
Siguiendo **Clean Architecture** o simplemente separación de responsabilidades:
- **Presentation:** Widgets, UI. Solo se preocupa de mostrar datos.
- **Data:** Modelos, Repositorios, API clients (Dio). Maneja "de dónde vienen los datos".
- **Domain (opcional, pero valorado):** Entidades y casos de uso. La "verdad" del negocio.

### Riverpod vs Provider vs Bloc
*(Te pueden preguntar por qué elegiste uno sobre otro).*

| Opción | Ventaja | Desventaja |
|---|---|---|
| **Riverpod** | Compile-safe, no depende de BuildContext | Curva de aprendizaje inicial |
| **Provider** | Muy popular, fácil de aprender | Problemas con Context, errores en runtime |
| **Bloc** | Muy estructurado, ideal para equipos grandes | Bastante boilerplate |

**Tu elección (Riverpod):** Demuestra que conoces el estado del arte y buscas código seguro.

---

## ✅ 4. Validaciones y Manejo de Errores

### DTOs con class-validator (Backend)
Un **DTO (Data Transfer Object)** define cómo debe verse el body de una petición:
```typescript
class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;
}
```
**Ventaja:** Si el cliente envía `title: null`, NestJS devuelve un `400 Bad Request` automáticamente.

### GlobalHttpExceptionFilter
**¿Para qué?** Captura todos los errores y devuelve un JSON consistente:
```json
{
  "statusCode": 404,
  "message": "Tarea no encontrada",
  "timestamp": "2024-01-09T19:00:00Z"
}
```
Esto evita que el frontend reciba errores en formatos diferentes.

---

## 🧪 5. Testing (Bonus implementado)

### ¿Por qué tests unitarios?
- **Confianza:** Si cambias código, los tests te avisan si algo se rompió.
- **Documentación viva:** Los tests muestran cómo se espera que funcione cada método.

### ¿Qué testeaste?
- **Backend:** Servicios (lógica de crear/actualizar/eliminar tareas).
- **Frontend:** Repositorios y transformación de modelos.

### Diferencia entre Unitario vs Integración
| Unitario | Integración |
|---|---|
| Prueba UNA función aislada | Prueba el flujo completo (API + DB) |
| Usa Mocks (datos falsos) | Usa la DB real o un contenedor Docker |
| Muy rápido | Más lento, pero más realista |

---

## 🐳 6. Docker Compose (Bonus implementado)

### ¿Qué problema resuelve?
**"En mi máquina funciona"**. Con Docker:
- Cualquier desarrollador levanta MongoDB + API con un solo comando.
- Garantizas que todos usan las mismas versiones de Node y Mongo.

### Componentes de tu `docker-compose.yml`
- **mongo:** Contenedor de MongoDB.
- **backend:** Tu API de NestJS.
- **networks/volumes:** Para que ambos contenedores se comuniquen y persistan datos.

---

## 📄 7. Paginación (Bonus implementado)

### ¿Por qué es importante?
Si tienes 10,000 tareas, no puedes devolver todas en una sola petición (saturarías memoria y red).

### Implementación
```
GET /tasks?limit=20&offset=0  // Primera página
GET /tasks?limit=20&offset=20 // Segunda página
```

En el Backend (Mongoose):
```typescript
await this.taskModel.find().skip(offset).limit(limit);
```

---

## 🧘 8. Estrategias para Manejar el Estrés en la Entrevista

1. **Respira antes de responder:** No hay prisa. Es mejor pensar 5 segundos que dar una respuesta equivocada.
2. **No finjas saber algo que no sabes:** Di "No lo he usado aún, pero entiendo que sirve para..."
3. **Habla de tu proceso:** "Cuando me atasco, consulto la documentación oficial y luego experimento en un proyecto pequeño".
4. **Recuerda tus logros:** Completaste una prueba técnica compleja, con Bonus incluidos. Eso ya demuestra muchísimo.

---

## 🔑 Palabras Clave para Sonar Senior

Usa estos términos cuando sea apropiado:
- "Desacoplamiento"
- "Separación de responsabilidades"
- "Escalabilidad horizontal"
- "Inyección de dependencias"
- "Patrón Repository"
- "Compile-safe"
- "Estado asíncrono"

---

> [!IMPORTANT]
> **Lo más importante:** Confía en que tu código habla por ti. Implementaste TODOS los Bonus, usaste arquitectura limpia y documentaste bien. Estás más que preparado para una entrevista Semi-Senior. ¡Mucho éxito! 🚀
