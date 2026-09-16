# Validadores

Las 13 comprobaciones de formato integradas para campos Text, con ejemplos de entradas aceptadas y rechazadas, las seis que necesitan un parámetro, los siete países de código postal admitidos, y cada rechazo con el que te puedes encontrar.

Un validador es una comprobación de formato adicional y opcional que asignas a un campo Text al definirlo, de modo que un valor con la forma incorrecta se rechaza en el momento en que alguien intenta guardarlo, en lugar de convertirse en silencio en un dato incorrecto que aflora meses después. Eliges una de 13 comprobaciones integradas en un desplegable, y siete de ellas no necesitan ningún parámetro adicional.

> [!WARNING]
> **Los validadores son exclusivos de Text**
> 
> Un validador solo se puede asignar a un campo Text. Ni Number, ni Date, ni Select, ni Email, ni Url, ni Phone, ni LongText, ni ningún otro: el desplegable Validator ni siquiera se muestra para ellos, y el servidor vuelve a rechazar lo mismo si una solicitud se salta el formulario. Si necesitas una dirección de correo con restricciones adicionales, la respuesta hoy es un campo Text con un validador y no un campo Email.

## Por qué no hay ningún cuadro de patrón

Deliberadamente no hay ninguna entrada de texto libre ni de expresión regular en ningún sitio del producto. Un patrón escrito a mano se puede construir para que consuma una cantidad enorme de tiempo de procesamiento con una entrada corta, lo que convierte un formulario de entrada de datos en una forma de tumbar el sistema. Por eso el conjunto de comprobaciones es fijo y seleccionado de antemano, y cada una lleva su propio límite de longitud corto y su propio límite de tiempo.

## Cómo se ejecuta un validador

Ocurren cuatro cosas en este orden cada vez que se guarda un valor en el campo.

1. Si el valor está vacío o hecho solo de espacios, se trata como vacío y no se ejecuta ningún validador en absoluto.
2. Se ejecuta el límite global de 4.000 caracteres de Text, y rechaza con VALIDATION_MAX_LENGTH si el valor es más largo.
3. Se ejecuta el límite de longitud propio del validador, mucho más corto —11 caracteres para un código SWIFT, 15 para un IMEI, y así sucesivamente— y también rechaza con VALIDATION_MAX_LENGTH.
4. Solo entonces se ejecuta la comprobación propia del validador, rechazando con su propio código y mensaje.

La comprobación se exige en dos momentos distintos, y conviene saber que existen los dos. Al definir el campo, una combinación no válida de validador y parámetro se rechaza al guardar la definición. Al guardar un valor, el validador se ejecuta de nuevo contra cada valor que alguien guarda en el campo.

## Las siete comprobaciones sin parámetro

Estas validan un formato externo concreto y nunca admiten un parámetro; aportar uno se rechaza en sí mismo. Tres de ellas verifican un dígito de control real, lo que significa que un solo dígito mal escrito se detecta y no solo una longitud incorrecta.

| Validador | Forma | Longitud máxima | Dígito de control |
| --- | --- | --- | --- |
| IBAN | Dos letras, dos dígitos, y después de 11 a 30 letras o dígitos | 34 | Sí, se verifica |
| IMEI | Exactamente 15 dígitos | 15 | Sí, se verifica |
| SWIFT / BIC Code | Seis letras, dos letras o dígitos, opcionalmente tres más | 11 | Ninguno en el estándar |
| Vehicle Plate Number | De 2 a 15 letras, dígitos, espacios o guiones, en cualquier combinación de mayúsculas y minúsculas | 15 | Ninguno en el estándar |
| Egyptian National ID | 14 dígitos: marcador de siglo, después una fecha AAMMDD verosímil, y siete dígitos más | 14 | No se verifica: no hay ninguno publicado |
| Saudi National ID | 10 dígitos que empiezan por 1 o 2 | 10 | Sí, se verifica |
| Emirati ID (UAE) | 784, cuatro dígitos, siete dígitos, un dígito; los guiones son opcionales | 18 | No se verifica: no hay ninguno publicado |

### IBAN

Para un número de cuenta bancaria internacional. Úsalo siempre que un dígito equivocado pudiera enviar dinero al lugar equivocado.

Primero se comprueba la forma, y después se verifican los dígitos de control reales según ISO. Limitado a 34 caracteres; ningún IBAN real es más largo. El valor se compara exactamente tal como se envía: no se convierte a mayúsculas ni se le quitan los espacios automáticamente.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| DE89370400440532013000 | Aceptado. La forma y los dígitos de control son correctos. |
| DE88370400440532013000 | Rechazado: VALIDATION_INVALID_FORMAT. La forma es perfectamente válida y solo el dígito de control está mal, que es precisamente la clase de error que una comprobación que solo mirase la forma pasaría por alto. |
| de89370400440532013000 | Rechazado. Las letras deben ir en mayúsculas. |
| DE89 3704 0044 0532 0130 00 | Rechazado. Los IBAN a menudo se imprimen en grupos de cuatro para facilitar la lectura, pero la forma almacenada no lleva espacios. |

### IMEI

Para el número de identidad de un dispositivo móvil, tal como aparece impreso en el dispositivo o en su caja.

Exactamente 15 dígitos, y después se verifica el dígito de control real. Limitado a 15 caracteres. Las variantes de 16 y 17 caracteres que muestran algunos dispositivos no se aceptan.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| 490154203237518 | Aceptado. |
| 490154203237519 | Rechazado: VALIDATION_INVALID_FORMAT. Quince dígitos, forma correcta, último dígito equivocado. |
| 49015420323751 | Rechazado: VALIDATION_INVALID_FORMAT. Catorce dígitos no supera la comprobación de forma; el límite de longitud solo detecta un valor más largo de 15. |

### SWIFT / BIC Code

Para un código identificador de banco, usado junto con un número de cuenta en una transferencia internacional.

Ocho u once caracteres: seis letras, después dos letras o dígitos, y opcionalmente tres letras o dígitos más. Solo mayúsculas, sin separadores, limitado a 11 caracteres. El estándar no tiene dígito de control, así que un código con buena forma que no pertenece a ningún banco real se acepta.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| DEUTDEFF | Aceptado: la forma de ocho caracteres. |
| DEUTDEFF500 | Aceptado: la forma de once caracteres con código de sucursal. |
| 1EUTDEFF | Rechazado: VALIDATION_INVALID_FORMAT. Los primeros seis caracteres deben ser letras, sin excepción. |
| deutdeff | Rechazado. Este es un formato externo fijo, y las minúsculas no forman parte de él. |
| DEUTDEFF5 | Rechazado. Ocho u once caracteres exactos; nueve no es ninguno de los dos. |

### Vehicle Plate Number

Para una matrícula de vehículo, cuando quieres detectar disparates obvios sin comprometerte con el formato de un país concreto.

De 2 a 15 caracteres, formados por letras, dígitos, espacios y guiones en cualquier combinación. No distingue mayúsculas de minúsculas. Deliberadamente permisivo: no hay ningún formato de matrícula específico de país en esta comprobación, porque los formatos de matrícula varían por país y por tipo de vehículo dentro de un mismo país.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| ABC 1234 | Aceptado. |
| abc-1234 | Aceptado. A diferencia de SWIFT, esta comprobación no distingue mayúsculas de minúsculas. |
| A | Rechazado: VALIDATION_INVALID_FORMAT. El mínimo son dos caracteres. |
| ABC/1234 | Rechazado. Una barra no es una de las cuatro clases de caracteres permitidas. |

### Egyptian National ID

Para un número de identidad nacional egipcio.

Catorce dígitos: un marcador de siglo de 2 o 3, después una fecha de nacimiento en formato AAMMDD que debe ser verosímil según el calendario, y siete dígitos más. Solo estructura: Egipto nunca ha publicado un algoritmo de dígito de control, así que el último dígito no se verifica. Publicar un algoritmo adivinado rechazaría identidades reales y válidas, que es peor que no comprobarlo.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| 29005150112345 | Aceptado. |
| 29013150112345 | Rechazado: VALIDATION_INVALID_FORMAT. El mes 13 no es un mes verosímil. |
| 29005320112345 | Rechazado. El día 32 no es un día verosímil. |
| 19005150112345 | Rechazado. El marcador de siglo debe ser 2 o 3. |
| 2900515011234 | Rechazado. Trece dígitos no son catorce. |

### Saudi National ID

Para un número de identidad nacional saudí o un número de Iqama (residencia).

Diez dígitos, el primero 1 para un ciudadano o 2 para un residente, y se verifica el dígito de control real. Limitado a 10 caracteres.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| 1234567897 | Aceptado. La forma y el dígito de control son correctos. |
| 1234567890 | Rechazado: VALIDATION_INVALID_FORMAT. Forma correcta, dígito de control equivocado. |
| 3234567897 | Rechazado. El primer dígito debe ser 1 o 2. |
| 123456789 | Rechazado. Nueve dígitos no son diez. |

### Emirati ID (UAE)

Para un número de identidad de los Emiratos.

La forma 784-AAAA-XXXXXXX-C, con los guiones opcionales. Limitado a 18 caracteres. Solo estructura: los Emiratos nunca han publicado un algoritmo de dígito de control, así que el último dígito no se verifica, por el mismo motivo que la comprobación egipcia.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| 784-1990-1234567-8 | Aceptado, guiones incluidos. |
| 784199012345678 | Aceptado. Los guiones son opcionales, así que las dos formas de escribirlo funcionan. |
| 785-1990-1234567-8 | Rechazado: VALIDATION_INVALID_FORMAT. Cualquier número de identidad de los Emiratos empieza por 784. |
| 784-1990-123456-8 | Rechazado. El bloque central tiene siete dígitos, no seis. |

## Las seis comprobaciones que necesitan un parámetro

Estas exigen un Validator Parameter, y dejarlo en blanco se rechaza al definir el campo, igual que aportar uno para un validador que no admite ninguno. El control Validator Parameter aparece en cuanto eliges una de estas seis.

| Validador | Formato del parámetro | Ejemplo de parámetro |
| --- | --- | --- |
| Postal Code | Un país, elegido de un desplegable con los siete admitidos | EG |
| Numeric Range | Dos límites separados por coma; cualquiera de los dos lados puede quedar en blanco para un extremo abierto | 1,100 |
| Length Range | Dos cantidades de caracteres separadas por coma; cualquiera de los dos lados puede quedar en blanco | 2,50 |
| One of a List | Un valor permitido por línea | Goalkeeper / Defender / Midfielder / Forward, uno por línea |
| Contains Text | Cualquier texto literal | FC- |
| Starts With Text | Cualquier texto literal | EG- |

### Postal Code

Para un código postal de un país concreto. El país forma parte de la definición, no algo que elija quien rellena el registro.

El valor se compara con el formato real de código postal del país que configuraste. Limitado a 16 caracteres. Se admiten siete países y el desplegable nunca ofrece ningún otro.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| 11511, con el parámetro EG | Aceptado. Egipto son cinco dígitos. |
| 1151, con el parámetro EG | Rechazado: VALIDATION_INVALID_FORMAT. Cuatro dígitos no son cinco. |
| 90210-1234, con el parámetro US | Aceptado. Tanto la forma de cinco dígitos como la ZIP+4 son válidas. |
| SW1A 1AA, con el parámetro GB | Aceptado. El formato del Reino Unido se compara en cualquier combinación de mayúsculas y minúsculas, con o sin su espacio. |
| K1A 0B1, con el parámetro CA | Aceptado, incluidas las exclusiones de letras reales que aplica Canada Post. |

### Numeric Range

Para un número dentro de unos límites que tú fijas, en un campo que es Text y no Number: un número de camiseta, el tamaño de una plantilla, un recuento de dorsales.

El valor debe interpretarse como un número y caer dentro del rango. El parámetro son dos límites separados por coma; dejar un lado en blanco deja ese extremo abierto, pero dejar los dos en blanco se rechaza, porque un rango sin ninguna restricción equivale a no asignar ningún validador.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| 50, con el parámetro 1,100 | Aceptado. |
| 150, con el parámetro 1,100 | Rechazado: VALIDATION_RANGE. |
| "fifty", con el parámetro 1,100 | Rechazado: VALIDATION_RANGE. Un valor que no es un número no puede estar dentro de un rango. |
| 5000, con el parámetro 1, | Aceptado. Un límite superior abierto significa cualquier número igual o mayor que el inferior. |
| El parámetro , con los dos lados en blanco | Rechazado al definir el campo, explicando que el validador necesita al menos un límite. |

### Length Range

Para un texto que debe tener una longitud determinada: un código de dos letras, una referencia de al menos ocho caracteres.

El número de caracteres debe caer dentro del rango. El parámetro son dos cantidades de caracteres separadas por coma, y cualquiera de los dos lados se puede dejar en blanco para un extremo abierto. Esta comprobación produce dos códigos distintos en lugar de uno, para distinguir demasiado corto de demasiado largo.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| "Alexandria" — 10 caracteres, con el parámetro 2,50 | Aceptado. |
| "A" — 1 carácter, con el parámetro 2,50 | Rechazado: VALIDATION_MIN_LENGTH, indicando el mínimo. |
| Un valor de 80 caracteres, con el parámetro 2,50 | Rechazado: VALIDATION_MAX_LENGTH, indicando el máximo. |

### One of a List

Para un conjunto cerrado de respuestas en un campo Text. Si el conjunto cerrado es la razón de ser del campo, normalmente un campo Select es la mejor opción, pero este validador existe para cuando quieres el comportamiento de un validador sobre un campo Text.

El valor debe coincidir exactamente con una línea de la lista que configuraste, un valor por línea. La comparación distingue mayúsculas de minúsculas.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| Goalkeeper | Aceptado. |
| goalkeeper | Rechazado: VALIDATION_INVALID_FORMAT. La coincidencia distingue mayúsculas de minúsculas. |
| Sweeper | Rechazado: VALIDATION_INVALID_FORMAT. El valor no está en la lista. |

### Contains Text

Para un valor que debe incluir en algún punto una marca: un prefijo de club, una etiqueta de temporada, un código de departamento.

El valor debe contener el texto literal que configuraste, comparado distinguiendo mayúsculas de minúsculas.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| FC-2026-014 | Aceptado, con el parámetro FC-. |
| fc-2026-014 | Rechazado: VALIDATION_INVALID_FORMAT. La coincidencia respeta las mayúsculas y minúsculas. |
| 2026-014 | Rechazado: VALIDATION_INVALID_FORMAT. La marca no está presente. |

### Starts With Text

Para un valor que debe empezar con un prefijo: un código de país, un código de sucursal, una raíz de referencia fija.

El valor debe empezar con el texto literal que configuraste, comparado distinguiendo mayúsculas de minúsculas.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| EG-114-22 | Aceptado, con el parámetro EG-. |
| 114-EG-22 | Rechazado: VALIDATION_INVALID_FORMAT. El texto está presente pero no al principio; usa Contains Text si la posición no importa. |
| eg-114-22 | Rechazado: VALIDATION_INVALID_FORMAT. La coincidencia respeta las mayúsculas y minúsculas. |

## Los siete países de Postal Code

Postal Code incluye formatos reales y verificados para exactamente siete países, y el parámetro es un desplegable y no texto libre, así que no se puede elegir ningún otro país desde el formulario.

| País | Formato | Ejemplo válido |
| --- | --- | --- |
| EG — Egypt | Exactamente cinco dígitos | 11511 |
| SA — Saudi Arabia | Cinco dígitos, opcionalmente un guion y una extensión de cuatro dígitos | 12345 / 12345-6789 |
| US — United States | Un ZIP de cinco dígitos, opcionalmente un guion y una extensión de cuatro dígitos | 90210 / 90210-1234 |
| GB — United Kingdom | La forma estándar del código postal del Reino Unido, en cualquier combinación de mayúsculas y minúsculas, espacio opcional | SW1A 1AA |
| DE — Germany | Exactamente cinco dígitos, se permite un cero inicial | 10115 |
| FR — France | Exactamente cinco dígitos | 75001 |
| CA — Canada | La forma A1A 1A1, con las exclusiones de letras reales que aplica Canada Post | K1A 0B1 |

> [!NOTE]
> **Los Emiratos Árabes Unidos están ausentes a propósito**
> 
> Los Emiratos no tienen un sistema nacional de códigos postales, así que no hay ningún formato real contra el que comprobar un valor, ni estricto ni laxo. No es una entrada que falte y esté pendiente de añadirse: intentar usarlo se rechaza al definir el campo con su propio mensaje explicativo, distinto del mensaje genérico de país no admitido que obtendrías por una errata, e indicando que en su lugar dejes el campo sin validador. El desplegable nunca lo ofrece.

## Rechazos al asignar un validador

Cada uno de estos rechazos ocurre al definir el campo, antes de que se guarde ningún valor. Varios solo se alcanzan con una solicitud que se salte el formulario, porque el formulario directamente no ofrece la combinación no válida.

| Situación | Qué ves |
| --- | --- |
| Un validador en un campo que no es Text | Rechazada, indicando el tipo de valor: un validador solo se puede asignar a un campo Text. |
| Un validador parametrizado con el parámetro en blanco | Rechazada, indicando el validador: necesita un parámetro. |
| Un parámetro en uno de los siete que no admiten ninguno | Rechazada, indicando el validador: no admite ningún parámetro. |
| Un parámetro de rango con formato incorrecto | Rechazada, explicando que se necesitan dos límites separados por coma, que cualquiera de los dos lados puede quedar en blanco, y que el límite inferior no debe superar al superior. |
| Un parámetro de rango con los dos lados en blanco | Rechazada, explicando que un parámetro con los dos lados en blanco aceptaría cualquier valor, lo que equivale a no asignar ningún validador. |
| Un país de Postal Code que no es uno de los siete | Rechazada, indicando el país y listando los siete admitidos: EG, SA, US, GB, DE, FR, CA. |
| Postal Code con AE | Rechazada con su propio mensaje dedicado, explicando que los Emiratos no tienen un sistema nacional de códigos postales y que en su lugar el campo debería dejarse sin validador. |

## Códigos de error de los validadores

Cualquier rechazo de un validador es un HTTP 422, nunca un 500. Si alguna vez ves que un fallo de validador produce un 500, es un defecto que merece reportarse: cada uno está escrito para rechazar con limpieza.

| Código | Cuándo se produce |
| --- | --- |
| VALIDATION_INVALID_FORMAT | La mayoría de los fallos de validador: una forma que no coincide, un dígito de control que no se verifica, un valor que no está en una lista de One of a List, una marca de Contains o Starts With que falta, o un código postal que no coincide con su país. |
| VALIDATION_RANGE | Numeric Range: el valor está fuera de los límites, o directamente no es un número. |
| VALIDATION_MAX_LENGTH | El límite global de 4.000 caracteres de Text, el límite propio, más corto, de un validador, o el límite superior de Length Range. |
| VALIDATION_MIN_LENGTH | El límite inferior de Length Range. |
| VALIDATION_REQUIRED | El campo es Required y el valor está vacío. Esto se produce antes de que se ejecute cualquier validador, así que un valor hecho solo de espacios en un campo obligatorio recibe el mensaje genérico de obligatorio y no uno específico del validador. |

> [!NOTE]
> **Los mensajes nombran la clave, no la etiqueta**
> 
> Un mensaje de validador cita la clave técnica del campo —«'shirt_size' is not a valid IBAN.»— y no su etiqueta visible. Relaciónalo por la clave cuando estés rastreando un fallo.

## Qué no hacen los validadores

- Solo se asignan a un campo Text. No hay forma de poner una comprobación de formato en ninguno de los otros veintiún tipos.
- Nunca vuelven a comprobar valores ya guardados. Asignar un validador a un campo que ya tiene respuestas deja esas respuestas exactamente como están, incluidas las que ahora fallarían, hasta que alguien las vuelva a introducir y guardar.
- Nunca se ejecutan sobre un valor vacío. En un campo que no es Required, un valor hecho solo de espacios se almacena como borrado sin ningún error de validador en absoluto; marca el campo como Required si una respuesta en blanco debe rechazarse.
- No se pueden buscar ni filtrar. No hay ninguna vista conjunta de los campos que usan IBAN; la única forma de ver qué validador tiene un campo es abrir ese campo.
- No tienen ninguna referencia navegable dentro del producto. Para ver la lista de validadores abres el formulario de definición de un campo Text y lees el desplegable.
- No se pueden escribir a mano. No hay ninguna entrada de expresión regular o de patrón en ningún sitio, por diseño, y las 13 comprobaciones integradas son el conjunto completo.

---

## See Also

- [Tipos de Valor](../../technical-docs/09-modules/custom-fields)
- [Límites y Comportamientos](../../technical-docs/09-modules/custom-fields)

