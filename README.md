# Chef Planner

**Gestor de recetas y planificador semanal de menús**

Chef Planner es una aplicación web para guardar y compartir recetas de cocina, organizar el menú de la semana y generar automáticamente la lista de la compra a partir de las recetas planificadas.

Proyecto intermodular del CFGS Desarrollo de Aplicaciones Web (modalidad virtual), I.E.S. Ribera de Castilla. Curso 2026-2027.
Autora: Sara Fraile Rodríguez.

🔗 **Aplicación desplegada:** https://chef-planner.onrender.com/index.html

> Está alojada en el plan gratuito de Render: si nadie la ha usado en los últimos 15 minutos, la primera carga puede tardar alrededor de un minuto.

---

## Funcionalidades

- Registro e inicio de sesión con correo y contraseña (contraseñas cifradas con BCrypt y autenticación con JWT).
- Catálogo público de recetas paginado, con buscador por nombre y filtro por categorías.
- Detalle de cada receta: imagen, categoría, tiempo, dificultad, raciones, autor, ingredientes y pasos.
- Crear, editar y borrar recetas propias, con ingredientes, cantidades, unidades e imagen. Al escribir un ingrediente se sugieren los que ya existen para evitar duplicados.
- Planificador semanal con los siete días y cuatro franjas (desayuno, comida, merienda y cena).
- Lista de la compra generada automáticamente a partir de las recetas planificadas, sumando las cantidades de cada ingrediente.
- Rol de administrador: puede editar y borrar cualquier receta y gestionar las categorías a través de la API.
- Interfaz adaptable a móvil, tableta y ordenador.

## Tecnologías

| Parte | Tecnologías |
|---|---|
| Backend | Java 21, Spring Boot, Spring Data JPA / Hibernate, Spring Security + JJWT, Bean Validation, MapStruct, Lombok |
| Documentación de la API | SpringDoc OpenAPI (Swagger UI) |
| Base de datos | PostgreSQL (alojada en Neon) |
| Frontend | HTML5, CSS3, Bootstrap 5.3, JavaScript (ES6) |
| Despliegue | Docker y Render |
| Construcción | Maven (incluye Maven Wrapper) |

## Estructura del proyecto

```
chef-planner/
├── src/main/java/com/example/goodcooking/
│   ├── config/        Configuración de Swagger
│   ├── controllers/   Controladores REST
│   ├── dtos/          Objetos de entrada y salida de la API
│   ├── exceptions/    Excepciones y manejador global de errores
│   ├── mapper/        Conversores entidad ↔ DTO (MapStruct)
│   ├── model/         Entidades JPA y enumeraciones
│   ├── repository/    Acceso a datos (Spring Data JPA)
│   ├── security/      Spring Security y JWT
│   └── services/      Lógica de negocio
├── src/main/resources/
│   ├── static/                         Frontend (HTML, CSS, JS, imágenes y fuentes)
│   ├── application.yaml                Configuración común
│   └── application-local.example.yaml  Plantilla de la configuración local
├── Dockerfile
└── pom.xml
```

## Ejecutar en local

### Requisitos

- Java (JDK) 21 o superior
- Git
- Una base de datos PostgreSQL 15 o superior (por ejemplo, un proyecto gratuito en [Neon](https://neon.tech))

No hace falta instalar Maven: el proyecto incluye el Maven Wrapper (`mvnw`).

### Pasos

1. **Clonar el repositorio**

   ```bash
   git clone https://github.com/sarafr97/chef-planner.git
   cd chef-planner
   ```

2. **Crear la configuración local**

   Copia la plantilla y rellena los valores entre corchetes con los datos de tu base de datos:

   ```bash
   cp src/main/resources/application-local.example.yaml src/main/resources/application-local.yaml
   ```

   La clave del token debe ser un texto aleatorio en Base64 de al menos 32 bytes. En Windows se puede generar con PowerShell:

   ```powershell
   $bytes = New-Object byte[] 64
   [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
   [Convert]::ToBase64String($bytes)
   ```

   El archivo `application-local.yaml` está en `.gitignore` y nunca se sube al repositorio.

3. **Arrancar la aplicación**

   ```bash
   # Windows
   mvnw.cmd spring-boot:run

   # Linux o macOS
   ./mvnw spring-boot:run
   ```

   También se puede abrir el proyecto en IntelliJ IDEA y ejecutar la clase `GoodcookingApplication`.

   Las tablas se crean automáticamente al arrancar por primera vez.

4. **Abrir en el navegador**

   - Aplicación: http://localhost:8080
   - Documentación de la API (Swagger UI): http://localhost:8080/swagger-ui/index.html

5. **Preparar los datos iniciales**

   Con la base de datos vacía no hay usuarios ni categorías. Registra un usuario desde la web y, desde el editor SQL de la base de datos, conviértelo en administrador y crea las categorías:

   ```sql
   UPDATE users SET role = 'ADMIN' WHERE email = '[correo del usuario]';

   INSERT INTO categories (name) VALUES
     ('Desayunos'), ('Entrantes'), ('Platos principales'), ('Street food'), ('Postres');
   ```

   Después cierra sesión y vuelve a iniciarla para entrar con el rol de administrador.

## Despliegue

La aplicación incluye un `Dockerfile` de dos fases (compilación con Maven y ejecución con una imagen ligera de Java), por lo que puede desplegarse en cualquier servicio compatible con Docker.

En producción está desplegada en Render, conectada a la rama `main`: cada cambio que se fusiona en `main` se despliega automáticamente. La configuración se pasa mediante variables de entorno:

| Variable | Contenido |
|---|---|
| `SPRING_DATASOURCE_URL` | Dirección de la base de datos |
| `SPRING_DATASOURCE_USERNAME` | Usuario de la base de datos |
| `SPRING_DATASOURCE_PASSWORD` | Contraseña de la base de datos |
| `JWT_SECRET` | Clave en Base64 para firmar los tokens |
| `SPRING_JPA_SHOW_SQL` | `false` en producción |

## Documentación

La memoria del proyecto recoge el análisis, el diseño, las decisiones de implementación, el plan de pruebas y los manuales de usuario e instalación completos. Las cuentas de prueba de la aplicación desplegada se indican en el manual de usuario de la memoria.