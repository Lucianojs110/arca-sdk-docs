---
title: Impuesto al Valor Agregado
description: Administrá alícuotas de IVA, operaciones exentas y no gravadas mediante Webso ARCA SDK.
---

# Impuesto al Valor Agregado

WSFEv1 permite informar diferentes alícuotas de IVA dentro de un mismo comprobante electrónico.

Webso ARCA SDK recibe los importes calculados por la aplicación y los envía a ARCA durante la solicitud de autorización.

## Alícuotas disponibles

Para consultar las alícuotas directamente desde ARCA:

```php
$vatTypes = $arca->wsfe()->getVatTypes();

print_r($vatTypes);
```

Identificadores habituales:

| Código | Alícuota |
| --- | --- |
| 3 | 0% |
| 4 | 10,5% |
| 5 | 21% |
| 6 | 27% |
| 8 | 5% |
| 9 | 2,5% |

Consultá el catálogo vigente antes de incorporar nuevas alícuotas.

## Campos relacionados

| Campo | Descripción |
| --- | --- |
| `ImpNeto` | Importe neto gravado. |
| `ImpIVA` | Importe total de IVA. |
| `ImpOpEx` | Importe de operaciones exentas. |
| `ImpTotConc` | Importe de conceptos no gravados. |
| `ImpTrib` | Importe de tributos adicionales. |
| `ImpTotal` | Importe total del comprobante. |
| `Iva` | Detalle agrupado por alícuota. |

El importe total debe cumplir la siguiente relación:

```text
ImpTotal = ImpNeto + ImpIVA + ImpOpEx
         + ImpTotConc + ImpTrib
```

## Una única alícuota

Ejemplo de una operación de $10.000 netos con IVA del 21%.

```php
'ImpTotal' => 12100.00,
'ImpNeto' => 10000.00,
'ImpIVA' => 2100.00,
'ImpTotConc' => 0.00,
'ImpOpEx' => 0.00,
'ImpTrib' => 0.00,

'Iva' => [
    'AlicIva' => [
        [
            'Id' => 5,
            'BaseImp' => 10000.00,
            'Importe' => 2100.00,
        ],
    ],
],
```

## Múltiples alícuotas

Una factura puede contener operaciones alcanzadas por diferentes alícuotas.

| Base imponible | Alícuota | IVA |
| --- | --- | --- |
| $10.000,00 | 21% | $2.100,00 |
| $5.000,00 | 10,5% | $525,00 |
| $2.000,00 | 27% | $540,00 |
| **$17.000,00** | | **$3.165,00** |

Importe total: **$20.165,00**.

## Ejemplo completo: factura B con múltiples alícuotas

Desde el directorio raíz de tu aplicación, creá el archivo:

```powershell
New-Item test-iva.php -ItemType File
```

```bash
code test-iva.php
```

### test-iva.php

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
    $voucherType = 6;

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
        'DocTipo' => 99,
        'DocNro' => 0,
        'CbteDesde' => $number,
        'CbteHasta' => $number,
        'CbteFch' => $date->format('Ymd'),
        'ImpTotal' => 20165.00,
        'ImpTotConc' => 0.00,
        'ImpNeto' => 17000.00,
        'ImpOpEx' => 0.00,
        'ImpTrib' => 0.00,
        'ImpIVA' => 3165.00,
        'MonId' => 'PES',
        'MonCotiz' => 1,
        'CondicionIVAReceptorId' => 5,

        'Iva' => [
            'AlicIva' => [
                [
                    'Id' => 5,
                    'BaseImp' => 10000.00,
                    'Importe' => 2100.00,
                ],
                [
                    'Id' => 4,
                    'BaseImp' => 5000.00,
                    'Importe' => 525.00,
                ],
                [
                    'Id' => 6,
                    'BaseImp' => 2000.00,
                    'Importe' => 540.00,
                ],
            ],
        ],
    ];

    $result = $wsfe->createVoucher($data);

    if (!$result['approved']) {
        print_r($result['observations']);

        exit(1);
    }

    echo 'Comprobante autorizado.' . PHP_EOL;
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

Configurá el punto de venta correspondiente y ejecutá:

```bash
php test-iva.php
```

## Operaciones exentas y no gravadas

Las operaciones exentas y los conceptos no gravados se informan mediante campos independientes.

Ejemplo:

| Concepto | Importe |
| --- | --- |
| Neto gravado | $10.000,00 |
| IVA 21% | $2.100,00 |
| Operaciones exentas | $2.000,00 |
| Conceptos no gravados | $1.000,00 |
| Total | $15.100,00 |

Datos correspondientes:

```php
'ImpTotal' => 15100.00,
'ImpNeto' => 10000.00,
'ImpIVA' => 2100.00,
'ImpOpEx' => 2000.00,
'ImpTotConc' => 1000.00,
'ImpTrib' => 0.00,

'Iva' => [
    'AlicIva' => [
        [
            'Id' => 5,
            'BaseImp' => 10000.00,
            'Importe' => 2100.00,
        ],
    ],
],
```

Los importes exentos y no gravados no se incluyen en la base imponible de la alícuota del 21%.

## IVA al 0%

Para una operación gravada al 0%:

```php
'ImpTotal' => 10000.00,
'ImpNeto' => 10000.00,
'ImpIVA' => 0.00,
'ImpOpEx' => 0.00,
'ImpTotConc' => 0.00,
'ImpTrib' => 0.00,

'Iva' => [
    'AlicIva' => [
        [
            'Id' => 3,
            'BaseImp' => 10000.00,
            'Importe' => 0.00,
        ],
    ],
],
```

::: warning Importante
Una operación gravada al 0%, una operación exenta y una operación no gravada representan tratamientos fiscales diferentes.
:::

## IVA en comprobantes C

En las facturas, notas de crédito y notas de débito C no corresponde incluir la estructura `Iva`.

```php
'ImpTotal' => 1500.00,
'ImpNeto' => 1500.00,
'ImpIVA' => 0.00,
'ImpOpEx' => 0.00,
'ImpTotConc' => 0.00,
'ImpTrib' => 0.00,
```

Consultá la guía de [Factura C](/facturacion/factura-c).

## Consideraciones

- Agrupá las bases imponibles por identificador de alícuota.
- La suma de los importes de IVA debe coincidir con `ImpIVA`.
- Utilizá los identificadores fiscales correspondientes.
- Controlá la precisión decimal y los redondeos.
- No incluyas la estructura `Iva` en comprobantes C.

La librería valida la consistencia general del importe total, pero no calcula automáticamente los impuestos ni determina la alícuota aplicable a cada producto.

::: info Estado de validación
Se verificaron en homologación operaciones con múltiples alícuotas, IVA al 0%, importes exentos y conceptos no gravados.

Las pruebas en producción todavía se encuentran pendientes.
:::

## Siguiente paso

Continuá con la guía de [tributos adicionales](/facturacion/tributos).
