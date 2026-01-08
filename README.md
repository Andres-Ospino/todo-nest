# Backend - To-Do API (NestJS)

API REST desarrollada con NestJS y MongoDB. Se encarga de toda la gestión de tareas, incluyendo validaciones y persistencia de datos.

## 📋 Requisitos Previos
- Node.js (v18 o superior)
- MongoDB (corriendo localmente o vía Docker)

## 🚀 Instalación y Ejecución

1.  **Instalar dependencias:**
    ```bash
    npm install
    ```

2.  **Configurar Variables de Entorno:**
    Crea un archivo `.env` en la raíz de `todo-nest` (puedes copiar el ejemplo):
    ```bash
    cp .env.example .env
    ```
    Asegúrate de que `MONGODB_URI` apunte a tu instancia de Mongo (e.g., `mongodb://localhost:27017/todo_db`).

3.  **Correr el servidor:**
    ```bash
    # Modo desarrollo (con hot-reload)
    npm run start:dev
    ```
    La API estará disponible en: `http://localhost:3000`

## 📚 Documentación de la API (Swagger)

He implementado Swagger para documentar los endpoints automáticamente.
Una vez corriendo el servidor, visita:
👉 **[http://localhost:3000/api](http://localhost:3000/api)**

Ahí podrás probar endpoints como:
- `POST /tasks`: Crear tarea.
- `GET /tasks`: Listar tareas (soporta filtro `?completed=true`).
- `PATCH /tasks/:id`: Actualizar estado.
- `DELETE /tasks/:id`: Eliminar tarea.

## 🏗 Arquitectura

El proyecto sigue la estructura modular estándar de NestJS:
- **TasksModule**: Módulo principal que encapsula todo lo relacionado a tareas.
- **DTOs**: Uso `class-validator` para asegurar que los datos de entrada (como `title` y `description`) sean correctos antes de procesarlos.
- **Mongoose**: Schemas definidos para interactuar con MongoDB de forma estructurada.

## 🧪 Tests

Incluí tests unitarios básicos para asegurar la calidad del código.
```bash
npm run test
```
