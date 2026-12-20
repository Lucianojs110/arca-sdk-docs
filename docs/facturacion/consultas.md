---
title: Consulta de comprobantes
description: Consultá comprobantes electrónicos autorizados mediante Webso ARCA SDK.
---

# Consulta de comprobantes

Webso ARCA SDK permite recuperar los datos de un comprobante electrónico previamente autorizado por ARCA.

Esta funcionalidad permite verificar autorizaciones, recuperar el CAE y consultar comprobantes ante errores de comunicación.

## Métodos disponibles

| Método | Retorno | Descripción |
| --- | --- | --- |
| `getVoucher()` | `array\|null` | Recupera un comprobante. |
| `voucherExists()` | `bool` | Comprueba si existe un comprobante. |

Ambos métodos reciben los siguientes parámetros:

| Parámetro | Tipo | Descripción |
| --- | --- | --- |
| `$pointOfSale` | `int` | Punto de venta. |
| `$voucherType` | `int` | Tipo de comprobante. |
| `$voucherNumber` | `int` | Número de comprobante. |

## Consultar un comprobante

El método `getVoucher()` utiliza la operación `FECompConsultar` de WSFEv1.

```php
$voucher = $arca->wsfe()->getVoucher(
    1,
    11,
    125
);

if ($voucher !== null) {
    print_r($voucher);
}
```

En este ejemplo se consulta la factura C número 125 del punto de venta 1.

Si ARCA informa que el comprobante no existe mediante el código de error correspondiente, el método devuelve `null`.

## Ejemplo completo

Desde el directorio raíz de tu aplicación, creá el archivo:

```powershell
New-Item test-consulta.php -ItemType File
```

```bash
code test-consulta.php
```

### test-consulta.php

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
    $voucherNumber = 125;

    $voucher = $arca->wsfe()->getVoucher(
        $pointOfSale,
        $voucherType,
        $voucherNumber
    );

    if ($voucher === null) {
        echo 'Comprobante no encontrado.' . PHP_EOL;

        exit(0);
    }

    echo 'Comprobante encontrado.' . PHP_EOL;
    echo 'Punto de venta: ' . $voucher['PtoVta'] . PHP_EOL;
    echo 'Tipo: ' . $voucher['CbteTipo'] . PHP_EOL;
    echo 'Número: ' . $voucher['CbteDesde'] . PHP_EOL;
    echo 'Fecha: ' . $voucher['CbteFch'] . PHP_EOL;
    echo 'Total: ' . $voucher['ImpTotal'] . PHP_EOL;
    echo 'Moneda: ' . $voucher['MonId'] . PHP_EOL;
    echo 'Autorización: ' . $voucher['CodAutorizacion'] . PHP_EOL;
    echo 'Vencimiento: ' . $voucher['FchVto'] . PHP_EOL;

    print_r($voucher);

} catch (ArcaException $exception) {
    echo $exception->getMessage() . PHP_EOL;

    exit(1);
}
```

Reemplazá los datos por los correspondientes a un comprobante existente y ejecutá:

```bash
php test-consulta.php
```

Esta operación no emite ni modifica comprobantes.

## Datos devueltos

El método devuelve los datos originales de WSFEv1 convertidos en un arreglo asociativo.

Ejemplo parcial:

```php
[
    'PtoVta' => 1,
    'CbteTipo' => 11,
    'Concepto' => 1,
    'DocTipo' => 99,
    'DocNro' => 0,
    'CbteDesde' => 125,
    'CbteHasta' => 125,
    'CbteFch' => '20261219',
    'ImpTotal' => 1500.00,
    'ImpNeto' => 1500.00,
    'ImpIVA' => 0.00,
    'MonId' => 'PES',
    'MonCotiz' => 1,
    'Resultado' => 'A',
    'CodAutorizacion' => '12345678901234',
    'EmisionTipo' => 'CAE',
    'FchVto' => '20261229',
]
```

Los valores son ilustrativos.

| Campo | Descripción |
| --- | --- |
| `Resultado` | Resultado de la autorización. |
| `CodAutorizacion` | Código de autorización. |
| `EmisionTipo` | Tipo de emisión. |
| `FchVto` | Fecha de vencimiento de la autorización. |
| `CbteFch` | Fecha del comprobante. |
| `ImpTotal` | Importe total. |
| `MonId` | Moneda. |
| `MonCotiz` | Cotización. |

Según el comprobante, también pueden recuperarse las alícuotas de IVA, los tributos y los comprobantes asociados.

## Verificar si existe un comprobante

```php
$exists = $arca->wsfe()->voucherExists(
    1,
    11,
    125
);

if ($exists) {
    echo 'El comprobante existe.';
}
```

Este método realiza una consulta a ARCA y devuelve `true` o `false`.

Los errores de comunicación generan excepciones y no se interpretan como comprobantes inexistentes.

## Recuperación ante errores de autorización

Cuando una solicitud de autorización presenta un resultado incierto, debe consultarse el número solicitado originalmente.

```php
$voucher = $wsfe->getVoucher(
    $pointOfSale,
    $voucherType,
    $number
);
```

Si el comprobante existe, verificá que sus datos coincidan con los de la solicitud original antes de registrar la autorización.

::: danger Importante
Un resultado `null` no garantiza que una solicitud de autorización anterior no esté todavía siendo procesada.

No reintentes automáticamente ni incrementes la numeración sin resolver el estado de la operación original.
:::

## Generar el QR fiscal

Los datos obtenidos mediante `getVoucher()` pueden utilizarse directamente para generar la URL del QR fiscal.

```php
if ($voucher !== null) {
    $qrUrl = $arca->wsfe()->getQrUrl($voucher);

    echo $qrUrl;
}
```

## Consideraciones

- La consulta corresponde al CUIT y entorno configurados.
- No permite recuperar comprobantes de cualquier contribuyente.
- No devuelve el detalle comercial de productos o servicios.
- No permite modificar ni eliminar comprobantes.
- La respuesta de consulta conserva los nombres de campos de WSFEv1.

::: info Estado de validación
La consulta de facturas A, B y C, notas de crédito y notas de débito fue verificada en homologación.

Las pruebas en producción todavía se encuentran pendientes.
:::

## Siguiente paso

Continuá con la guía de [QR fiscal](/facturacion/qr).
