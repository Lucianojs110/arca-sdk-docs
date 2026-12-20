---
title: Notas de crédito
description: Emití notas de crédito electrónicas A, B y C mediante Webso ARCA SDK.
---

# Notas de crédito

Las notas de crédito permiten documentar anulaciones, devoluciones, descuentos y otras reducciones de importes correspondientes a comprobantes emitidos anteriormente.

Webso ARCA SDK utiliza el método `createVoucher()` para solicitar su autorización.

## Tipos de comprobantes

| Código | Comprobante | Factura asociada |
| --- | --- | --- |
| 3 | Nota de crédito A | Factura A (1) |
| 8 | Nota de crédito B | Factura B (6) |
| 13 | Nota de crédito C | Factura C (11) |

## Comprobantes asociados

Para vincular una nota de crédito con una factura se utiliza la estructura `CbtesAsoc`.

```php
'CbtesAsoc' => [
    'CbteAsoc' => [
        [
            'Tipo' => 11,
            'PtoVta' => 1,
            'Nro' => 125,
        ],
    ],
],
```

| Campo | Descripción |
| --- | --- |
| `Tipo` | Tipo de comprobante asociado. |
| `PtoVta` | Punto de venta del comprobante asociado. |
| `Nro` | Número del comprobante asociado. |
| `Cuit` | CUIT del emisor asociado, cuando corresponda. |
| `CbteFch` | Fecha del comprobante asociado, cuando corresponda. |

La factura asociada debe existir y cumplir las condiciones fiscales aplicables.

## Ejemplo completo: nota de crédito C

Emitiremos una nota de crédito parcial de $500 asociada a una factura C previamente autorizada.

Desde el directorio raíz de tu aplicación, creá el archivo:

```powershell
New-Item test-nota-credito.php -ItemType File
```

```bash
code test-nota-credito.php
```

### test-nota-credito.php

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ConnectionException;

try {
    $config = require __DIR__ . '/config/arca.php';

    $arca = new Arca($config);

    if (!$arca->isHomologation()) {
        throw new RuntimeException(
            'Esta prueba solo puede ejecutarse en homologación.'
        );
    }

    $wsfe = $arca->wsfe();

    $pointOfSale = 1;
    $voucherType = 13;

    // Factura C previamente autorizada.
    $associatedType = 11;
    $associatedPointOfSale = 1;
    $associatedNumber = 125;

    $original = $wsfe->getVoucher(
        $associatedPointOfSale,
        $associatedType,
        $associatedNumber
    );

    if ($original === null) {
        throw new RuntimeException(
            'No se encontró la factura asociada.'
        );
    }

    $number = $wsfe->getNextVoucherNumber(
        $pointOfSale,
        $voucherType
    );

    $date = new DateTimeImmutable(
        'now',
        new DateTimeZone('America/Argentina/Buenos_Aires')
    );

    $data = [
        'PtoVta' => $pointOfSale,
        'CbteTipo' => $voucherType,
        'Concepto' => 1,
        'DocTipo' => $original['DocTipo'],
        'DocNro' => $original['DocNro'],
        'CbteDesde' => $number,
        'CbteHasta' => $number,
        'CbteFch' => $date->format('Ymd'),
        'ImpTotal' => 500.00,
        'ImpTotConc' => 0.00,
        'ImpNeto' => 500.00,
        'ImpOpEx' => 0.00,
        'ImpTrib' => 0.00,
        'ImpIVA' => 0.00,
        'MonId' => 'PES',
        'MonCotiz' => 1,
        'CondicionIVAReceptorId' => 5,

        'CbtesAsoc' => [
            'CbteAsoc' => [
                [
                    'Tipo' => $associatedType,
                    'PtoVta' => $associatedPointOfSale,
                    'Nro' => $associatedNumber,
                    'Cuit' => $arca->cuit(),
                    'CbteFch' => $original['CbteFch'],
                ],
            ],
        ],
    ];

    $result = $wsfe->createVoucher($data);

    if (!$result['approved']) {
        echo 'Nota de crédito rechazada.' . PHP_EOL;

        print_r($result['observations']);

        exit(1);
    }

    echo 'Nota de crédito autorizada.' . PHP_EOL;
    echo 'Número: ' . $result['voucher_number'] . PHP_EOL;
    echo 'CAE: ' . $result['cae'] . PHP_EOL;
    echo 'Vencimiento: ' . $result['cae_expiration'] . PHP_EOL;

} catch (ConnectionException $exception) {
    if ($exception->isUncertain()) {
        echo 'Resultado incierto. Consultá el comprobante '
            . 'antes de reintentar.' . PHP_EOL;

        echo 'Número solicitado: '
            . ($number ?? 'No disponible') . PHP_EOL;
    } else {
        echo $exception->getMessage() . PHP_EOL;
    }

    exit(1);

} catch (RuntimeException $exception) {
    echo $exception->getMessage() . PHP_EOL;

    exit(1);
}
```

Antes de ejecutar el ejemplo, reemplazá el número de factura asociado por una factura C existente de productos, en pesos argentinos, emitida a un consumidor final y con saldo suficiente para acreditar $500.

```bash
php test-nota-credito.php
```

## Nota de crédito A

Para emitir una nota de crédito A, utilizá:

```php
$voucherType = 3;
$associatedType = 1;
```

Incorporá los importes y las alícuotas correspondientes.

Por ejemplo, para acreditar $1.000 netos con IVA del 21%:

```php
'ImpTotal' => 1210.00,
'ImpNeto' => 1000.00,
'ImpIVA' => 210.00,

'Iva' => [
    'AlicIva' => [
        [
            'Id' => 5,
            'BaseImp' => 1000.00,
            'Importe' => 210.00,
        ],
    ],
],
```

Adaptá también el documento, la condición fiscal del receptor y los datos del comprobante asociado.

## Nota de crédito B

Para emitir una nota de crédito B, utilizá:

```php
$voucherType = 8;
$associatedType = 6;
```

La estructura de IVA es equivalente a la utilizada en una factura B, considerando los importes que se desean acreditar.

## Notas de crédito totales y parciales

Una nota de crédito puede acreditar el importe total o una parte del comprobante original.

| Operación | Importe |
| --- | --- |
| Factura original | $1.500 |
| Nota de crédito parcial | $500 |
| Importe restante | $1.000 |

La aplicación debe controlar los importes previamente acreditados.

Webso ARCA SDK no administra automáticamente el saldo de los comprobantes asociados.

::: warning Importes positivos
Los importes de una nota de crédito deben enviarse como valores positivos.

El tipo de comprobante identifica la naturaleza de la operación.
:::

## Respuesta de autorización

Ejemplo parcial:

```php
[
    'approved' => true,
    'result' => 'A',
    'cae' => '12345678901234',
    'cae_expiration' => '20261229',
    'point_of_sale' => 1,
    'voucher_type' => 13,
    'voucher_number' => 10,
    'observations' => [],
]
```

Los valores son ilustrativos.

## Consideraciones

- Utilizá la numeración propia de cada tipo de nota de crédito.
- Verificá los datos del comprobante asociado.
- Conservá la relación entre la factura y la nota de crédito.
- Respetá las condiciones fiscales de la operación original.
- Controlá los importes previamente acreditados.
- No modifiques ni elimines la factura original autorizada.
- No reintentes automáticamente autorizaciones inciertas.

::: info Estado de validación
La emisión de notas de crédito A, B y C, incluyendo notas de crédito parciales C, fue verificada en homologación.

Las pruebas en producción todavía se encuentran pendientes.
:::

## Siguiente paso

Continuá con la guía de [notas de débito](/facturacion/notas-de-debito).
