# Seguridad a Nivel de Campo

Cómo ocultar un campo personalizado concreto a las personas que tienen un rol o grupo de usuarios: cómo se configura, qué ven, por qué sus guardados no destruyen los valores ocultos, y por qué obligatorio y restringido no se pueden combinar.

La seguridad a nivel de campo te permite ocultar un campo determinado a las personas que tienen un rol o un grupo de usuarios concretos. Se aplica a los campos personalizados exactamente igual que a los campos propios de una pantalla: un campo que un administrador ha restringido deliberadamente tampoco se puede leer a través de la API de campos personalizados. Este es el mecanismo al que recurrir cuando un valor de verdad no debe verse.

> [!WARNING]
> **Esto no es el ajuste Sensitivity**
> 
> El ajuste Sensitivity de la definición de un campo —Unclassified, Internal, Confidential, Restricted— es una etiqueta para la elaboración de informes y el tratamiento en las exportaciones. No restringe el acceso a nada, y los dos mecanismos no tienen ninguna relación. Si quieres que un campo quede oculto, configúralo aquí, en el rol o el grupo de usuarios, no en la definición del campo.

## Dónde se configuran las restricciones

Las restricciones se fijan en lo que concede el acceso, no en el campo. Hay dos sitios, y se suman entre sí.

- Por rol: la lista de campos restringidos de un permiso, en el cuadro de permisos de ese rol.
- Por grupo de usuarios: las restricciones propias del grupo.

Los nombres de campo se escriben a mano, y se identifican por el recurso de permiso que ya protege el registro —employees, party-people—, no por el tipo de registro. Merece la pena leer los detalles de abajo una vez antes de configurar nada.

| Aspecto | Comportamiento |
| --- | --- |
| Dos fuentes | Una restricción de rol y una restricción de grupo se combinan por unión. Un grupo nunca puede ampliar lo que un rol ha restringido, y no hay ninguna anulación en ninguna de las dos direcciones. |
| Mayúsculas y minúsculas | La comparación ignora las mayúsculas y minúsculas, así que Salary, salary y SALARY son el mismo campo. |
| Identificación | Las restricciones se identifican por el recurso de permiso, el mismo recurso que ya protege el propio registro, no por el tipo de entidad ni por el grupo de campos. |
| Alcance del mecanismo | El mismo mecanismo cubre tanto los campos propios de una pantalla como sus campos personalizados. Una única lista de campos restringidos, un único comportamiento. |
| Excepción | El administrador de sistema de la plataforma siempre está exento y siempre ve cada campo. Es la misma excepción que ya hace el mecanismo de los campos propios. |

## Qué ve una persona restringida

Nada en absoluto. El campo no aparece atenuado, ni en blanco, ni marcado como oculto: la entrada se omite por completo tanto del formulario del registro como de la lista de registros.

Un campo omitido es indistinguible de un campo que nunca se definió. Eso es deliberado: mostrar un texto de sugerencia le diría a alguien que hay un valor que no tiene permiso para ver, lo que ya es información en sí misma. También significa que un compañero que reporte que falta un campo puede estar describiendo una restricción y no un fallo; comprueba las restricciones de rol y de grupo antes de ponerte a buscar un defecto.

## Guardar alrededor de un campo oculto

Esta es la parte que conviene entender bien, porque la implementación obvia destruiría datos. Cuando alguien guarda un registro, el guardado reemplaza de una vez el conjunto entero de valores de campos personalizados, así que un campo ausente de la solicitud normalmente significaría «bórralo».

Un campo restringido está ausente por un motivo completamente distinto: nunca se le envió a esa persona. El producto distingue los dos casos, y deja el valor almacenado de un campo restringido exactamente como estaba. Alguien que no puede ver un valor ya no puede borrarlo editando el registro a su alrededor.

> [!NOTE]
> **La consecuencia práctica**
> 
> Puedes dar con seguridad a alguien acceso de edición a un registro mientras restringes en él un campo sensible. Sus ediciones normales se aplican, y el valor que no puede ver sobrevive intacto.

## Escribir un campo restringido a propósito

Un intento de escribir explícitamente un campo restringido se rechaza de plano, y tampoco se aplica nada más de ese mismo guardado. Rechazar toda la solicitud en lugar de descartar en silencio ese único campo es deliberado: un guardado que se informa como correcto pero al que en silencio le falta un campo es el fallo más difícil de notar.

El rechazo también se produce cuando el valor enviado resulta ser igual al almacenado, así que nadie puede averiguar un valor oculto probando qué envíos se aceptan.

| Intento | Resultado |
| --- | --- |
| Guardar el registro, cambiando solo campos que puedes ver | Funciona. El valor almacenado del campo restringido se deja exactamente como estaba, no se borra. |
| Enviar un valor para el campo restringido | Rechazado con un mensaje que indica el campo, y el registro no se guarda en absoluto, ni siquiera los campos que sí tenías permiso de cambiar. |
| Enviar el valor actual del campo restringido | Rechazado de la misma forma. El resultado no depende de si acertaste, así que no se puede usar para sondear el valor. |
| Leer directamente los valores de campos personalizados del registro | El campo restringido está ausente de la respuesta. Este era el hueco que la seguridad a nivel de campo dejaba abierto específicamente para los campos personalizados, y ya está cerrado. |

## Obligatorio y restringido no se pueden combinar

Un campo obligatorio nunca puede rellenarlo alguien a quien no se le permite verlo: no podría guardar el registro en absoluto. Por eso el producto rechaza la combinación, en cualquier orden en que lo intentes.

| Intento | Qué ves |
| --- | --- |
| Restringir un campo que actualmente es obligatorio | Rechazado, indicando el campo. |
| Marcar un campo como obligatorio mientras un rol o grupo lo restringe | Rechazado, indicando el campo y diciéndote que elimines antes la restricción o dejes el campo opcional. |

> [!NOTE]
> **El orden no ayuda**
> 
> Hacer las dos operaciones en el otro orden no permite saltarse la regla. Se comprueban las dos direcciones, así que no hay ninguna secuencia que deje un campo a la vez obligatorio y restringido.

## Dónde más llega una restricción

Una restricción no es solo cosa del formulario. Se aplica de forma consistente en cualquier sitio donde los valores del campo podrían aflorar.

- El formulario del registro: el campo se omite.
- La lista de registros: la columna se omite.
- La API de valores de campos personalizados: el campo está ausente de la respuesta, y se rechaza al escribir.
- La exportación a hoja de cálculo de las definiciones: las columnas restringidas están ausentes del archivo en lugar de presentes y en blanco.

## Un ejemplo completo

Restringir un campo de salario en un registro de personal, y confirmar que se comporta correctamente.

### Step 1: Define el campo y dale un valor

Como administrador con visibilidad completa, define un campo personalizado con la clave salary en el tipo de registro de personal, y fija un valor en un registro.

### Step 2: Restríngelo en un rol

Añade salary a la lista de campos restringidos del permiso correspondiente en un rol, y después inicia sesión como alguien que solo tenga ese rol.

### Step 3: Confirma que está ausente, no en blanco

Abre el mismo registro de personal. El campo Salary no debería aparecer en absoluto en el formulario, y no debería haber ninguna columna Salary en la lista de personal. Si lo ves vacío en lugar de ausente, la restricción no está aplicándose.

### Step 4: Guarda el registro y comprueba que el valor sobrevivió

Como ese usuario restringido, cambia otra cosa del registro y guarda. Después, como el administrador sin restricción, vuelve a abrir el registro y confirma que el salario sigue ahí. Este es el caso que destruiría datos en una implementación ingenua.

### Step 5: Confirma las dos reglas que protegen la configuración

Intenta marcar salary como obligatorio mientras la restricción está activa: rechazado. Elimina la restricción, márcalo como obligatorio, e intenta restringirlo de nuevo: también rechazado. Por último, pon la misma clave en las restricciones de un grupo de usuarios en lugar de en las de un rol y confirma que se comporta de forma idéntica.

> [!NOTE]
> **Una advertencia honesta sobre la verificación**
> 
> Cada comportamiento de autorización descrito en esta página lo aplican guardas reales, con pruebas unitarias, pero actualmente no existe ninguna prueba automatizada de extremo a extremo que lo demuestre a través de toda la pila HTTP. Eso hace que la verificación manual sea aquí realmente informativa y no redundante: si estás preparando un espacio de trabajo en el que un campo de verdad no debe verse, compruébalo a mano una vez.

---

## See Also

- [Gestión de claves criptográficas y cifrado de sobre](../../technical-docs/15-module-custom-fields)
- [Roles y Permisos (RBAC)](../../technical-docs/03-module-identity)
- [Gestión de Campos](../../technical-docs/15-module-custom-fields)

