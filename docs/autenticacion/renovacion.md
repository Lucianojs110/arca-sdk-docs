---
title: Renovación de tickets
description: Conocé cómo Webso ARCA SDK administra automáticamente el vencimiento, la reutilización y la renovación de los tickets de acceso.
---

# Renovación de tickets

Los tickets de acceso emitidos por WSAA tienen una vigencia limitada.

Webso ARCA SDK administra automáticamente su renovación, evitando que la aplicación tenga que controlar manualmente las fechas de vencimiento o solicitar nuevas credenciales antes de cada operación.

La renovación se realiza bajo demanda, cuando una operación necesita un ticket válido.

## Renovación automática

Para obtener un ticket de acceso, utilizá el método:

```php
$ticket = $arca->getAccessTicket('wsfe');
```

La librería determina automáticamente si debe reutilizar un ticket existente o solicitar uno nuevo.

El comportamiento general es el siguiente:

- Si existe un ticket vigente, lo reutiliza.
- Si no existe un ticket almacenado, solicita uno nuevo.
- Si el ticket está vencido, solicita uno nuevo.
- Si obtiene nuevas credenciales, las almacena.
- Si ocurre un error, aplica los mecanismos de manejo de excepciones correspondientes.

La aplicación no necesita implementar manualmente este proceso.

## Funcionamiento de la renovación

```text
Solicitud de una operación
            |
            v
    Buscar ticket almacenado
            |
            v
     ¿El ticket es válido?
         /         \
       SI           NO
       |             |
       v             v
   Reutilizar    Obtener bloqueo
       |             |
       |             v
       |        Buscar nuevamente
       |             |
       |        ¿Ticket válido?
       |          /       \
       |        SI         NO
       |        |           |
       |        |           v
       |        |      Solicitar a WSAA
       |        |           |
       |        |           v
       |        |      Guardar ticket
       |        |           |
       v        v           v
       Continuar operación
```

El mecanismo de bloqueo permite reducir las solicitudes de autenticación duplicadas cuando diferentes procesos utilizan el mismo almacenamiento.

## ¿Cuándo se renueva un ticket?

La renovación no ocurre necesariamente en el instante exacto de su vencimiento.

La librería solicita nuevas credenciales cuando una operación necesita autenticación y no dispone de un ticket válido.

Por ejemplo:

| Hora | Operación | Comportamiento |
| --- | --- | --- |
| 08:00 | Primera operación | Solicita un ticket. |
| 10:00 | Emisión de comprobante | Reutiliza el ticket. |
| 15:00 | Consulta de comprobante | Reutiliza el ticket. |
| 20:00 | Vencimiento del ticket | No realiza ninguna operación automáticamente. |
| 21:30 | Nueva emisión | Solicita un nuevo ticket. |

Este ejemplo supone que WSAA otorgó un ticket con vencimiento a las 20:00.

La duración real depende de las fechas informadas por ARCA.

::: info Renovación bajo demanda
Webso ARCA SDK no ejecuta procesos en segundo plano.

Si la aplicación no realiza operaciones, no se generan solicitudes de renovación innecesarias.
:::

## Margen de renovación

El administrador de tickets utiliza un margen de renovación predeterminado de cero segundos.

Esto significa que intenta reutilizar el ticket durante todo su período de vigencia.

Una vez vencido, solicita nuevas credenciales cuando una operación las necesita.

### ¿Por qué no renovar anticipadamente?

WSAA puede rechazar una solicitud de autenticación cuando ya existe un ticket vigente para el certificado y el servicio solicitado.

Solicitar nuevas credenciales antes del vencimiento puede provocar errores de autenticación innecesarios.

Por este motivo, Webso ARCA SDK utiliza de forma predeterminada la vigencia real del ticket.

### Diferencia con AccessTicket

La clase `AccessTicket` permite realizar comprobaciones temporales utilizando diferentes márgenes.

```php
$ticket->isValid();
```

Utiliza un margen predeterminado de 60 segundos.

```php
$ticket->isValid(0);
```

Comprueba la vigencia sin margen adicional.

```php
$ticket->isValid(300);
```

Comprueba si el ticket dispone de más de cinco minutos de vigencia.

| Componente | Margen predeterminado |
| --- | --- |
| `TicketManager` | 0 segundos |
| `AccessTicket::isValid()` | 60 segundos |

El margen utilizado al consultar un objeto `AccessTicket` no modifica la política automática de renovación de la librería.

## Comprobar si un ticket necesita renovación

Podés consultar el administrador de tickets mediante:

```php
$manager = $arca->tickets();
```

El método `needsRenewal()` permite determinar si un servicio necesita nuevas credenciales.

```php
if ($manager->needsRenewal('wsfe')) {
    echo 'El ticket necesita renovación.';
} else {
    echo 'El ticket puede reutilizarse.';
}
```

Este método únicamente consulta el estado del almacenamiento.

No realiza una solicitud de autenticación a WSAA.

Para obtener un ticket válido, utilizá:

```php
$ticket = $arca->getAccessTicket('wsfe');
```

No es necesario llamar a `needsRenewal()` antes de cada operación.

La librería realiza internamente las comprobaciones correspondientes.

## Ejemplo completo de renovación

Continuaremos utilizando la estructura de aplicación definida en las guías anteriores.

### Ubicación del archivo

Crearemos un archivo de prueba dentro del directorio raíz de nuestra aplicación:

```text
mi-aplicacion/
├── config/
│   └── arca.php
├── storage/
├── public/
├── vendor/
├── test-renovacion.php
└── composer.json
```

Este archivo pertenece a tu aplicación y debe permanecer fuera de `vendor` y del directorio público.

### Crear el archivo en Windows

Desde PowerShell, ubicado en la raíz de tu aplicación:

```powershell
New-Item test-renovacion.php -ItemType File
```

### Crear el archivo en Linux o macOS

```bash
touch test-renovacion.php
```

### Abrir el archivo

```bash
code test-renovacion.php
```

### Contenido completo de test-renovacion.php

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ArcaException;

try {
    $config = require __DIR__ . '/config/arca.php';

    $arca = new Arca($config);

    if (!$arca->isHomologation()) {
        throw new RuntimeException(
            'Esta prueba requiere homologación.'
        );
    }

    $service = 'wsfe';

    $manager = $arca->tickets();

    echo 'Webso ARCA SDK' . PHP_EOL;

    echo 'Entorno: '
        . $arca->environment()
        . PHP_EOL;

    echo 'Servicio: '
        . $service
        . PHP_EOL;

    echo PHP_EOL;
    echo 'ESTADO ANTERIOR' . PHP_EOL;
    echo str_repeat('-', 50) . PHP_EOL;

    $previousTicket = $manager->getCachedTicket(
        $service
    );

    if ($previousTicket === null) {
        echo 'No existe un ticket almacenado.'
            . PHP_EOL;

    } else {
        echo 'Generación: '
            . $previousTicket->generationTime
                ->format(DATE_ATOM)
            . PHP_EOL;

        echo 'Vencimiento: '
            . $previousTicket->expirationTime
                ->format(DATE_ATOM)
            . PHP_EOL;

        echo 'Vigente: '
            . ($previousTicket->isValid(0) ? 'SI' : 'NO')
            . PHP_EOL;
    }

    echo 'Necesita renovación: '
        . ($manager->needsRenewal($service) ? 'SI' : 'NO')
        . PHP_EOL;

    echo PHP_EOL;
    echo 'OBTENIENDO TICKET' . PHP_EOL;
    echo str_repeat('-', 50) . PHP_EOL;

    $ticket = $arca->getAccessTicket($service);

    echo 'Ticket obtenido correctamente.'
        . PHP_EOL;

    echo PHP_EOL;
    echo 'ESTADO ACTUAL' . PHP_EOL;
    echo str_repeat('-', 50) . PHP_EOL;

    echo 'Generación: '
        . $ticket->generationTime->format(DATE_ATOM)
        . PHP_EOL;

    echo 'Vencimiento: '
        . $ticket->expirationTime->format(DATE_ATOM)
        . PHP_EOL;

    echo 'Vigente: '
        . ($ticket->isValid(0) ? 'SI' : 'NO')
        . PHP_EOL;

    echo 'Segundos restantes: '
        . max(0, $ticket->remainingSeconds())
        . PHP_EOL;

    echo PHP_EOL;
    echo 'RESULTADO' . PHP_EOL;
    echo str_repeat('-', 50) . PHP_EOL;

    if ($previousTicket === null) {
        echo 'Ticket obtenido sin un ticket previo disponible.'
            . PHP_EOL;

    } elseif (
        hash_equals(
            $previousTicket->token(),
            $ticket->token()
        )
        &&
        hash_equals(
            $previousTicket->sign(),
            $ticket->sign()
        )
    ) {
        echo 'Se reutilizaron las credenciales anteriores.'
            . PHP_EOL;

    } else {
        echo 'Se obtuvieron credenciales diferentes.'
            . PHP_EOL;
    }

    exit($ticket->isValid(0) ? 0 : 1);

} catch (ArcaException $exception) {
    echo 'Error de ARCA SDK: '
        . $exception->getMessage()
        . PHP_EOL;

    echo 'Código: '
        . $exception->getCode()
        . PHP_EOL;

    exit(1);

} catch (Throwable $exception) {
    echo 'Error: '
        . $exception->getMessage()
        . PHP_EOL;

    exit(1);
}
```

### Ejecutar la prueba

Desde el directorio raíz de tu aplicación:

```bash
php test-renovacion.php
```

## Resultado cuando existe un ticket vigente

Si ya existe un ticket válido, el resultado será similar al siguiente:

```text
Webso ARCA SDK
Entorno: homologation
Servicio: wsfe

ESTADO ANTERIOR
--------------------------------------------------
Generación: [fecha y hora]
Vencimiento: [fecha y hora]
Vigente: SI
Necesita renovación: NO

OBTENIENDO TICKET
--------------------------------------------------
Ticket obtenido correctamente.

ESTADO ACTUAL
--------------------------------------------------
Generación: [fecha y hora]
Vencimiento: [fecha y hora]
Vigente: SI
Segundos restantes: 32400

RESULTADO
--------------------------------------------------
Se reutilizaron las credenciales anteriores.
```

La librería reutiliza el ticket almacenado sin realizar una nueva autenticación.

## Resultado cuando el ticket está vencido

Si el ticket anterior venció y WSAA acepta una nueva autenticación, el resultado esperado será similar a:

```text
Webso ARCA SDK
Entorno: homologation
Servicio: wsfe

ESTADO ANTERIOR
--------------------------------------------------
Generación: [fecha anterior]
Vencimiento: [fecha anterior]
Vigente: NO
Necesita renovación: SI

OBTENIENDO TICKET
--------------------------------------------------
Ticket obtenido correctamente.

ESTADO ACTUAL
--------------------------------------------------
Generación: [nueva fecha]
Vencimiento: [nueva fecha]
Vigente: SI
Segundos restantes: 43190

RESULTADO
--------------------------------------------------
Se obtuvieron credenciales diferentes.
```

Las fechas y los segundos restantes dependerán de la respuesta de WSAA.

::: info Alcance de la prueba
Este ejemplo permite observar el comportamiento de la librería antes y después de obtener un ticket.

No emite comprobantes electrónicos ni muestra el contenido de las credenciales.

La renovación efectiva después del vencimiento todavía se encuentra pendiente de validación integral en homologación.
:::

## Renovación independiente por servicio

Cada servicio web administra sus propios tickets.

Por ejemplo:

```php
$billingTicket = $arca->getAccessTicket('wsfe');

$padronTicket = $arca->getAccessTicket(
    'ws_sr_constancia_inscripcion'
);
```

Ambos tickets pueden tener diferentes fechas de generación y vencimiento.

La renovación de uno no implica la renovación del otro.

| Servicio | Estado de ejemplo | Comportamiento |
| --- | --- | --- |
| `wsfe` | Vigente | Reutilizar. |
| `ws_sr_constancia_inscripcion` | Vencido | Renovar cuando sea necesario. |

La aplicación no necesita coordinar manualmente estos vencimientos.

## Renovación independiente por entorno

Los tickets de homologación y producción se administran de forma independiente.

```text
storage/
└── tickets/
    ├── homologation/
    └── production/
```

Una renovación realizada en homologación no modifica los tickets de producción.

Cada entorno utiliza sus propios servidores, certificados y credenciales.

## Renovación y concurrencia

Cuando diferentes procesos necesitan renovar un mismo ticket, la librería utiliza el mecanismo de sincronización proporcionado por el almacenamiento.

Con `FileTicketStorage`, este mecanismo utiliza bloqueos exclusivos mediante `flock()`.

El proceso general consiste en:

1. Consultar el ticket almacenado.
2. Detectar que necesita renovación.
3. Obtener un bloqueo exclusivo.
4. Consultar nuevamente el almacenamiento.
5. Reutilizar el ticket si otro proceso ya lo renovó.
6. Solicitar nuevas credenciales si continúa siendo necesario.
7. Almacenar el resultado.
8. Liberar el bloqueo.

Este comportamiento está diseñado para evitar que diferentes procesos soliciten simultáneamente nuevas credenciales para el mismo ticket.

::: warning Aplicaciones distribuidas
Los bloqueos locales requieren que los procesos compartan el mismo almacenamiento y un sistema de archivos compatible.

Si utilizás múltiples servidores independientes, deberás implementar un mecanismo de almacenamiento y sincronización compartido.
:::

Consultá la guía de [almacenamiento de tickets](/autenticacion/almacenamiento) para conocer las alternativas disponibles.

## Manejo de errores durante la renovación

La renovación puede fallar por diferentes motivos.

Por ejemplo:

- Problemas de conexión con WSAA.
- Certificados vencidos.
- Servicios no autorizados.
- Errores de almacenamiento.
- Respuestas inválidas.
- Existencia de una autenticación vigente.

La librería utiliza excepciones tipadas para informar estas situaciones.

## Autenticación ya existente

WSAA puede rechazar una solicitud indicando que ya existe una autenticación vigente para el certificado y el servicio solicitado.

Webso ARCA SDK identifica esta situación mediante:

```php
AuthenticationException::ALREADY_AUTHENTICATED
```

Su código interno es:

```text
2009
```

Esta situación puede producirse cuando:

- Se eliminó un ticket local que todavía estaba vigente.
- Otra aplicación utiliza el mismo certificado.
- Diferentes servidores no comparten el almacenamiento.
- Se intenta renovar un ticket anticipadamente.
- Se perdió el almacenamiento después de obtener las credenciales.

### Comportamiento de la librería

Si ocurre este error durante una renovación y todavía existe un ticket anterior temporalmente válido, el administrador puede reutilizarlo.

Si no dispone de un ticket válido, informa el error mediante una excepción.

La librería no puede reconstruir un token o una firma que se hayan perdido.

::: warning No eliminar tickets vigentes
Eliminar un ticket local no invalida automáticamente la autenticación existente en WSAA.

Si perdés un ticket vigente y WSAA rechaza una nueva autenticación, puede ser necesario esperar hasta su vencimiento.
:::

## Recuperación ante errores de conexión

Durante una solicitud de renovación, pueden producirse errores de comunicación con WSAA.

Si la librería todavía dispone de un ticket anterior temporalmente válido, puede reutilizarlo como mecanismo alternativo.

Este comportamiento permite aprovechar credenciales existentes cuando no es posible obtener unas nuevas.

Sin embargo, si el ticket anterior ya está vencido, la librería no lo utilizará como una credencial válida.

### Situaciones contempladas

| Situación | Comportamiento |
| --- | --- |
| Error de conexión y ticket anterior vigente | Puede reutilizar el ticket anterior. |
| Autenticación ya existente y ticket anterior vigente | Puede reutilizar el ticket anterior. |
| Error de conexión y ticket anterior vencido | Informa una excepción. |
| Autenticación ya existente y ticket anterior inexistente | Informa una excepción. |
| Servicio no autorizado | Informa una excepción. |
| Certificado inválido o vencido | Informa una excepción. |
| Error de almacenamiento | Informa una excepción. |

El mecanismo alternativo no extiende la fecha de vencimiento de los tickets.

Tampoco garantiza que un ticket temporalmente vigente continúe siendo aceptado por ARCA.

Con el margen predeterminado de cero segundos, normalmente no se intenta renovar mientras el ticket anterior permanece vigente. Este mecanismo resulta especialmente relevante cuando se utiliza una política de renovación anticipada.

## Manejar errores desde la aplicación

La aplicación puede capturar las excepciones específicas relacionadas con la autenticación y la comunicación.

### Ubicación del ejemplo

Podés utilizar el archivo creado anteriormente:

```text
mi-aplicacion/test-renovacion.php
```

### Contenido alternativo

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ArcaException;
use Webso\Arca\Exceptions\AuthenticationException;
use Webso\Arca\Exceptions\ConnectionException;

try {
    $config = require __DIR__ . '/config/arca.php';

    $arca = new Arca($config);

    if (!$arca->isHomologation()) {
        throw new RuntimeException(
            'Esta prueba requiere homologación.'
        );
    }

    $ticket = $arca->getAccessTicket('wsfe');

    echo 'Ticket disponible.' . PHP_EOL;

    echo 'Vencimiento: '
        . $ticket->expirationTime->format(DATE_ATOM)
        . PHP_EOL;

} catch (AuthenticationException $exception) {
    if (
        $exception->getCode()
        === AuthenticationException::ALREADY_AUTHENTICATED
    ) {
        echo 'WSAA informa que ya existe una '
            . 'autenticación vigente.'
            . PHP_EOL;

        echo 'Revisá el almacenamiento de tickets '
            . 'y las aplicaciones que utilizan el certificado.'
            . PHP_EOL;

    } else {
        echo 'Error de autenticación: '
            . $exception->getMessage()
            . PHP_EOL;
    }

    exit(1);

} catch (ConnectionException $exception) {
    echo 'No fue posible establecer comunicación '
        . 'con el servicio de autenticación.'
        . PHP_EOL;

    exit(1);

} catch (ArcaException $exception) {
    echo 'Error de ARCA SDK: '
        . $exception->getMessage()
        . PHP_EOL;

    exit(1);

} catch (Throwable $exception) {
    echo 'Error: '
        . $exception->getMessage()
        . PHP_EOL;

    exit(1);
}
```

### Ejecutar el ejemplo

```bash
php test-renovacion.php
```

Este ejemplo está destinado a pruebas y diagnósticos desde la terminal.

En aplicaciones web, evitá mostrar directamente los detalles internos de las excepciones a los usuarios finales.

## Política de reintentos

Webso ARCA SDK no realiza reintentos automáticos indiscriminados cuando falla una solicitud de autenticación.

La aplicación puede implementar su propia política de reintentos según las necesidades de su infraestructura.

Se recomienda distinguir entre:

| Tipo de error | Acción recomendada |
| --- | --- |
| Error temporal de conexión | Evaluar un reintento posterior y limitado. |
| Servicio no autorizado | Revisar las autorizaciones. |
| Certificado vencido | Reemplazar el certificado. |
| Autenticación ya existente | Revisar el almacenamiento y la coordinación. |
| Error de permisos | Corregir los permisos del sistema. |
| Configuración inválida | Corregir la configuración. |

No todos los errores pueden resolverse mediante un reintento.

::: warning Facturación electrónica
Reintentar una autenticación no es lo mismo que reintentar la autorización de un comprobante.

Si una solicitud de facturación presenta un resultado incierto, consultá primero el comprobante correspondiente antes de volver a solicitar su autorización.
:::

## Configuración avanzada del margen de renovación

La clase `TicketManager` permite definir un margen de renovación personalizado mediante su constructor.

Esta funcionalidad está destinada a integraciones avanzadas.

No es necesario utilizarla para una integración convencional.

### Crear un archivo de prueba

Desde el directorio raíz de tu aplicación:

```powershell
New-Item test-margen.php -ItemType File
```

En Linux o macOS:

```bash
touch test-margen.php
```

La ubicación será:

```text
mi-aplicacion/test-margen.php
```

### Contenido completo

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Auth\TicketManager;
use Webso\Arca\Configuration\ArcaConfig;
use Webso\Arca\Exceptions\ArcaException;

try {
    $data = require __DIR__ . '/config/arca.php';

    $config = ArcaConfig::fromArray($data);

    $manager = new TicketManager(
        config: $config,
        expirationMargin: 120,
    );

    $needsRenewal = $manager->needsRenewal('wsfe');

    echo 'Margen de renovación: 120 segundos'
        . PHP_EOL;

    echo 'Necesita renovación: '
        . ($needsRenewal ? 'SI' : 'NO')
        . PHP_EOL;

} catch (ArcaException $exception) {
    echo 'Error: '
        . $exception->getMessage()
        . PHP_EOL;

    exit(1);
}
```

### Ejecutar la prueba

```bash
php test-margen.php
```

Este ejemplo comprueba si el ticket necesita renovación utilizando un margen personalizado de 120 segundos.

No solicita nuevas credenciales a WSAA.

::: warning Instancia independiente
El administrador creado en este ejemplo es una instancia independiente de `TicketManager`.

No modifica el margen del administrador utilizado internamente por una instancia de `Arca`.

El parámetro `expirationMargin` no forma parte del arreglo de configuración de `ArcaConfig`.
:::

### Consideraciones sobre la renovación anticipada

Utilizar un margen superior a cero puede provocar solicitudes de autenticación antes de que WSAA considere vencido el ticket anterior.

Aunque la librería puede recuperar un ticket anterior vigente ante determinados errores, las operaciones posteriores podrían volver a intentar la renovación mientras el ticket permanezca dentro del margen configurado.

Por este motivo, recomendamos mantener el margen predeterminado salvo que exista una necesidad específica y una política de renovación adecuadamente evaluada.

## Renovación desde Laravel

Si utilizás Laravel, la renovación funciona de la misma manera que en una aplicación PHP independiente.

Una vez registrada la librería en el contenedor de servicios:

```php
use Webso\Arca\Arca;

$arca = app(Arca::class);

$ticket = $arca->getAccessTicket('wsfe');
```

La librería administra automáticamente el ticket.

No es necesario crear:

- Un comando Artisan exclusivo de renovación.
- Una tarea programada en Laravel Scheduler.
- Un worker de autenticación.
- Una tabla para controlar el vencimiento.
- Un evento para renovar credenciales antes de cada comprobante.

Las operaciones autenticadas utilizan el administrador de tickets internamente.

Por ejemplo:

```php
$types = $arca->wsfe()->getVoucherTypes();
```

Si el ticket necesita renovación, la librería intentará obtener uno nuevo antes de ejecutar la consulta.

## Monitorear el vencimiento

Aunque la renovación es automática, la aplicación puede consultar el estado de los tickets para mostrar información administrativa.

Por ejemplo, dentro de un servicio o controlador de Laravel:

```php
use Webso\Arca\Arca;

$arca = app(Arca::class);

$service = 'wsfe';

$manager = $arca->tickets();

$ticket = $manager->getCachedTicket($service);

$status = [
    'service' => $service,

    'environment' => $arca->environment(),

    'exists' => $ticket !== null,

    'valid' => $ticket?->isValid(0) ?? false,

    'needs_renewal' => $manager->needsRenewal(
        $service
    ),

    'expiration_time' => $ticket?->expirationTime
        ->format(DATE_ATOM),

    'remaining_seconds' => max(
        0,
        $ticket?->remainingSeconds() ?? 0
    ),
];
```

Esta información puede utilizarse para construir un panel administrativo de integración con ARCA.

### Resultado de ejemplo

```json
{
    "service": "wsfe",
    "environment": "homologation",
    "exists": true,
    "valid": true,
    "needs_renewal": false,
    "expiration_time": "2026-01-01T20:00:00-03:00",
    "remaining_seconds": 32400
}
```

El ejemplo no incluye el token ni la firma.

Las consultas de estado no solicitan automáticamente nuevas credenciales.

## Renovación de tickets y certificados

La renovación de un ticket de acceso no debe confundirse con la renovación del certificado digital.

| Característica | Ticket de acceso | Certificado digital |
| --- | --- | --- |
| Emisor | WSAA | Autoridad certificante de ARCA |
| Vigencia | Temporal | Según el certificado emitido |
| Renovación automática mediante SDK | Sí, bajo demanda | No |
| Requiere solicitar nuevas credenciales digitales | No | Sí |
| Almacenamiento | Directorio de tickets | Directorio de certificados |

Cuando un certificado vence, debe reemplazarse mediante los procedimientos correspondientes de ARCA.

Webso ARCA SDK permite comprobar si un certificado está próximo a vencer:

```php
if ($arca->certificates()->isExpiring(30)) {
    echo 'El certificado está próximo a vencer.';
}
```

Este método puede utilizarse para implementar alertas dentro de la aplicación.

La librería no envía notificaciones ni solicita certificados automáticamente.

## ¿Qué sucede al cambiar el certificado?

La identificación interna de los tickets incluye la huella digital SHA-256 del certificado.

Cuando se configura un certificado diferente:

1. La librería obtiene la huella digital del nuevo certificado.
2. Genera el identificador correspondiente.
3. Busca un ticket asociado a las nuevas credenciales.
4. Solicita un ticket si no dispone de uno válido.
5. Almacena el resultado.

Los tickets asociados al certificado anterior no se reutilizan automáticamente con el nuevo certificado.

No es necesario eliminar manualmente todos los tickets al reemplazar un certificado.

## ¿Qué sucede si la aplicación permanece inactiva?

Si la aplicación permanece inactiva durante varias horas o días, el ticket almacenado puede vencer.

Esto no representa un problema por sí mismo.

Cuando se ejecute una nueva operación autenticada, la librería comprobará su estado e intentará obtener nuevas credenciales si corresponde.

No es necesario mantener la aplicación realizando solicitudes periódicas únicamente para conservar un ticket vigente.

## ¿Qué sucede si WSAA no está disponible?

Si WSAA no está disponible, pueden presentarse dos situaciones.

### Existe un ticket vigente

La librería puede continuar utilizando las credenciales existentes.

Las operaciones podrán ejecutarse siempre que el servicio web solicitado también se encuentre disponible y acepte el ticket.

### No existe un ticket vigente

La librería no podrá obtener nuevas credenciales hasta que se restablezca la comunicación o se resuelva el error correspondiente.

En ese caso, informará una excepción.

La aplicación deberá decidir cómo gestionar temporalmente las operaciones pendientes.

## Preguntas frecuentes

### ¿Debo renovar el ticket antes de cada factura?

No.

La librería reutiliza el ticket vigente y solicita nuevas credenciales únicamente cuando resulta necesario.

### ¿Debo configurar un cron?

No.

La renovación se realiza bajo demanda.

### ¿Debo utilizar Redis?

No.

El almacenamiento local incluido es suficiente para una aplicación convencional que se ejecuta en un único servidor.

### ¿Puedo consultar el vencimiento sin renovar?

Sí.

Utilizá `getCachedTicket()` para recuperar el ticket almacenado y consultá su propiedad `expirationTime`.

### ¿Puedo forzar una renovación eliminando el archivo JSON?

No se recomienda.

WSAA podría rechazar una nueva autenticación mientras el ticket anterior continúe vigente.

### ¿La renovación modifica mi certificado?

No.

Los tickets de acceso y los certificados digitales son credenciales diferentes.

### ¿Puedo utilizar un ticket vencido?

No.

El administrador de tickets no reutiliza credenciales temporalmente vencidas como mecanismo alternativo.

### ¿Un ticket vigente garantiza que ARCA esté disponible?

No.

La vigencia del ticket y la disponibilidad de los servicios web son cuestiones independientes.

## Buenas prácticas

- Permití que la librería administre automáticamente la renovación.
- Utilizá `getAccessTicket()` cuando necesites credenciales.
- No solicites tickets nuevos antes de cada comprobante.
- No elimines tickets vigentes.
- No modifiques manualmente sus fechas de vencimiento.
- No alteres el reloj del sistema para simular vencimientos.
- No implementes reintentos infinitos.
- Mantené sincronizada la fecha y hora del servidor.
- Compartí el almacenamiento cuando varios procesos utilicen las mismas credenciales.
- Protegé los tokens y las firmas.
- Controlá también el vencimiento de los certificados digitales.

## Estado de validación

Durante las pruebas realizadas en homologación se verificó correctamente:

- Obtención de tickets mediante WSAA.
- Almacenamiento de tickets.
- Recuperación de credenciales almacenadas.
- Reutilización de tickets vigentes.
- Separación de tickets por servicio.

La librería incorpora mecanismos para administrar:

- Renovación bajo demanda.
- Comprobación de vencimientos.
- Márgenes de renovación.
- Bloqueos durante la autenticación.
- Recuperación de tickets anteriores vigentes ante determinados errores.
- Identificación de autenticaciones existentes.

Las siguientes pruebas todavía se encuentran pendientes de validación integral:

- Renovación efectiva después del vencimiento.
- Renovación simultánea desde múltiples procesos.
- Recuperación ante interrupciones de WSAA.
- Respuestas reales de autenticación ya existente.
- Almacenamiento distribuido.
- Autenticación y renovación en producción.

## Siguiente paso

Ya conocés el funcionamiento completo del sistema de autenticación de Webso ARCA SDK.

Continuá con la [introducción a facturación electrónica](/facturacion/introduccion), donde aprenderás a utilizar el servicio WSFEv1 para consultar parámetros, administrar la numeración y emitir comprobantes electrónicos.
