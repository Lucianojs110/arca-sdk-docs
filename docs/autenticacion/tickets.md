---
title: Tickets de acceso
description: Administrá y consultá los tickets de acceso de ARCA mediante la clase AccessTicket de Webso ARCA SDK.
---

# Tickets de acceso

Los tickets de acceso son credenciales temporales emitidas por el servicio WSAA de ARCA.

Webso ARCA SDK administra automáticamente su obtención, almacenamiento, reutilización y renovación.

La aplicación puede consultar las propiedades de un ticket mediante la clase `AccessTicket`, sin necesidad de interpretar directamente los documentos XML devueltos por ARCA.

## ¿Qué contiene un ticket?

Cada ticket de acceso contiene cuatro componentes principales:

| Componente | Descripción |
| --- | --- |
| Token | Credencial temporal de autenticación. |
| Sign | Firma asociada a la credencial. |
| GenerationTime | Fecha y hora de generación. |
| ExpirationTime | Fecha y hora de vencimiento. |

Los tickets están asociados al servicio web para el cual fueron solicitados.

Por ejemplo, un ticket obtenido para facturación electrónica no puede utilizarse para consultar el padrón de contribuyentes.

## Ciclo de vida de un ticket

El funcionamiento general de un ticket puede representarse de la siguiente manera:

```text
Solicitud de autenticación
            |
            v
    Ticket generado
            |
            v
    Almacenamiento local
            |
            v
    Reutilización del ticket
            |
            v
    Vencimiento del ticket
            |
            v
    Nueva solicitud a WSAA
```

La renovación se realiza cuando una operación necesita un ticket válido.

Webso ARCA SDK no ejecuta procesos en segundo plano ni requiere tareas programadas para administrar los tickets.

## Obtener un ticket

La forma recomendada de obtener un ticket es mediante el método `getAccessTicket()` de la clase principal `Arca`.

```php
$ticket = $arca->getAccessTicket('wsfe');
```

Este método devuelve una instancia de:

```php
Webso\Arca\Auth\AccessTicket
```

Si existe un ticket vigente almacenado, la librería lo reutilizará.

En caso contrario, intentará obtener uno nuevo mediante WSAA.

## Ejemplo completo

Continuaremos utilizando la estructura de aplicación definida en las guías anteriores.

### Ubicación del archivo

```text
mi-aplicacion/test-arca.php
```

Desde el directorio raíz de tu aplicación, abrí el archivo:

```bash
code test-arca.php
```

### Contenido completo de test-arca.php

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

    $ticket = $arca->getAccessTicket('wsfe');

    echo 'Webso ARCA SDK' . PHP_EOL;

    echo 'Servicio: wsfe' . PHP_EOL;

    echo 'Entorno: '
        . $arca->environment()
        . PHP_EOL;

    echo 'Generación: '
        . $ticket->generationTime->format('Y-m-d H:i:s P')
        . PHP_EOL;

    echo 'Vencimiento: '
        . $ticket->expirationTime->format('Y-m-d H:i:s P')
        . PHP_EOL;

    echo 'Vencido: '
        . ($ticket->isExpired() ? 'SI' : 'NO')
        . PHP_EOL;

    echo 'Vigente: '
        . ($ticket->isValid(0) ? 'SI' : 'NO')
        . PHP_EOL;

    echo 'Segundos restantes: '
        . $ticket->remainingSeconds()
        . PHP_EOL;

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
php test-arca.php
```

### Resultado esperado

```text
Webso ARCA SDK
Servicio: wsfe
Entorno: homologation
Generación: [fecha y hora de generación]
Vencimiento: [fecha y hora de vencimiento]
Vencido: NO
Vigente: SI
Segundos restantes: [segundos]
```

Los valores dependerán del ticket obtenido o recuperado del almacenamiento.

Esta prueba no emite comprobantes electrónicos.

## Clase AccessTicket

La clase `AccessTicket` representa las credenciales temporales obtenidas mediante WSAA.

Es una clase inmutable, por lo que sus propiedades no pueden modificarse después de su creación.

### Referencia de métodos y propiedades

| Método o propiedad | Retorno | Descripción |
| --- | --- | --- |
| `token()` | `string` | Devuelve el token de acceso. |
| `sign()` | `string` | Devuelve la firma del ticket. |
| `generationTime` | `DateTimeImmutable` | Fecha de generación. |
| `expirationTime` | `DateTimeImmutable` | Fecha de vencimiento. |
| `isExpired()` | `bool` | Comprueba si el ticket está vencido. |
| `isValid()` | `bool` | Comprueba la vigencia considerando un margen de seguridad. |
| `remainingSeconds()` | `int` | Devuelve el tiempo restante expresado en segundos. |

Los siguientes ejemplos pueden incorporarse dentro del bloque `try` de `test-arca.php`, después de obtener la variable `$ticket`.

## Obtener la fecha de generación

La propiedad `generationTime` contiene la fecha y hora de generación informada por WSAA.

```php
echo $ticket->generationTime->format('Y-m-d H:i:s P');
```

La propiedad es una instancia de `DateTimeImmutable`.

Esto permite utilizar los métodos nativos de PHP para trabajar con fechas.

## Obtener la fecha de vencimiento

La propiedad `expirationTime` contiene la fecha y hora de vencimiento del ticket.

```php
echo $ticket->expirationTime->format('Y-m-d H:i:s P');
```

La aplicación debe utilizar esta fecha para conocer el vencimiento real del ticket.

No se recomienda asumir una duración fija.

## Mostrar fechas en horario argentino

Podés convertir las fechas del ticket a una zona horaria específica sin modificar el objeto original.

```php
$timezone = new DateTimeZone(
    'America/Argentina/Buenos_Aires'
);

$expiration = $ticket->expirationTime
    ->setTimezone($timezone);

echo $expiration->format('d/m/Y H:i:s');
```

La conversión afecta únicamente la representación de la fecha.

No modifica el vencimiento real del ticket.

## Comprobar si un ticket está vencido

El método `isExpired()` permite determinar si el ticket alcanzó su fecha de vencimiento.

```php
if ($ticket->isExpired()) {
    echo 'El ticket está vencido.';
} else {
    echo 'El ticket todavía no venció.';
}
```

Este método no solicita un nuevo ticket.

Únicamente comprueba el estado temporal del objeto actual.

::: info Vencimiento y vigencia
Un ticket que todavía no venció no necesariamente es válido.

Por ejemplo, su fecha de generación podría encontrarse en el futuro respecto del reloj del sistema.

Para comprobar su vigencia temporal completa, utilizá `isValid()`.
:::

## Comprobar la vigencia de un ticket

El método `isValid()` comprueba que el ticket se encuentre dentro de su período de vigencia y disponga del tiempo restante requerido.

```php
if ($ticket->isValid()) {
    echo 'El ticket está vigente.';
}
```

De forma predeterminada, este método utiliza un margen de seguridad de 60 segundos.

Esto significa que un ticket con 60 segundos o menos de vigencia restante no será considerado válido por esta comprobación.

### Comprobar sin margen de seguridad

Para verificar la vigencia temporal real del ticket, utilizá:

```php
if ($ticket->isValid(0)) {
    echo 'El ticket está vigente.';
}
```

### Comprobar con un margen personalizado

También podés indicar un margen expresado en segundos.

Por ejemplo, para comprobar que el ticket disponga de más de cinco minutos de vigencia:

```php
if ($ticket->isValid(300)) {
    echo 'El ticket dispone de más de cinco minutos.';
}
```

### Comparación de márgenes

| Expresión | Comportamiento |
| --- | --- |
| `isValid()` | Requiere más de 60 segundos restantes. |
| `isValid(0)` | Comprueba la vigencia sin margen adicional. |
| `isValid(60)` | Requiere más de un minuto restante. |
| `isValid(300)` | Requiere más de cinco minutos restantes. |

En todos los casos, la fecha de generación también debe ser válida respecto de la fecha y hora actual.

::: warning Comprobación local
El método `isValid()` realiza una comprobación temporal local.

No consulta a ARCA ni garantiza que las credenciales no hayan sido revocadas o rechazadas por el servicio remoto.
:::

## Diferencia entre AccessTicket y TicketManager

Es importante distinguir el margen utilizado por `AccessTicket` del comportamiento automático de `TicketManager`.

| Componente | Margen predeterminado |
| --- | --- |
| `AccessTicket::isValid()` | 60 segundos. |
| `TicketManager` | 0 segundos. |

El administrador de tickets utiliza un margen predeterminado de cero segundos para aprovechar la vigencia real del ticket.

Esto evita solicitar una nueva autenticación antes del vencimiento cuando WSAA todavía considera vigente el ticket anterior.

La aplicación no necesita modificar estos valores para una integración convencional.

## Obtener el tiempo restante

El método `remainingSeconds()` devuelve la cantidad de segundos restantes hasta el vencimiento.

```php
$seconds = $ticket->remainingSeconds();

echo $seconds . ' segundos';
```

Este valor puede utilizarse para mostrar información administrativa o realizar comprobaciones internas.

### Mostrar horas, minutos y segundos

```php
$seconds = max(0, $ticket->remainingSeconds());

$hours = intdiv($seconds, 3600);

$minutes = intdiv($seconds % 3600, 60);

$remaining = $seconds % 60;

echo sprintf(
    '%02d:%02d:%02d',
    $hours,
    $minutes,
    $remaining
);
```

Resultado de ejemplo:

```text
08:42:15
```

En este caso, el ticket dispone de ocho horas, cuarenta y dos minutos y quince segundos restantes.

## Consultar la vigencia en una fecha determinada

Los métodos de comprobación temporal permiten proporcionar una instancia de `DateTimeImmutable` como referencia.

Esto resulta útil para pruebas y simulaciones.

```php
$future = new DateTimeImmutable('+10 minutes');

$valid = $ticket->isValid(0, $future);

echo $valid ? 'Vigente' : 'No vigente';
```

También podés comprobar si estaría vencido en esa fecha:

```php
$expired = $ticket->isExpired($future);
```

O calcular el tiempo restante desde esa referencia:

```php
$seconds = $ticket->remainingSeconds($future);
```

Estas operaciones no modifican el ticket ni realizan conexiones con ARCA.

## Consultar si existe un ticket vigente

La clase principal `Arca` permite consultar si existe un ticket válido almacenado para un servicio.

```php
if ($arca->hasValidTicket('wsfe')) {
    echo 'Existe un ticket vigente.';
} else {
    echo 'No existe un ticket vigente.';
}
```

Este método consulta el almacenamiento local y comprueba la vigencia temporal del ticket.

No solicita uno nuevo a WSAA.

Para obtener un ticket válido, utilizá:

```php
$ticket = $arca->getAccessTicket('wsfe');
```

## Administrador de tickets

La clase `TicketManager` es responsable de administrar los tickets de acceso.

Podés obtener su instancia mediante:

```php
$manager = $arca->tickets();
```

### Métodos disponibles

| Método | Retorno | Descripción |
| --- | --- | --- |
| `getTicket($service)` | `AccessTicket` | Obtiene un ticket válido o solicita uno nuevo. |
| `getCachedTicket($service)` | `AccessTicket` o `null` | Recupera el ticket almacenado. |
| `hasValidTicket($service)` | `bool` | Comprueba si existe un ticket vigente. |
| `needsRenewal($service)` | `bool` | Comprueba si es necesario renovar el ticket según el margen configurado. |

Para la mayoría de las integraciones, no es necesario utilizar directamente el administrador de tickets.

La clase principal `Arca` proporciona los métodos necesarios para obtener credenciales.

## Recuperar un ticket almacenado

El método `getCachedTicket()` permite recuperar un ticket sin solicitar una nueva autenticación.

```php
$ticket = $arca->tickets()->getCachedTicket('wsfe');

if ($ticket === null) {
    echo 'No existe un ticket almacenado.';
} else {
    echo 'Ticket encontrado.';
}
```

El método puede devolver un ticket vencido.

Para comprobar su estado:

```php
$ticket = $arca->tickets()->getCachedTicket('wsfe');

if ($ticket === null) {
    echo 'Sin ticket almacenado.';

} elseif ($ticket->isExpired()) {
    echo 'Ticket vencido.';

} elseif ($ticket->isValid(0)) {
    echo 'Ticket vigente.';

} else {
    echo 'Ticket fuera de su período de vigencia.';
}
```

Esta operación no realiza una solicitud de autenticación a WSAA.

## Comprobar si necesita renovación

El administrador de tickets permite determinar si es necesario obtener nuevas credenciales.

```php
$manager = $arca->tickets();

if ($manager->needsRenewal('wsfe')) {
    echo 'El ticket necesita renovación.';
} else {
    echo 'El ticket puede reutilizarse.';
}
```

Este método realiza una comprobación local.

No renueva automáticamente el ticket por el solo hecho de ser invocado.

Para obtener un ticket válido, utilizá:

```php
$ticket = $arca->getAccessTicket('wsfe');
```

## Diferencias entre los métodos de consulta

| Método | Consulta almacenamiento | Puede solicitar un ticket a WSAA |
| --- | --- | --- |
| `getAccessTicket()` | Sí | Sí |
| `hasValidTicket()` | Sí | No |
| `getCachedTicket()` | Sí | No |
| `needsRenewal()` | Sí | No |
| `isValid()` | No | No |
| `isExpired()` | No | No |
| `remainingSeconds()` | No | No |

Los métodos de `AccessTicket` trabajan sobre el objeto que ya fue obtenido.

Los métodos del administrador de tickets trabajan sobre el almacenamiento configurado.

## Obtener tickets para diferentes servicios

Una aplicación puede utilizar varios servicios web de ARCA.

Por ejemplo:

```php
$billingTicket = $arca->getAccessTicket('wsfe');

$padronTicket = $arca->getAccessTicket(
    'ws_sr_constancia_inscripcion'
);
```

Cada ticket será administrado de forma independiente.

El certificado debe contar con las autorizaciones correspondientes para ambos servicios.

La obtención de un ticket para facturación electrónica no implica que el servicio de padrón también esté autorizado.

## Identificación de los tickets

Webso ARCA SDK identifica internamente cada ticket mediante una clave generada a partir de:

- El entorno configurado.
- El identificador del servicio web.
- La huella digital SHA-256 del certificado.

Esto permite diferenciar los tickets de distintos servicios, certificados y entornos.

::: warning Múltiples contribuyentes
La CUIT representada no forma parte de la clave interna del ticket.

Si administrás diferentes contribuyentes, utilizá directorios de almacenamiento independientes para cada uno.
:::

## Acceder a las credenciales

La clase `AccessTicket` proporciona métodos para acceder directamente al token y la firma.

### Obtener el token

```php
$token = $ticket->token();
```

### Obtener la firma

```php
$sign = $ticket->sign();
```

Estos métodos están destinados a integraciones avanzadas.

Las operaciones de facturación electrónica y padrón incluidas en Webso ARCA SDK utilizan estas credenciales automáticamente.

::: danger Información confidencial
Nunca imprimas el token ni la firma.

No los incluyas en respuestas JSON públicas, documentos HTML, archivos de log, capturas de pantalla ni mensajes de diagnóstico.
:::

## Ejemplo de diagnóstico de tickets

Podés implementar una comprobación administrativa para conocer el estado de los tickets almacenados sin solicitar nuevas credenciales.

### Crear el archivo

Desde el directorio raíz de tu aplicación, creá:

```text
mi-aplicacion/test-tickets.php
```

En Windows:

```powershell
New-Item test-tickets.php -ItemType File
```

En Linux o macOS:

```bash
touch test-tickets.php
```

### Contenido completo de test-tickets.php

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ArcaException;

try {
    $config = require __DIR__ . '/config/arca.php';

    $arca = new Arca($config);

    $manager = $arca->tickets();

    $services = [
        'wsfe',
        'ws_sr_constancia_inscripcion',
    ];

    echo 'Webso ARCA SDK' . PHP_EOL;

    echo 'Entorno: '
        . $arca->environment()
        . PHP_EOL;

    foreach ($services as $service) {
        echo PHP_EOL;

        echo str_repeat('-', 50) . PHP_EOL;

        echo 'Servicio: ' . $service . PHP_EOL;

        $ticket = $manager->getCachedTicket($service);

        if ($ticket === null) {
            echo 'Estado: SIN TICKET' . PHP_EOL;

            continue;
        }

        if ($ticket->isExpired()) {
            $status = 'VENCIDO';

        } elseif ($ticket->isValid(0)) {
            $status = 'VIGENTE';

        } else {
            $status = 'NO VIGENTE';
        }

        echo 'Estado: ' . $status . PHP_EOL;

        echo 'Generación: '
            . $ticket->generationTime->format('Y-m-d H:i:s P')
            . PHP_EOL;

        echo 'Vencimiento: '
            . $ticket->expirationTime->format('Y-m-d H:i:s P')
            . PHP_EOL;

        echo 'Segundos restantes: '
            . max(0, $ticket->remainingSeconds())
            . PHP_EOL;

        echo 'Necesita renovación: '
            . ($manager->needsRenewal($service) ? 'SI' : 'NO')
            . PHP_EOL;
    }

} catch (ArcaException $exception) {
    echo 'Error: '
        . $exception->getMessage()
        . PHP_EOL;

    exit(1);
}
```

### Ejecutar el diagnóstico

```bash
php test-tickets.php
```

### Resultado de ejemplo

```text
Webso ARCA SDK
Entorno: homologation

--------------------------------------------------
Servicio: wsfe
Estado: VIGENTE
Generación: [fecha y hora]
Vencimiento: [fecha y hora]
Segundos restantes: 32400
Necesita renovación: NO

--------------------------------------------------
Servicio: ws_sr_constancia_inscripcion
Estado: SIN TICKET
```

Este ejemplo consulta exclusivamente los tickets almacenados.

No solicita nuevos tickets ni emite comprobantes electrónicos.

## Consultar tickets desde Laravel

Si utilizás Laravel y registraste Webso ARCA SDK en el contenedor de servicios, podés consultar los tickets desde un controlador, servicio, componente Livewire o comando Artisan.

```php
use Webso\Arca\Arca;

$arca = app(Arca::class);

$ticket = $arca->tickets()->getCachedTicket('wsfe');
```

Para construir información administrativa:

```php
$status = [
    'service' => 'wsfe',

    'environment' => $arca->environment(),

    'exists' => $ticket !== null,

    'valid' => $ticket?->isValid(0) ?? false,

    'generation_time' => $ticket?->generationTime
        ->format(DATE_ATOM),

    'expiration_time' => $ticket?->expirationTime
        ->format(DATE_ATOM),

    'remaining_seconds' => max(
        0,
        $ticket?->remainingSeconds() ?? 0
    ),
];
```

Esta información puede utilizarse para construir un panel administrativo que muestre el estado de autenticación de la aplicación.

No incluye el token ni la firma.

El acceso al panel debe estar restringido a usuarios autorizados.

## Almacenamiento de tickets

De forma predeterminada, Webso ARCA SDK utiliza almacenamiento local mediante archivos JSON.

En PHP independiente:

```text
mi-aplicacion/storage/tickets/
├── homologation/
└── production/
```

En Laravel:

```text
storage/app/private/arca/tickets/
├── homologation/
└── production/
```

Los archivos se generan automáticamente.

La aplicación no necesita conocer sus nombres ni modificar su contenido.

::: warning Archivos confidenciales
Los tickets almacenados contienen las credenciales necesarias para acceder a los servicios web de ARCA.

El almacenamiento predeterminado utiliza archivos JSON protegidos mediante permisos del sistema operativo, no cifrado de contenido.

Mantené estos archivos fuera del acceso público.
:::

La librería también permite implementar mecanismos de almacenamiento personalizados mediante `TicketStorageInterface`.

Consultá la guía de [almacenamiento de tickets](/autenticacion/almacenamiento) para conocer las opciones disponibles.

## ¿Es necesario guardar los tickets en una base de datos?

No.

Webso ARCA SDK dispone de un mecanismo de almacenamiento local que permite conservar y reutilizar los tickets entre diferentes ejecuciones de PHP.

No es necesario crear tablas, modelos ni migraciones para utilizar la librería.

Sin embargo, las aplicaciones distribuidas pueden implementar su propio almacenamiento cuando necesiten compartir tickets entre varios servidores.

## ¿Qué sucede si se elimina un ticket?

Si se elimina un ticket almacenado, la librería intentará obtener uno nuevo cuando una operación requiera autenticación.

Sin embargo, WSAA puede rechazar esa solicitud si considera que todavía existe una autenticación vigente para el certificado y el servicio.

Por este motivo, no se recomienda eliminar tickets válidos para forzar una renovación.

## ¿Qué sucede si vence el certificado?

El vencimiento del certificado digital y el vencimiento del ticket son conceptos diferentes.

| Credencial | Renovación |
| --- | --- |
| Certificado digital | Debe gestionarse mediante ARCA. |
| Ticket de acceso | Se administra automáticamente mediante WSAA. |

Un ticket temporalmente vigente no garantiza que el certificado asociado continúe siendo aceptado por ARCA.

La aplicación debe controlar también el estado de sus certificados digitales.

## Buenas prácticas

- Utilizá `getAccessTicket()` para obtener credenciales vigentes.
- Permití que la librería administre automáticamente los tickets.
- No solicites una nueva autenticación antes de cada comprobante.
- No elimines tickets vigentes innecesariamente.
- No modifiques manualmente los archivos JSON.
- No registres tokens ni firmas.
- Separá los tickets de homologación y producción.
- Utilizá almacenamiento independiente por contribuyente.
- Mantené sincronizada la fecha y hora del servidor.
- Protegé los directorios de almacenamiento mediante permisos restrictivos.

## Estado de validación

Durante las pruebas de homologación de Webso ARCA SDK se verificó correctamente:

- Obtención de tickets para facturación electrónica.
- Obtención de tickets para constancia de inscripción.
- Interpretación de las fechas devueltas por WSAA.
- Almacenamiento de tickets en archivos.
- Recuperación de tickets almacenados.
- Reutilización de tickets vigentes.

La renovación efectiva después del vencimiento y las pruebas de concurrencia entre múltiples procesos todavía se encuentran pendientes de validación.

## Siguiente paso

Continuá con la guía de [almacenamiento de tickets](/autenticacion/almacenamiento).

Allí conocerás el funcionamiento de `FileTicketStorage`, la protección de archivos, los mecanismos de bloqueo y las posibilidades de implementar almacenamiento personalizado.
