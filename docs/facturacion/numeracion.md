---
title: Numeración de comprobantes
description: Consultá el último comprobante autorizado y obtené el siguiente número mediante Webso ARCA SDK.
---

# Numeración de comprobantes

La numeración de los comprobantes electrónicos es correlativa e independiente para cada contribuyente, entorno, punto de venta y tipo de comprobante.

Webso ARCA SDK permite consultar el último número autorizado por ARCA y obtener el siguiente número correspondiente.

## Métodos disponibles

| Método | Retorno | Descripción |
| --- | --- | --- |
| `getLastVoucher()` | `int` | Último número autorizado. |
| `getNextVoucherNumber()` | `int` | Siguiente número de comprobante. |

Ambos métodos reciben los siguientes argumentos:

| Parámetro | Tipo | Descripción |
| --- | --- | --- |
| `$pointOfSale` | `int` | Número del punto de venta. |
| `$voucherType` | `int` | Tipo de comprobante. |

## Último comprobante autorizado

El método `getLastVoucher()` utiliza la operación `FECompUltimoAutorizado` de WSFEv1.

```php
$lastNumber = $arca->wsfe()->getLastVoucher(
    1,
    11
);

echo $lastNumber;
```

En este ejemplo se consulta la numeración de facturas C del punto de venta 1.

Resultado ilustrativo:

```text
125
```

Si ARCA informa que todavía no existen comprobantes autorizados para esa secuencia, el número devuelto puede ser `0`.

## Siguiente número

El método `getNextVoucherNumber()` consulta el último número autorizado y devuelve el siguiente.

```php
$nextNumber = $arca->wsfe()->getNextVoucherNumber(
    1,
    11
);

echo $nextNumber;
```

Resultado ilustrativo:

```text
126
```

Si el último número autorizado es `0`, el siguiente será `1`.

## Ejemplo completo

Desde el directorio raíz de tu aplicación, creá el archivo:

```powershell
New-Item test-numeracion.php -ItemType File
```

```bash
code test-numeracion.php
```

### test-numeracion.php

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ArcaException;

try {
    $config = require __DIR__ . '/config/arca.php';

    $arca = new Arca($config);

    $pointOfSale = 1;
    $voucherType = 11;

    $lastNumber = $arca->wsfe()->getLastVoucher(
        $pointOfSale,
        $voucherType
    );

    echo 'Último autorizado: '
        . $lastNumber . PHP_EOL;

    echo 'Siguiente número: '
        . ($lastNumber + 1) . PHP_EOL;

} catch (ArcaException $exception) {
    echo $exception->getMessage() . PHP_EOL;

    exit(1);
}
```

Ejecutá:

```bash
php test-numeracion.php
```

Esta consulta no emite comprobantes.

## Utilizar el número en una autorización

El número obtenido debe incorporarse a los campos `CbteDesde` y `CbteHasta` del comprobante.

```php
$number = $arca->wsfe()->getNextVoucherNumber(
    1,
    11
);

$data = [
    'PtoVta' => 1,
    'CbteTipo' => 11,
    'CbteDesde' => $number,
    'CbteHasta' => $number,
];
```

Este arreglo contiene únicamente los campos relacionados con la numeración. Debe completarse con los demás datos fiscales antes de ejecutar `createVoucher()`.

## Numeración independiente

Cada combinación de punto de venta y tipo de comprobante mantiene su propia secuencia.

| Punto de venta | Comprobante | Último | Siguiente |
| --- | --- | --- | --- |
| 1 | Factura A | 150 | 151 |
| 1 | Factura B | 320 | 321 |
| 1 | Factura C | 125 | 126 |
| 2 | Factura C | 40 | 41 |

## Formato del comprobante

Para representar visualmente el número:

```php
$formatted = sprintf('%05d-%08d', 1, 126);

echo $formatted;
```

Resultado:

```text
00001-00000126
```

Los ceros iniciales corresponden al formato visual.

## Emisiones concurrentes

::: warning Importante
`getNextVoucherNumber()` no reserva el número ante ARCA.

Si varios procesos emiten comprobantes simultáneamente, podrían obtener el mismo número.
:::

La aplicación debe coordinar las autorizaciones mediante un mecanismo de exclusión que contemple:

- CUIT del emisor.
- Entorno.
- Punto de venta.
- Tipo de comprobante.

El bloqueo debe abarcar la consulta de numeración, la solicitud de autorización y el registro de su resultado.

Webso ARCA SDK no implementa automáticamente este mecanismo.

## Resultados inciertos

Si ocurre un error de comunicación durante una autorización, el comprobante podría haber sido procesado por ARCA.

Antes de solicitar otra autorización, consultá el número original:

```php
$voucher = $arca->wsfe()->getVoucher(
    $pointOfSale,
    $voucherType,
    $number
);
```

Si existe, compará sus datos con la solicitud original.

::: danger No duplicar comprobantes
No incrementes automáticamente la numeración después de una autorización incierta.

Una única consulta sin resultados tampoco garantiza que la solicitud original no haya sido procesada.
:::

## Excepciones

| Excepción | Descripción |
| --- | --- |
| `ValidationException` | Punto de venta o tipo de comprobante inválido. |
| `ConnectionException` | Error de comunicación. |
| `WebServiceException` | Error del servicio o respuesta inválida. |

También pueden producirse excepciones relacionadas con la autenticación y el almacenamiento de tickets.

Consultá la [referencia de excepciones](/referencia/excepciones).

## Siguiente paso

Continuá con la guía de [Factura A](/facturacion/factura-a).
