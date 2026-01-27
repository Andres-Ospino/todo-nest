# 🔧 Guía Técnica Backend (NestJS + MongoDB)

Documentación profunda del backend de la To-Do App. Esta guía está diseñada para que domines cada componente y puedas explicarlo en la entrevista con confianza.

---

## 📐 1. Arquitectura Modular de NestJS

### Estructura del Proyecto

```
todo-nest/
├── src/
│   ├── main.ts                    # Bootstrap de la aplicación
│   ├── app.module.ts              # Módulo raíz
│   ├── app.controller.ts          # Controller raíz (health check)
│   ├── app.service.ts             # Service raíz
│   ├── common/                    # Código compartido
│   │   └── filters/
│   │       └── http-exception.filter.ts
│   └── tasks/                     # Módulo Tasks (Feature)
│       ├── tasks.module.ts
│       ├── tasks.controller.ts
│       ├── tasks.service.ts
│       ├── tasks.controller.spec.ts
│       ├── tasks.service.spec.ts
│       ├── dto/
│       │   ├── create-task.dto.ts
│       │   ├── update-task.dto.ts
│       │   └── filter-task.dto.ts
│       └── schemas/
│           └── task.schema.ts
├── test/                          # Tests E2E
├── .env
├── .env.example
├── Dockerfile
├── docker-compose.yml
└── package.json
```

### Concepto de Módulo

Un **Módulo** en NestJS es un contenedor lógico para funcionalidades relacionadas. Es la unidad organizativa básica.

#### Ejemplo: `TasksModule`

```typescript
@Module({
  imports: [
    MongooseModule.forFeature([{ name: Task.name, schema: TaskSchema }])
  ],
  controllers: [TasksController],
  providers: [TasksService],
})
export class TasksModule {}
```

**¿Qué hace cada parte?**
- **`imports`**: Integra Mongoose con el schema de Task.
- **`controllers`**: Lista los controllers del módulo.
- **`providers`**: Lista los services (inyectables).

---

## 🏗️ 2. Inyección de Dependencias (DI)

### ¿Qué es DI en NestJS?

NestJS gestiona automáticamente la creación e inyección de servicios. No necesitas crear instancias manualmente.

#### Ejemplo en el Controller

```typescript
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}
  // NestJS inyecta TasksService automáticamente
}
```

### Ventajas de DI

| Sin DI (Manual) | Con DI (NestJS) |
|---|---|
| `const service = new TasksService(model)` | Inyectado automáticamente |
| Difícil de testear (acoplamiento fuerte) | Fácil de mockear en tests |
| Debes gestionar instancias manualmente | NestJS las gestiona |

---

## 📄 3. DTOs (Data Transfer Objects)

Los **DTOs** definen y validan la forma de los datos que entran/salen de la API.

### CreateTaskDto

```typescript
export class CreateTaskDto {
  @ApiProperty({
    description: 'The title of the task',
    example: 'Buy groceries',
    maxLength: 200,
  })
  @IsString()
  @IsNotEmpty({ message: 'Title is required' })
  @MaxLength(200, { message: 'Title must be less than 200 characters' })
  title: string;

  @ApiProperty({
    description: 'Optional description of the task',
    required: false,
    maxLength: 1000,
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000, { message: 'Description must be less than 1000 characters' })
  description?: string;
}
```

### Decoradores de Validación

| Decorador | Propósito |
|---|---|
| `@IsString()` | Valida que sea string |
| `@IsNotEmpty()` | Valida que no esté vacío |
| `@MaxLength(n)` | Limita la longitud máxima |
| `@IsOptional()` | El campo es opcional |
| `@ApiProperty()` | Documenta en Swagger |

### ¿Cómo Funciona la Validación?

1. **Cliente envía petición** con body `{ "title": "" }`.
2. **ValidationPipe** (configurado en `main.ts`) valida contra el DTO.
3. **Si falla**, NestJS devuelve automáticamente:
```json
{
  "statusCode": 400,
  "message": ["Title is required"],
  "error": "Bad Request"
}
```
4. **Si pasa**, la petición llega al controller.

---

## 🗄️ 4. Mongoose Schemas

Un **Schema** define la estructura de los documentos en MongoDB.

### Task Schema

```typescript
@Schema({ timestamps: true })
export class Task {
  @Prop({ required: true, maxlength: 200 })
  title: string;

  @Prop({ maxlength: 1000 })
  description?: string;

  @Prop({ default: false })
  completed: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}

export const TaskSchema = SchemaFactory.createForClass(Task);
```

### Decoradores de Mongoose

| Decorador | Propósito |
|---|---|
| `@Schema({ timestamps: true })` | Agrega `createdAt` y `updatedAt` automáticamente |
| `@Prop({ required: true })` | Campo obligatorio |
| `@Prop({ default: false })` | Valor por defecto |
| `SchemaFactory.createForClass()` | Genera el schema de Mongoose |

### Diferencia: DTO vs Schema

| DTO | Schema |
|---|---|
| Validación de entrada/salida (API) | Estructura de datos (DB) |
| Usa `class-validator` | Usa decoradores de Mongoose |
| No se persiste, solo valida | Se guarda en MongoDB |

---

## 🎯 5. Controllers: Rutas y Decoradores

Los **Controllers** manejan las peticiones HTTP.

### Decoradores de Ruta

```typescript
@Controller('tasks')  // Base URL: /tasks
export class TasksController {
  
  @Post()  // POST /tasks
  create(@Body() dto: CreateTaskDto) { }

  @Get()   // GET /tasks
  findAll(@Query() filter: FilterTaskDto) { }

  @Get(':id')  // GET /tasks/:id
  findOne(@Param('id') id: string) { }

  @Patch(':id')  // PATCH /tasks/:id
  update(@Param('id') id: string, @Body() dto: UpdateTaskDto) { }

  @Delete(':id')  // DELETE /tasks/:id
  @HttpCode(HttpStatus.NO_CONTENT)  // Devuelve 204
  remove(@Param('id') id: string) { }
}
```

### Decoradores de Parámetros

| Decorador | Propósito | Ejemplo |
|---|---|---|
| `@Body()` | Obtiene el body de la petición | `{ "title": "..." }` |
| `@Param('id')` | Obtiene parámetro de ruta | `/tasks/123` → `id="123"` |
| `@Query()` | Obtiene query params | `/tasks?completed=true` |

### Decoradores HTTP

| Decorador | Método HTTP | Status por defecto |
|---|---|---|
| `@Get()` | GET | 200 |
| `@Post()` | POST | 201 |
| `@Patch()` | PATCH | 200 |
| `@Delete()` | DELETE | 200 (o 204 con `@HttpCode`) |

---

## 🛠️ 6. Services: Lógica de Negocio

Los **Services** contienen la lógica de negocio y operaciones con la base de datos.

### TasksService: Métodos Clave

#### 1. Create (Crear Tarea)

```typescript
async create(createTaskDto: CreateTaskDto): Promise<Task> {
  const createdTask = new this.taskModel(createTaskDto);
  return createdTask.save();
}
```

**Flujo:**
1. Instancia un nuevo documento Mongoose con el DTO.
2. Llama a `.save()` para persistir en MongoDB.
3. Devuelve la tarea creada (incluye `_id` generado).

#### 2. FindAll (Listar con Paginación)

```typescript
async findAll(filterDto: FilterTaskDto) {
  const { completed, page = 1, limit = 10 } = filterDto;
  const filter: any = {};

  if (completed !== undefined) {
    filter.completed = completed;
  }

  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    this.taskModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).exec(),
    this.taskModel.countDocuments(filter).exec(),
  ]);

  return { data, total, page, limit };
}
```

**Detalles técnicos:**
- **`Promise.all()`**: Ejecuta ambas queries en paralelo (más rápido).
- **`skip`**: Salta las primeras `n` tareas (paginación).
- **`limit`**: Devuelve máximo `n` tareas.
- **`sort({ createdAt: -1 })`**: Ordena de más reciente a más antigua.
- **`countDocuments()`**: Cuenta el total de tareas (para calcular `hasMore` en el frontend).

#### 3. Update (Actualizar Tarea)

```typescript
async update(id: string, updateTaskDto: UpdateTaskDto): Promise<Task> {
  const updatedTask = await this.taskModel
    .findByIdAndUpdate(id, updateTaskDto, { new: true })
    .exec();

  if (!updatedTask) {
    throw new NotFoundException(`Task with ID "${id}" not found`);
  }

  return updatedTask;
}
```

**Opciones de `findByIdAndUpdate`:**
- **`{ new: true }`**: Devuelve el documento DESPUÉS de la actualización (por defecto devuelve el antiguo).

#### 4. Remove (Eliminar Tarea)

```typescript
async remove(id: string): Promise<void> {
  const result = await this.taskModel.findByIdAndDelete(id).exec();

  if (!result) {
    throw new NotFoundException(`Task with ID "${id}" not found`);
  }
}
```

**Por qué `findByIdAndDelete` es mejor:**
- Usa el índice de `_id` (muy rápido).
- Devuelve el documento eliminado (puedes verificar si existía).

---

## 🚨 7. Manejo Global de Errores

### AllExceptionsFilter

Este filtro captura **todas las excepciones** (HTTP y no-HTTP) y devuelve una respuesta estandarizada.

```typescript
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const message =
      exception instanceof HttpException
        ? exception.message
        : 'Internal server error';

    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message,
    };

    console.error('Exception caught:', exception);
    response.status(status).json(errorResponse);
  }
}
```

### ¿Cómo se Usa?

En `main.ts`:
```typescript
app.useGlobalFilters(new AllExceptionsFilter());
```

### Ejemplo de Respuesta de Error

```json
{
  "statusCode": 404,
  "timestamp": "2026-01-09T20:00:00.000Z",
  "path": "/tasks/123456",
  "message": "Task with ID \"123456\" not found"
}
```

### Ventajas

- **Consistencia**: Todos los errores tienen el mismo formato.
- **Debugging**: Se loggea en consola (`console.error`).
- **Frontend amigable**: El cliente siempre sabe qué estructura esperar.

---

## 📚 8. Swagger: Documentación Automática

### Configuración (main.ts)

```typescript
const config = new DocumentBuilder()
  .setTitle('To-Do API')
  .setDescription('RESTful API for managing tasks')
  .setVersion('1.0')
  .addTag('tasks')
  .build();

const document = SwaggerModule.createDocument(app, config);
SwaggerModule.setup('api', app, document);
```

### Decoradores de Swagger en Controllers

```typescript
@ApiTags('tasks')  // Agrupa endpoints bajo el tag "tasks"
@Controller('tasks')
export class TasksController {
  
  @Post()
  @ApiOperation({ summary: 'Create a new task' })
  @ApiResponse({
    status: 201,
    description: 'The task has been successfully created.',
    type: Task,
  })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  create(@Body() dto: CreateTaskDto) { }
}
```

### ¿Cómo Acceder a Swagger?

URL: `http://localhost:3000/api`

Desde ahí puedes:
- Ver todos los endpoints.
- Probar las peticiones directamente.
- Ver la estructura de DTOs y respuestas.

---

## 🐳 9. Docker y Docker Compose

### Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["node", "dist/main"]
```

### docker-compose.yml

```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:6
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db

  backend:
    build: ./todo-nest
    ports:
      - "3000:3000"
    environment:
      - MONGODB_URI=mongodb://mongodb:27017/todo_db
      - NODE_ENV=production
    depends_on:
      - mongodb

volumes:
  mongodb_data:
```

### Comandos Importantes

```bash
# Levantar todo el entorno
docker-compose up

# Levantar en segundo plano
docker-compose up -d

# Ver logs
docker-compose logs -f backend

# Detener todo
docker-compose down
```

---

## 🧪 10. Testing con Jest

### Estrategia de Testing

#### 1. Tests Unitarios (Services)

**Objetivo:** Probar la lógica de negocio aislada de la DB.

**Técnica:** Mockear el `Model` de Mongoose.

```typescript
const mockTaskModel = jest.fn().mockImplementation((dto) => ({
  ...dto,
  save: jest.fn().mockResolvedValue(mockTask),
}));

Object.assign(mockTaskModel, {
  find: jest.fn().mockReturnThis(),
  findById: jest.fn().mockReturnThis(),
  exec: jest.fn(),
  // ... más métodos
});
```

**Ejemplo de Test:**

```typescript
it('should throw NotFoundException when task not found', async () => {
  mockTaskModel.findById.mockReturnThis();
  mockTaskModel.exec.mockResolvedValue(null);

  await expect(
    service.findOne('507f1f77bcf86cd799439011'),
  ).rejects.toThrow(NotFoundException);
});
```

#### 2. Tests de Controller (Opcional)

Verifican que el controller llame correctamente al service.

### Comandos de Testing

```bash
# Correr todos los tests
npm run test

# Tests en modo watch
npm run test:watch

# Coverage
npm run test:cov
```

---

## ❓ 13. Preguntas Frecuentes de Entrevista (FAQ)

Esta sección te prepara para preguntas incómodas o difíciles que podrían surgir sobre decisiones de arquitectura o funcionalidades incompletas.

### 1. ¿Por qué el `AppService` está casi vacío?

**Código actual:**
```typescript
@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }
}
```

**Respuesta para la entrevista:**  
"El `AppService` es el servicio del módulo raíz (`AppModule`) que NestJS genera por defecto al crear el proyecto. En una arquitectura modular bien organizada, la lógica de negocio específica debe estar en sus propios módulos (`TasksModule` en este caso), no en el módulo raíz.

El `AppService` solo tiene un método `getHello()` que sirve como **health check básico** en la ruta `/`. En un entorno de producción, este endpoint podría evolucionar a un health check más completo que verifique:
- Conexión a MongoDB
- Estado de servicios externos
- Métricas del sistema

Por ahora, su simplicidad es intencional: el módulo raíz solo orquesta los módulos de features, no implementa lógica de negocio."

---

### 2. ¿Por qué hay una carpeta `pipes` vacía?

**Contexto:** Si ves carpetas vacías en `src/common/`, es un patrón de organización preparado para crecer.

**Respuesta para la entrevista:**  
"La carpeta `common/` está preparada para código compartido entre módulos. Actualmente solo tiene `filters/` (para el `AllExceptionsFilter`), pero en un proyecto real crecería con:

- **`pipes/`**: Custom validation pipes (ej: `ParseMongoIdPipe` para validar ObjectIDs de MongoDB)
- **`guards/`**: Guards de autenticación (ej: `JwtAuthGuard`)
- **`interceptors/`**: Interceptores para logging, transformación de respuestas, etc.
- **`decorators/`**: Custom decorators (ej: `@CurrentUser()`)

Dejé la estructura preparada como **scaffolding** para futuras expansiones. Es una buena práctica establecer la organización desde el principio, aunque algunas carpetas estén vacías temporalmente.

Si fuera a producción, agregaría al menos:
```typescript
// pipes/parse-object-id.pipe.ts
@Injectable()
export class ParseObjectIdPipe implements PipeTransform {
  transform(value: string): string {
    if (!Types.ObjectId.isValid(value)) {
      throw new BadRequestException('Invalid MongoDB ObjectID');
    }
    return value;
  }
}
```

Esto evitaría que IDs inválidos lleguen al servicio."

---

### 3. ¿Para qué sirve el `AllExceptionsFilter`?

**Respuesta técnica completa:**

El `AllExceptionsFilter` es un **Global Exception Filter** que captura TODAS las excepciones (HTTP y no-HTTP) de la aplicación.

**Problemas que resuelve:**

1. **Consistencia de errores:**
   - Sin filtro: Diferentes errores devuelven formatos diferentes.
   - Con filtro: Todos los errores siguen el mismo formato JSON.

2. **Seguridad:**
   - Evita que se filtren stack traces detallados al cliente en producción.
   - Oculta información sensible del servidor.

3. **Debugging:**
   - Loguea todas las excepciones en consola (`console.error`).
   - En producción, podrías conectarlo a Sentry o CloudWatch.

**Ejemplo de respuesta estandarizada:**
```json
{
  "statusCode": 404,
  "timestamp": "2026-01-09T21:00:00.000Z",
  "path": "/tasks/invalid-id",
  "message": "Task with ID \"invalid-id\" not found"
}
```

**Sin este filtro:**
- Errores de validación tendrían un formato.
- `NotFoundException` tendría otro formato.
- Errores no capturados mostrarían HTML o stack traces.

---

### 4. ¿Por qué el Frontend está en español pero las respuestas de la API en inglés?

**Respuesta estratégica:**

"Es una decisión deliberada basada en **separación de responsabilidades** y **estándares de la industria**:

**Backend (Inglés):**
- **Estándar internacional:** Las APIs REST profesionales suelen estar en inglés para facilitar la integración con otros sistemas o equipos internacionales.
- **Código como documentación:** Los nombres de campos (`title`, `description`, `completed`) son self-explanatory en inglés.
- **Swagger automático:** La documentación generada se alinea con convenciones comunes.
- **Reutilización:** Si mañana se necesita una app en inglés, la API no requiere cambios.

**Frontend (Español):**
- **Experiencia de usuario:** Los usuarios finales son hispanohablantes, así que la UI debe estar en su idioma nativo.
- **Separación de presentación:** La capa de presentación traduce los datos de la API al idioma del usuario.
- **Escalabilidad i18n:** Si se implementa internacionalización (i18n), solo afecta al frontend, no a la API.

**Analogía:**  
Es como una tienda internacional: el inventario (backend) tiene códigos en inglés (`SKU-12345`), pero la etiqueta del precio (frontend) está en el idioma local."

---

### 5. ¿Por qué solo el Backend tiene Dockerfile? ¿No alcanzaste a dockerizar el Flutter?

**Respuesta honesta y estratégica:**

"Prioricé la dockerización del **backend** porque es el componente crítico para despliegue y el más común de dockerizar en entornos de producción.

**Backend con Docker:**
- ✅ `Dockerfile` multi-stage (optimizado para producción)
- ✅ `docker-compose.yml` que levanta MongoDB + API
- ✅ Health checks configurados
- ✅ Listo para desplegar a Kubernetes, Cloud Run, ECS, etc.

**Frontend (Flutter):**
- Flutter **mobile** no se dockeriza típicamente. Los containers son para compilar, no para distribuir.
- Para **Flutter Web**, sí sería útil dockerizar el build estático, pero **no era crítico** para esta prueba.
- La distribución móvil se hace con APK/IPA, no con Docker.

**Si me preguntan: '¿Cómo dockerizarías Flutter?'**

Respuesta:
```dockerfile
# Para Flutter Web
FROM ghcr.io/cirruslabs/flutter:stable AS build
WORKDIR /app
COPY . .
RUN flutter pub get
RUN flutter build web --release

FROM nginx:alpine
COPY --from=build /app/build/web /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

'Pero para la prueba técnica, prioricé tener el backend dockerizado y funcional con `docker-compose up`, lo cual es más valioso para demostrar conocimiento de DevOps en un entorno de microservicios.'"

---

### 6. ¿Implementaste CORS? ¿Cómo y por qué?

**Código en `main.ts`:**
```typescript
app.enableCors({
  origin: true,
  credentials: true,
});
```

**Respuesta:**  
"Sí, implementé CORS (Cross-Origin Resource Sharing) porque el **frontend Flutter Web** (si se corre en navegador) y el **backend NestJS** se ejecutan en orígenes diferentes:
- Frontend: `http://localhost:portRandom` (Flutter dev server)
- Backend: `http://localhost:3000`

**Configuración actual:**
- `origin: true`: Acepta peticiones de cualquier origen (útil para desarrollo).
- `credentials: true`: Permite enviar cookies/headers de autenticación.

**En producción:**  
Cambiaría a una whitelist:
```typescript
app.enableCors({
  origin: ['https://miapp.com', 'https://app.miapp.com'],
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
});
```

Esto evita que dominios no autorizados consuman la API."

---

### 7. ¿Por qué no hay autenticación (JWT)?

**Respuesta:**  
"La prueba técnica especificaba explícitamente: **'No se requiere autenticación'**. Cumplí estrictamente los requisitos para enfocarme en:
- Arquitectura modular sólida
- Validaciones robustas
- Manejo de errores profesional
- Testing completo
- Dockerización

**Si tuviera que implementar JWT:**

1. Instalar: `@nestjs/passport`, `@nestjs/jwt`, `passport-jwt`
2. Crear `AuthModule` con:
   - `LocalStrategy` (login con email/password)
   - `JwtStrategy` (validar tokens en requests)
3. Proteger rutas con `@UseGuards(JwtAuthGuard)`
4. Generar tokens en el login:
```typescript
@Post('login')
async login(@Body() dto: LoginDto) {
  const user = await this.authService.validateUser(dto.email, dto.password);
  return {
    access_token: this.jwtService.sign({ sub: user.id, email: user.email }),
  };
}
```

En un proyecto real de 2+ semanas, lo implementaría desde el inicio."

---

### 8. ¿Qué mejorarías si tuvieras más tiempo?

**Respuesta estratégica (demuestra visión):**

"Con más tiempo, priorizaría en este orden:

**Seguridad y Autenticación:**
1. JWT con refresh tokens
2. Rate limiting (express-rate-limit)
3. Helmet.js para headers de seguridad
4. Validación de CORS estricta

**Observabilidad:**
1. Logger profesional (Winston o Pino en lugar de console.log)
2. Metrics con Prometheus
3. Integración con Sentry para error tracking
4. Request tracing con correlation IDs

**Rendimiento:**
1. Redis para caché de queries frecuentes
2. Índices de MongoDB optimizados (`@Index()` en schemas)
3. Query batching para reducir round-trips a DB

**Testing:**
1. Tests E2E completos (supertest)
2. Tests de integración con DB real (no mocks)
3. Coverage > 80%

**CI/CD:**
1. GitHub Actions para:
   - Correr tests automáticamente en PR
   - Build de Docker image
   - Deploy a staging/producción
2. Terraform para infraestructura como código

Pero para una prueba de 4-6 horas, prioricé demostrar **arquitectura sólida y buenas prácticas fundamentales**."

---

## 🔑 14. Conceptos Clave para la Entrevista

### 1. ¿Qué es la Inyección de Dependencias?
"Es un patrón donde NestJS gestiona automáticamente la creación e inyección de servicios. En lugar de instanciar manualmente `new TasksService()`, NestJS lo inyecta en el constructor. Esto facilita el testing y desacopla el código."

### 2. ¿Para qué sirven los DTOs?
"Los DTOs validan y tipan los datos que entran y salen de la API. Uso `class-validator` para asegurar que, por ejemplo, el título de una tarea no esté vacío. Si falla, NestJS devuelve automáticamente un error 400."

### 3. ¿Cómo manejas la paginación?
"Uso `skip` y `limit` de Mongoose. Calculo `skip = (page - 1) * limit` y lo aplico a la query. También uso `countDocuments()` para saber el total y calcular si hay más páginas."

### 4. ¿Qué es un Global Exception Filter?
"Es un middleware que captura todas las excepciones de la aplicación y devuelve una respuesta JSON estandarizada. Así el frontend siempre recibe el mismo formato de error, sin importar si es un 404 o un 500."

### 5. ¿Por qué separas Schema y DTO?
"El Schema define cómo se guardan los datos en MongoDB (estructura de DB). El DTO define cómo se validan los datos en la API (capa de transporte). Esto permite flexibilidad: puedo cambiar validaciones sin tocar la DB, y viceversa."

### 6. ¿Cómo funciona `timestamps: true`?
"Es una opción de Mongoose que automáticamente añade y actualiza los campos `createdAt` y `updatedAt` en cada documento. No tengo que gestionarlos manualmente."

### 7. ¿Por qué usas `Promise.all()` en findAll?
"Para ejecutar dos queries en paralelo: `find()` (obtener tareas) y `countDocuments()` (obtener total). Si las ejecutara secuencialmente, tardaría el doble. `Promise.all()` espera a que ambas terminen y devuelve los resultados juntos."

---

## 📊 12. Flujo Completo de una Petición

### Ejemplo: POST /tasks

```
1. Cliente envía POST /tasks con body:
   { "title": "Comprar pan" }
   
2. ValidationPipe valida contra CreateTaskDto:
   ✅ title es string
   ✅ title no está vacío
   ✅ Longitud < 200
   
3. Si válido, entra al Controller:
   TasksController.create(dto)
   
4. Controller llama al Service:
   TasksService.create(dto)
   
5. Service crea documento Mongoose:
   new this.taskModel(dto).save()
   
6. MongoDB guarda el documento y devuelve:
   { _id: "...", title: "Comprar pan", completed: false, createdAt: "..." }
   
7. Service devuelve al Controller
   
8. Controller devuelve al Cliente (Status 201):
   { "id": "...", "title": "Comprar pan", ... }
```

### Si hay error (ej: título vacío)

```
1. Cliente envía POST /tasks con body:
   { "title": "" }
   
2. ValidationPipe detecta error en CreateTaskDto
   
3. AllExceptionsFilter captura la excepción
   
4. Devuelve al Cliente (Status 400):
   {
     "statusCode": 400,
     "message": ["Title is required"],
     "error": "Bad Request"
   }
```

---

> [!IMPORTANT]
> **Lo más importante del Backend:** Domina el flujo (Request → ValidationPipe → Controller → Service → Model → DB → Response) y entiende POR QUÉ cada componente existe. Eso es seniority. 🚀
