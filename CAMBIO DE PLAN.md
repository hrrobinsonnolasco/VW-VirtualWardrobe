# ESPECIFICACIONES TÉCNICAS: PROBADOR VIRTUAL HUMANO 2D (PIVOTE SPRINT 3)

## 1. Contexto del Cambio de Arquitectura
El proyecto ha pivotado. Se elimina por completo el motor gráfico 3D (Three.js, Canvas 3D, controles orbitales y cálculos de geometría tridimensional). El nuevo sistema de visualización será un **Probador Fotorrealista Humano en 2D basado en Composición de Capas PNG Superpuestas y Coordenadas Relativas**.

Se mantiene al 100% la lógica de negocio del backend (Node.js + Express + SQLite) desarrollada en los sprints anteriores, incluyendo el control de estado de ropa (limpia vs. sucia) y la persistencia de outfits favoritos.

---

## 2. Nuevo Stack Tecnológico (Frontend Modificado)
* **Base Visual:** React (Vite) + Tailwind CSS.
* **Motor de Renderizado:** Contenedores HTML5 con posicionamiento absoluto (`z-index`) y transformaciones nativas de CSS3 (`transform: scale`).
* **Assets Gráficos:** Imágenes base de modelos (IA o reales) y prendas recortadas en formato PNG con canal alfa (transparencia) al 100%.

---

## 3. Plan de Modificaciones Estructurado

### MÓDULO A: Refactorización del Probador (Frontend)
1.  **Eliminación de Dependencias 3D:**
    * Remover `@react-three/fiber`, `@react-three/drei` y `three` del entorno.
2.  **Creación del Contenedor de Composición de Capas:**
    * Diseñar un componente `<ProbadorHumano />` con un contenedor principal en posición `relative` y dimensiones fijas o proporcionales (ej. `aspect-[3/4]`).
    * Estructurar las capas internas utilizando posicionamiento `absolute`, `top-0`, `left-0`, `w-full`, `h-full` y asignación estricta de `z-index`.
    * **Orden de Capas (z-index):**
        * `z-0`: Imagen Base del Modelo (Cuerpo/Pose seleccionada).
        * `z-10`: Capa de Calzado (Zapatos/Zapatillas).
        * `z-20`: Capa Inferior (Pantalones, Shorts, Faldas).
        * `z-30`: Capa Superior (Camisetas, Camisas, Sudaderas).
        * `z-40`: Capa Externa/Abrigos (Chaquetas, Abrigos - Opcional).
3.  **Controlador de Poses y Modelos:**
    * Implementar un estado global o local `poseActiva` (ej: `'frente_brazos_abajo'`, `'frente_manos_cintura'`, `'perfil'`).
    * La base del modelo y las rutas de los PNGs de las prendas deben cambiar dinámicamente según la `poseActiva` seleccionada para garantizar que calcen perfectamente.
4.  **Sistema de Escalado Humano (Peso/Estatura):**
    * Reemplazar las transformaciones de escala 3D por controles deslizantes (`sliders`) que manipulen propiedades CSS del contenedor base del modelo.
    * Utilizar `transform: scaleX()` para simular variaciones de peso/anchura corporal.
    * Utilizar `transform: scaleY()` o ajustes de `max-h` para simular variaciones de estatura, manteniendo el punto de anclaje inferior (`origin-bottom`) para que los pies no floten.

### MÓDULO B: Adaptación de Datos e Inventario (Backend & DB)
1.  **Actualización del Modelo de Datos de Prendas (`clothes`):**
    * Modificar la estructura para que el campo de imagen soporte un mapeo por pose en lugar de un único asset o archivo 3D.
    * Estructura sugerida para el almacenamiento de rutas de imágenes en el inventario:
        ```json
        {
          "id": "prenda_001",
          "nombre": "Camiseta Negra",
          "categoria": "superior",
          "estado": "limpia",
          "imagenes_pose": {
            "frente_brazos_abajo": "/assets/clothes/cam_negra_pose1.png",
            "frente_manos_cintura": "/assets/clothes/cam_negra_pose2.png"
          }
        }
        ```

### MÓDULO C: Lógica de Interfaz y Reglas de Negocio
1.  **Filtro de Estado Activo:**
    * Mantener la validación reactiva: si una prenda pasa a estado `"sucia"`, se remueve inmediatamente de la capa correspondiente en el probador y se deshabilita en la cuadrícula de selección.
2.  **Guardado de Outfits:**
    * Al guardar un outfit favorito, almacenar los IDs de las prendas seleccionadas. La vista de favoritos renderizará la miniatura usando el mismo sistema de capas 2D sobre el modelo base en una pose estandarizada.

---

## 4. Instrucciones de Ejecución para el Agente de IA
1.  **Limpieza:** Desinstala los paquetes de Three.js del `package.json` y limpia los componentes que hacían referencia al canvas 3D.
2.  **Maquetación:** Construye el contenedor de capas 2D en el frontend utilizando Tailwind CSS asegurando que todas las imágenes se superpongan exactamente en la misma coordenada.
3.  **Mocking de Datos:** Configura un set de datos de prueba local con 1 modelo humano (con 2 poses básicas) y al menos 3 prendas por categoría (superior, inferior, calzado) en formato PNG transparente para validar que la superposición matemática y visual funcione sin desfases antes de conectar el backend definitivo.