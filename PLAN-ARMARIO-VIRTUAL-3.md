# Contexto del Proyecto: Sistema de Armario Virtual 3D - SPRINT 3

## 1. Estado Actual del Proyecto
- El Backend tiene el inventario operativo y persistido con estados (Limpio/Sucio/Desechado).
- El Frontend integra una escena de React Three Fiber con un maniquí reactivo que escala su estatura (eje Y) y su peso (ejes X y Z) mediante sliders.

## 2. Objetivo del Sprint 3: Probador y Combinaciones (Outfits)
El objetivo de estas dos semanas es implementar la lógica de vestidor. El usuario podrá seleccionar prendas limpias de la galería e inyectarlas como texturas o capas visibles en las mallas correspondientes del maniquí (Torso, Piernas, Pies). Si una prenda se marca como "sucia", se deshabilitará inmediatamente del probador. Finalmente, se creará el sistema para guardar combinaciones completas en una sección de "Outfits Favoritos".

## 3. Reglas Críticas de Negocio para la IA
- **Validación de Estado**: Queda estrictamente prohibido vestir al maniquí con prendas cuya columna `estado` sea 'Sucia' o 'Desechada'. Si el usuario lo intenta, la interfaz debe bloquear la acción o emitir una alerta.
- **Interdependencia**: Si un outfit guardado contiene una prenda que posteriormente se cambia al estado 'Sucio' en el inventario, el outfit completo debe mostrar un indicador visual de "Incompleto/No disponible".

---

## 📅 CRONOGRAMA DE EJECUCIÓN (Sprint 3 - Semanas 5 y 6)
*Disponibilidad del desarrollador: 2 horas al día de Lunes a Viernes (10 horas semanales).*

### SEMANA 5: Lógica de Vestir y Mapeo de Texturas sobre el Maniquí

#### Lunes (2h) - Mapeo de Referencias del Modelo 3D
- [x] Abre el modelo del maniquí en el frontend e identifica los nombres exactos de los sub-componentes de la malla (`mesh`) o materiales para cada sección: torso (camisetas), piernas (pantalones) y pies (zapatos).
- [x] Crea un estado global en React `prendaEquipada` que guarde un objeto con las claves: `{ superior: null, inferior: null, calzado: null }`.

#### Martes (2h) - Acción de Vestir desde el Armario
- [x] Agrega un botón de "Probar" o "Equipar" en las tarjetas de la galería del armario (solo habilitado para ropa limpia).
- [x] Al hacer clic, actualiza el estado `prendaEquipada` con la información y la URL de la imagen de la prenda seleccionada según su categoría.

#### Miércoles (2h) - Carga y Proyección Dinámica de Texturas 3D
- [x] En el componente del maniquí, utiliza el hook `useTexture` de `@react-three/drei` para cargar de forma asíncrona la URL de la imagen de la prenda seleccionada.
- [x] Asigna dinámicamente esta textura al mapa del material del sub-mesh correspondiente (Ej: `material.map = texturaSuperior`). Fuerza la actualización del material (`material.needsUpdate = true`).

#### Jueves (2h) - Reglas de Restricción e Invalidación en Caliente
- [x] Implementa la lógica de protección: si una prenda que el maniquí tiene actualmente puesta es marcada como "Sucia" desde el panel de lavandería, remuévela automáticamente del maniquí limpiando el estado.
- [x] Asegura que el color base gris del maniquí retorne cuando no haya ninguna textura equipada en esa sección.

#### Viernes (2h) - QA del Flujo de Vestidor
- [x] Realiza pruebas exhaustivas: equipa diferentes camisetas y pantalones, altera los sliders de peso y estatura simultáneamente y verifica que las texturas cargadas se adapten correctamente a la escala modificada sin romperse.

---

### SEMANA 6: Endpoints de Outfits y Panel de Favoritos

#### Lunes (2h) - Backend: Rutas de Persistencia de Outfits
- [x] En el backend, desarrolla el endpoint `POST /api/outfits` para guardar un conjunto. Debe recibir un nombre y un arreglo de IDs de las prendas equipadas, insertando los registros correspondientes en las tablas `outfits` y `outfit_prenda`.

#### Martes (2h) - Backend: Recuperación y Cruzado de Disponibilidad
- [x] Desarrolla el endpoint `GET /api/outfits` que devuelva todos los outfits guardados junto con el detalle de las prendas que los componen mediante un `JOIN`.
- [x] Incluye un campo calculado en la respuesta (`disponible: boolean`) que sea falso si al menos una de las prendas del outfit está clasificada actualmente como 'Sucia' o 'Desechada'.

#### Miércoles (2h) - Frontend: Componente de Guardado
- [x] Diseña un botón "Guardar Outfit" debajo del lienzo 3D que solo se habilite si el maniquí tiene al menos una prenda equipada.
- [x] Al presionarlo, abre un modal simple para ingresar el nombre del outfit (Ej: "Outfit de Verano") y dispara la petición `POST` al backend.

#### Jueves (2h) - Frontend: Panel Lateral de Favoritos
- [x] Diseña una sección o pestaña lateral llamada "Mis Outfits Favoritos".
- [x] Renderiza las combinaciones guardadas. Si el backend indica que el outfit no está disponible (`disponible: false`), muestra la tarjeta opaca con una etiqueta roja que diga "Prendas en lavandería", impidiendo que se le aplique al maniquí.

#### Viernes (2h) - Pruebas Integrales de Extremo a Extremo (Cierre de MVP)
- [x] Realiza el flujo completo: añade prendas -> vístelas en el maniquí -> guarda el outfit -> cambia una de esas prendas a sucia -> verifica que el outfit favorito quede bloqueado automáticamente.
- [x] Limpieza final de logs de consola y optimización de renderizados en la escena 3D.
