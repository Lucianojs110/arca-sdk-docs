---
title: Estado del servicio
description: Comprobá la disponibilidad de los servidores de facturación electrónica de ARCA mediante Webso ARCA SDK.
---

# Estado del servicio

Webso ARCA SDK permite consultar el estado de los servidores de facturación electrónica mediante la operación `FEDummy` de WSFEv1.

Esta operación resulta útil para comprobar la conectividad con ARCA, realizar diagnósticos y construir sistemas de monitoreo dentro de una aplicación.

No requiere un ticket de acceso ni emite comprobantes electrónicos.

## Métodos disponibles

La clase `WsfeClient` proporciona dos métodos para consultar la disponibilidad del servicio.

| Método | Retorno | Descripción |
| --- | --- | --- |
| `dummy()` | `array` | Devuelve el estado de los servidores. |
| `isAvailable()` | `bool` | Indica si todos los servidores informan un estado correcto. |

Ambos métodos realizan una consulta al servicio web de facturación electrónica.

## Servidores consultados

La operación `FEDummy` devuelve información sobre tres componentes de la infraestructura de ARCA.

| Componente | Descripción |
| --- | --- |
| Servidor de aplicaciones | Procesamiento de solicitudes del servicio web. |
| Servidor de base de datos | Acceso a la información utilizada por el servicio. |
| Servidor de autenticación | Infraestructura de autenticación asociada al servicio. |

Webso ARCA SDK normaliza los nombres de estas propiedades para facilitar su utilización desde PHP.

## Consultar el estado de los servidores

Para consultar el estado de WSFEv1, utilizá:

```php
$status = $arca->wsfe()->dummy();
```

El resultado será un arreglo asociativo.

### Respuesta de ejemplo

```php
[
    'app_server' => 'OK',
    'db_server' => 'OK',
    'auth_server' => 'OK',
]
```

### Propiedades de la respuesta

| Propiedad | Campo original de WSFEv1 | Descripción |
| --- | --- | --- |
| `app_server` | `AppServer` | Estado del servidor de aplicaciones. |
| `db_server` | `DbServer` | Estado del servidor de base de datos. |
| `auth_server` | `AuthServer` | Estado del servidor de autenticación. |

Cuando los tres componentes informan el valor `OK`, la librería considera que el servicio está disponible.

::: info Alcance de la consulta
El resultado de `FEDummy` representa el estado informado por el servicio en el momento de la consulta.

No garantiza que una operación posterior de facturación sea exitosa.
:::

## Comprobar la disponibilidad

Si únicamente necesitás determinar si los servidores informan un estado correcto, podés utilizar el método `isAvailable()`.

```php
$available = $arca->wsfe()->isAvailable();
```

Ejemplo:

```php
if ($arca->wsfe()->isAvailable()) {
    echo 'El servicio de facturación está disponible.';
} else {
    echo 'Uno o más servidores presentan inconvenientes.';
}
```

Este método devuelve `true` cuando los tres servidores informan el estado `OK`.

Si alguno informa un estado diferente, devuelve `false`.

::: warning Errores de comunicación
Si no es posible realizar la consulta o interpretar la respuesta, el método puede lanzar una excepción.

No debe asumirse que todos los errores de comunicación serán representados mediante un valor `false`.
:::

## Diferencia entre dummy() e isAvailable()

Utilizá `dummy()` cuando necesites conocer el estado individual de cada servidor.

```php
$status = $arca->wsfe()->dummy();

echo $status['app_server'];
echo $status['db_server'];
echo $status['auth_server'];
```

Utilizá `isAvailable()` cuando únicamente necesites una comprobación general.

```php
$available = $arca->wsfe()->isAvailable();
```

Si necesitás mostrar los estados individuales y determinar la disponibilidad general, es recomendable realizar una única consulta mediante `dummy()`.

```php
$status = $arca->wsfe()->dummy();

$available =
    $status['app_server'] === 'OK'
    && $status['db_server'] === 'OK'
    && $status['auth_server'] === 'OK';
```

Esto evita realizar dos solicitudes consecutivas a ARCA para obtener la misma información.

## Ejemplo completo en PHP

Continuaremos utilizando la estructura definida en las guías anteriores.

```text
mi-aplicacion/
├── config/
│   └── arca.php
├── storage/
├── public/
├── vendor/
├── test-wsfe.php
└── composer.json
```

Utilizaremos el archivo `test-wsfe.php` creado en la introducción a facturación electrónica.

### Abrir el archivo

Desde el directorio raíz de tu aplicación:

```bash
code test-wsfe.php
```

### Contenido completo de test-wsfe.php

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ArcaException;
use Webso\Arca\Exceptions\ConnectionException;

try {
    $config = require __DIR__ . '/config/arca.php';

    $arca = new Arca($config);

    $wsfe = $arca->wsfe();

    echo 'Webso ARCA SDK' . PHP_EOL;
    echo 'Estado del servicio WSFEv1' . PHP_EOL;

    echo 'Entorno: '
        . $arca->environment()
        . PHP_EOL;

    echo PHP_EOL;

    $start = hrtime(true);

    $status = $wsfe->dummy();

    $elapsed = (hrtime(true) - $start) / 1_000_000;

    $available =
        $status['app_server'] === 'OK'
        && $status['db_server'] === 'OK'
        && $status['auth_server'] === 'OK';

    echo 'Servidor de aplicaciones: '
        . $status['app_server']
        . PHP_EOL;

    echo 'Servidor de base de datos: '
        . $status['db_server']
        . PHP_EOL;

    echo 'Servidor de autenticación: '
        . $status['auth_server']
        . PHP_EOL;

    echo PHP_EOL;

    echo 'Tiempo de respuesta: '
        . number_format($elapsed, 2, '.', '')
        . ' ms'
        . PHP_EOL;

    echo 'Estado general: '
        . ($available ? 'DISPONIBLE' : 'DEGRADADO')
        . PHP_EOL;

    echo 'Fecha de consulta: '
        . (new DateTimeImmutable())->format(DATE_ATOM)
        . PHP_EOL;

    exit($available ? 0 : 1);

} catch (ConnectionException $exception) {
    echo 'No fue posible comunicarse con ARCA.'
        . PHP_EOL;

    echo 'Detalle: '
        . $exception->getMessage()
        . PHP_EOL;

    echo 'Código: '
        . $exception->getCode()
        . PHP_EOL;

    exit(1);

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

### Ejecutar la consulta

Desde el directorio raíz de tu aplicación:

```bash
php test-wsfe.php
```

### Resultado esperado

```text
Webso ARCA SDK
Estado del servicio WSFEv1
Entorno: homologation

Servidor de aplicaciones: OK
Servidor de base de datos: OK
Servidor de autenticación: OK

Tiempo de respuesta: 428.35 ms
Estado general: DISPONIBLE
Fecha de consulta: 2026-01-01T10:30:00-03:00
```

El tiempo de respuesta y la fecha son valores ilustrativos.

Los resultados reales dependerán del estado de los servidores y de la conexión utilizada.

## Medir el tiempo de respuesta

El ejemplo anterior utiliza la función nativa `hrtime()` de PHP para medir el tiempo transcurrido durante la consulta.

```php
$start = hrtime(true);

$status = $arca->wsfe()->dummy();

$elapsed = (hrtime(true) - $start) / 1_000_000;
```

El resultado se expresa en milisegundos.

Esta medición puede incluir:

- Inicialización del cliente SOAP.
- Carga del WSDL, cuando corresponda.
- Resolución DNS.
- Establecimiento de la conexión HTTPS.
- Procesamiento de la solicitud.
- Recepción e interpretación de la respuesta.

Por lo tanto, representa el tiempo total observado por la aplicación y no exclusivamente el tiempo de procesamiento interno de ARCA.

La medición del tiempo de respuesta pertenece al ejemplo de integración y no es una propiedad devuelta por `dummy()`.

## Interpretar los resultados

La aplicación puede distinguir diferentes estados según el resultado de la consulta.

| Estado de la aplicación | Condición |
| --- | --- |
| Disponible | Los tres servidores informan `OK`. |
| Degradado | Al menos un servidor informa un estado diferente de `OK`. |
| Sin conexión | No fue posible completar la comunicación. |
| Error | La respuesta o configuración no pudo procesarse correctamente. |

Estas categorías son propuestas para facilitar el monitoreo de la aplicación.

No representan códigos oficiales adicionales de ARCA.

### Ejemplo de servicio degradado

```php
[
    'app_server' => 'OK',
    'db_server' => 'ERROR',
    'auth_server' => 'OK',
]
```

En este ejemplo ilustrativo, el servicio no sería considerado completamente disponible.

La aplicación podría mostrar una advertencia administrativa o gestionar temporalmente las operaciones pendientes.

## Consultar homologación y producción

La consulta de estado utiliza automáticamente el entorno configurado.

### Homologación

```php
'production' => false,
```

Servidor utilizado:

```text
https://wswhomo.afip.gov.ar/wsfev1/service.asmx
```

### Producción

```php
'production' => true,
```

Servidor utilizado:

```text
https://servicios1.afip.gov.ar/wsfev1/service.asmx
```

No es necesario proporcionar manualmente la dirección del servicio.

Webso ARCA SDK selecciona el endpoint correspondiente.

::: info Entornos independientes
El estado de homologación no representa necesariamente el estado de producción.

Cada entorno dispone de su propia infraestructura y puede presentar diferentes niveles de disponibilidad.
:::

La consulta de estado en producción no emite comprobantes ni genera operaciones fiscales.

## Consultar ambos entornos

Si configuraste archivos independientes siguiendo la guía de [homologación y producción](/guia/entornos), podés consultar ambos entornos desde una misma aplicación.

### Crear el archivo

Desde el directorio raíz de tu aplicación.

En Windows:

```powershell
New-Item test-estado-entornos.php -ItemType File
```

En Linux o macOS:

```bash
touch test-estado-entornos.php
```

Abrí el archivo:

```bash
code test-estado-entornos.php
```

### Ubicación

```text
mi-aplicacion/test-estado-entornos.php
```

### Contenido completo

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ConnectionException;

$environments = [
    'homologation' =>
        __DIR__ . '/config/arca-homologation.php',

    'production' =>
        __DIR__ . '/config/arca-production.php',
];

$failed = false;

foreach ($environments as $environment => $path) {
    echo str_repeat('-', 50) . PHP_EOL;

    echo 'Entorno: '
        . $environment
        . PHP_EOL;

    try {
        $config = require $path;

        $arca = new Arca($config);

        if ($arca->environment() !== $environment) {
            throw new RuntimeException(
                'El entorno configurado no coincide.'
            );
        }

        $status = $arca->wsfe()->dummy();

        $available =
            $status['app_server'] === 'OK'
            && $status['db_server'] === 'OK'
            && $status['auth_server'] === 'OK';

        echo 'Aplicaciones: '
            . $status['app_server']
            . PHP_EOL;

        echo 'Base de datos: '
            . $status['db_server']
            . PHP_EOL;

        echo 'Autenticación: '
            . $status['auth_server']
            . PHP_EOL;

        echo 'Estado: '
            . ($available ? 'DISPONIBLE' : 'DEGRADADO')
            . PHP_EOL;

        if (!$available) {
            $failed = true;
        }

    } catch (ConnectionException $exception) {
        echo 'Estado: SIN CONEXIÓN' . PHP_EOL;

        echo 'Código: '
            . $exception->getCode()
            . PHP_EOL;

        $failed = true;

    } catch (Throwable $exception) {
        echo 'Estado: ERROR' . PHP_EOL;

        echo 'Detalle: '
            . $exception->getMessage()
            . PHP_EOL;

        $failed = true;
    }

    echo PHP_EOL;
}

exit($failed ? 1 : 0);
```

### Ejecutar la consulta

```bash
php test-estado-entornos.php
```

Este ejemplo requiere que ambos archivos de configuración existan y contengan valores válidos.

No realiza solicitudes de autorización de comprobantes.

## Consultar el estado desde Laravel

Si utilizás Laravel y registraste Webso ARCA SDK en el contenedor de servicios, podés consultar el estado mediante:

```php
use Webso\Arca\Arca;

$arca = app(Arca::class);

$status = $arca->wsfe()->dummy();
```

También podés utilizar la inyección de dependencias para incorporar la librería en controladores, servicios o componentes de tu aplicación.

Consultá la guía de [integración con Laravel](/guia/laravel) para conocer la configuración inicial.

## Crear un endpoint de estado en Laravel

Una aplicación puede proporcionar un endpoint administrativo para consultar la disponibilidad de ARCA.

En la guía de Laravel creamos el controlador `ArcaStatusController`.

Ahora ampliaremos ese controlador para incorporar el estado general, el tiempo de respuesta y la fecha de consulta.

### Ubicación del archivo

```text
app/Http/Controllers/ArcaStatusController.php
```

Si todavía no existe, crealo mediante:

```bash
php artisan make:controller ArcaStatusController
```

Abrí el archivo:

```bash
code app/Http/Controllers/ArcaStatusController.php
```

### Contenido completo

```php
<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ArcaException;
use Webso\Arca\Exceptions\ConnectionException;

class ArcaStatusController extends Controller
{
    public function __invoke(Arca $arca): JsonResponse
    {
        $start = hrtime(true);

        try {
            $servers = $arca->wsfe()->dummy();

            $available =
                $servers['app_server'] === 'OK'
                && $servers['db_server'] === 'OK'
                && $servers['auth_server'] === 'OK';

            return response()->json([
                'success' => $available,

                'service' => 'wsfe',

                'environment' => $arca->environment(),

                'status' => $available
                    ? 'available'
                    : 'degraded',

                'servers' => $servers,

                'response_time_ms' => round(
                    (hrtime(true) - $start) / 1_000_000,
                    2
                ),

                'checked_at' => now()->toIso8601String(),

            ], $available ? 200 : 503);

        } catch (ConnectionException $exception) {
            return response()->json([
                'success' => false,

                'service' => 'wsfe',

                'environment' => $arca->environment(),

                'status' => 'unreachable',

                'message' =>
                    'No fue posible comunicarse con ARCA.',

                'checked_at' => now()->toIso8601String(),

            ], 503);

        } catch (ArcaException $exception) {
            return response()->json([
                'success' => false,

                'service' => 'wsfe',

                'environment' => $arca->environment(),

                'status' => 'error',

                'message' =>
                    'No fue posible consultar el servicio.',

                'checked_at' => now()->toIso8601String(),

            ], 500);
        }
    }
}
```

### Registrar la ruta

Abrí el archivo:

```bash
code routes/web.php
```

Verificá que exista la siguiente importación:

```php
use App\Http\Controllers\ArcaStatusController;
```

Y la ruta correspondiente:

```php
Route::get('/arca/status', ArcaStatusController::class)
    ->middleware(['auth', 'throttle:10,1'])
    ->name('arca.status');
```

Si ya registraste esta ruta durante la guía de Laravel, no es necesario agregarla nuevamente.

El ejemplo supone que la aplicación dispone de autenticación de usuarios.

Incorporá también los permisos administrativos que correspondan a tu sistema.

### Respuesta cuando el servicio está disponible

Código HTTP: `200`.

```json
{
    "success": true,
    "service": "wsfe",
    "environment": "homologation",
    "status": "available",
    "servers": {
        "app_server": "OK",
        "db_server": "OK",
        "auth_server": "OK"
    },
    "response_time_ms": 428.35,
    "checked_at": "2026-01-01T10:30:00-03:00"
}
```

### Respuesta cuando el servicio está degradado

Código HTTP: `503`.

```json
{
    "success": false,
    "service": "wsfe",
    "environment": "homologation",
    "status": "degraded",
    "servers": {
        "app_server": "OK",
        "db_server": "ERROR",
        "auth_server": "OK"
    },
    "response_time_ms": 612.80,
    "checked_at": "2026-01-01T10:30:00-03:00"
}
```

### Respuesta cuando no existe comunicación

Código HTTP: `503`.

```json
{
    "success": false,
    "service": "wsfe",
    "environment": "homologation",
    "status": "unreachable",
    "message": "No fue posible comunicarse con ARCA.",
    "checked_at": "2026-01-01T10:30:00-03:00"
}
```

Los estados, códigos HTTP y estructuras JSON anteriores pertenecen al ejemplo de aplicación Laravel.

No son respuestas originales de WSFEv1.

## Almacenar temporalmente el estado en caché

Si una aplicación muestra el estado de ARCA en diferentes pantallas administrativas, no es necesario realizar una solicitud nueva cada vez que un usuario accede a una pantalla.

Laravel permite conservar temporalmente el resultado mediante su sistema de caché.

Dentro de un servicio o controlador:

```php
use Illuminate\Support\Facades\Cache;
use Webso\Arca\Arca;

$arca = app(Arca::class);

$key = 'arca:wsfe:status:' . $arca->environment();

$status = Cache::remember(
    $key,
    60,
    function () use ($arca) {
        $servers = $arca->wsfe()->dummy();

        return [
            'servers' => $servers,

            'available' =>
                $servers['app_server'] === 'OK'
                && $servers['db_server'] === 'OK'
                && $servers['auth_server'] === 'OK',

            'checked_at' => now()->toIso8601String(),
        ];
    }
);
```

En este ejemplo, el resultado se conserva durante 60 segundos.

La aplicación debe mostrar la fecha de la última consulta para evitar presentar información almacenada como si fuera una comprobación en tiempo real.

El tiempo de almacenamiento puede adaptarse a las necesidades del sistema.

::: info Caché de estado
Esta caché es independiente del almacenamiento de tickets de acceso.

Webso ARCA SDK no incorpora automáticamente una caché para las respuestas de `dummy()`.
:::

## Monitoreo periódico

Las aplicaciones empresariales pueden implementar mecanismos propios de monitoreo para conocer la disponibilidad de ARCA.

Por ejemplo:

- Paneles administrativos.
- Comandos Artisan.
- Tareas programadas.
- Sistemas de monitoreo de infraestructura.
- Registro histórico de disponibilidad.
- Alertas ante interrupciones prolongadas.

Webso ARCA SDK no ejecuta consultas periódicas automáticamente.

La frecuencia de monitoreo debe ser definida por la aplicación.

Como punto de partida, puede evaluarse una consulta cada uno o cinco minutos, dependiendo de las necesidades operativas.

Estos intervalos son sugerencias de integración y no límites oficiales establecidos por ARCA.

Evitá realizar solicitudes innecesariamente frecuentes.

## ¿Es necesario consultar el estado antes de cada factura?

No.

La consulta mediante `dummy()` es una herramienta de diagnóstico y monitoreo.

No es un requisito previo obligatorio para solicitar la autorización de un comprobante.

Realizar una consulta adicional antes de cada factura incrementa la cantidad de solicitudes y el tiempo total de procesamiento.

Además, un resultado correcto de `dummy()` no garantiza que la autorización posterior sea exitosa.

La aplicación debe manejar correctamente el resultado de cada operación de facturación, independientemente del último estado conocido del servicio.

## ¿Qué sucede si ARCA no está disponible?

Si la aplicación detecta problemas de disponibilidad, puede implementar diferentes estrategias según sus necesidades comerciales.

Por ejemplo:

- Informar temporalmente al usuario.
- Conservar operaciones comerciales pendientes.
- Registrar los errores de comunicación.
- Programar nuevas comprobaciones.
- Procesar operaciones pendientes cuando se restablezca el servicio.

Estas estrategias pertenecen a la aplicación y deben respetar los requisitos fiscales aplicables.

No debe considerarse autorizado un comprobante que todavía no obtuvo una autorización válida.

## Disponibilidad y autenticación

El estado de los servidores y la autenticación de un contribuyente son cuestiones diferentes.

Una respuesta como:

```php
[
    'app_server' => 'OK',
    'db_server' => 'OK',
    'auth_server' => 'OK',
]
```

No garantiza que:

- El certificado digital esté vigente.
- La clave privada sea correcta.
- El servicio `wsfe` esté autorizado.
- La CUIT representada sea válida.
- El punto de venta esté habilitado.
- El ticket de acceso sea aceptado.
- Los datos de un comprobante sean fiscalmente correctos.

Para comprobar la autenticación, utilizá:

```php
$ticket = $arca->getAccessTicket('wsfe');
```

Para comprobar el acceso a una operación autenticada de WSFEv1, podés realizar una consulta de parámetros:

```php
$types = $arca->wsfe()->getVoucherTypes();
```

Cada operación verifica una parte diferente de la integración.

## Diferencia entre disponibilidad y resultado incierto

Un error durante una consulta de estado no genera una operación fiscal.

Sin embargo, un error de comunicación durante la autorización de un comprobante puede producir un resultado incierto.

| Operación | Consecuencia de un error de comunicación |
| --- | --- |
| `dummy()` | No se pudo consultar el estado. |
| `getVoucherTypes()` | No se pudieron obtener los parámetros. |
| `getLastVoucher()` | No se pudo consultar la numeración. |
| `createVoucher()` | La autorización podría haber sido procesada sin que la aplicación recibiera la respuesta. |

::: danger Autorizaciones inciertas
Si ocurre un error durante `createVoucher()`, no utilices únicamente el resultado de `dummy()` para determinar si el comprobante fue autorizado.

Debés consultar el comprobante correspondiente y conciliar la operación antes de realizar una nueva solicitud.
:::

## Manejo de excepciones

Durante una consulta de estado pueden producirse errores relacionados con:

- Carga del WSDL.
- Inicialización del cliente SOAP.
- Resolución DNS.
- Conexiones HTTPS.
- Validación TLS.
- Respuestas inesperadas.
- Errores informados por el servicio web.

La librería utiliza excepciones tipadas para informar estos problemas.

### ConnectionException

Representa problemas relacionados con la comunicación.

```php
use Webso\Arca\Exceptions\ConnectionException;

try {
    $status = $arca->wsfe()->dummy();

} catch (ConnectionException $exception) {
    echo 'Error de comunicación con ARCA.';
}
```

### WebServiceException

Representa errores del servicio web o problemas relacionados con la interpretación de determinadas respuestas.

```php
use Webso\Arca\Exceptions\WebServiceException;

try {
    $status = $arca->wsfe()->dummy();

} catch (WebServiceException $exception) {
    echo 'Error del servicio web.';

    echo $exception->getOperation();
}
```

### ArcaException

Permite capturar de manera general las excepciones propias de Webso ARCA SDK.

```php
use Webso\Arca\Exceptions\ArcaException;

try {
    $status = $arca->wsfe()->dummy();

} catch (ArcaException $exception) {
    echo 'No fue posible consultar el estado.';
}
```

Estos ejemplos pueden incorporarse dentro de los servicios o scripts de diagnóstico de tu aplicación.

## Problemas frecuentes

| Problema | Posible causa |
| --- | --- |
| No se puede cargar el WSDL | Problemas de conectividad, DNS o disponibilidad del servidor. |
| Error de certificado SSL | Problemas con los certificados de confianza del sistema. |
| Tiempo de respuesta elevado | Latencia de red, carga del servicio o inicialización SOAP. |
| Servidor de aplicaciones con estado diferente de OK | Problemas informados por la infraestructura del servicio. |
| Servidor de base de datos con estado diferente de OK | Problemas informados en el acceso a datos. |
| Servidor de autenticación con estado diferente de OK | Problemas informados por la infraestructura de autenticación. |
| Homologación disponible y producción no disponible | Diferencias de disponibilidad entre entornos. |
| FEDummy correcto pero facturación rechazada | Problemas fiscales, de autenticación o de datos del comprobante. |

## Diagnóstico de conectividad

Si no es posible consultar el servicio, verificá:

1. Que PHP tenga habilitada la extensión SOAP.
2. Que el servidor tenga conexión a Internet.
3. Que pueda resolver los dominios de ARCA.
4. Que permita conexiones HTTPS salientes.
5. Que la fecha y hora del sistema sean correctas.
6. Que los certificados de confianza estén actualizados.
7. Que el entorno configurado sea el correcto.

Para verificar las extensiones disponibles:

```bash
php -m
```

Para consultar la configuración de PHP:

```bash
php --ini
```

La librería requiere una configuración segura de las conexiones HTTPS.

::: danger Seguridad TLS
No deshabilites la validación de certificados SSL ni la verificación del servidor remoto para solucionar problemas de conectividad.
:::

## Buenas prácticas

- Utilizá `dummy()` para diagnósticos detallados.
- Utilizá `isAvailable()` para comprobaciones generales.
- Evitá realizar ambas consultas consecutivamente si una sola es suficiente.
- No consultes el estado antes de cada comprobante sin una necesidad específica.
- Mantené separados los estados de homologación y producción.
- Registrá la fecha de cada comprobación.
- Utilizá caché cuando corresponda.
- Protegé los endpoints administrativos.
- No expongas detalles internos de las excepciones.
- No confundas disponibilidad con autorización fiscal.
- No utilices el estado general para resolver autorizaciones inciertas.
- Mantené habilitada la validación TLS.

## Estado de validación

La consulta de disponibilidad de WSFEv1 forma parte de las funcionalidades utilizadas durante las pruebas de homologación de Webso ARCA SDK.

La implementación permite:

- Ejecutar la operación `FEDummy`.
- Interpretar el estado de los tres servidores.
- Normalizar las propiedades de la respuesta.
- Comprobar la disponibilidad general.
- Informar errores mediante excepciones.

Las pruebas específicas de interrupciones del servicio, respuestas degradadas, monitoreo prolongado y conectividad en producción todavía se encuentran pendientes de validación integral.

Los ejemplos de monitoreo y caché de Laravel son propuestas de integración que deben probarse dentro de la aplicación que los utilice.

## Siguiente paso

Continuá con la guía de [parámetros fiscales](/facturacion/parametros).

Allí conocerás cómo consultar los tipos de comprobantes, documentos, alícuotas de IVA, monedas, tributos y condiciones fiscales del receptor directamente desde ARCA.
