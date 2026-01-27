# 🎯 Guía de Entrevista: 20 Preguntas Clave y Respuestas

Esta guía ha sido ajustada a los requisitos específicos de tu prueba (NestJS, MongoDB, Flutter) y a la forma en que entregaste el proyecto.

---

## 📂 Bloque 1: Organización y Entrega (El reto del Repositorio)

### 1. ¿Por qué decidiste entregar dos repositorios en lugar de uno solo como sugería la estructura?
*(Esta es clave porque podrías sentirte inseguro aquí. La respuesta debe sonar profesional y estratégica).*

**Respuesta Humana:** "Aunque vi la estructura sugerida, decidí separarlos para simular un entorno de desarrollo más real y profesional. En proyectos escalables, el Backend y el Frontend suelen tener ciclos de vida, despliegues (CI/CD) y equipos independientes. Al tener repositorios separados, pude aplicar **Gitflow** de manera aislada y limpia en cada uno, facilitando la gestión de versiones sin mezclar el historial de commits de tecnologías tan distintas."

### 2. ¿No crees que un monorepo hubiera sido más sencillo para una prueba técnica?
**Respuesta Humana:** "Pudo ser más rápido de configurar, pero quería priorizar la **independencia técnica**. Al separarlos, me aseguré de que las configuraciones de Docker, las dependencias de paquetes y las variables de entorno no colisionaran. Además, facilita que un desarrollador de Backend pueda trabajar sin necesidad de clonar todo el código de Flutter, y viceversa."

---

## 🛠️ Bloque 2: Backend (NestJS + MongoDB)

### 3. ¿Cómo manejaste la validación de los datos que llegan a la API?
**Respuesta:** "Utilicé **DTOs (Data Transfer Objects)** junto con `class-validator` y `class-transformer`. Esto asegura que los requisitos funcionales (como que el título sea requerido) se validen automáticamente mediante decoradores antes de que la petición llegue al servicio, devolviendo errores 400 consistentes si algo falla."

### 4. ¿Cómo estructuraste el acceso a datos con MongoDB?
**Respuesta:** "Usé **Mongoose** para definir Schemas. Para ir un paso más allá del requisito básico, implementé el **Patrón Repository**. Esto me permite desacoplar la lógica de negocio del ORM/ODM, haciendo que el código sea más testeable y fácil de migrar en el futuro si fuera necesario."

### 5. ¿Qué estrategia usaste para el manejo de errores?
**Respuesta:** "Implementé un `GlobalHttpExceptionFilter`. Así, cualquier error inesperado o validación fallida se transforma en un JSON estándar. Esto es vital para el Frontend, ya que siempre recibe una estructura de error predecible que puede mostrar al usuario."

### 6. (Bonus) ¿Cómo implementaste la paginación en el listado?
**Respuesta:** "Añadí soporte para `limit` y `offset` vía query params. En el servicio, uso estos valores para paginar los resultados de MongoDB. Esto demuestra escalabilidad, ya que la app no colapsará si la lista de tareas crece a miles de registros."

### 7. (Bonus) ¿Para qué incluiste Docker Compose si era opcional?
**Respuesta:** "Para garantizar el **'Funciona en mi máquina'**. Con Docker Compose, cualquier persona puede levantar la API y la base de datos MongoDB con un solo comando, sin preocuparse por instalar versiones específicas de Node o Mongo localmente. Es una buena práctica de DevOps que considero esencial."

---

## 📱 Bloque 3: Frontend (Flutter)

### 8. ¿Por qué elegiste Riverpod para el manejo de estado?
**Respuesta:** "Aunque el requisito permitía varias opciones, elegí **Riverpod** por ser la evolución natural de Provider. Es mucho más seguro (compile-safe) y facilita enormemente la inyección de dependencias y el testing, algo coherente con el perfil Semi-Senior que busco demostrar."

### 9. ¿Cómo aseguraste la separación de capas en Flutter?
**Respuesta:** "Seguí principios de **Clean Architecture**. Tengo una capa de `Data` con los modelos y repositorios (usando Dio para la red), una capa de `Domain` con las entidades, y la capa de `Presentation` con los widgets y providers. Esto evita que la UI sepa detalles de la API."

### 10. ¿Cómo manejas los estados de carga y error en la UI?
**Respuesta:** "Uso los estados asíncronos de Riverpod (`AsyncValue`). Esto me permite mostrar un `CircularProgressIndicator` mientras la API responde, un mensaje de error amigable si la petición falla, o una lista vacía con un diseño claro si no hay tareas."

### 11. ¿Cómo manejas las variables de entorno en la app?
**Respuesta:** "Defino la `API_URL` mediante variables de configuración. Esto permite que la app se conecte al `localhost:3000` en desarrollo o a una URL de producción simplemente cambiando un valor, sin modificar el código fuente."

---

## 🧪 Bloque 4: Calidad y Mejores Prácticas

### 12. ¿Por qué incluiste Tests Unitarios?
**Respuesta:** "Porque para un perfil Semi-Senior, el código no solo debe funcionar, sino ser confiable. Implementé tests para la lógica de los servicios en el Backend y para los repositorios en el Frontend, asegurando que las transformaciones de datos y las reglas de negocio sean correctas."

### 13. ¿Qué principios SOLID aplicaste más frecuentemente?
**Respuesta:** "Principalmente el **Responsabilidad Única (SRP)**, separando validación, lógica y persistencia; y el de **Inversión de Dependencias**, inyectando los servicios y repositorios a través de constructores o providers."

### 14. ¿Cómo organizaste tus commits?
**Respuesta:** "Trato de seguir una estructura clara y descriptiva, separando las funcionalidades por commits lógicos (ej: implementar el CRUD en el backend, luego integrar en el frontend). Esto facilita el code review y el seguimiento de la historia del proyecto."

### 15. ¿Qué harías diferente si tuvieras una semana en lugar de 6 horas?
**Respuesta:** "Añadiría autenticación completa (JWT), soporte para notificaciones push cuando una tarea se complete, y quizás una integración de CI/CD para automatizar las pruebas y el despliegue a una plataforma como Cloud Run o Vercel."

---

## 🧘 Bloque 5: Preguntas de "Nervios" (Soft Skills)

### 16. Si te señalan un error en el código durante la entrevista, ¿cómo reaccionas?
**Respuesta:** "Lo veo como una oportunidad de aprendizaje. Diría algo como: 'Tienes razón, ese escenario no lo consideré en el tiempo limitado de la prueba, pero lo corregiría de esta manera...'. Demostrar humildad y capacidad de resolución es mejor que intentar ocultar el error."

### 17. ¿Cómo priorizaste las tareas para terminar en el tiempo sugerido?
**Respuesta:** "Me enfoqué primero en el 'Happy Path' (que el CRUD funcionara de punta a punta). Una vez que la funcionalidad básica fue sólida, dediqué el tiempo restante a los Bonus (Docker, Tests, Paginación) para aportar valor extra."

### 18. ¿Por qué consideras que tu solución es de nivel Semi-Senior?
**Respuesta:** "Por el rigor técnico: no solo cumplí el MVP, sino que apliqué arquitectura modular, patrones de diseño (Repository), manejo profesional de errores, documentación completa y herramientas de entorno como Docker."

### 19. ¿Cómo manejas el hecho de que te pongas nervioso en estas sesiones?
**Respuesta:** "Acepto que los nervios son parte del interés por hacer un buen trabajo. Mi estrategia es apoyarme en la preparación: si confío en la solidez de mi código y en los conceptos que apliqué, los nervios pasan a un segundo plano."

### 20. ¿Tienes alguna pregunta para nosotros?
*(Importante: Siempre ten una).*
**Respuesta:** "¿Cómo manejan ustedes el code review y qué arquitectura suelen preferir en sus proyectos a largo plazo?" (Esto demuestra interés en la cultura del equipo).
