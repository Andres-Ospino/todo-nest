# To-Do App | Prueba Técnica - Perfil Semi-Senior

![Backend Tests](https://github.com/smartinfo/todo-nest-mongo-flutter/workflows/Backend%20Tests/badge.svg)
![Frontend Tests](https://github.com/smartinfo/todo-nest-mongo-flutter/workflows/Frontend%20Tests/badge.svg)
[![codecov](https://codecov.io/gh/smartinfo/todo-nest-mongo-flutter/branch/main/graph/badge.svg)](https://codecov.io/gh/smartinfo/todo-nest-mongo-flutter)

Hola! 👋 Este repositorio contiene la solución para la prueba técnica de Fullstack Developer.
El objetivo fue desarrollar un MVP para la gestión de tareas utilizando **NestJS** en el backend y **Flutter** en el frontend.

## 📂 Estructura del Proyecto

El repositorio está organizado como un monorepo para mantener todo centralizado:

- **[`todo-nest/`](./todo-nest)**: Backend (API REST). Maneja la lógica de negocio, conexión a MongoDB y validaciones.
- **[`todo-flutter/`](./todo-flutter)**: Frontend (App Móvil). Interfaz de usuario limpia y reactiva.

## 🚀 Cómo correr el proyecto (Quick Start)

Para facilitar la revisión, he configurado todo para que arranque rápido.

### Opción A (Recomendada): Docker Compose
Si tienes Docker instalado, puedes levantar la base de datos y el backend con un solo comando desde la raíz:

```bash
docker-compose up -d
```
Esto levantará:
- MongoDB en el puerto `27017`
- Backend (API) en el puerto `3000` (http://localhost:3000/api)

Luego, solo necesitas correr la app móvil:
```bash
cd todo-flutter
flutter pub get
flutter run
```

### Opción B: Manualmente
Si prefieres correr cada parte por separado, revisa los README específicos:
- [Instrucciones Backend](./todo-nest/README.md)
- [Instrucciones Frontend](./todo-flutter/README.md)

## 🛠 Decisiones Técnicas

- **Backend**: Elegí **NestJS** por su arquitectura modular y soporte nativo de TypeScript, lo cual facilita escalar el proyecto si fuera necesario.
- **Frontend**: Usé **Flutter** con **Riverpod**. Riverpod me permite gestionar el estado de forma segura y testeaable, separando bien la UI de la lógica.
- **Base de Datos**: **MongoDB** con Mongoose para un modelado de datos flexible y rápido.

Espero que la solución sea de su agrado. ¡Cualquier feedback es bienvenido!
