# Guía de GitFlow - To-Do App

Esta guía explica el flujo de trabajo Git utilizado en este proyecto.

## 🌳 Estructura de Ramas

### Ramas Principales

#### **main**
- Código listo para producción
- Solo recibe merges desde `develop` con releases
- Cada merge se etiqueta con versión (v1.0.0, v1.1.0, etc.)
- **Nunca** hacer commits directos aquí

#### **develop**
- Rama de integración
- Contiene la última versión en desarrollo
- Aquí se unen todas las features antes de ir a producción
- Siempre debe estar funcional

### Ramas Temporales

#### **feature/nombre-descriptivo**
- Para nuevas funcionalidades
- Se crean desde `develop`
- Se eliminan después del merge
- Ejemplos:
  - `feature/data-layer`
  - `feature/task-management`
  - `feature/ui-components`

#### **hotfix/nombre-del-bug** (opcional)
- Para correcciones urgentes en producción
- Se crean desde `main`
- Se fusionan a `main` y `develop`

## 📝 Convención de Commits

### Estilo: **Natural y Humano**

#### ✅ Buenos Ejemplos
```
Crea la estructura base del proyecto
Agrega el modelo de tareas con JSON
Implementa la pantalla principal de tareas
Mejora el manejo de errores en la API
Corrige el filtro de tareas completadas
Actualiza la documentación del README
```

#### ❌ Evitar (demasiado técnico/robótico)
```
feat(core): implement ApiConfig singleton with initialization
refactor: add StateNotifierProvider<TasksNotifier, AsyncValue<List<Task>>>
fix(ui): resolve null pointer exception in widget tree
```

### Estructura del Mensaje
```
Primera línea: Descripción clara de qué se hizo (máx 50 caracteres)

Opcional: Detalles adicionales después de una línea en blanco
- Por qué se hizo este cambio
- Qué problema resuelve
- Información relevante para otros desarrolladores
```

## 🔄 Flujo de Trabajo

### 1. Crear una Nueva Feature

```bash
# Asegurarte de estar en develop actualizado
git checkout develop
git pull origin develop

# Crear rama de feature
git checkout -b feature/nombre-descriptivo

# Trabajar y hacer commits
git add .
git commit -m "Implementa el servicio de API"

# Más commits según sea necesario...
git commit -m "Agrega manejo de errores"
```

### 2. Finalizar la Feature

```bash
# Actualizar develop antes de merge
git checkout develop
git pull origin develop

# Merge de la feature
git merge feature/nombre-descriptivo --no-ff

# Escribir mensaje de merge descriptivo:
"""
Merge feature/data-layer into develop

- Configura la capa de datos completa
- Implementa modelos y repositorios
- Agrega servicio de API con Dio
"""

# Subir cambios
git push origin develop

# Eliminar rama de feature (opcional)
git branch -d feature/nombre-descriptivo
```

### 3. Crear un Release

```bash
# Desde develop, merge a main
git checkout main
git pull origin main

git merge develop --no-ff

# Mensaje de merge:
"""
Release v1.0.0 - Aplicación completa

Funcionalidades incluidas:
- CRUD de tareas completo
- Filtros por estado
- Interfaz con Material Design 3
- Tests unitarios
- Documentación completa
"""

# Etiquetar el release
git tag -a v1.0.0 -m "Release v1.0.0"

# Subir todo
git push origin main
git push origin --tags
```

## 📊 Visualización del Flujo

```
main (production)
  │
  │   v1.0.0 ◄─────────── merge release
  │      │
develop   │
  │       │
  ├──────►│
  │       │
  │   feature/data-layer
  │   │
  │   ├── Crea estructura
  │   ├── Agrega modelos
  │   └── Implementa servicio
  │       │
  ├───────┘ (merge)
  │
  │   feature/ui-components
  │   │
  │   ├── Crea widgets
  │   └── Implementa lista
  │       │
  ├───────┘ (merge)
  │
  └──────► (continúa...)
```

## 🎯 Mejores Prácticas

### 1. **Commits Pequeños y Frecuentes**
- Cada commit debe hacer **una cosa**
- Facilita revisar el historial
- Más fácil revertir cambios si es necesario

### 2. **Mensajes Descriptivos**
- Explica QUÉ y POR QUÉ, no cómo
- Usa tiempo presente: "Agrega" no "Agregado"
- Primera letra en mayúscula

### 3. **Mantén develop Limpio**
- Solo mergea features completas y probadas
- Resuelve conflictos en la rama de feature

### 4. **Usa --no-ff en Merges**
- Mantiene el historial claro
- Muestra cuando se integró una feature

### 5. **Elimina Ramas Viejas**
- Limpia ramas de features ya mergeadas
- Mantiene el repositorio ordenado

## 🔍 Comandos Útiles

```bash
# Ver estado actual
git status

# Ver historial gráfico
git log --oneline --graph --all --decorate

# Ver ramas
git branch -a

# Ver diferencias antes de commit
git diff

# Ver qué cambió en un commit específico
git show <commit-hash>

# Deshacer último commit (mantiene cambios)
git reset --soft HEAD~1

# Ver archivos modificados en un commit
git show --name-only <commit-hash>
```

## 📱 Ejemplo Completo: Backend (ya implementado)

```bash
# Historial real del backend
* Merge feature/unit-tests into develop
| * Add comprehensive unit tests
|/
* Merge feature/docker-support into develop
| * Add Docker support and documentation
|/
* Merge feature/tasks-module into develop
| * Create tasks CRUD endpoints
| * Add DTOs with validation
|/
* Initial NestJS setup
```

## 🚀 Ejemplo para Flutter (por implementar)

```bash
# Flujo que seguiremos

1. feature/data-layer
   - Crea estructura de carpetas
   - Agrega configuración de API
   - Implementa modelos y repositorio

2. feature/task-management
   - Configura Riverpod
   - Implementa providers de tareas
   - Agrega provider de filtros

3. feature/ui-components
   - Crea widgets compartidos
   - Implementa componentes de tarea
   - Agrega dialógos

4. feature/tasks-screen
   - Implementa pantalla principal
   - Conecta UI con providers
   - Agrega interacciones

5. feature/flutter-tests
   - Tests de modelos
   - Tests de servicios
   - Tests de providers

6. feature/documentation
   - Guías y docs finales
```

## 📚 Referencias

- [Git Flow Original](https://nvie.com/posts/a-successful-git-branching-model/)
- [Conventional Commits](https://www.conventionalcommits.org/) (usamos versión simplificada)
- [Semantic Versioning](https://semver.org/)

---

**Nota:** Esta guía refleja las mejores prácticas para un perfil semi-senior. Los commits son claros, el flujo es profesional, y el código está bien organizado.
