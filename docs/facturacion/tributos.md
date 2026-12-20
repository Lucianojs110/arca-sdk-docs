---
title: Tributos adicionales
description: Incorporá tributos adicionales en comprobantes electrónicos mediante Webso ARCA SDK.
---

# Tributos adicionales

WSFEv1 permite informar impuestos, percepciones, tasas y otros tributos adicionales al IVA.

Estos importes se informan mediante el campo `ImpTrib` y la estructura `Tributos`.

## Tipos de tributos

Para consultar los tipos de tributos disponibles:

```php
$taxTypes = $arca->wsfe()->getTaxTypes();

print_r($taxTypes);
```

Este método utiliza la operación `FEParamGetTiposTributos`.

Identificadores habituales:

| Código | Descripción |
| --- | --- |
| 1 | Impuestos nacionales |
| 2 | Impuestos provinciales |
| 3 | Impuestos municipales |
| 4 | Impuestos internos |
| 99 | Otros |

Consultá el catálogo vigente para determinar el identificador correspondiente.

## Estructura de tributos

```php
'ImpTrib' => 200.00,

'Tributos' => [
    'Tributo' => [
        [
            'Id' => 2,
            'Desc' => 'Tributo provincial',
            'BaseImp' => 10000.00,
            'Alic' => 2.00,
            'Importe' => 200.00,
        ],
    ],
],
```

| Campo | Descripción |
| --- | --- |
| `Id` | Identificador del tipo de tributo. |
| `Desc` | Descripción del tributo. |
| `BaseImp` | Base imponible. |
| `Alic` | Alícuota porcentual. |
| `Importe` | Importe del tributo. |

## Ejemplo completo: factura B con tributos

Emitiremos una factura B con IVA del 21% y un tributo provincial ilustrativo del 2%.

| Concepto | Importe |
| --- | --- |
| Neto gravado | $10.000,00 |
| IVA 21% | $2.100,00 |
| Tributo adicional | $200,00 |
| **Total** | **$12.300,00** |

Desde el directorio raíz de tu aplicación, creá el archivo:

```powershell
New-Item test-tributos.php -ItemType File
```

```bash
code test-tributos.php
```

### test-tributos.php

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
        'ImpTotal' => 12300.00,
        'ImpTotConc' => 0.00,
        'ImpNeto' => 10000.00,
        'ImpOpEx' => 0.00,
        'ImpTrib' => 200.00,
        'ImpIVA' => 2100.00,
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
            ],
        ],

        'Tributos' => [
            'Tributo' => [
                [
                    'Id' => 2,
                    'Desc' => 'Tributo provincial',
                    'BaseImp' => 10000.00,
                    'Alic' => 2.00,
                    'Importe' => 200.00,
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
php test-tributos.php
```

## Múltiples tributos

Es posible informar más de un tributo dentro del mismo comprobante.

```php
'ImpTrib' => 350.00,

'Tributos' => [
    'Tributo' => [
        [
            'Id' => 2,
            'Desc' => 'Tributo provincial',
            'BaseImp' => 10000.00,
            'Alic' => 2.00,
            'Importe' => 200.00,
        ],
        [
            'Id' => 3,
            'Desc' => 'Tributo municipal',
            'BaseImp' => 10000.00,
            'Alic' => 1.50,
            'Importe' => 150.00,
        ],
    ],
],
```

La suma de los importes debe coincidir con `ImpTrib`.

En este caso, manteniendo un neto de $10.000 y un IVA de $2.100, el importe total sería $12.450.

## Comprobantes sin tributos

Cuando no existen tributos adicionales:

```php
'ImpTrib' => 0.00,
```

No es necesario incluir la estructura `Tributos`.

## Consideraciones

- Los tributos adicionales se informan por separado del IVA.
- La suma de los tributos debe coincidir con `ImpTrib`.
- Los tributos deben incluirse en `ImpTotal`.
- La aplicación debe determinar las bases imponibles y alícuotas correspondientes.

::: warning Responsabilidad fiscal
Webso ARCA SDK no determina automáticamente qué tributos corresponden a una operación.

Las alícuotas utilizadas en esta guía son ilustrativas.
:::

::: info Estado de validación
La emisión de una factura B con tributos adicionales fue verificada en homologación.

Los escenarios con múltiples tributos y las pruebas en producción todavía se encuentran pendientes.
:::

## Siguiente paso

Continuá con la guía de [consulta de comprobantes](/facturacion/consultas).
