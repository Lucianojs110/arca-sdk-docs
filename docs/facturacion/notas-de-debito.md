---
title: Notas de débito
description: Emití notas de débito electrónicas A, B y C mediante Webso ARCA SDK.
---

# Notas de débito

Las notas de débito permiten documentar incrementos de importes correspondientes a operaciones facturadas anteriormente, como intereses, diferencias de precios y cargos adicionales.

Webso ARCA SDK utiliza el método `createVoucher()` para solicitar su autorización.

## Tipos de comprobantes

| Código | Comprobante | Factura asociada |
| --- | --- | --- |
| 2 | Nota de débito A | Factura A (1) |
| 7 | Nota de débito B | Factura B (6) |
| 12 | Nota de débito C | Factura C (11) |

## Comprobantes asociados

Para vincular una nota de débito con una factura se utiliza la estructura `CbtesAsoc`.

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

## Ejemplo completo: nota de débito C

Emitiremos una nota de débito de $300 por una diferencia de precio correspondiente a una factura C previamente autorizada.

Desde el directorio raíz de tu aplicación, creá el archivo:

```powershell
New-Item test-nota-debito.php -ItemType File
```

```bash
code test-nota-debito.php
```

### test-nota-debito.php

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
    $voucherType = 12;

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
        'ImpTotal' => 300.00,
        'ImpTotConc' => 0.00,
        'ImpNeto' => 300.00,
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
        echo 'Nota de débito rechazada.' . PHP_EOL;

        print_r($result['observations']);

        exit(1);
    }

    echo 'Nota de débito autorizada.' . PHP_EOL;
    echo 'Número: ' . $result['voucher_number'] . PHP_EOL;
    echo 'CAE: ' . $result['cae'] . PHP_EOL;
    echo 'Vencimiento: ' . $result['cae_expiration'] . PHP_EOL;

    if (!empty($result['observations'])) {
        print_r($result['observations']);
    }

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

Antes de ejecutar el ejemplo, reemplazá el número asociado por una factura C existente de productos, emitida en pesos argentinos a un consumidor final.

```bash
php test-nota-debito.php
```

## Nota de débito A

Para emitir una nota de débito A, utilizá:

```php
$voucherType = 2;
$associatedType = 1;
```

Por ejemplo, para una diferencia de precio de $1.000 netos con IVA del 21%:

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

Adaptá el documento, la condición fiscal del receptor y los datos del comprobante asociado.

## Nota de débito B

Para emitir una nota de débito B, utilizá:

```php
$voucherType = 7;
$associatedType = 6;
```

La estructura de IVA es equivalente a la utilizada en una factura B, considerando los importes adicionales correspondientes.

## Diferencia entre nota de crédito y nota de débito

| Comprobante | Efecto sobre el importe de la operación |
| --- | --- |
| Factura original | $1.500 |
| Nota de crédito de $500 | Disminuye el importe a $1.000 |
| Nota de débito de $300 | Incrementa el importe a $1.800 |

Los ejemplos de crédito y débito se consideran independientemente sobre la misma factura original.

En ambos casos, los importes enviados a WSFEv1 deben ser positivos.

## Respuesta de autorización

Ejemplo parcial de una respuesta aprobada:

```php
[
    'approved' => true,
    'result' => 'A',
    'cae' => '12345678901234',
    'cae_expiration' => '20261229',
    'point_of_sale' => 1,
    'voucher_type' => 12,
    'voucher_number' => 10,
    'observations' => [],
]
```

Los valores son ilustrativos.

## Consideraciones

- Utilizá la numeración propia de cada tipo de nota de débito.
- Verificá los datos del comprobante asociado.
- Informá únicamente los importes adicionales correspondientes.
- Conservá la relación con el comprobante original.
- Respetá las condiciones fiscales de la operación.
- No modifiques el comprobante original autorizado.
- No reintentes automáticamente autorizaciones inciertas.

Webso ARCA SDK no calcula automáticamente intereses, diferencias de precios ni saldos comerciales.

::: info Estado de validación
La emisión de notas de débito A, B y C fue verificada en homologación.

Las pruebas en producción todavía se encuentran pendientes.
:::

## Siguiente paso

Continuá con la guía de [conceptos de facturación](/facturacion/conceptos).
