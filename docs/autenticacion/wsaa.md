---
title: Autenticación mediante WSAA
description: Conocé cómo funciona la autenticación de Webso ARCA SDK y cómo obtener tickets de acceso para los servicios web de ARCA.
---

# Autenticación mediante WSAA

El Web Service de Autenticación y Autorización (WSAA) es el servicio encargado de proporcionar las credenciales temporales necesarias para acceder a los servicios web protegidos de ARCA.

Webso ARCA SDK administra automáticamente este proceso, utilizando el certificado digital y la clave privada configurados en tu aplicación.

No es necesario implementar manualmente la generación de solicitudes XML, las firmas digitales ni las comunicaciones SOAP de autenticación.

## Requisitos previos

Antes de continuar, asegurate de haber completado los siguientes pasos:

- Instalar Webso ARCA SDK mediante Composer.
- Configurar la CUIT representada.
- Obtener un certificado digital vigente.
- Disponer de la clave privada correspondiente.
- Autorizar los servicios web que utilizará tu aplicación.
- Configurar el directorio de almacenamiento.

Si todavía no completaste estos pasos, consultá las siguientes guías:

- [Instalación](/guia/instalacion)
- [Configuración](/guia/configuracion)
- [Certificados digitales](/guia/certificados)
- [Homologación y producción](/guia/entornos)

## ¿Cómo funciona WSAA?

La autenticación se realiza mediante un proceso de intercambio de credenciales entre la aplicación y ARCA.

Webso ARCA SDK genera una solicitud de acceso, la firma digitalmente y la envía al servicio WSAA.

Si la solicitud es aceptada, ARCA devuelve un ticket de acceso que contiene las credenciales necesarias para consumir el servicio web solicitado.

```mermaid
sequenceDiagram
    participant App as Aplicación PHP
    participant SDK as Webso ARCA SDK
    participant WSAA as ARCA WSAA
    participant Storage as Almacenamiento

    App->>SDK: Solicitar ticket de acceso
    SDK->>Storage: Buscar ticket almacenado

    alt Existe un ticket vigente
        Storage-->>SDK: Ticket almacenado
    else No existe un ticket vigente
        SDK->>SDK: Generar solicitud TRA
        SDK->>SDK: Firmar solicitud mediante CMS
        SDK->>WSAA: Enviar solicitud loginCms
        WSAA-->>SDK: Ticket de acceso
        SDK->>Storage: Guardar ticket
    end

    SDK-->>App: AccessTicket
```

## Componentes de la autenticación

### Certificado digital

El certificado digital permite identificar las credenciales utilizadas por la aplicación ante ARCA.

Debe encontrarse vigente y haber sido emitido para el entorno correspondiente.

### Clave privada

La clave privada se utiliza para firmar digitalmente las solicitudes de autenticación.

La clave privada nunca se envía a ARCA.

### TRA

El Ticket de Requerimiento de Acceso (TRA) es un documento XML que contiene la información necesaria para solicitar un ticket.

Incluye:

- Identificador de la solicitud.
- Fecha y hora de generación.
- Fecha y hora de expiración de la solicitud.
- Identificador del servicio web solicitado.

Webso ARCA SDK genera automáticamente este documento.

### CMS

Cryptographic Message Syntax (CMS) es el formato utilizado para firmar digitalmente la solicitud TRA.

La librería utiliza la extensión OpenSSL de PHP para generar la firma correspondiente.

No requiere ejecutar comandos externos de OpenSSL durante la autenticación.

### TA

El Ticket de Acceso (TA) es el documento devuelto por WSAA cuando la autenticación resulta exitosa.

Contiene las credenciales temporales necesarias para consumir el servicio web solicitado.

Entre sus componentes se encuentran:

| Propiedad | Descripción |
| --- | --- |
| Token | Credencial temporal de acceso. |
| Sign | Firma asociada al ticket. |
| GenerationTime | Fecha y hora de generación. |
| ExpirationTime | Fecha y hora de vencimiento. |

La librería representa este documento mediante la clase `AccessTicket`.

## Servicios disponibles

Cada ticket de acceso está asociado a un servicio web específico.

Los principales servicios utilizados por Webso ARCA SDK son:

| Servicio | Identificador |
| --- | --- |
| Facturación electrónica WSFEv1 | `wsfe` |
| Constancia de inscripción | `ws_sr_constancia_inscripcion` |

Un mismo certificado puede estar autorizado para acceder a diferentes servicios.

Sin embargo, cada servicio requiere su propio ticket de acceso.

::: warning Tickets independientes
Un ticket generado para `wsfe` no debe utilizarse para consultar el padrón de contribuyentes.

La librería administra los tickets de cada servicio de forma independiente.
:::

## Autenticación automática

En la mayoría de las aplicaciones no es necesario solicitar manualmente un ticket de acceso.

Webso ARCA SDK realiza la autenticación automáticamente cuando se ejecuta una operación que requiere credenciales.

Por ejemplo:

```php
$types = $arca->wsfe()->getVoucherTypes();
```

Al ejecutar esta operación, la librería:

1. Busca un ticket de acceso vigente para `wsfe`.
2. Reutiliza el ticket si todavía es válido.
3. Solicita un nuevo ticket si es necesario.
4. Almacena el ticket obtenido.
5. Ejecuta la operación solicitada.

La aplicación no necesita administrar manualmente el token ni la firma.

## Solicitar un ticket manualmente

También podés solicitar un ticket de acceso directamente para comprobar la autenticación o realizar tareas de diagnóstico.

### Estructura del proyecto

Continuaremos utilizando la estructura definida en las guías anteriores:

```text
mi-aplicacion/
├── config/
│   └── arca.php
├── storage/
│   ├── certificates/
│   │   └── homologation/
│   │       ├── certificate.crt
│   │       └── private.key
│   └── tickets/
├── public/
├── vendor/
├── test-arca.php
└── composer.json
```

Utilizaremos el archivo `test-arca.php` creado durante la instalación.

### Ubicación del archivo

```text
mi-aplicacion/test-arca.php
```

Desde el directorio raíz de tu aplicación, abrí el archivo:

```bash
code test-arca.php
```

### Contenido completo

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
            'Esta prueba solo puede ejecutarse en homologación.'
        );
    }

    $service = 'wsfe';

    echo 'Webso ARCA SDK' . PHP_EOL;
    echo 'CUIT: ' . $arca->cuit() . PHP_EOL;
    echo 'Entorno: ' . $arca->environment() . PHP_EOL;
    echo 'Servicio: ' . $service . PHP_EOL;

    echo PHP_EOL;
    echo 'Solicitando ticket de acceso...' . PHP_EOL;

    $ticket = $arca->getAccessTicket($service);

    echo 'Ticket obtenido correctamente.' . PHP_EOL;

    echo 'Generación: '
        . $ticket->generationTime->format('Y-m-d H:i:s P')
        . PHP_EOL;

    echo 'Vencimiento: '
        . $ticket->expirationTime->format('Y-m-d H:i:s P')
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
    echo 'Error de aplicación: '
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
CUIT: [CUIT configurada]
Entorno: homologation
Servicio: wsfe

Solicitando ticket de acceso...
Ticket obtenido correctamente.
Generación: [fecha y hora de generación]
Vencimiento: [fecha y hora de vencimiento]
Vigente: SI
Segundos restantes: [segundos]
```

Los valores de generación, vencimiento y tiempo restante dependerán del ticket obtenido.

Esta prueba no emite comprobantes electrónicos.

## Solicitar un ticket para el padrón

Para obtener un ticket correspondiente al servicio de constancia de inscripción, utilizá:

```php
$ticket = $arca->getAccessTicket(
    'ws_sr_constancia_inscripcion'
);
```

Si querés probar este servicio utilizando el archivo anterior, modificá la variable `$service` dentro de `test-arca.php`:

```php
$service = 'ws_sr_constancia_inscripcion';
```

Después ejecutá nuevamente:

```bash
php test-arca.php
```

El certificado utilizado debe contar con la autorización correspondiente para acceder a este servicio.

::: info Autenticación y consultas
Obtener correctamente un ticket para el padrón confirma que la autenticación para ese servicio funciona.

No garantiza que todos los contribuyentes estén disponibles para consultar en homologación.
:::

## Autenticación desde Laravel

Si utilizás Laravel, podés obtener un ticket desde cualquier controlador, servicio, comando Artisan o componente Livewire.

La configuración debe realizarse previamente siguiendo la guía de [integración con Laravel](/guia/laravel).

### Inicialización directa

```php
use Webso\Arca\Arca;

$arca = new Arca(config('arca'));

$ticket = $arca->getAccessTicket('wsfe');
```

### Mediante el contenedor de servicios

Si registraste la librería en `AppServiceProvider`:

```php
use Webso\Arca\Arca;

$arca = app(Arca::class);

$ticket = $arca->getAccessTicket('wsfe');
```

### Probar la autenticación

Si creaste el comando `ArcaTest` explicado en la guía de Laravel, ejecutá:

```bash
php artisan arca:test
```

No es necesario crear otro comando ni modificar archivos dentro de `vendor`.

## Consultar si existe un ticket vigente

Webso ARCA SDK permite comprobar si existe un ticket de acceso válido para un servicio.

Los siguientes ejemplos pueden incorporarse dentro del bloque `try` de `test-arca.php`, después de inicializar `$arca`.

```php
if ($arca->hasValidTicket('wsfe')) {
    echo 'Existe un ticket vigente.' . PHP_EOL;
} else {
    echo 'No existe un ticket vigente.' . PHP_EOL;
}
```

Este método consulta el almacenamiento de tickets.

No solicita automáticamente un nuevo ticket a WSAA.

Para obtener un ticket vigente, utilizá:

```php
$ticket = $arca->getAccessTicket('wsfe');
```

## Consultar el ticket almacenado

Podés acceder al administrador de tickets mediante:

```php
$manager = $arca->tickets();
```

Para recuperar el ticket almacenado:

```php
$ticket = $manager->getCachedTicket('wsfe');

if ($ticket === null) {
    echo 'No existe un ticket almacenado.' . PHP_EOL;
} else {
    echo 'Vencimiento: '
        . $ticket->expirationTime->format('Y-m-d H:i:s P')
        . PHP_EOL;
}
```

El ticket almacenado puede encontrarse vencido.

Por lo tanto, recuperar un ticket desde el almacenamiento no significa necesariamente que todavía sea válido.

Podés comprobar su vigencia mediante:

```php
if ($ticket !== null && $ticket->isValid(0)) {
    echo 'El ticket está vigente.' . PHP_EOL;
}
```

## Vigencia de los tickets

Los tickets de acceso tienen una duración limitada, determinada por WSAA.

La librería utiliza las fechas informadas por ARCA para determinar su vigencia.

No es necesario calcular manualmente la fecha de vencimiento ni asumir una duración fija.

Durante las pruebas realizadas en homologación, WSAA devolvió tickets con una vigencia de aproximadamente 12 horas.

Sin embargo, la aplicación debe utilizar siempre la fecha de expiración real del ticket.

## Reutilización de tickets

La librería almacena automáticamente los tickets obtenidos para evitar solicitudes de autenticación innecesarias.

Con la configuración propuesta para PHP independiente, los tickets se almacenan en:

```text
mi-aplicacion/storage/tickets/homologation/
```

En Laravel:

```text
storage/app/private/arca/tickets/homologation/
```

Cuando una operación requiere autenticación, la librería intenta reutilizar el ticket existente mientras permanezca vigente.

::: warning No eliminar tickets innecesariamente
WSAA puede rechazar una nueva solicitud de autenticación si ya existe un ticket vigente para el certificado y el servicio solicitado.

Eliminar manualmente un ticket válido puede impedir temporalmente que la aplicación vuelva a autenticarse.
:::

## Renovación automática

Webso ARCA SDK administra la renovación de los tickets de acceso cuando una operación necesita autenticación.

El comportamiento predeterminado consiste en reutilizar el ticket hasta su vencimiento.

Cuando una operación requiere un ticket y el anterior ya no es válido, la librería solicita uno nuevo.

No es necesario implementar:

- Tareas programadas para renovar tickets.
- Comandos Artisan ejecutados periódicamente.
- Workers exclusivos de autenticación.
- Tablas de base de datos para controlar el vencimiento.
- Solicitudes manuales antes de cada comprobante.

La renovación se realiza bajo demanda.

La librería no ejecuta procesos en segundo plano.

Consultá la guía de [renovación de tickets](/autenticacion/renovacion) para conocer este comportamiento en detalle.

## Acceder al token y la firma

Si necesitás integrar manualmente una operación que requiere las credenciales de autenticación, podés obtenerlas mediante los métodos de `AccessTicket`.

```php
$ticket = $arca->getAccessTicket('wsfe');

$token = $ticket->token();

$sign = $ticket->sign();
```

Estos métodos están disponibles para integraciones avanzadas.

Para utilizar las funcionalidades de facturación electrónica y padrón incluidas en Webso ARCA SDK, no es necesario acceder directamente a estos valores.

::: danger Credenciales confidenciales
El token y la firma son credenciales de autenticación.

No los imprimas en pantalla, no los envíes al navegador y no los registres en archivos de log.
:::

## Arquitectura interna

La autenticación se encuentra organizada en componentes especializados.

| Clase | Responsabilidad |
| --- | --- |
| `CertificateManager` | Administración y validación de certificados. |
| `LoginTicketRequest` | Generación del documento TRA. |
| `CmsSigner` | Firma digital de la solicitud. |
| `WsaaClient` | Comunicación SOAP con WSAA. |
| `AccessTicket` | Representación del ticket de acceso. |
| `TicketManager` | Administración y renovación de tickets. |
| `FileTicketStorage` | Almacenamiento de tickets en archivos. |
| `TicketStorageInterface` | Contrato para implementar otros mecanismos de almacenamiento. |

Estas clases forman parte del funcionamiento interno de la librería.

Para una integración convencional, es suficiente utilizar la clase principal `Arca`.

```php
$arca = new Arca($config);

$ticket = $arca->getAccessTicket('wsfe');
```

No es necesario instanciar manualmente todos los componentes de autenticación.

## Manejo de excepciones

Durante la autenticación pueden producirse diferentes tipos de errores.

| Excepción | Descripción |
| --- | --- |
| `CertificateException` | Problemas con el certificado o la clave privada. |
| `AuthenticationException` | Problemas durante la autenticación. |
| `ConnectionException` | Problemas de comunicación con WSAA. |
| `StorageException` | Problemas al recuperar o almacenar tickets. |
| `ValidationException` | Configuración inválida. |

Todas estas excepciones derivan de `ArcaException`.

### Ejemplo de manejo específico

Podés incorporar el siguiente ejemplo dentro de `test-arca.php`, reemplazando su contenido.

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ArcaException;
use Webso\Arca\Exceptions\CertificateException;
use Webso\Arca\Exceptions\AuthenticationException;
use Webso\Arca\Exceptions\ConnectionException;
use Webso\Arca\Exceptions\StorageException;

try {
    $config = require __DIR__ . '/config/arca.php';

    $arca = new Arca($config);

    $ticket = $arca->getAccessTicket('wsfe');

    echo 'Ticket obtenido correctamente.' . PHP_EOL;

} catch (CertificateException $exception) {
    echo 'Error de certificado: '
        . $exception->getMessage()
        . PHP_EOL;

    exit(1);

} catch (AuthenticationException $exception) {
    echo 'Error de autenticación: '
        . $exception->getMessage()
        . PHP_EOL;

    exit(1);

} catch (ConnectionException $exception) {
    echo 'Error de conexión: '
        . $exception->getMessage()
        . PHP_EOL;

    exit(1);

} catch (StorageException $exception) {
    echo 'Error de almacenamiento: '
        . $exception->getMessage()
        . PHP_EOL;

    exit(1);

} catch (ArcaException $exception) {
    echo 'Error de ARCA SDK: '
        . $exception->getMessage()
        . PHP_EOL;

    exit(1);
}
```

Ejecutá la prueba desde la raíz de tu aplicación:

```bash
php test-arca.php
```

Este ejemplo está destinado a diagnósticos desde la terminal.

En aplicaciones web, evitá mostrar mensajes internos de excepciones directamente a los usuarios.

## Códigos de autenticación

La clase `AuthenticationException` define los siguientes códigos internos:

| Código | Constante | Descripción |
| --- | --- | --- |
| 2001 | `INVALID_SERVICE` | Identificador de servicio inválido. |
| 2002 | `TRA_GENERATION_FAILED` | Error al generar la solicitud TRA. |
| 2003 | `CMS_SIGNING_FAILED` | Error al firmar la solicitud. |
| 2004 | `LOGIN_FAILED` | Error durante la autenticación. |
| 2005 | `INVALID_RESPONSE` | Respuesta de autenticación inválida. |
| 2006 | `INVALID_ACCESS_TICKET` | Ticket de acceso inválido. |
| 2007 | `EXPIRED_ACCESS_TICKET` | Ticket de acceso vencido. |
| 2008 | `SERVICE_NOT_AUTHORIZED` | Servicio web no autorizado. |
| 2009 | `ALREADY_AUTHENTICATED` | Ya existe una autenticación vigente. |

Estos códigos pertenecen a Webso ARCA SDK y no corresponden a códigos oficiales de ARCA.

## Problemas frecuentes

### Servicio no autorizado

Si WSAA informa que el servicio solicitado no está autorizado, verificá:

- Que el certificado corresponda al entorno configurado.
- Que el servicio haya sido autorizado para ese certificado.
- Que el identificador del servicio sea correcto.
- Que la CUIT representada disponga de las relaciones correspondientes.

### Ya existe una autenticación vigente

WSAA puede informar que ya existe una autenticación vigente para el servicio solicitado.

Esto puede ocurrir cuando:

- Se eliminó un ticket local que todavía era válido.
- Otra aplicación utiliza las mismas credenciales.
- Existen diferentes servidores solicitando tickets sin compartir el almacenamiento.
- Se solicita una nueva autenticación antes del vencimiento del ticket anterior.

Si la aplicación todavía dispone de un ticket válido, debe reutilizarlo.

Si perdió el ticket y WSAA rechaza una nueva autenticación, puede ser necesario esperar hasta que finalice su vigencia.

No realices solicitudes repetitivas de autenticación para intentar resolver este problema.

### Certificado vencido

Un certificado digital vencido debe reemplazarse por uno vigente.

La renovación del ticket de acceso no renueva el certificado digital.

Consultá la guía de [certificados digitales](/guia/certificados).

### Fecha y hora incorrectas

WSAA utiliza información temporal para validar las solicitudes de autenticación.

Una diferencia importante entre la hora del servidor y la hora de ARCA puede provocar errores.

Verificá que el sistema operativo mantenga su reloj sincronizado mediante NTP o un mecanismo equivalente.

Cambiar únicamente la zona horaria de PHP no corrige un reloj del sistema desincronizado.

### Error de conexión

Si no es posible establecer una conexión con WSAA, verificá:

- La conexión a Internet.
- La resolución DNS.
- La disponibilidad del servicio.
- Las reglas del firewall.
- El acceso HTTPS saliente por el puerto 443.
- La configuración de certificados de confianza del sistema operativo.

No deshabilites la validación TLS para solucionar errores de conexión.

### Error de almacenamiento

Verificá que el usuario que ejecuta PHP pueda crear, leer y escribir los archivos de tickets.

En Linux, el almacenamiento de tickets debe utilizar permisos restrictivos.

No utilices permisos `777`.

## Seguridad

Para proteger la autenticación de tu aplicación:

- Mantené los certificados fuera del directorio público.
- No compartas claves privadas.
- No expongas tokens ni firmas.
- No registres solicitudes SOAP completas.
- No almacenes tickets dentro de `vendor`.
- Separá los entornos de homologación y producción.
- Utilizá almacenamiento independiente por contribuyente representado.
- Mantené sincronizada la fecha y hora del servidor.
- Controlá el vencimiento de los certificados.
- No solicites tickets nuevos innecesariamente.

## Estado de validación

La autenticación de Webso ARCA SDK fue probada contra los servicios reales de homologación de ARCA.

Se verificaron correctamente:

- Generación de solicitudes TRA.
- Firma digital mediante OpenSSL.
- Comunicación SOAP con WSAA.
- Obtención de tickets para facturación electrónica.
- Obtención de tickets para constancia de inscripción.
- Almacenamiento local de tickets.
- Recuperación y reutilización de tickets vigentes.

Las pruebas de autenticación en producción, renovación efectiva después del vencimiento y concurrencia entre múltiples procesos todavía se encuentran pendientes de validación.

## Recursos oficiales

- [Portal de ARCA](https://www.arca.gob.ar/)
- [Servicios web de ARCA](https://www.arca.gob.ar/ws/)

## Siguiente paso

Continuá con la guía de [tickets de acceso](/autenticacion/tickets), donde conocerás los métodos disponibles para consultar la vigencia, las fechas y las propiedades de un ticket.
