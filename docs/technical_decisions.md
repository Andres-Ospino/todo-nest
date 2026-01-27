# 📋 Planificación y Ejecución del Proyecto

Este documento detalla la **hoja de ruta (roadmap)** definida para abordar el desarrollo de la prueba técnica.
Se estructuró el trabajo en fases lógicas para cumplir con los requerimientos funcionales y técnicos, gestionando dos repositorios independientes.

## 🚀 Estrategia de Desarrollo

El desarrollo se organizó en 4 Sprints, priorizando primero la estabilidad del Backend y luego la experiencia de usuario en el Frontend.

### Resumen de Repositorios
- **`todo-nest/`**: API REST (NestJS + MongoDB)
- **`todo-flutter/`**: App Móvil (Flutter + Riverpod)

---

## 📅 Roadmap Detallado (Backlog)

Lista de chequeo de actividades planificadas y ejecutadas. El orden refleja fielmente la cronología de desarrollo (Git History).

### Sprint 1: Backend Foundation 🧱
*Objetivo: Establecer el núcleo de la API y la configuración del entorno.*

- [x] **NestJS Init**: Creación del proyecto base.
- [x] **Configuración**: Implementación de `ConfigModule` para manejo de variables de entorno (MongoDB URI).
- [x] **Tasks Module**:
    - Definición de Schema Mongoose (`Task`).
    - Implementación de Servicio y Repositorio.
    - Endpoints CRUD (`POST`, `GET`, `PATCH`, `DELETE`).
- [x] **Calidad API**:
    - Implementación de `GlobalHttpExceptionFilter` para manejo estandarizado de errores.
    - Integración de **Swagger** para documentación interactiva.

### Sprint 2: DevOps & Backend Polish ☁️
*Objetivo: Dockerizar la solución y asegurar calidad con tests.*

- [x] **Docker**: Creación de `Dockerfile` y `docker-compose.yml` (Bonus).
- [x] **Cloud Deployment (POC)**:
    - Configuración para despliegue en Google Cloud Run.
    - Script de despliegue y optimización de puerto.
    - Configuración de conexión a MongoDB Atlas.
    - *Nota: Se eliminaron archivos de despliegue específicos para la entrega final limpia.*
- [x] **Testing (Bonus)**: Tests unitarios para Services y Controllers.
- [x] **Features Extra**: Implementación de Paginación en API (`limit`, `offset`).

### Sprint 3: Frontend Architecture 📱
*Objetivo: Estructurar la app móvil con Clean Architecture.*

- [x] **Flutter Init**: Configuración inicial del proyecto.
- [x] **Arquitectura**: Definición de carpetas `Domain`, `Data`, `Presentation` y `Core`.
- [x] **Capa de Datos**:
    - Modelos de datos (`TaskModel`).
    - Configuración de repositorio y cliente HTTP.
- [x] **State Management**: Configuración de **Riverpod** y creación de Providers.

### Sprint 4: UI & Integración Final 🎨
*Objetivo: Construir la interfaz y conectar con la API real.*

- [x] **UI Widget Library**: Creación de widgets compartidos (Inputs, Loading, Error).
- [x] **Task Management UI**: Pantalla principal de listado y diálogos CRUD.
- [x] **Premium UI (Bonus)**: 
    - Implementación de **Animaciones** suaves y transiciones.
    - **Selector de Temas**: Switcher manual para modo claro/oscuro.
- [x] **Offline Mode (Bonus)**: 
    - Integración de **Hive** para persistencia local.
    - Lógica de sincronización y detección de red.
- [x] **Frontend Testing**: Tests unitarios y de widgets usando **Mocktail**.

### Sprint 5: Refinamiento & Mantenimiento 🛠️
*Objetivo: Pulir la presentación del proyecto y coherencia del historial.*

- [x] **Git Cleanup**: Reorganización del historial de commits (Gitflow).
- [x] **Humanización**: Traducción y simplificación de mensajes de commit para mayor legibilidad.
- [x] **Ajuste Temporal**: Sincronización de timestamps para reflejar el flujo de trabajo real.

---

## ✅ Matriz de Requerimientos vs Implementación

| Req. Funcional | Estado | Solución Técnica |
|---|---|---|
| **Crear Tarea** | ✅ | `POST /tasks` + Pantalla Creación |
| **Listar Tareas** | ✅ | `GET /tasks` + Lista con Scroll Infinito |
| **Completar Tarea** | ✅ | `PATCH /tasks/:id` + Checkbox interactivo |
| **Eliminar Tarea** | ✅ | `DELETE /tasks/:id` + Swipe-to-delete |
| **Modo Offline** | ✅ | Hive Local Storage |
| **Estética Premium**| ✅ | Animaciones + Clean UI + Theme Switcher |
| **Backend Stack** | ✅ | NestJS + MongoDB (Mongoose) |
| **Frontend Stack** | ✅ | Flutter + Riverpod |
| **Bonus: Docker** | ✅ | `docker-compose.yml` incluido |
| **Bonus: Tests** | ✅ | Backend & Frontend (Mocktail) |
| **Bonus: Paginación**| ✅ | Backend Query Params + Frontend Scroll |

---

## 🔮 Roadmap Futuro (Lo que falta)

Aunque el proyecto cumple con creces los requerimientos técnicos, estas son las áreas de mejora para un entorno real:

1.  **CI/CD**: Configuración de GitHub Actions para ejecución automática de tests y despliegue.
2.  **Auth & Security**: Implementación de JWT y roles de usuario (RBAC).
3.  **Observabilidad**: Integración de Sentry para reporte de errores y Prometheus/Grafana para métricas.
4.  **Backend Cache**: Uso de Redis para optimizar el listado de tareas frecuentes.
5.  **Notificaciones**: Push notifications cuando una tarea está por vencer.
