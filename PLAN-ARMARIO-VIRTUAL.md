# Contexto del Proyecto: Sistema de Armario Virtual 3D e Inventario Inteligente

## 1. Idea del Proyecto e Identidad
Este proyecto consiste en una Web App que funciona como un probador y armario virtual inteligente en 3D. El objetivo es que el usuario pueda gestionar su inventario de ropa real, clasificar las prendas según su disponibilidad ("Limpia", "Sucia", "Desechada") y armar combinaciones (*outfits*) sobre un maniquí interactivo 3D. El maniquí se podrá rotar 360 grados y se ajustará físicamente mediante controles dinámicos de estatura y peso. Si una prenda está "sucia" o "desechada", no se podrá utilizar para armar conjuntos nuevos.

## 2. Stack Tecnológico
- **Frontend**: React.js con Vite, Tailwind CSS para los paneles de inventario y controles.
- **Gráficos 3D**: Three.js junto con React Three Fiber (R3F) y `@react-three/drei` para el control de órbitas y manipulación del maniquí.
- **Backend**: Node.js con Express para construir la API REST.
- **Base de Datos**: SQLite (en desarrollo) administrada de forma relacional.
- **Enfoque 3D para la ropa**: Lienzo/Capas pre-modeladas rígidas (o texturas proyectadas) aplicadas a los segmentos del maniquí, escalando los componentes al unísono cuando cambian los ejes X, Y, Z (peso y estatura).

## 3. Estructura de la Base de Datos (Relaciones)
Deberás configurar tres entidades principales:
1. **Prenda (Cloth)**: `id` (PK), `nombre` (Text), `categoria` (Enum: 'Superior', 'Inferior', 'Calzado', 'Accesorio'), `estado` (Enum: 'Limpia', 'Sucia', 'Desechada'), `url_imagen` (Text).
2. **Outfit**: `id` (PK), `nombre` (Text), `fecha_creacion` (Date).
3. **Outfit_Prenda (Tabla Intermedia)**: `outfit_id` (FK a Outfit), `prenda_id` (FK a Prenda). Llave primaria compuesta por ambos campos.

---

## 📅 CRONOGRAMA DE EJECUCIÓN (Sprint 1 - Semanas 1 y 2)
*Disponibilidad del desarrollador: 2 horas al día de Lunes a Viernes (10 horas semanales).*

### SEMANA 1: Configuración de Entorno, DB y Rutas Backend (API)

#### Lunes (2h) - Setup del Workspace
- [x] Inicializa un monorepo o una estructura limpia de carpetas separadas: `/backend` y `/frontend`.
- [x] En `/backend`, inicializa Node.js e instala `express`, `cors`, `sqlite3` y `dotenv`. Deja corriendo un servidor "Hello World".
- [x] En `/frontend`, inicializa un proyecto con Vite + React + Tailwind CSS. Limpia los archivos base.

#### Martes (2h) - Persistencia y Base de Datos
- [x] Configura un archivo de conexión local de SQLite en el backend.
- [x] Crea el script de inicialización con las tablas `prendas`, `outfits` y `outfit_prenda` con sus respectivas restricciones relacionales.

#### Miércoles (2h) - REST API: Altas y Lecturas de Ropa
- [x] Desarrolla el endpoint `GET /api/prendas` para obtener el listado completo con soporte para filtros por categoría y estado.
- [x] Desarrolla el endpoint `POST /api/prendas` para registrar una prenda en la base de datos con campos para nombre, categoría, estado y una URL de imagen base.

#### Jueves (2h) - REST API: Modificación de Estados y Bajas
- [x] Desarrolla el endpoint `PATCH /api/prendas/:id/estado` para cambiar rápidamente el estado de una prenda (ej. pasar de 'Limpia' a 'Sucia').
- [x] Desarrolla el endpoint `DELETE /api/prendas/:id` para eliminar registros del armario.

#### Viernes (2h) - Testing del API Backend
- [x] Realiza pruebas unitarias o de integración manuales de todos los endpoints usando clientes HTTP (Postman, Thunder Client o similares). Asegúrate de que las validaciones de base de datos impidan campos nulos o estados incorrectos.

---

### SEMANA 2: Panel Frontend de Gestión del Armario (Inventario)

#### Lunes (2h) - Maquetación UI de la Galería
- [x] Diseña el layout principal del armario digital usando Tailwind CSS. Debe ser responsivo (móvil y escritorio).
- [x] Crea una cuadrícula (*grid*) con tarjetas visuales (*cards*) para las prendas, mostrando etiquetas de colores según su estado (Verde = Limpio, Rojo = Sucio, Gris = Desechado).

#### Martes (2h) - Conexión de Datos y Filtros
- [x] Implementa `fetch` o `axios` en el frontend para renderizar las prendas reales desde el backend.
- [x] Agrega un panel de filtros superior interactivo para segmentar la ropa por tipo (Ej: Solo camisetas) o estado (Ej: Ver qué ropa limpia queda disponible).

#### Miércoles (2h) - Formulario de Entrada de Prendas
- [x] Diseña e implementa un formulario modal para añadir nuevas ropas.
- [x] Debe incluir un selector de categoría, entrada de texto para el nombre, y un sistema para cargar o simular el enlace de la imagen de la prenda.

#### Jueves (2h) - Interacción Rápida de Lavandería
- [x] Añade un botón interactivo de acceso rápido en cada tarjeta de prenda (icono de lavadora o toggle de estado) que invoque al endpoint `PATCH` del backend.
- [x] Al pulsarlo, el color de la tarjeta debe actualizarse inmediatamente en la UI reflejando si pasó a limpia o sucia.

#### Viernes (2h) - Cierre de Sprint 1 y QA
- [x] Realiza pruebas integrales del flujo completo: añadir ropa -> verla en el armario -> filtrarla -> mandarla a la sección de ropa sucia.
- [x] Deja listo el entorno instalando las dependencias 3D (`three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`) preparando la llegada del maniquí interactivo en el Sprint 2.

---

## 🚨 Instrucciones para el Agente de IA:
1. **Paso a paso**: Ejecuta las tareas enfocándote exclusivamente en el día correspondiente. No intentes saltar a la lógica 3D o de outfits complejos antes de que la base de datos y la gestión del armario estén estables.
2. **Modularidad**: Genera código limpio, separa las rutas de los controladores en el backend, y los componentes visuales en el frontend.
3. **No romper relaciones**: Recuerda que en futuros sprints asociaremos prendas a outfits; escribe las consultas SQL cuidando las llaves foráneas.