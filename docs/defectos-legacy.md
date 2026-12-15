# Defectos del legacy detectados desde la web

La web calca los casos de uso y las reglas de negocio del front de Access. Cuando, al calcarlos, aparece un error del legacy, se corrige en la web sin cambiar el formato de los datos y se anota aquí, para que se corrija también en el Access. Cada entrada cita el código del legacy (repositorio `DysTelefonica/Expedientes`, rama `main`, rutas relativas a `src/`) y dice cómo lo resuelve la web.

| Pantalla | Defecto en el legacy | Evidencia | Qué hace la web |
| --- | --- | --- | --- |
| Ficha › Empresas | Al mover una empresa se puede soltar sobre un descendiente suyo y se forma un ciclo; el árbol oculta el subárbol sin avisar y el cálculo recursivo de las cadenas se rompe. Solo se bloquea soltar sobre sí misma o sobre un hijo directo. | `forms/Form_FormExpedienteSuministradores.cls` (manejadores de soltar, `:510`, `:521-523`) | Rechaza el movimiento (409) y no ofrece esas posiciones. |
| Ficha › Empresas | Mover no aplica la regla del alta de no repetir la misma empresa bajo el mismo padre, así que se pueden obtener cadenas como «ALFA\|ALFA». | `classes/ExpedienteSuministradorServicio.cls:37-40` (alta) frente a `:87-150` (mover) | Aplica la misma regla al mover (409 «La empresa ya está vinculada directamente a este nivel.»). |
| Ficha › Empresas | El aviso de empresa duplicada se pierde y el usuario no lo ve. | `forms/Form_FormExpedienteSuministradores.cls` (alta) | Muestra el mensaje en la propia pestaña. |
| Ficha › Empresas | La opción «Añadir Aquí…» no añade nada. | `forms/Form_FormExpedienteSuministradores.cls` | Cada posición del árbol coloca la empresa con su papel. |
| Ficha › Empresas | El botón de la escoba del buscador no tiene manejador: no limpia la búsqueda. | `forms/Form_FormExpedienteSuministradores.cls` | No reproduce ese botón: el buscador se cierra con «Cerrar». |
| Búsqueda de expedientes | Al pulsar un lote, la comparación con la lista de Acuerdos Marco parece hacerse contra la columna «Tipo» y no localizar bien el AM padre (pendiente de confirmar al implementar las tres columnas). | `forms/Form_FormExpedientesGestion.cls` (clic en lote) | Localiza el AM padre por `idexpedientepadre`. |
