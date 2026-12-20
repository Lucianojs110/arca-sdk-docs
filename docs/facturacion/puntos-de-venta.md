---
title: Puntos de venta
description: Consultá y administrá la selección de puntos de venta para facturación electrónica mediante Webso ARCA SDK.
---

# Puntos de venta

Los puntos de venta permiten identificar los diferentes establecimientos, sistemas o modalidades mediante los cuales un contribuyente emite comprobantes fiscales.

Cada comprobante electrónico se encuentra asociado a un punto de venta, un tipo de comprobante y un número.

Webso ARCA SDK permite consultar los puntos de venta informados por ARCA mediante el servicio WSFEv1.

## Métodos disponibles

| Método | Operación WSFEv1 | Retorno |
| --- | --- | --- |
| `getPointsOfSale()` | `FEParamGetPtosVenta` | `array` |

Este método requiere autenticación mediante WSAA.

La librería administra automáticamente el ticket correspondiente al servicio `wsfe`.

## ¿Qué es un punto de venta?

Un punto de venta es un identificador numérico asociado a una modalidad de emisión de comprobantes de un contribuyente.

Una empresa puede disponer de diferentes puntos de venta para organizar sus operaciones comerciales.

Por ejemplo:

| Punto de venta | Utilización |
| --- | --- |
| 00001 | Local comercial principal |
| 00002 | Sucursal |
| 00003 | Tienda online |
| 00004 | Sistema de gestión empresarial |

Esta distribución es ilustrativa.

Cada contribuyente debe habilitar sus puntos de venta de acuerdo con las modalidades de facturación correspondientes.

## Identificación de un comprobante

Un comprobante electrónico se identifica dentro del contribuyente emisor mediante tres valores principales:

- Punto de venta.
- Tipo de comprobante.
- Número de comprobante.

Por ejemplo:

```text
Factura C

Punto de venta: 00003
Número:         00000125

00003-00000125
```

Dentro de WSFEv1, estos valores se representan mediante:

```php
[
    'PtoVta' => 3,
    'CbteTipo' => 11,
    'CbteDesde' => 125,
    'CbteHasta' => 125,
]
```

El punto de venta se envía como un número entero.

Los ceros iniciales se utilizan únicamente para representar visualmente el número del comprobante.

## Requisitos previos

Para consultar los puntos de venta necesitás:

- Webso ARCA SDK instalado.
- Una configuración válida.
- Un certificado digital vigente.
- La clave privada correspondiente.
- Autorización para utilizar el servicio `wsfe`.
- Conectividad con ARCA.

Si todavía no completaste la configuración inicial, consultá:

- [Instalación](/guia/instalacion)
- [Configuración](/guia/configuracion)
- [Certificados digitales](/guia/certificados)
- [Autenticación mediante WSAA](/autenticacion/wsaa)

## Habilitar un punto de venta en ARCA

La habilitación de puntos de venta se realiza mediante los servicios administrativos de ARCA.

Webso ARCA SDK no crea, modifica ni elimina puntos de venta.

### Procedimiento general

1. Ingresá al portal de ARCA con clave fiscal.
2. Seleccioná el contribuyente correspondiente.
3. Accedé al servicio de administración de puntos de venta y domicilios.
4. Consultá los puntos de venta existentes.
5. Creá un nuevo punto de venta cuando corresponda.
6. Seleccioná la modalidad de facturación electrónica mediante Web Services correspondiente a tu condición fiscal.
7. Asociá el domicilio requerido.
8. Confirmá la operación.

Los nombres de las opciones y los pasos disponibles pueden variar según el contribuyente y las actualizaciones del portal.

::: warning Modalidad de emisión
Un punto de venta habilitado para emitir comprobantes mediante otra modalidad no necesariamente puede utilizarse mediante WSFEv1.

Verificá que el punto de venta esté habilitado para el sistema de facturación electrónica mediante Web Services correspondiente.
:::

## Consultar puntos de venta

Para obtener los puntos de venta informados por ARCA:

```php
$points = $arca->wsfe()->getPointsOfSale();
```

También podés acceder mediante el componente de parámetros fiscales:

```php
$points = $arca->wsfe()
    ->parameters()
    ->getPointsOfSale();
```

Ambas formas utilizan la misma implementación interna.

## Operación utilizada

La librería utiliza la operación:

```text
FEParamGetPtosVenta
```

El proceso de consulta es el siguiente:

```text
Aplicación
    |
    v
getPointsOfSale()
    |
    v
Ticket de acceso para wsfe
    |
    v
FEParamGetPtosVenta
    |
    v
Respuesta de ARCA
    |
    v
Arreglo PHP
```

La aplicación no necesita proporcionar manualmente el token ni la firma de autenticación.

## Formato de la respuesta

La respuesta se devuelve como un arreglo de registros.

### Ejemplo ilustrativo

```php
[
    [
        'Nro' => 1,
        'EmisionTipo' => 'CAE',
        'Bloqueado' => 'N',
        'FchBaja' => 'NULL',
    ],
    [
        'Nro' => 2,
        'EmisionTipo' => 'CAE',
        'Bloqueado' => 'N',
        'FchBaja' => 'NULL',
    ],
]
```

Los valores reales dependen de la información devuelta por ARCA.

### Propiedades habituales

| Propiedad | Descripción |
| --- | --- |
| `Nro` | Número del punto de venta. |
| `EmisionTipo` | Modalidad de emisión informada por ARCA. |
| `Bloqueado` | Indicador de bloqueo. |
| `FchBaja` | Fecha de baja, cuando corresponde. |

La librería conserva los nombres originales de los campos del servicio web.

## Número del punto de venta

La propiedad `Nro` identifica el punto de venta.

```php
$number = $point['Nro'];
```

Para utilizarlo como número entero:

```php
$number = (int) $point['Nro'];
```

Para mostrarlo con cinco posiciones:

```php
$formatted = str_pad(
    (string) $number,
    5,
    '0',
    STR_PAD_LEFT
);
```

Ejemplo:

```text
1  -> 00001
12 -> 00012
```

El formato visual no modifica el identificador utilizado por WSFEv1.

## Modalidad de emisión

La propiedad `EmisionTipo` informa la modalidad de emisión asociada al punto de venta.

```php
$emissionType = $point['EmisionTipo'];
```

La implementación actual de Webso ARCA SDK solicita autorizaciones mediante CAE.

No incorpora autorización mediante CAEA.

La aplicación debe verificar que la modalidad del punto de venta sea compatible con la operación que desea realizar.

## Puntos de venta bloqueados

La propiedad `Bloqueado` permite identificar el estado de bloqueo informado por ARCA.

Por ejemplo:

```php
$blocked = strtoupper(
    trim((string) ($point['Bloqueado'] ?? ''))
) === 'S';
```

Un punto de venta informado como bloqueado no debe ofrecerse como una opción normal de emisión dentro de la aplicación.

::: info Validación
La ausencia de bloqueo no garantiza por sí sola que una solicitud de autorización será aceptada.

ARCA realiza las validaciones correspondientes durante cada operación.
:::

## Fecha de baja

La propiedad `FchBaja` puede informar la fecha de baja del punto de venta.

Cuando existe una fecha de baja, la aplicación debe considerarla al determinar si el punto de venta puede utilizarse.

La representación de un valor sin fecha puede variar según la respuesta SOAP.

Por ejemplo:

```php
$date = $point['FchBaja'] ?? null;
```

No debe asumirse que todas las respuestas utilizan exactamente la misma representación de un valor nulo.

## Respuesta sin puntos de venta

En determinadas situaciones, ARCA puede informar que no existen registros disponibles.

La implementación actual contempla el código de error `602` para esta consulta y puede devolver un arreglo vacío.

```php
$points = $arca->wsfe()->getPointsOfSale();

if ($points === []) {
    echo 'No se encontraron puntos de venta.';
}
```

Un arreglo vacío no implica necesariamente que exista un problema de autenticación.

Puede estar relacionado con:

- La información disponible en el entorno consultado.
- La configuración del contribuyente.
- La modalidad de emisión.
- La ausencia de registros informados por el servicio.

Otros errores pueden generar excepciones.

::: warning Homologación
Durante las pruebas de Webso ARCA SDK se observaron respuestas sin puntos de venta en homologación, aunque fue posible autorizar comprobantes utilizando un punto de venta de prueba.

Por lo tanto, un catálogo vacío en homologación no demuestra necesariamente que sea imposible realizar pruebas de facturación.
:::

## Ejemplo completo en PHP

Crearemos un script para consultar y mostrar los puntos de venta disponibles.

### Estructura del proyecto

```text
mi-aplicacion/
├── config/
│   └── arca.php
├── storage/
├── public/
├── vendor/
├── test-puntos-venta.php
└── composer.json
```

### Crear el archivo

Desde el directorio raíz de tu aplicación.

En Windows:

```powershell
New-Item test-puntos-venta.php -ItemType File
```

En Linux o macOS:

```bash
touch test-puntos-venta.php
```

Abrí el archivo:

```bash
code test-puntos-venta.php
```

### Contenido completo de test-puntos-venta.php

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ArcaException;
use Webso\Arca\Exceptions\WebServiceException;

try {
    $config = require __DIR__ . '/config/arca.php';

    $arca = new Arca($config);

    echo 'Webso ARCA SDK' . PHP_EOL;
    echo 'Consulta de puntos de venta' . PHP_EOL;

    echo 'CUIT: '
        . $arca->cuit()
        . PHP_EOL;

    echo 'Entorno: '
        . $arca->environment()
        . PHP_EOL;

    echo PHP_EOL;

    $points = $arca->wsfe()->getPointsOfSale();

    if ($points === []) {
        echo 'ARCA no informó puntos de venta.'
            . PHP_EOL;

        exit(0);
    }

    foreach ($points as $point) {
        $number = str_pad(
            (string) $point['Nro'],
            5,
            '0',
            STR_PAD_LEFT
        );

        $emissionType = $point['EmisionTipo']
            ?? 'No informado';

        $blocked = match (
            strtoupper(
                trim((string) ($point['Bloqueado'] ?? ''))
            )
        ) {
            'S' => 'SI',
            'N' => 'NO',
            default => 'No informado',
        };

        $rawDate = trim(
            (string) ($point['FchBaja'] ?? '')
        );

        $date = match (strtoupper($rawDate)) {
            '', 'NULL' => 'Sin fecha informada',
            default => $rawDate,
        };

        echo str_repeat('-', 45) . PHP_EOL;

        echo 'Punto de venta: '
            . $number
            . PHP_EOL;

        echo 'Modalidad de emisión: '
            . $emissionType
            . PHP_EOL;

        echo 'Bloqueado: '
            . $blocked
            . PHP_EOL;

        echo 'Fecha de baja: '
            . $date
            . PHP_EOL;
    }

    echo str_repeat('-', 45) . PHP_EOL;

    echo 'Total de puntos de venta: '
        . count($points)
        . PHP_EOL;

    exit(0);

} catch (WebServiceException $exception) {
    echo 'Error del servicio web: '
        . $exception->getMessage()
        . PHP_EOL;

    echo 'Operación: '
        . $exception->getOperation()
        . PHP_EOL;

    if ($exception->getErrors() !== []) {
        print_r($exception->getErrors());
    }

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
    echo 'Error: '
        . $exception->getMessage()
        . PHP_EOL;

    exit(1);
}
```

### Ejecutar la consulta

Desde el directorio raíz de tu aplicación:

```bash
php test-puntos-venta.php
```

### Resultado ilustrativo

```text
Webso ARCA SDK
Consulta de puntos de venta
CUIT: [CUIT configurada]
Entorno: homologation

---------------------------------------------
Punto de venta: 00001
Modalidad de emisión: CAE
Bloqueado: NO
Fecha de baja: Sin fecha informada
---------------------------------------------
Punto de venta: 00002
Modalidad de emisión: CAE
Bloqueado: NO
Fecha de baja: Sin fecha informada
---------------------------------------------
Total de puntos de venta: 2
```

Los registros dependerán de la respuesta real de ARCA.

Esta consulta no emite comprobantes electrónicos.

## Obtener la respuesta original

Para inspeccionar todos los campos devueltos por la librería:

```php
$points = $arca->wsfe()->getPointsOfSale();

print_r($points);
```

También podés representar el resultado en formato JSON:

```php
echo json_encode(
    $points,
    JSON_PRETTY_PRINT
    | JSON_UNESCAPED_UNICODE
    | JSON_THROW_ON_ERROR
);
```

Esto puede resultar útil durante el desarrollo de una integración.

## Buscar un punto de venta específico

La librería devuelve el catálogo informado por ARCA.

La aplicación puede buscar un punto de venta dentro de ese catálogo.

```php
$points = $arca->wsfe()->getPointsOfSale();

$number = 3;

$selectedPoint = null;

foreach ($points as $point) {
    if ((int) $point['Nro'] === $number) {
        $selectedPoint = $point;

        break;
    }
}
```

Para comprobar el resultado:

```php
if ($selectedPoint === null) {
    echo 'El punto de venta no aparece en el catálogo.';
} else {
    print_r($selectedPoint);
}
```

Este procedimiento realiza una búsqueda local sobre la respuesta obtenida.

No ejecuta una operación SOAP adicional.

::: info Alcance
La ausencia de un punto de venta dentro del catálogo debe interpretarse considerando el entorno y la respuesta de ARCA.

Esta búsqueda no constituye una comprobación definitiva de autorización fiscal.
:::

## Filtrar puntos de venta para emisión mediante CAE

Una aplicación puede filtrar los registros antes de mostrarlos dentro de un formulario de facturación.

El siguiente ejemplo selecciona puntos de venta que:

- Poseen un número positivo.
- Informan modalidad CAE.
- Informan explícitamente que no están bloqueados.
- No presentan una fecha de baja efectiva.

```php
$points = $arca->wsfe()->getPointsOfSale();

$today = (new DateTimeImmutable(
    'now',
    new DateTimeZone(
        'America/Argentina/Buenos_Aires'
    )
))->format('Ymd');

$availablePoints = array_values(
    array_filter(
        $points,
        static function (array $point) use ($today): bool {
            $number = (int) ($point['Nro'] ?? 0);

            $emissionType = strtoupper(
                trim(
                    (string) ($point['EmisionTipo'] ?? '')
                )
            );

            $blocked = strtoupper(
                trim(
                    (string) ($point['Bloqueado'] ?? '')
                )
            );

            $date = strtoupper(
                trim(
                    (string) ($point['FchBaja'] ?? '')
                )
            );

            if ($number <= 0) {
                return false;
            }

            if ($emissionType !== 'CAE') {
                return false;
            }

            if ($blocked !== 'N') {
                return false;
            }

            if ($date === '' || $date === 'NULL') {
                return true;
            }

            if (!preg_match('/^\d{8}$/D', $date)) {
                return false;
            }

            $year = (int) substr($date, 0, 4);
            $month = (int) substr($date, 4, 2);
            $day = (int) substr($date, 6, 2);

            if (!checkdate($month, $day, $year)) {
                return false;
            }

            return strcmp($date, $today) > 0;
        }
    )
);
```

El resultado contiene únicamente los registros que cumplen las condiciones definidas en este ejemplo.

::: warning Política de selección
Este filtrado es una política conservadora propuesta para la aplicación.

No forma parte de Webso ARCA SDK y no reemplaza las validaciones realizadas por ARCA.

Si el servicio devuelve otros formatos de fecha o modalidades de emisión, la aplicación debe revisar cómo interpretarlos.
:::

## Generar opciones para un formulario

Los puntos de venta pueden utilizarse para construir campos de selección dentro de una aplicación.

Partiendo del arreglo `$availablePoints` obtenido en el ejemplo anterior:

```php
$options = [];

foreach ($availablePoints as $point) {
    $number = (int) $point['Nro'];

    $options[] = [
        'value' => $number,

        'label' => 'Punto de venta '
            . str_pad(
                (string) $number,
                5,
                '0',
                STR_PAD_LEFT
            ),
    ];
}
```

### Resultado ilustrativo

```json
[
    {
        "value": 1,
        "label": "Punto de venta 00001"
    },
    {
        "value": 2,
        "label": "Punto de venta 00002"
    }
]
```

La aplicación puede utilizar esta estructura para generar un campo HTML, un componente Livewire o cualquier otra interfaz.

## Configurar un punto de venta predeterminado

Si una aplicación utiliza un único punto de venta, puede conservar su número dentro de una configuración propia.

Esta configuración pertenece a la aplicación comercial y no a Webso ARCA SDK.

### Crear el archivo de configuración

Desde el directorio raíz de tu aplicación PHP.

En Windows:

```powershell
New-Item config/facturacion.php -ItemType File
```

En Linux o macOS:

```bash
touch config/facturacion.php
```

Abrí el archivo:

```bash
code config/facturacion.php
```

### Contenido completo de config/facturacion.php

```php
<?php

declare(strict_types=1);

return [
    'point_of_sale' => 1,
];
```

Reemplazá el número `1` por el punto de venta correspondiente a tu aplicación.

### Estructura resultante

```text
mi-aplicacion/
├── config/
│   ├── arca.php
│   └── facturacion.php
├── storage/
├── public/
├── vendor/
└── composer.json
```

El archivo `arca.php` conserva la configuración de conexión con ARCA.

El archivo `facturacion.php` contiene decisiones comerciales de la aplicación.

### Utilizar la configuración

Dentro de un script ubicado en el directorio raíz:

```php
$billingConfig = require __DIR__
    . '/config/facturacion.php';

$pointOfSale = (int) $billingConfig['point_of_sale'];
```

Para consultar el último número autorizado:

```php
$lastNumber = $arca->wsfe()->getLastVoucher(
    $pointOfSale,
    11
);
```

En este ejemplo, el código `11` corresponde a una factura C.

::: info Separación de responsabilidades
Webso ARCA SDK no carga automáticamente el archivo `config/facturacion.php`.

La aplicación debe leer su propia configuración y proporcionar el punto de venta a las operaciones correspondientes.
:::

## Utilizar un punto de venta al emitir comprobantes

El punto de venta se informa mediante el campo `PtoVta`.

```php
$data = [
    'PtoVta' => $pointOfSale,
    'CbteTipo' => 11,
];
```

Antes de solicitar la autorización, la aplicación debe determinar el número correspondiente.

```php
$voucherNumber = $arca->wsfe()
    ->getNextVoucherNumber(
        $pointOfSale,
        11
    );
```

Posteriormente:

```php
$data = [
    'PtoVta' => $pointOfSale,

    'CbteTipo' => 11,

    'CbteDesde' => $voucherNumber,

    'CbteHasta' => $voucherNumber,
];
```

Estos arreglos contienen únicamente los campos relacionados con el punto de venta y la numeración.

Para autorizar un comprobante es necesario completar los demás datos fiscales requeridos.

::: warning Numeración
El método `getNextVoucherNumber()` no reserva el número ante ARCA.

La aplicación debe controlar la concurrencia cuando diferentes procesos puedan emitir comprobantes simultáneamente.
:::

## Numeración independiente por punto de venta

Cada punto de venta mantiene su propia numeración según el tipo de comprobante.

Por ejemplo:

| Punto de venta | Tipo | Último autorizado | Siguiente |
| --- | --- | --- | --- |
| 00001 | Factura A | 150 | 151 |
| 00001 | Factura B | 320 | 321 |
| 00001 | Nota de crédito A | 12 | 13 |
| 00002 | Factura A | 45 | 46 |
| 00002 | Factura B | 80 | 81 |

Los números de la tabla son ilustrativos.

La aplicación debe consultar la numeración utilizando la combinación correcta de punto de venta y tipo de comprobante.

```php
$lastInvoiceA = $arca->wsfe()
    ->getLastVoucher(1, 1);

$lastInvoiceB = $arca->wsfe()
    ->getLastVoucher(1, 6);

$lastCreditNoteA = $arca->wsfe()
    ->getLastVoucher(1, 3);
```

Consultá la guía de [numeración de comprobantes](/facturacion/numeracion).

## Formatear el número de comprobante

Una aplicación puede representar visualmente el número de comprobante utilizando el formato habitual de cinco posiciones para el punto de venta y ocho para el número.

```php
$pointOfSale = 3;

$voucherNumber = 125;

$formatted = sprintf(
    '%05d-%08d',
    $pointOfSale,
    $voucherNumber
);

echo $formatted;
```

Resultado:

```text
00003-00000125
```

Este formato puede utilizarse en:

- Documentos PDF.
- Listados de comprobantes.
- Reportes comerciales.
- Cuentas corrientes.
- Interfaces administrativas.
- Comunicaciones con clientes.

Para realizar operaciones mediante WSFEv1, conservá ambos valores por separado.

## Múltiples puntos de venta

Webso ARCA SDK permite utilizar diferentes puntos de venta con una misma instancia de `Arca`, siempre que correspondan al contribuyente representado y al entorno configurado.

```php
$wsfe = $arca->wsfe();

$mainStore = $wsfe->getLastVoucher(
    1,
    11
);

$branchStore = $wsfe->getLastVoucher(
    2,
    11
);

$onlineStore = $wsfe->getLastVoucher(
    3,
    11
);
```

No es necesario crear una instancia diferente de `Arca` para cada punto de venta del mismo contribuyente.

Tampoco es necesario generar un ticket de acceso independiente para cada punto de venta.

Los tickets se administran según el servicio y las credenciales correspondientes, no según el punto de venta.

## Puntos de venta y sucursales

Una aplicación empresarial puede asociar sus sucursales comerciales con diferentes puntos de venta.

Por ejemplo:

```text
Empresa
├── Casa central
│   └── Punto de venta 00001
├── Sucursal norte
│   └── Punto de venta 00002
└── Tienda online
    └── Punto de venta 00003
```

Esta asociación debe administrarse dentro de la aplicación.

Webso ARCA SDK no incluye modelos de sucursales, establecimientos ni cajas registradoras.

## Puntos de venta y cajas registradoras

Una aplicación puede disponer de múltiples cajas registradoras.

No necesariamente debe existir un punto de venta independiente para cada caja.

Por ejemplo:

```text
Sucursal principal
├── Caja 1
├── Caja 2
└── Caja 3
        |
        v
Punto de venta 00001
```

Si las cajas comparten un punto de venta y un tipo de comprobante, también comparten la secuencia de numeración correspondiente.

::: danger Emisión simultánea
Dos cajas no deben obtener el mismo siguiente número y solicitar autorizaciones independientes sin coordinación.

La aplicación debe implementar mecanismos de exclusión y conciliación para proteger la numeración compartida.
:::

## Homologación y producción

Los puntos de venta deben considerarse dentro del entorno correspondiente.

| Entorno | Utilización |
| --- | --- |
| Homologación | Desarrollo y pruebas sin validez fiscal. |
| Producción | Emisión de comprobantes fiscales reales. |

Un punto de venta utilizado correctamente en homologación no necesariamente está habilitado en producción.

La aplicación debe conservar configuraciones independientes cuando corresponda.

### Ejemplo de configuración comercial

```php
<?php

declare(strict_types=1);

return [
    'homologation' => [
        'point_of_sale' => 1,
    ],

    'production' => [
        'point_of_sale' => null,
    ],
];
```

El valor `null` evita definir accidentalmente un punto de venta de producción antes de completar su configuración.

### Seleccionar según el entorno

```php
$billingConfig = require __DIR__
    . '/config/facturacion.php';

$environment = $arca->environment();

$pointOfSale = $billingConfig[$environment]
    ['point_of_sale'] ?? null;

if (
    !is_int($pointOfSale)
    || $pointOfSale <= 0
) {
    throw new RuntimeException(
        'No existe un punto de venta configurado.'
    );
}
```

Este ejemplo utiliza la configuración comercial alternativa con ambos entornos.

Si adoptás esta estructura, reemplazá el contenido anterior de `config/facturacion.php`.

## Consultar puntos de venta desde Laravel

Si registraste Webso ARCA SDK en el contenedor de servicios:

```php
use Webso\Arca\Arca;

$arca = app(Arca::class);

$points = $arca->wsfe()->getPointsOfSale();
```

También podés utilizar la inyección de dependencias:

```php
use Webso\Arca\Arca;

public function index(Arca $arca)
{
    return response()->json(
        $arca->wsfe()->getPointsOfSale()
    );
}
```

Este método puede incorporarse dentro de un controlador de tu aplicación.

Consultá la guía de [integración con Laravel](/guia/laravel).

## Configurar un punto de venta en Laravel

Para aplicaciones que utilizan un único punto de venta, puede definirse una variable de entorno propia.

### Archivo .env

```dotenv
BILLING_POINT_OF_SALE=1
```

Esta variable pertenece a la aplicación Laravel.

Webso ARCA SDK no la interpreta automáticamente.

### Crear el archivo de configuración

Desde el directorio raíz del proyecto Laravel:

```powershell
New-Item config/facturacion.php -ItemType File
```

Abrí el archivo:

```bash
code config/facturacion.php
```

### Contenido completo

```php
<?php

return [
    'point_of_sale' => env(
        'BILLING_POINT_OF_SALE'
    ),
];
```

### Utilizar la configuración

```php
$pointOfSale = filter_var(
    config('facturacion.point_of_sale'),
    FILTER_VALIDATE_INT,
    [
        'options' => [
            'min_range' => 1,
            'max_range' => 99999,
        ],
    ]
);

if ($pointOfSale === false) {
    throw new RuntimeException(
        'El punto de venta configurado no es válido.'
    );
}
```

Posteriormente:

```php
$lastNumber = $arca->wsfe()->getLastVoucher(
    $pointOfSale,
    11
);
```

### Actualizar la configuración

Si modificaste el archivo `.env` o la configuración de Laravel:

```bash
php artisan config:clear
```

En producción, cuando corresponda:

```bash
php artisan config:cache
```

Si existen procesos de cola persistentes que utilizan esta configuración, también puede ser necesario reiniciarlos:

```bash
php artisan queue:restart
```

## Almacenar puntos de venta en una base de datos

En aplicaciones con múltiples sucursales, empresas o cajas, puede resultar conveniente administrar los puntos de venta mediante una base de datos.

Una estructura conceptual podría contener:

| Campo | Descripción |
| --- | --- |
| `id` | Identificador interno. |
| `company_id` | Empresa asociada. |
| `branch_id` | Sucursal asociada, cuando corresponde. |
| `number` | Número del punto de venta. |
| `name` | Nombre comercial interno. |
| `environment` | Homologación o producción. |
| `emission_type` | Modalidad de emisión informada. |
| `is_blocked` | Estado de bloqueo conocido. |
| `is_active` | Habilitación interna de la aplicación. |
| `last_synced_at` | Fecha de última sincronización. |

Esta estructura es una propuesta de integración.

No constituye una migración requerida por Webso ARCA SDK.

### Restricción de unicidad

Si cada empresa representa una única CUIT, una restricción posible sería:

```text
UNIQUE(company_id, environment, number)
```

Si una empresa puede administrar múltiples CUIT, la restricción debe incluir también la identidad fiscal del emisor.

La estructura debe adaptarse al modelo comercial de cada aplicación.

## Sincronizar puntos de venta

Una aplicación puede implementar un proceso de sincronización utilizando:

```php
$points = $arca->wsfe()->getPointsOfSale();
```

El proceso puede encargarse de:

1. Consultar los puntos de venta informados.
2. Identificar los registros existentes.
3. Actualizar la información fiscal disponible.
4. Registrar nuevos puntos de venta.
5. Actualizar los indicadores de bloqueo.
6. Conservar la fecha de sincronización.

::: warning Respuestas vacías
No elimines automáticamente todos los puntos de venta almacenados cuando ARCA devuelve un arreglo vacío.

Primero verificá el entorno, el contribuyente y el significado de la respuesta.

Una ausencia temporal de registros no debe provocar la pérdida de configuraciones comerciales ni del historial de comprobantes.
:::

## Aplicaciones con múltiples contribuyentes

Cada instancia de `Arca` representa una configuración fiscal determinada.

Si una aplicación administra diferentes contribuyentes, debe utilizar la configuración correspondiente a cada uno.

```php
$arcaCompanyA = new \Webso\Arca\Arca(
    $configCompanyA
);

$arcaCompanyB = new \Webso\Arca\Arca(
    $configCompanyB
);

$pointsCompanyA = $arcaCompanyA
    ->wsfe()
    ->getPointsOfSale();

$pointsCompanyB = $arcaCompanyB
    ->wsfe()
    ->getPointsOfSale();
```

Las variables `$configCompanyA` y `$configCompanyB` deben contener configuraciones válidas e independientes.

Cada contribuyente puede utilizar puntos de venta con los mismos números sin que exista una relación entre ellos.

Por ejemplo:

```text
Contribuyente A
└── Punto de venta 00001

Contribuyente B
└── Punto de venta 00001
```

La aplicación debe mantener separados los comprobantes, configuraciones y procesos de numeración de cada identidad fiscal.

## Cambiar el punto de venta de una aplicación

Si una empresa decide utilizar un nuevo punto de venta, la aplicación debe:

- Verificar su habilitación en ARCA.
- Comprobar la modalidad de emisión.
- Actualizar la configuración comercial.
- Consultar la numeración correspondiente.
- Conservar los comprobantes emitidos anteriormente.
- Mantener la asociación original de cada comprobante.

::: danger Comprobantes históricos
No modifiques el punto de venta de comprobantes previamente autorizados.

El punto de venta forma parte de su identificación fiscal.
:::

## Manejo de errores

La consulta de puntos de venta puede generar excepciones relacionadas con:

- Certificados digitales.
- Autenticación.
- Comunicación SOAP.
- Respuestas inesperadas.
- Errores informados por ARCA.
- Almacenamiento de tickets.

### WebServiceException

```php
use Webso\Arca\Exceptions\WebServiceException;

try {
    $points = $arca->wsfe()->getPointsOfSale();

} catch (WebServiceException $exception) {
    echo 'Operación: '
        . $exception->getOperation()
        . PHP_EOL;

    print_r($exception->getErrors());
}
```

### ConnectionException

```php
use Webso\Arca\Exceptions\ConnectionException;

try {
    $points = $arca->wsfe()->getPointsOfSale();

} catch (ConnectionException $exception) {
    echo 'No fue posible comunicarse con ARCA.';
}
```

### ArcaException

```php
use Webso\Arca\Exceptions\ArcaException;

try {
    $points = $arca->wsfe()->getPointsOfSale();

} catch (ArcaException $exception) {
    echo 'No fue posible consultar los puntos de venta.';
}
```

En aplicaciones web, evitá exponer detalles internos de las excepciones a usuarios no autorizados.

## Problemas frecuentes

| Problema | Posible causa |
| --- | --- |
| No aparecen puntos de venta | Ausencia de registros informados o diferencias del entorno. |
| Punto de venta bloqueado | Restricción informada por ARCA. |
| Punto de venta dado de baja | El registro ya no se encuentra habilitado para su utilización. |
| Modalidad incompatible | El punto de venta pertenece a otro sistema de emisión. |
| Error de autenticación | Certificado, ticket o autorización incorrectos. |
| Numeración incorrecta | Se utilizó otro punto de venta o tipo de comprobante. |
| Funciona en homologación, pero no en producción | Diferencias de configuración o habilitación. |
| Dos cajas solicitan el mismo número | Falta de coordinación entre procesos de emisión. |

## Preguntas frecuentes

### ¿La librería puede crear puntos de venta?

No.

La habilitación y administración de puntos de venta se realiza mediante los servicios correspondientes de ARCA.

### ¿Es obligatorio utilizar el punto de venta número 1?

No.

La aplicación debe utilizar el punto de venta habilitado que corresponda a su modalidad de emisión.

### ¿Puedo utilizar diferentes puntos de venta?

Sí.

Podés proporcionar diferentes números de punto de venta a las operaciones de facturación.

### ¿Necesito un certificado diferente para cada punto de venta?

No por el solo hecho de utilizar diferentes puntos de venta.

Un mismo certificado autorizado puede utilizarse para operar con diferentes puntos de venta del contribuyente representado, sujeto a las autorizaciones correspondientes.

### ¿Necesito un ticket diferente para cada punto de venta?

No.

Los tickets se administran por servicio y credenciales, no por punto de venta.

### ¿El punto de venta debe enviarse con ceros iniciales?

No.

El SDK utiliza el número entero correspondiente.

Los ceros iniciales pueden agregarse al mostrar el comprobante.

### ¿Puedo utilizar el mismo punto de venta para facturas y notas de crédito?

Sí, cuando el contribuyente y la modalidad de emisión lo permitan.

Cada tipo de comprobante mantiene su propia secuencia de numeración.

### ¿Puedo compartir un punto de venta entre varias cajas?

Sí, siempre que la modalidad de emisión lo permita y la aplicación coordine correctamente las autorizaciones concurrentes.

### ¿Qué sucede si ARCA devuelve un arreglo vacío?

La aplicación debe interpretar el resultado considerando el entorno y el contribuyente.

No debe eliminar automáticamente sus configuraciones comerciales.

### ¿Consultar puntos de venta genera comprobantes?

No.

`getPointsOfSale()` es una operación de consulta.

### ¿La librería selecciona automáticamente el punto de venta?

No.

La aplicación debe proporcionar el punto de venta correspondiente a cada operación.

### ¿La librería almacena los puntos de venta?

No.

Webso ARCA SDK devuelve la información consultada.

La persistencia y sincronización comercial pertenecen a la aplicación.

## Buenas prácticas

- Utilizá puntos de venta habilitados para la modalidad correspondiente.
- No asumas que todos los contribuyentes utilizan el punto de venta número 1.
- Mantené separadas las configuraciones de homologación y producción.
- Verificá los indicadores de bloqueo y baja.
- Conservá el punto de venta original de cada comprobante.
- Administrá las asociaciones entre empresas, sucursales y cajas.
- Consultá la numeración según el punto de venta y tipo de comprobante.
- Coordiná las emisiones concurrentes.
- No elimines configuraciones ante respuestas vacías sin verificarlas.
- Conservá la fecha de última sincronización.
- Protegé las operaciones administrativas mediante permisos.
- No confundas una configuración interna activa con una habilitación fiscal de ARCA.

## Estado de validación

Webso ARCA SDK incorpora la operación `FEParamGetPtosVenta` mediante el método `getPointsOfSale()`.

Durante las pruebas de homologación se verificó:

- La comunicación autenticada con WSFEv1.
- La consulta de puntos de venta.
- El tratamiento de respuestas sin registros mediante el código `602`.
- La autorización de comprobantes utilizando un punto de venta de prueba.
- La consulta de numeración por punto de venta y tipo de comprobante.

Todavía se encuentran pendientes las pruebas exhaustivas con catálogos que contengan múltiples puntos de venta, diferentes modalidades de emisión, registros bloqueados y puntos de venta dados de baja.

Las pruebas de producción y los ejemplos de sincronización comercial también requieren validación.

## Recursos oficiales

- [Portal de ARCA](https://www.arca.gob.ar/)
- [Facturación electrónica](https://www.arca.gob.ar/fe/)
- [Servicios web de ARCA](https://www.arca.gob.ar/ws/)

Webso ARCA SDK es un proyecto independiente de código abierto.

La administración fiscal de los puntos de venta debe realizarse mediante los servicios oficiales correspondientes.

## Siguiente paso

Continuá con la guía de [numeración de comprobantes](/facturacion/numeracion).

Allí conocerás cómo consultar el último comprobante autorizado, obtener el siguiente número y evitar conflictos durante la emisión de comprobantes electrónicos.
