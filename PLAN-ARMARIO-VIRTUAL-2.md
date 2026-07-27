# Contexto del Proyecto: Sistema de Armario Virtual 3D - SPRINT 2

## 1. Estado Actual del Proyecto
- El Backend tiene endpoints listos para gestionar el inventario (`GET`, `POST`, `PATCH`, `DELETE`).
- El Frontend renderiza la galería de prendas reales, permite filtrar por categoría y estado, añadir/eliminar prendas y cambiar estado (limpio/sucio).
- La UI está optimizada para **móvil y tablet** (grid 2 columnas, FAB, filtros colapsables, bottom sheets).
- Las dependencias 3D ya están instaladas en `/frontend`: `three`, `@react-three/fiber`, `@react-three/drei` y `@types/three`.
- **Pendiente de este sprint**: escena 3D, maniquí, controles orbitales y sliders de estatura/peso.

## 2. Objetivo del Sprint 2: El Maniquí 3D Interactivo
El objetivo de estas dos semanas es implementar un entorno 3D nativo en el navegador usando WebGL. Añadiremos un modelo de maniquí estilizado base, controles orbitales para que el usuario pueda girarlo y examinarlo 360 grados (ratón en desktop, gestos táctiles en móvil/tablet), y un panel con controles deslizantes (sliders) para alterar dinámicamente sus dimensiones (Estatura y Peso/Volumen).

## 3. Stack Tecnológico Específico (Fase 3D)
- **Three.js**: Motor base de computación gráfica.
- **React Three Fiber (R3F)**: Envoltura declarativa de Three.js para React.
- **@react-three/drei**: Biblioteca de utilidades para R3F (carga de modelos, luces preconfiguradas y controles de cámara).

---

## 📅 CRONOGRAMA DE EJECUCIÓN (Sprint 2 - Semanas 3 y 4)
*Disponibilidad del desarrollador: 2 horas al día de Lunes a Viernes (10 horas semanales).*

### SEMANA 3: Configuración del Entorno 3D y Renderizado del Maniquí Base

#### Lunes (2h) - Setup de Dependencias 3D
- [x] Instala en el `/frontend` las librerías necesarias: `npm install three @react-three/fiber @react-three/drei`.
- [x] Si usas TypeScript, añade los tipos correspondientes: `npm install -D @types/three`.
- [x] Crea un componente contenedor limpio `<Canvas3D />` e intégralo en la vista principal al lado del armario actual.
- [x] Define un layout responsivo: maniquí arriba en móvil/tablet, panel lateral en desktop.

#### Martes (2h) - Iluminación y Escena Base
- [x] Configura dentro del componente `<Canvas />` de R3F una escena con fondo neutro.
- [x] Añade luces esenciales para ver volúmenes 3D: un `<ambientLight intensity={...} />` y una `<directionalLight />` con sombras básicas activadas.
- [x] Agrega el componente `<OrbitControls />` de `@react-three/drei` para permitir arrastrar y rotar la cámara (compatible con touch en móvil).

#### Miércoles (2h) - Estructura de Malla del Maniquí (Mesh Ficticio)
- [x] Como paso previo a archivos externos pesados, modela un maniquí de referencia directamente con geometrías nativas de Three.js agrupadas en un componente `<Maniqui />`.
- [x] Usa una esfera para la cabeza, cilindros para las extremidades y un contenedor central (caja o cilindro estilizado) para el torso, usando un material gris mate (`meshStandardMaterial`).

#### Jueves (2h) - Carga del Modelo 3D Real (GLTF/GLB)
- [x] Descarga o genera un modelo 3D estilizado y de bajo poligonaje de un cuerpo humano neutro en formato `.gltf` o `.glb`.
- [x] Coloca el archivo en la carpeta `/public`.
- [x] Utiliza la utilidad `useGLTF` de `@react-three/drei` dentro del componente `<Maniqui />` para cargar la malla del cuerpo humano en la escena, reemplazando las geometrías básicas del miércoles.

#### Viernes (2h) - Ajustes de Cámara y Pruebas de Renderizado
- [x] Centra el modelo en el origen de coordenadas (0,0,0).
- [x] Calibra la posición inicial de la cámara y los límites de restricción de `<OrbitControls />` (evitar girar por debajo del suelo o alejarse demasiado).
- [x] Verifica rendimiento fluido en móvil/tablet (objetivo: interacción sin tirones evidentes).

---

### SEMANA 4: Controles Dinámicos de Estatura y Peso (Escalado)

#### Lunes (2h) - Estado Global de Dimensiones Corporales
- [x] En el componente padre de la aplicación, define dos estados de React utilizando `useState`: `estatura` (rango inicial 1.50 a 2.00 metros) y `peso` o contextura (rango inicial indexado de 0.5 a 1.5).
- [x] Vincula estos estados al maniquí pasándolos como propiedades (props).

#### Martes (2h) - Interfaz de Control (Sliders UI)
- [x] Usando Tailwind CSS, diseña un panel flotante sobre el Canvas 3D que contenga los controles deslizantes (`<input type="range" />`) para Estatura y Peso.
- [x] Muestra el valor numérico en tiempo real en la pantalla (Ej: "Estatura: 1.75 m").
- [x] Asegura áreas táctiles cómodas en móvil (mín. 44px) y que el panel no tape el maniquí.

#### Miércoles (2h) - Lógica de Escalado de Estatura (Eje Y)
- [x] Dentro del componente `<Maniqui />`, vincula la propiedad `estatura` al eje **Y** de la escala del grupo o malla 3D (`scale={[1, estaturaProporcional, 1]}`).
- [x] Ajusta la posición en el eje Y del maniquí para que los pies permanezcan pegados al "suelo" virtual cuando se estire o se acorte, en lugar de hundirse.

#### Jueves (2h) - Lógica de Escalado de Peso/Volumen (Ejes X y Z)
- [x] Vincula la propiedad `peso` a los ejes **X** (ancho) y **Z** (profundidad) de la malla del maniquí (`scale={[pesoProporcional, scaleY, pesoProporcional]}`).
- [x] Realiza pruebas para asegurar que al aumentar el slider de peso, el maniquí se ensanche armónicamente sin deformarse de manera irreal.

#### Viernes (2h) - QA de Interactividad y Preparación para Texturas
- [x] Ejecuta pruebas rigurosas combinando ambos sliders a la vez mientras giras el maniquí a alta velocidad. Verifica que no haya tirones ni caídas drásticas de frames (FPS).
- [x] Prueba el flujo completo en móvil/tablet: rotación táctil + sliders + scroll del inventario.
- [x] Deja la malla preparada identificando los nombres de los materiales internos del cuerpo (cabeza, torso, piernas) para poder inyectar texturas en el Sprint 3.

---

## 🚨 Instrucciones para el Agente de IA:
1. **Paso a paso**: Ejecuta las tareas enfocándote exclusivamente en el día correspondiente. No avances a outfits ni texturas de ropa hasta que el maniquí base sea estable.
2. **Modularidad**: Separa la escena 3D en componentes (`Canvas3D`, `Maniqui`, `ManiquiControls`) sin mezclar lógica de inventario con lógica WebGL.
3. **Mobile-first**: Prioriza touch/gestos y layout vertical en pantallas pequeñas; el armario y el maniquí deben convivir sin saturar la UI.
4. **Rendimiento**: Usa modelos de bajo poligonaje; evita re-renders innecesarios del `<Canvas />` al actualizar sliders o filtros del armario.
5. **No romper Sprint 1**: Mantén intactos los endpoints y flujos del inventario (CRUD de prendas, filtros, estados de lavandería).
