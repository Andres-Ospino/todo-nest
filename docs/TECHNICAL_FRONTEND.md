# 📱 Guía Técnica Frontend (Flutter + Riverpod)

Documentación profunda del frontend de la To-Do App. Esta guía cubre desde la arquitectura Clean hasta los detalles de implementación de Riverpod, Hive y testing.

---

## 📐 1. Clean Architecture en Flutter

### Estructura del Proyecto

```
todo-flutter/
├── lib/
│   ├── main.dart                     # Entry point
│   ├── core/                         # Código compartido
│   │   ├── constants/
│   │   │   └── app_constants.dart
│   │   ├── theme/
│   │   │   └── app_theme.dart
│   │   └── utils/
│   └── features/                     # Features modulares
│       └── tasks/
│           ├── domain/               # Capa de Dominio
│           │   └── entities/
│           │       └── task.dart
│           ├── data/                 # Capa de Datos
│           │   ├── models/
│           │   │   └── task_model.dart
│           │   ├── services/
│           │   │   └── task_api_service.dart
│           │   ├── datasources/
│           │   │   └── task_local_datasource.dart
│           │   └── repositories/
│           │       └── task_repository.dart
│           └── presentation/         # Capa de Presentación
│               ├── providers/
│               │   ├── tasks_provider.dart
│               │   └── tasks_state.dart
│               ├── screens/
│               │   └── tasks_screen.dart
│               └── widgets/
├── test/                            # Tests unitarios y de widgets
└── pubspec.yaml
```

### Las 3 Capas

#### 🔵 Domain (Dominio)
**Responsabilidad:** Entidades puras del negocio.  
**Dependencias:** Ninguna (no conoce Flutter, Riverpod ni Dio).

```dart
class Task {
  final String id;
  final String title;
  final String description;
  final bool completed;
  final DateTime createdAt;

  Task({
    required this.id,
    required this.title,
    required this.description,
    required this.completed,
    required this.createdAt,
  });
}
```

**¿Por qué es importante?** La lógica de negocio no depende de frameworks. Si mañana cambias de Flutter a React Native, esta capa se mantiene igual.

#### 🟢 Data (Datos)
**Responsabilidad:** Implementaciones concretas (API, Cache, persistencia).  
**Dependencias:** Domain + librerías externas (Dio, Hive).

**Componentes:**
- **Models**: Versión serializable de las entidades (con `fromJson`/`toJson`).
- **Services**: Cliente HTTP (Dio).
- **DataSources**: Persistencia local (Hive).
- **Repositories**: Orquestador que decide de dónde vienen los datos (API vs Cache).

#### 🟡 Presentation (Presentación)
**Responsabilidad:** UI y lógica de presentación.  
**Dependencias:** Domain + Data + Flutter + Riverpod.

**Componentes:**
- **Providers**: Estado global (Riverpod).
- **Screens**: Páginas completas.
- **Widgets**: Componentes reutilizables.

---

### ⚠️ Entity vs Model: ¿Por qué la Entity NO usa Freezed?

Esta es una pregunta clave de entrevista que demuestra comprensión profunda de Clean Architecture.

#### Entity (Domain Layer) - SIN Freezed

```dart
/// Clase Dart pura, sin dependencias
class Task {
  final String id;
  final String title;
  final String? description;
  final bool completed;
  final DateTime createdAt;

  const Task({
    required this.id,
    required this.title,
    this.description,
    required this.completed,
    required this.createdAt,
  });

  // copyWith implementado manualmente
  Task copyWith({
    String? id,
    String? title,
    String? description,
    bool? completed,
    DateTime? createdAt,
  }) {
    return Task(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      completed: completed ?? this.completed,
      createdAt: createdAt ?? this.createdAt,
    );
  }

  // Igualdad basada en ID
  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is Task && other.id == id;
  }

  @override
  int get hashCode => id.hashCode;
}
```

**¿Por qué NO usa Freezed?**
1. **Capa de Dominio pura:** No debe depender de librerías externas (ni siquiera Freezed).
2. **Portabilidad:** Si en el futuro migras a otra tecnología (React Native, Backend Dart), esta clase se mantiene igual.
3. **Simplicidad:** Es Dart puro, fácil de entender sin conocer Freezed.
4. **Sin serialización:** El Domain no maneja JSON, no necesita `fromJson`/`toJson`.

#### Model (Data Layer) - CON Freezed

```dart
@freezed
class TaskModel with _$TaskModel {
  const TaskModel._();

  const factory TaskModel({
    @JsonKey(readValue: _readId) required String id,
    @Default('') String title,
    String? description,
    @Default(false) bool completed,
    required DateTime createdAt,
    DateTime? updatedAt,
  }) = _TaskModel;

  factory TaskModel.fromJson(Map<String, dynamic> json) =>
      _$TaskModelFromJson(json);

  // Conversión a Entity
  Task toEntity() {
    return Task(
      id: id,
      title: title,
      description: description,
      completed: completed,
      createdAt: createdAt,
      updatedAt: updatedAt,
    );
  }

  // Conversión desde Entity
  factory TaskModel.fromEntity(Task task) {
    return TaskModel(
      id: task.id,
      title: task.title,
      description: task.description,
      completed: task.completed,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    );
  }
}
```

**¿Por qué SÍ usa Freezed?**
1. **Necesita serialización JSON:** `fromJson` y `toJson` para comunicarse con la API.
2. **Validación de datos de API:** Puede manejar campos nullables o valores por defecto (`@Default('')`).
3. **Manejo de inconsistencias:** `@JsonKey(readValue: _readId)` maneja que MongoDB devuelve `_id` pero queremos `id`.
4. **Reduce boilerplate:** `copyWith`, `==`, `hashCode` se generan automáticamente.
5. **Es específica de Data:** Puede depender de librerías (Freezed, json_serializable).

### Tabla Comparativa

| Aspecto | Entity (Domain) | Model (Data) |
|---|---|---|
| **Usa Freezed** | ❌ No | ✅ Sí |
| **Dependencias** | Ninguna (Dart puro) | Freezed, json_serializable |
| **Serialización JSON** | ❌ No necesita | ✅ `fromJson` / `toJson` |
| **Propósito** | Representar reglas de negocio | Comunicarse con API/DB |
| **copyWith** | Manual | Generado por Freezed |
| **Portabilidad** | Total (puro Dart) | Depende de Flutter/Dart |
| **Ubicación** | `domain/entities/` | `data/models/` |

### Flujo de Conversión

```dart
// API → Model → Entity → UI
final jsonFromApi = {'_id': '123', 'title': 'Tarea'};
final model = TaskModel.fromJson(jsonFromApi); // Deserializa
final entity = model.toEntity();                // Convierte a Domain
// La UI trabaja con entity

// UI → Entity → Model → API
final entity = Task(id: '123', title: 'Nueva');
final model = TaskModel.fromEntity(entity);     // Convierte a Data
final json = model.toJson();                     // Serializa para API
```

### Respuesta para la Entrevista

**Pregunta:** "¿Por qué la Entity no usa Freezed pero el Model sí?"

**Respuesta:**  
"La **Entity** es parte de la capa de Domain, que debe ser **pura y sin dependencias externas**. No necesita serialización JSON porque representa la lógica de negocio, no la comunicación con APIs. Implemento `copyWith` y `==` manualmente, pero es código simple y portable.

El **Model**, en cambio, es parte de la capa Data y su trabajo es **comunicarse con la API**. Por eso usa Freezed: necesita `fromJson`/`toJson` automático, puede manejar inconsistencias de la API (como `_id` vs `id`), y reduce el boilerplate de serialización.

Esta separación me permite cambiar la fuente de datos (de REST a GraphQL, por ejemplo) sin tocar las reglas de negocio en el Domain."

---

## 🧩 2. Riverpod: Sistema de Estado

### ¿Qué es Riverpod?

Riverpod es un sistema de **gestión de estado** más seguro y moderno que Provider.

### Tipos de Providers

#### 1. Provider (Solo Lectura)

Define un valor que no cambia (o cambia raras veces).

```dart
final taskRepositoryProvider = Provider<TaskRepository>((ref) {
  return TaskRepository();
});
```

**Uso:** Inyección de dependencias.  
**Cuándo usarlo:** Servicios, repositorios, configuraciones.

#### 2. StateProvider (Valor Simple Mutable)

Para valores primitivos que pueden cambiar.

```dart
final taskFilterProvider = StateProvider<TaskFilter>((ref) {
  return TaskFilter.all;
});
```

**Uso:** Filtros, toggles, contadores simples.  
**Cuándo usarlo:** Cuando solo necesitas un valor simple (int, bool, enum).

#### 3. StateNotifierProvider (Estado Complejo)

Para estado complejo con lógica.

```dart
final tasksNotifierProvider = StateNotifierProvider<TasksNotifier, TasksState>((ref) {
  final repository = ref.watch(taskRepositoryProvider);
  return TasksNotifier(repository);
});
```

**Uso:** Gestión de listas, flujos complejos con loading/error.  
**Cuándo usarlo:** Cuando necesitas lógica de negocio en el estado.

#### 4. Provider Computado (Derived State)

Combina otros providers.

```dart
final filteredTasksProvider = Provider<List<Task>>((ref) {
  final filter = ref.watch(taskFilterProvider);
  final notifier = ref.read(tasksNotifierProvider.notifier);
  ref.watch(tasksNotifierProvider); // Re-calcula cuando cambia el estado
  return notifier.getFilteredTasks(filter);
});
```

**Uso:** Estado derivado de otros estados.  
**Ventaja:** La UI solo escucha este provider, no necesita conocer la lógica de filtrado.

### ref.watch vs ref.read

| Método | Propósito | Cuándo usar |
|---|---|---|
| `ref.watch(provider)` | Escucha cambios y reconstruye | En el `build()` de widgets |
| `ref.read(provider)` | Lee una vez, no escucha | En callbacks (ej: `onPressed`) |

**Ejemplo:**

```dart
// En el build (escucha cambios)
final tasks = ref.watch(tasksNotifierProvider);

// En un callback (no escucha)
onPressed: () {
  ref.read(tasksNotifierProvider.notifier).loadTasks();
}
```

---

## 🔄 3. TasksState con Freezed

### ¿Qué es Freezed?

Freezed es un generador de código para crear **clases inmutables** con unions (estados mutuamente exclusivos).

### Definición de TasksState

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

### Estados Posibles

| Estado | Cuándo | Datos |
|---|---|---|
| `initial` | Antes de cargar por primera vez | Ninguno |
| `loading` | Cargando datos iniciales | Ninguno |
| `loaded` | Datos cargados exitosamente | Lista de tareas + flags |
| `error` | Error al cargar/modificar | Mensaje de error |

### Pattern Matching

```dart
state.when(
  initial: () => Text('Sin datos'),
  loading: () => CircularProgressIndicator(),
  loaded: (tasks, hasMore, isLoadingMore) => ListView(...),
  error: (message) => Text('Error: $message'),
);
```

O parcial:

```dart
state.maybeWhen(
  loaded: (tasks, _, __) => tasks.length,
  orElse: () => 0,
);
```

### Ventajas de Freezed

1. **Inmutabilidad garantizada:** No puedes modificar accidentalmente.
2. **`copyWith()` automático:** Para crear copias con cambios específicos.
3. **`==` y `hashCode`:** Comparación de estados correcta.
4. **Pattern matching:** Código más seguro y legible.

---

## 🎯 4. TasksNotifier: Lógica de Estado

### Arquitectura del Notifier

```dart
class TasksNotifier extends StateNotifier<TasksState> {
  final TaskRepository _repository;
  int _currentPage = 1;

  TasksNotifier(this._repository) : super(const TasksState.initial());

  // Métodos para modificar el estado
}
```

### Métodos Clave

#### 1. loadTasks (Carga Inicial)

```dart
Future<void> loadTasks({bool refresh = false}) async {
  if (refresh) {
    _currentPage = 1;
  }

  state = const TasksState.loading();

  try {
    final result = await _repository.getTasks(page: 1, limit: 20);
    
    _currentPage = 1;
    state = TasksState.loaded(
      result.tasks, 
      hasMore: result.hasMore,
      isLoadingMore: false,
    );
  } catch (e) {
    state = TasksState.error(e.toString());
  }
}
```

**Flujo:**
1. Cambiar estado a `loading`.
2. Llamar al repositorio (async).
3. Si éxito → `loaded`, si error → `error`.

#### 2. loadMoreTasks (Paginación)

```dart
Future<void> loadMoreTasks() async {
  final currentState = state.mapOrNull(loaded: (s) => s);
  if (currentState == null) return;
  
  if (!currentState.hasMore || currentState.isLoadingMore) return;
  
  state = currentState.copyWith(isLoadingMore: true);

  try {
    final nextPage = _currentPage + 1;
    final result = await _repository.getTasks(page: nextPage, limit: 20);

    _currentPage = nextPage;
    
    // Concatenar tareas
    state = TasksState.loaded(
      [...currentState.tasks, ...result.tasks],
      hasMore: result.hasMore,
      isLoadingMore: false,
    );
  } catch (e) {
    state = currentState.copyWith(isLoadingMore: false);
  }
}
```

**Detalles técnicos:**
- **`mapOrNull`**: Solo procede si el estado es `loaded`.
- **`copyWith(isLoadingMore: true)`**: Actualiza solo un campo sin perder datos.
- **`[...currentState.tasks, ...result.tasks]`**: Spread operator para concatenar listas.

#### 3. toggleTaskCompletion (Optimistic Update)

```dart
Future<void> toggleTaskCompletion(String id, bool currentStatus) async {
  final currentState = state.mapOrNull(loaded: (s) => s);
  if (currentState == null) return;

  final previousTasks = currentState.tasks;
  
  // 1. Actualizar UI inmediatamente (optimistic)
  final updatedTasks = previousTasks.map((task) {
    if (task.id == id) return task.copyWith(completed: !currentStatus);
    return task;
  }).toList();
  
  state = currentState.copyWith(tasks: updatedTasks);

  try {
    // 2. Llamar a la API
    await _repository.toggleTaskCompletion(id, !currentStatus);
  } catch (e) {
    // 3. Si falla, REVERTIR
    state = currentState.copyWith(tasks: previousTasks);
    state = TasksState.error(e.toString());
  }
}
```

**Por qué Optimistic Update:**
- **UX mejorada:** El usuario ve el cambio inmediatamente.
- **Percepción de rapidez:** No espera a la red.
- **Rollback:** Si falla, se revierte automáticamente.

---

## 🌐 5. Modo Offline con Hive

### Arquitectura Offline

```
API disponible        API no disponible
     ↓                      ↓
   API Call    →    DioException detectada
     ↓                      ↓
Cache actualizado    PendingAction guardada
     ↓                      ↓
 Retorna datos      Datos locales + temp ID
                            ↓
                  [Internet vuelve]
                            ↓
                  syncPendingActions()
```

### TaskLocalDataSource (Hive)

#### Métodos Principales

```dart
class TaskLocalDataSource {
  final Box<Task> _taskBox = Hive.box<Task>('tasks');
  final Box<PendingAction> _actionsBox = Hive.box<PendingAction>('pending_actions');

  Future<void> cacheTasks(List<Task> tasks) async {
    await _taskBox.clear();
    await _taskBox.addAll(tasks);
  }

  Future<List<Task>> getCachedTasks() async {
    return _taskBox.values.toList();
  }

  Future<void> addPendingAction(PendingAction action) async {
    await _actionsBox.add(action);
  }

  Future<List<PendingAction>> getPendingActions() async {
    return _actionsBox.values.toList();
  }
}
```

### PendingAction

```dart
class PendingAction {
  final ActionType type; // create, update, delete
  final Map<String, dynamic> payload;
  final int? key; // Key de Hive para eliminarlo después

  PendingAction({required this.type, required this.payload, this.key});
}
```

### Flujo de Creación Offline

```dart
Future<Task> createTask({required String title, String? description}) async {
  try {
    final dto = CreateTaskDto(title: title, description: description);
    final taskModel = await _apiService.createTask(dto);
    return taskModel.toEntity();
  } catch (e) {
    if (_isNetworkError(e)) {
      // 1. Generar ID temporal
      final tempId = 'temp_${DateTime.now().millisecondsSinceEpoch}';
      
      // 2. Crear tarea local
      final offlineTask = Task(
        id: tempId,
        title: title,
        description: description ?? '',
        completed: false,
        createdAt: DateTime.now(),
      );
      
      // 3. Guardar en cola de pendientes
      await _localDataSource.addPendingAction(PendingAction(
        type: ActionType.create,
        payload: {'title': title, 'description': description, 'tempId': tempId},
      ));

      // 4. Cachear localmente
      final currentCache = await _localDataSource.getCachedTasks();
      await _localDataSource.cacheTasks([offlineTask, ...currentCache]);

      return offlineTask;
    }
    rethrow;
  }
}
```

### Sincronización

```dart
Future<void> syncPendingActions() async {
  final pendingActions = await _localDataSource.getPendingActions();
  if (pendingActions.isEmpty) return;

  for (var action in pendingActions) {
    try {
      switch (action.type) {
        case ActionType.create:
          await _apiService.createTask(...);
          break;
        case ActionType.update:
          await _apiService.updateTask(...);
          break;
        case ActionType.delete:
          await _apiService.deleteTask(...);
          break;
      }
      
      // Si éxito, eliminar de la cola
      if (action.key != null) {
        await _localDataSource.removePendingAction(action.key!);
      }
    } catch (e) {
      print('❌ Error sincronizando: $e');
      // Continuar con la siguiente acción
    }
  }
}
```

---

## 🎨 6. UI y Widgets

### ConsumerWidget

Los widgets que necesitan acceder a providers usan `ConsumerWidget`:

```dart
class TasksScreen extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final tasksState = ref.watch(tasksNotifierProvider);
    
    return tasksState.when(
      initial: () => Center(child: Text('Sin datos')),
      loading: () => Center(child: CircularProgressIndicator()),
      loaded: (tasks, hasMore, isLoadingMore) => TasksList(tasks),
      error: (message) => ErrorWidget(message),
    );
  }
}
```

**Diferencia con StatelessWidget:**
- `ConsumerWidget` tiene acceso a `ref`.
- `ref` permite leer y escuchar providers.

### ScrollController para Paginación

```dart
late final ScrollController _scrollController;

@override
void initState() {
  super.initState();
  _scrollController = ScrollController()..addListener(_onScroll);
}

void _onScroll() {
  if (_scrollController.position.pixels >= 
      _scrollController.position.maxScrollExtent * 0.9) {
    // Llegó al 90% del scroll
    ref.read(tasksNotifierProvider.notifier).loadMoreTasks();
  }
}
```

---

## 🧪 7. Testing con Mocktail

### Estrategia de Testing

#### 1. Tests de Providers (TasksNotifier)

**Objetivo:** Verificar que el estado cambie correctamente.

```dart
class MockTaskRepository extends Mock implements TaskRepository {}

void main() {
  late TasksNotifier notifier;
  late MockTaskRepository mockRepository;

  setUp(() {
    mockRepository = MockTaskRepository();
    notifier = TasksNotifier(mockRepository);
  });

  test('loadTasks should update state to loaded when successful', () async {
    // Arrange: Configurar mock
    when(() => mockRepository.getTasks(page: 1, limit: any(named: 'limit')))
        .thenAnswer((_) async => (tasks: [tTask], hasMore: false));

    // Act: Ejecutar
    await notifier.loadTasks();

    // Assert: Verificar estado
    expect(notifier.state.maybeMap(
      loaded: (state) => state.tasks.length == 1,
      orElse: () => false,
    ), true);
  });
}
```

#### 2. Tests de Repository (Fallback a Cache)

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

### Comandos de Testing

```bash
# Correr todos los tests
flutter test

# Con coverage
flutter test --coverage

# Un solo archivo
flutter test test/features/tasks/presentation/providers/tasks_provider_test.dart
```

---

## 🔑 8. Conceptos Clave para la Entrevista

### 1. ¿Por qué Riverpod y no Provider?
"Riverpod es compile-safe, lo que significa que los errores se detectan en tiempo de compilación, no en runtime. Además, no depende de `BuildContext`, lo que simplifica el testing y evita errores comunes de acceso fuera de contexto."

### 2. ¿Qué es Clean Architecture?
"Es separar el código en capas: Domain (entidades puras), Data (implementaciones de API/DB) y Presentation (UI). Esto permite cambiar tecnologías sin romper todo. Por ejemplo, si cambio de Dio a http, solo modifico la capa Data."

### 3. ¿Qué es un Optimistic Update?
"Es actualizar la UI antes de que la API responda, asumiendo que tendrá éxito. Si falla, hago rollback. Esto mejora la percepción de velocidad del usuario."

### 4. ¿Cómo funciona el modo Offline?
"Uso Hive para persistencia local. Cuando detecto un error de red (DioException), guardo la acción en una cola (`PendingAction`) y muestro datos del cache local. Cuando vuelve internet, sincronizo la cola automáticamente."

### 5. ¿Qué es Freezed y por qué lo usas?
"Es un generador de código para clases inmutables. Me da `copyWith()`, `fromJson()`, `toJson()`, comparación de igualdad y pattern matching automáticamente. Reduce mucho el boilerplate."

### 6. ¿Por qué separas Model y Entity?
"El Model es la versión serializable (con JSON) para la capa Data. La Entity es la versión pura del Domain. Esto permite que el Domain no dependa de detalles de serialización."

### 7. ¿Cómo manejas la paginación en Flutter?
"Uso un `ScrollController` que detecta cuando el usuario llega al 90% del scroll. Ahí llamo a `loadMoreTasks()` que hace fetch de la siguiente página y concatena los resultados con la lista actual."

---

## 📊 9. Flujo Completo de Creación de Tarea

```
1. Usuario toca botón "+" en la UI
   ↓
2. Dialog con formulario (TextFields)
   ↓
3. Usuario llena título y toca "Crear"
   ↓
4. ref.read(tasksNotifierProvider.notifier).createTask(title: "...")
   ↓
5. TasksNotifier → TaskRepository.createTask(...)
   ↓
6. TaskRepository intenta API:
   ┌─ ✅ Éxito: Devuelve Task con ID real
   └─ ❌ Fallo (sin internet):
      - Genera temp ID
      - Guarda PendingAction
      - Cachea con Hive
      - Devuelve Task con temp ID
   ↓
7. TasksNotifier actualiza estado a loaded con nueva tarea al inicio
   ↓
8. UI se reconstruye (ref.watch) y muestra la nueva tarea
   ↓
9. [Si fue offline] Cuando vuelve internet:
   - syncPendingActions() envía a API
   - Reemplaza temp ID por ID real
```

---

> [!IMPORTANT]
> **Lo más importante del Frontend:** Domina el flujo de Riverpod (Provider → Notifier → Repository → DataSource) y entiende CUÁNDO usar cada tipo de provider. Explica por qué elegiste Clean Architecture y cómo el modo Offline mejora la UX. Eso es seniority. 🚀
