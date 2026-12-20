---
title: Factura B
description: Emití facturas electrónicas B mediante Webso ARCA SDK y obtené su autorización electrónica.
---

# Factura B

Webso ARCA SDK permite solicitar la autorización de facturas B mediante el servicio WSFEv1 de ARCA.

La factura B se identifica mediante el código de comprobante `6`.

## Datos del ejemplo

Emitiremos una factura B correspondiente a una venta de productos a un consumidor final.

| Concepto | Valor |
| --- | --- |
| Tipo de comprobante | 6 - Factura B |
| Concepto | 1 - Productos |
| Tipo de documento | 99 - Sin identificar |
| Número de documento | 0 |
| Condición IVA del receptor | 5 - Consumidor Final |
| Importe neto | $10.000,00 |
| IVA 21% | $2.100,00 |
| Importe total | $12.100,00 |
| Moneda | PES |
| Cotización | 1 |

## Método de autorización

```php
$result = $arca->wsfe()->createVoucher($data);
```

El método recibe los datos fiscales del comprobante y devuelve el resultado de la autorización.

## Ejemplo completo

Desde el directorio raíz de tu aplicación, creá el archivo:

```powershell
New-Item test-factura-b.php -ItemType File
```

```bash
code test-factura-b.php
```

### test-factura-b.php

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
        'ImpTotal' => 12100.00,
        'ImpTotConc' => 0.00,
        'ImpNeto' => 10000.00,
        'ImpOpEx' => 0.00,
        'ImpTrib' => 0.00,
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
    ];

    $result = $wsfe->createVoucher($data);

    if (!$result['approved']) {
        echo 'Comprobante rechazado.' . PHP_EOL;

        print_r($result['observations']);

        exit(1);
    }

    echo 'Factura B autorizada.' . PHP_EOL;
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

Configurá el punto de venta correspondiente y ejecutá:

```bash
php test-factura-b.php
```

## Respuesta de autorización

Ejemplo parcial de una respuesta aprobada:

```php
[
    'approved' => true,
    'result' => 'A',
    'cae' => '12345678901234',
    'cae_expiration' => '20261229',
    'point_of_sale' => 1,
    'voucher_type' => 6,
    'voucher_number' => 125,
    'observations' => [],
]
```

Los valores son ilustrativos.

## Identificación del receptor

Cuando la normativa permite emitir un comprobante sin identificar al consumidor final:

```php
'DocTipo' => 99,
'DocNro' => 0,
'CondicionIVAReceptorId' => 5,
```

Para identificar al consumidor final mediante DNI:

```php
'DocTipo' => 96,
'DocNro' => 12345678,
'CondicionIVAReceptorId' => 5,
```

::: warning Identificación obligatoria
La aplicación debe verificar los requisitos fiscales vigentes para determinar cuándo corresponde identificar al receptor.
:::

## Cálculo del IVA

Aunque el precio comercial incluya IVA, los importes deben informarse por separado en la solicitud de autorización.

Por ejemplo, para un importe final de $12.100 con IVA del 21%:

```php
$total = 12100.00;

$net = round($total / 1.21, 2);

$vat = round($total - $net, 2);
```

Resultado:

| Campo | Importe |
| --- | --- |
| `ImpNeto` | $10.000,00 |
| `ImpIVA` | $2.100,00 |
| `ImpTotal` | $12.100,00 |

Este cálculo corresponde a una operación con una única alícuota y sin otros conceptos fiscales.

Para operaciones más complejas, consultá la guía de [IVA](/facturacion/iva).

## Consultar el comprobante autorizado

```php
$voucher = $wsfe->getVoucher(
    $pointOfSale,
    $voucherType,
    $result['voucher_number']
);
```

## Generar la URL del QR fiscal

```php
if ($voucher !== null) {
    $qrUrl = $wsfe->getQrUrl($voucher);
}
```

Consultá la guía de [QR fiscal](/facturacion/qr).

## Consideraciones

- La aplicación debe determinar cuándo corresponde emitir una factura B.
- Los importes fiscales deben coincidir con el total del comprobante.
- La aplicación debe conservar el CAE y su vencimiento.
- La numeración debe coordinarse entre procesos concurrentes.
- No deben reintentarse automáticamente las autorizaciones inciertas.

::: info Estado de validación
La emisión de facturas B fue verificada en homologación, incluyendo operaciones con múltiples alícuotas de IVA, importes exentos, importes no gravados y tributos adicionales.

Las pruebas en producción todavía se encuentran pendientes.
:::

## Siguiente paso

Continuá con la guía de [Factura C](/facturacion/factura-c).
