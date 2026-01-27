# 🎓 Guía para Defender la Prueba Técnica

Preparación específica para explicar y defender tu prueba técnica en la entrevista con los 2 compañeros del proyecto.

---

## 📋 Resumen Ejecutivo de tu Prueba

### Lo que Entregaste

**Proyecto:** To-Do App (Backend NestJS + Frontend Flutter + MongoDB)

**Características:**
- ✅ CRUD completo de tareas
- ✅ Paginación en el backend
- ✅ Validaciones robustas
- ✅ Tests unitarios (backend y frontend)
- ✅ Docker Compose para setup rápido
- ✅ Documentación Swagger
- ✅ Clean Architecture en Flutter
- ✅ Gestión de estado con Riverpod
- ✅ Manejo global de errores

**Tiempo:** ~6 horas sugeridas (cumpliste en tiempo)

---

## 🎯 Preguntas que Probablemente Te Harán

### 1. "¿Por qué dos repositorios en lugar de un monorepo?"

**Contexto:** La estructura sugerida implicaba todo en uno.

#### ✅ Respuesta Sólida:

> "Decidí separarlos para **simular un entorno profesional real**. En proyectos escalables, el backend y frontend suelen tener:
> 
> - **Ciclos de deploy independientes:** Puedo actualizar la API sin recompilar Flutter
> - **Equipos separados:** Un dev de backend puede clonar solo su repositorio
> - **CI/CD aislado:** Los tests y builds se ejecutan solo en lo que cambió
> - **Gitflow limpio:** El historial de commits no mezcla tecnologías diferentes
> 
> Entiendo que para una prueba un monorepo podía ser más simple, pero quería demostrar mi comprensión de arquitecturas a nivel producción."

**Si insisten:** "Si el equipo prefiere monorepos, puedo migrar todo a uno usando workspaces de npm o Turborepo sin problema."

---

### 2. "Explícame el flujo completo de crear una tarea"

**Prepárate para compartir pantalla y mostrar código.**

#### Flujo que Debes Explicar:

```
Usuario toca FAB "+" en Flutter
    ↓
Se abre Dialog con TextField
    ↓
Usuario escribe "Comprar leche" y toca "Crear"
    ↓
ref.read(tasksProvider.notifier).createTask(title: "Comprar leche")
    ↓
TasksNotifier → TaskRepository.createTask()
    ↓
TaskRepository → TaskApiService.createTask() (Dio)
    ↓
POST /tasks con body: { "title": "Comprar leche" }
    ↓
NestJS: TasksController.create(@Body() dto: CreateTaskDto)
    ↓
Validación automática (class-validator): ¿title está presente?
    ↓
Si pasa → TasksService.create(dto)
    ↓
Mongoose: new Task({ title: "Comprar leche" }).save()
    ↓
MongoDB: Inserta documento con _id generado
    ↓
Response 201: { "id": "abc123", "title": "Comprar leche", ... }
    ↓
Flutter: TaskModel.fromJson(response) → toEntity()
    ↓
TasksNotifier actualiza estado a TasksState.loaded([...tareas, nuevaTarea])
    ↓
UI se reconstruye (ref.watch) → Nueva tarea aparece en la lista
```

**Puntos clave a mencionar:**
- Validación automática con DTOs
- Separación de capas (Controller → Service → Repository)
- Conversión Model → Entity en Flutter
- Estado inmutable con Freezed

---

### 3. "¿Cómo manejas los errores?"

#### Backend:

> "Implementé un **AllExceptionsFilter global** que captura TODAS las excepciones (HTTP y no-HTTP) y devuelve un formato JSON consistente:
> ```json
> {
>   "statusCode": 404,
>   "timestamp": "2026-01-14T...",
>   "path": "/tasks/123",
>   "message": "Task with ID '123' not found"
> }
> ```
> Esto asegura que el frontend SIEMPRE sepa qué estructura esperar."

#### Frontend:

> "En Flutter, uso el estado `TasksState.error(message)` para manejar fallos. El widget escucha con `ref.watch()` y muestra un SnackBar o mensaje amigable cuando el estado cambia a error."

**Muestra el código:**
```dart
tasksState.when(
  error: (message) => SnackBar(content: Text(message)),
  // ...
);
```

---

### 4. "¿Por qué Riverpod y no Provider o BLoC?"

#### Respuesta Comparativa:

> "Elegí **Riverpod** por tres razones clave:
> 
> **1. Compile-time safety:** Los errores se detectan al compilar, no en runtime. Con Provider, es fácil acceder a un provider desde un contexto incorrecto.
> 
> **2. No depende de BuildContext:** Puedo leer providers desde services o repositorios sin pasar context como parámetro.
> 
> **3. Testing más fácil:** Puedo hacer override de providers en tests sin necesidad de widgets complejos.
> 
> **vs BLoC:** Riverpod es más ligero y tiene menos boilerplate. BLoC es excelente para apps gigantes, pero para esta prueba Riverpod era la elección perfecta."

---

### 5. "¿Cómo funciona la paginación?"

**Muestra el código del backend:**

```typescript
async findAll(filterDto: FilterTaskDto) {
  const { page = 1, limit = 10 } = filterDto;
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    this.taskModel.find().skip(skip).limit(limit).exec(),
    this.taskModel.countDocuments().exec(),
  ]);

  return { data, total, page, limit };
}
```

**Explica:**
- `skip` salta las primeras N tareas (para evitar repetir)
- `limit` devuelve máximo N tareas
- `Promise.all` ejecuta ambas queries en paralelo (más rápido)
- `countDocuments` devuelve total para calcular si hay más páginas

**Frontend:**
> "En Flutter, uso un `ScrollController` que detecta cuando el usuario llega al 90% del scroll y automáticamente llama a `loadMoreTasks()` para traer la siguiente página."

---

### 6. "¿Cómo testeas esto?"

#### Backend Tests:

**Muestra:**
```typescript
it('should throw NotFoundException when task not found', async () => {
  mockTaskModel.findById.mockResolvedValue(null);

  await expect(
    service.findOne('507f1f77bcf86cd799439011'),
  ).rejects.toThrow(NotFoundException);
});
```

**Explica:**
- Mock del Model de Mongoose
- Test de casos edge (tarea no encontrada)
- Coverage de lógica crítica

#### Frontend Tests:

**Muestra:**
```dart
test('loadTasks should update state to loaded', () async {
  when(() => mockRepository.getTasks(...))
    .thenAnswer((_) async => (tasks: [testTask], hasMore: false));

  await notifier.loadTasks();

  expect(notifier.state.maybeMap(
    loaded: (s) => s.tasks.length == 1,
    orElse: () => false,
  ), true);
});
```

---

### 7. "¿Qué harías diferente si tuvieras más tiempo?"

**Respuesta Estratégica:**

> "Con más tiempo, agregaría:
> 
> **1. Autenticación JWT:**
> - Login/Register endpoints
> - JWT con refresh tokens
> - Guards en rutas protegidas
> 
> **2. Features de UX:**
> - Drag & drop para reordenar tareas
> - Categorías o tags
> - Búsqueda con debounce
> 
> **3. DevOps:**
> - CI/CD con GitHub Actions
> - Deploy automático a Cloud Run
> - Monitoreo con Sentry
> 
> **4. Testing:**
> - Tests E2E con Supertest (backend)
> - Integration tests (Flutter)
> - Coverage > 80%
> 
> Pero prioricé entregar un **MVP sólido y bien documentado** sobre features incompletas."

---

### 8. "¿Por qué MongoDB y no PostgreSQL?"

**Respuesta Honesta:**

> "El requisito especificaba MongoDB, así que me aseguré de implementarlo correctamente con:
> 
> - Schemas de Mongoose con validaciones a nivel de DB
> - Índices implícitos en `_id` (muy rápido)
> - `timestamps: true` para createdAt/updatedAt automático
> 
> En proyectos reales he trabajado más con **PostgreSQL y MySQL**, pero entender MongoDB me tomó poco tiempo porque los conceptos de modelado se transfieren bien.
> 
> **Ventaja de Mongo aquí:** Flexibilidad del schema. Si mañana queremos agregar un campo `tags: string[]` a las tareas, no necesito migraciones complejas."

---

### 9. "Explícame Clean Architecture en tu proyecto Flutter"

**Dibuja en pantalla o explica:**

```
┌─────────────────────────────────────────┐
│         PRESENTATION LAYER              │
│  (Screens, Widgets, Providers)          │
│  Depende de: Domain + Data              │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         DATA LAYER                      │
│  (Models, Services, Repositories)       │
│  Depende de: Domain                     │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         DOMAIN LAYER                    │
│  (Entities - Dart puro)                 │
│  NO depende de nada                     │
└─────────────────────────────────────────┘
```

**Explica con Ejemplo:**

> "La **Entity** `Task` es Dart puro, sin dependencias de Flutter, Dio o Freezed. Solo tiene las reglas de negocio.
> 
> El **Model** `TaskModel` sí usa Freezed porque necesita `fromJson`/`toJson` para hablar con la API. Vive en la capa Data.
> 
> El **Repository** orquesta: si la API falla, podría devolver datos del cache local. La capa Presentation no sabe de dónde vienen, solo recibe Entities.
> 
> **Ventaja:** Si mañana cambio de REST a GraphQL, solo modifico la capa Data. Domain y Presentation no se tocan."

---

### 10. "¿Cómo manejas el estado de carga?"

**Muestra el código:**

```dart
@freezed
class TasksState with _$TasksState {
  const factory TasksState.initial() = _Initial;
  const factory TasksState.loading() = _Loading;
  const factory TasksState.loaded(List<Task> tasks) = _Loaded;
  const factory TasksState.error(String message) = _Error;
}
```

**Explica:**
> "Uso **Union Types con Freezed**. Esto garantiza que solo puedo estar en UN estado a la vez:
> 
> - `initial`: Nunca se han cargado tareas
> - `loading`: Esperando respuesta de API
> - `loaded`: Tengo datos para mostrar
> - `error`: Algo falló
> 
> En la UI uso `.when()` para renderizar según el estado:
> ```dart
> tasksState.when(
>   loading: () => CircularProgressIndicator(),
>   loaded: (tasks) => ListView(...),
>   error: (msg) => Text('Error: $msg'),
> );
> ```
> 
> Es **exhaustivo**: el compilador me obliga a manejar TODOS los casos."

---

## 🛠️ Decisiones Técnicas Clave

### Decisión 1: Separar Backend y Frontend

**Por qué:**
- Simula ambiente profesional
- CI/CD independientes
- Facilita colaboración en equipos grandes

**Contra:**
- Más setup inicial
- Dos repositorios que clonar

**Defensa:** "Prioriza escalabilidad sobre simplicidad inicial."

---

### Decisión 2: Docker Compose

**Por qué:**
- Setup en 1 comando: `docker-compose up`
- Evita "funciona en mi máquina"
- MongoDB incluido sin instalación local

**Contra:**
- Requiere Docker instalado

**Defensa:** "Es estándar en la industria y facilita revisión del código."

---

### Decisión 3: Tests Unitarios

**Por qué:**
- Demostrar calidad sobre cantidad
- Asegurar que la lógica core funciona
- Facilita refactoring futuro

**Contra:**
- Toma tiempo extra

**Defensa:** "Para un perfil Semi-Senior, el testing no es opcional."

---

### Decisión 4: Documentación Exhaustiva

**Por qué:**
- Facilita onboarding de nuevos devs
- Demuestra capacidad de comunicación
- Muestra pensamiento a largo plazo

**Contra:**
- Tiempo que podría usarse en features

**Defensa:** "El código sin documentación es deuda técnica."

---

## 🚨 Posibles Críticas y Cómo Responder

### Crítica 1: "No hay autenticación"

**Respuesta:**
> "El requisito especificaba que no era necesaria. Cumplí exactamente lo solicitado para no sobreingenierar. Pero si tuviera que agregarla, implementaría JWT con refresh tokens usando `@nestjs/passport` y `@nestjs/jwt`."

### Crítica 2: "Los commits podrían ser más descriptivos"

**Respuesta:**
> "Tienes razón, algunos commits fueron más generales de lo ideal. En proyectos reales sigo Conventional Commits: `feat:`, `fix:`, `refactor:`. En el contexto de 6 horas prioricé funcionalidad sobre commits perfectos, pero es algo que mejoraré."

### Crítica 3: "No hay manejo de modo offline"

**Respuesta:**
> "Lo consideré, pero para una prueba de 6 horas prioricé el 'Happy Path' funcionando sólido. En un proyecto real, implementaría modo offline con Hive (que ya sé usar) y una cola de `PendingActions` para sincronizar cuando vuelva internet."

### Crítica 4: "¿Por qué Freezed en el Model pero no en la Entity?"

**Respuesta:**
> "Es deliberado. La **Entity** debe ser Dart puro sin dependencias (portabilidad). El **Model** necesita serialización JSON, por eso usa Freezed. Esta separación es clave en Clean Architecture."

---

## 🎤 Preguntas que TÚ Debes Hacer

**Al final de la explicación:**

1. **"¿Hay algo específico de mi código que les gustaría que profundizara?"**
   - Demuestra apertura

2. **"¿Cómo manejan ustedes la arquitectura en los proyectos actuales? ¿También usan Clean Architecture o tienen otro enfoque?"**
   - Muestra interés en aprender de ellos

3. **"¿Qué aspecto consideran más crítico: tests, documentación, o performance?"**
   - Te ayuda a entender sus prioridades

4. **"Si tuvieran que elegir UNA mejora para mi código, ¿cuál sería?"**
   - Feedback directo y constructivo

---

## 📝 Checklist Antes de la Entrevista

**Setup Técnico:**
- [ ] VS Code abierto con el proyecto
- [ ] Ambos repositorios clonados y accesibles
- [ ] `docker-compose up` corriendo (para demostrar rápido)
- [ ] Swagger abierto en navegador (`http://localhost:3000/api`)
- [ ] Postman o Thunder Client con requests preparadas
- [ ] Flutter app corriendo en emulador/simulador

**Preparación Mental:**
- [ ] Revisé el flujo completo de cada feature
- [ ] Puedo explicar cualquier archivo del proyecto
- [ ] Tengo 2-3 historias de decisiones técnicas
- [ ] Sé cuáles son las debilidades y cómo defenderlas

---

## 🎯 Mensaje Final para la Entrevista

**Apertura:**
> "Gracias por la oportunidad de explicar mi solución. Intenté no solo cumplir los requisitos, sino demostrar cómo trabajo en proyectos reales: arquitectura limpia, tests, documentación, y pensando en el siguiente desarrollador que lea mi código."

**Cierre:**
> "Entiendo que en 6 horas no es posible tener todo perfecto, pero estoy orgulloso de lo que entregué. Si me das feedback sobre áreas de mejora, lo recibiré con mucho entusiasmo. ¿Hay algo específico que quieran que profundice?"

---

## 💡 Actitud Durante la Explicación

### ✅ Hacer:
- Compartir pantalla y MOSTRAR el código
- Explicar el "por qué", no solo el "qué"
- Admitir limitaciones con honestidad
- Pedir feedback genuino

### ❌ Evitar:
- Sonar defensivo si critican algo
- Decir "es obvio" o minimizar complejidad
- Explicar sin mostrar código
- Interrumpir cuando hablan

---

**Confía en tu trabajo. Lo hiciste bien. Ahora solo comunícalo con claridad.** 🚀
