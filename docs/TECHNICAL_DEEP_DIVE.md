# 🧠 Guía Técnica Profunda del Proyecto

Este documento explica en detalle los aspectos técnicos más importantes del proyecto que debes conocer para la entrevista.

---

## 📱 1. Riverpod: Implementación y Arquitectura

### ¿Qué es Riverpod en este proyecto?
**Riverpod** es el sistema de gestión de estado del Frontend. Permite separar la lógica de negocio de la UI y facilita la inyección de dependencias.

### Estructura de Providers

#### 🔹 `taskRepositoryProvider` (Provider)
```dart
final taskRepositoryProvider = Provider<TaskRepository>((ref) {
  return TaskRepository();
});
```
**Propósito:** Proporciona una instancia única de `TaskRepository` a toda la aplicación.  
**Tipo:** `Provider` (solo lectura, no cambia).

#### 🔹 `tasksNotifierProvider` (StateNotifierProvider)
```dart
final tasksNotifierProvider = StateNotifierProvider<TasksNotifier, TasksState>((ref) {
  final repository = ref.watch(taskRepositoryProvider);
  return TasksNotifier(repository);
});
```
**Propósito:** Gestiona el **estado** de la lista de tareas (loading, loaded, error).  
**Tipo:** `StateNotifierProvider` (estado mutable).  
**Inyección de dependencias:** Usa `ref.watch()` para obtener el repositorio.

#### 🔹 `taskFilterProvider` (StateProvider)
```dart
final taskFilterProvider = StateProvider<TaskFilter>((ref) {
  return TaskFilter.all;
});
```
**Propósito:** Gestiona el filtro seleccionado (Todas / Pendientes / Completadas).  
**Tipo:** `StateProvider` (valor simple que puede cambiar).

#### 🔹 `filteredTasksProvider` (Provider computed)
```dart
final filteredTasksProvider = Provider<List<Task>>((ref) {
  final filter = ref.watch(taskFilterProvider);
  final notifier = ref.read(tasksNotifierProvider.notifier);
  ref.watch(tasksNotifierProvider); // Re-calcula cuando cambia el estado
  return notifier.getFilteredTasks(filter);
});
```
**Propósito:** Provider **derivado** que combina el estado de tareas + el filtro actual.  
**Ventaja:** La UI solo lee este provider, no necesita conocer la lógica de filtrado.

### TasksState: Uso de Freezed

El estado está modelado con **Freezed** (generación de código):

```dart
@freezed
class TasksState with _$TasksState {
  const factory TasksState.initial() = _Initial;
  const factory TasksState.loading() = _Loading;
  const factory TasksState.loaded(
    List<Task> tasks, {
    @Default(true) bool hasMore,
    @Default(false) bool isLoadingMore,
  }) = _Loaded;
  const factory TasksState.error(String message) = _Error;
}
```

**Ventajas:**
- **Inmutabilidad:** Los estados no se pueden modificar accidentalmente.
- **Pattern matching:** Puedes usar `.when()` o `.maybeWhen()` para manejar cada estado.
- **Generación automática:** `copyWith()`, `==`, `hashCode` se generan automáticamente.

### Flujo de Datos con Riverpod

1. **Usuario toca un botón** → Llama a un método del `TasksNotifier` (ej: `createTask()`).
2. **TasksNotifier** cambia el estado a `loading`.
3. **TasksNotifier** usa el `TaskRepository` para hacer la petición a la API.
4. **Si tiene éxito:** Estado cambia a `loaded` con la nueva lista de tareas.
5. **Si falla:** Estado cambia a `error` con el mensaje de error.
6. **La UI se reconstruye automáticamente** porque está "escuchando" (`ref.watch`) el provider.

### Ejemplo: Optimistic Updates
Cuando **completas una tarea**, la UI se actualiza ANTES de que la API responda (optimistic update):

```dart
Future<void> toggleTaskCompletion(String id, bool currentStatus) async {
  // 1. Guardar estado anterior
  final previousTasks = currentState.tasks;
  
  // 2. Actualizar UI inmediatamente
  final updatedTasks = previousTasks.map((task) {
    if (task.id == id) return task.copyWith(completed: !currentStatus);
    return task;
  }).toList();
  state = currentState.copyWith(tasks: updatedTasks);

  try {
    // 3. Llamar a la API
    await _repository.toggleTaskCompletion(id, !currentStatus);
  } catch (e) {
    // 4. Si falla, REVERTIR (Rollback)
    state = currentState.copyWith(tasks: previousTasks);
    state = TasksState.error(e.toString());
  }
}
```

---

## 🏗️ 2. Clean Architecture en Flutter

### Estructura de Capas

```
features/tasks/
├── domain/           # Capa de Dominio (Entidades puras)
│   └── entities/
│       └── task.dart
├── data/            # Capa de Datos (Implementaciones)
│   ├── models/
│   │   └── task_model.dart      # Modelo JSON con Freezed
│   ├── services/
│   │   └── task_api_service.dart # Cliente HTTP (Dio)
│   ├── datasources/
│   │   └── task_local_datasource.dart # Hive (Offline)
│   └── repositories/
│       └── task_repository.dart  # Lógica de sincronización
└── presentation/    # Capa de Presentación (UI)
    ├── providers/
    │   ├── tasks_provider.dart
    │   └── tasks_state.dart
    ├── screens/
    │   └── tasks_screen.dart
    └── widgets/
```

### Responsabilidades

| Capa | Responsabilidad | Depende de |
|---|---|---|
| **Domain** | Entidades puras (sin lógica de UI ni de red) | Nada |
| **Data** | API, Cache, Persistencia | Domain |
| **Presentation** | Widgets, Providers, UI logic | Data + Domain |

**Regla de oro:** Las capas internas NO conocen las externas. `Domain` no sabe de Dio ni de Riverpod.

### TaskRepository: El Patrón Repository

El `TaskRepository` abstrae **de dónde** vienen los datos. Puede ser de la API, de Hive, o de ambos:

```dart
Future<({List<Task> tasks, bool hasMore})> getTasks({...}) async {
  try {
    // 1. Intentar API
    final response = await _apiService.getTasks(...);
    final tasks = response.data.map((model) => model.toEntity()).toList();
    
    // 2. Cachear localmente
    await _localDataSource.cacheTasks(tasks);
    
    return (tasks: tasks, hasMore: ...);
  } catch (e) {
    // 3. Fallback a cache local
    final localTasks = await _localDataSource.getCachedTasks();
    return (tasks: localTasks, hasMore: false);
  }
}
```

**Ventaja:** Si mañana cambias de MongoDB a PostgreSQL, solo modificas el `_apiService`, la UI no se entera.

---

## 🌐 3. Modo Offline: Hive + Pending Actions

### ¿Cómo funciona?

1. **Cuando HAY internet:**
   - Las operaciones (crear, actualizar, eliminar) llegan directamente a la API.
   - El cache local se actualiza como respaldo.

2. **Cuando NO HAY internet:**
   - Las operaciones se guardan en una **cola de acciones pendientes** (`PendingAction` en Hive).
   - La tarea se guarda localmente con un ID temporal (ej: `temp_1234567890`).
   - La UI muestra la tarea inmediatamente.

3. **Cuando SE RECUPERA internet:**
   - Se ejecuta `syncPendingActions()` que procesa la cola:
     - Envía las tareas creadas a la API.
     - Actualiza/Elimina las tareas que estaban pendientes.
     - Limpia la cola de acciones procesadas.

### Estructura de PendingAction

```dart
class PendingAction {
  final ActionType type; // create, update, delete
  final Map<String, dynamic> payload; // {'title': '...', 'tempId': '...'}
}
```

**Ejemplo de flujo offline:**
```
Usuario toca "Crear tarea" sin internet
  ↓
TaskRepository detecta DioException (connection error)
  ↓
Genera ID temporal: temp_1673456789
  ↓
Guarda PendingAction(type: create, payload: {...})
  ↓
Cachea la tarea localmente con Hive
  ↓
UI muestra la tarea (con ID temporal)
  ↓
[Usuario recupera internet]
  ↓
syncPendingActions() envía la petición a la API
  ↓
API devuelve el ID real, se actualiza el cache
```

---

## 🧪 4. Testing: Estrategia y Herramientas

### Backend (NestJS + Jest)

**Archivo:** `tasks.service.spec.ts`

#### ¿Qué se testea?
- **Servicios aislados:** Se mockea el `Model` de Mongoose.
- **Lógica de negocio:** Validar que `create()`, `findAll()`, `update()`, `remove()` funcionen correctamente.
- **Manejo de errores:** Verificar que lance `NotFoundException` cuando una tarea no existe.

#### Ejemplo de Test:
```typescript
it('should throw NotFoundException when task not found', async () => {
  mockTaskModel.findById.mockReturnThis();
  mockTaskModel.exec.mockResolvedValue(null); // Simula que no existe

  await expect(
    service.findOne('507f1f77bcf86cd799439011'),
  ).rejects.toThrow(NotFoundException);
});
```

**Herramientas:**
- **Jest:** Framework de testing.
- **Mocks:** Simular el comportamiento de Mongoose sin conectarse a la DB real.

### Frontend (Flutter + Mocktail)

**Archivos:**
- `tasks_provider_test.dart` - Tests del `TasksNotifier`.
- `task_repository_test.dart` - Tests del repositorio.
- `task_model_test.dart` - Tests de serialización JSON.

#### ¿Qué se testea?

##### 1. TasksNotifier (Lógica de Estado)
```dart
test('loadTasks should update state to loaded when successful', () async {
  // Arrange: Configurar mock
  when(() => mockRepository.getTasks(page: 1, limit: any(named: 'limit')))
      .thenAnswer((_) async => (tasks: [tTask], hasMore: false));

  // Act: Ejecutar acción
  await notifier.loadTasks();

  // Assert: Verificar resultado
  expect(notifier.state.maybeMap(
    loaded: (state) => state.tasks.length == 1,
    orElse: () => false,
  ), true);
});
```

##### 2. TaskRepository (Fallback a Cache)
```dart
test('should return local cache when API call fails', () async {
  // Simular error de red
  when(() => mockApiService.getTasks(...)).thenThrow(Exception('API Error'));
  when(() => mockLocalDataSource.getCachedTasks())
      .thenAnswer((_) async => [tTask]);

  final result = await repository.getTasks(page: 1, limit: 10);

  expect(result.tasks.length, 1);
  verify(() => mockLocalDataSource.getCachedTasks()).called(1);
});
```

**Herramientas:**
- **Mocktail:** Librería para crear mocks (más moderna que Mockito).
- **flutter_test:** Framework de testing de Flutter.

### Diferencia clave: Unitario vs Widget Test

| Test Unitario | Test de Widget |
|---|---|
| Prueba lógica pura (providers, repositories) | Prueba UI (pantallas, botones) |
| Muy rápido (no renderiza nada) | Más lento (construye widgets) |
| Usa mocks para aislar dependencias | Simula interacciones del usuario |

---

## 🔄 5. Paginación: Backend + Frontend

### Backend (NestJS)
```typescript
async findAll(query: any, page = 1, limit = 10) {
  const skip = (page - 1) * limit;
  const tasks = await this.taskModel
    .find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .exec();
  
  const total = await this.taskModel.countDocuments(query).exec();
  
  return { data: tasks, total, page, limit };
}
```

### Frontend (Flutter)
```dart
Future<void> loadMoreTasks() async {
  // Si no hay más o está cargando, salir
  if (!currentState.hasMore || currentState.isLoadingMore) return;
  
  state = currentState.copyWith(isLoadingMore: true);
  
  final nextPage = _currentPage + 1;
  final result = await _repository.getTasks(page: nextPage, limit: 20);
  
  // Concatenar con la lista actual
  state = TasksState.loaded(
    [...currentState.tasks, ...result.tasks],
    hasMore: result.hasMore,
  );
}
```

**UI:** Se llama cuando el `ScrollController` detecta que llegaste al final de la lista.

---

## 🎯 6. Conceptos Clave que Debes Dominar

### Para la Entrevista

1. **¿Por qué Riverpod y no Provider?**
   - Compile-safe (errores en tiempo de compilación, no runtime).
   - No depende de `BuildContext`.
   - Mejor manejo de dependencias.

2. **¿Qué es un Optimistic Update?**
   - Actualizar la UI antes de que la API responda.
   - Si falla, hacer rollback.
   - Mejora la experiencia del usuario (sensación de rapidez).

3. **¿Cómo funciona el modo Offline?**
   - Hive para cache local.
   - Cola de `PendingActions` que se sincronizan cuando hay internet.
   - Detección de errores de red con `DioException`.

4. **¿Qué es Clean Architecture?**
   - Separar Domain (entidades) de Data (implementaciones) y Presentation (UI).
   - Permite cambiar tecnologías sin romper toda la app.

5. **¿Por qué usas Mocks en los tests?**
   - Para aislar la lógica que estoy probando.
   - No quiero que un test falle porque MongoDB está caído, solo quiero probar mi lógica.

6. **¿Qué es Freezed?**
   - Generador de código para clases inmutables.
   - Genera `fromJson`, `toJson`, `copyWith`, `==`, `hashCode` automáticamente.
   - Reduce drásticamente el boilerplate.

---

## 📊 7. Puntos Fuertes de tu Implementación

| Aspecto | Implementación | Por qué es Semi-Senior+ |
|---|---|---|
| **Estado** | Riverpod + Freezed | Compile-safe, manejo profesional de estados |
| **Arquitectura** | Clean Architecture | Código desacoplado y testeable |
| **Offline** | Hive + Pending Actions | Resiliencia ante problemas de red |
| **Testing** | Unitarios con Mocktail/Jest | Demuestra preocupación por la calidad |
| **Paginación** | Backend + Frontend | Pensando en escalabilidad |
| **Optimistic Updates** | UI instantánea con rollback | UX profesional |
| **Repository Pattern** | Abstracción de fuentes de datos | Extensibilidad |

---

> [!IMPORTANT]
> **Recuerda:** No necesitas memorizar el código exacto. Lo importante es entender el **flujo** y poder explicar **por qué** tomaste cada decisión arquitectónica. ¡Eso es lo que diferencia a un Semi-Senior de un Junior!
