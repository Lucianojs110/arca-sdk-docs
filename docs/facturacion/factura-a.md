---
title: Factura A
description: Emití facturas electrónicas A y obtené el CAE mediante Webso ARCA SDK.
---

# Factura A

Webso ARCA SDK permite solicitar la autorización de facturas A mediante el servicio WSFEv1 de ARCA.

La factura A se identifica mediante el código de comprobante `1`.

## Datos del ejemplo

Emitiremos una factura A correspondiente a una venta de productos a un Responsable Inscripto.

| Concepto | Valor |
| --- | --- |
| Tipo de comprobante | 1 - Factura A |
| Concepto | 1 - Productos |
| Tipo de documento | 80 - CUIT |
| Condición IVA del receptor | 1 - Responsable Inscripto |
| Importe neto | $10.000,00 |
| IVA 21% | $2.100,00 |
| Importe total | $12.100,00 |
| Moneda | PES |
| Cotización | 1 |

## Método de autorización

```php
$result = $arca->wsfe()->createVoucher($data);
```

El método recibe un arreglo con los datos fiscales del comprobante y devuelve el resultado de la autorización.

## Ejemplo completo

Desde el directorio raíz de tu aplicación, creá el archivo:

```powershell
New-Item test-factura-a.php -ItemType File
```

```bash
code test-factura-a.php
```

### test-factura-a.php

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
    $voucherType = 1;

    // Reemplazar por una CUIT válida del receptor.
    $receiverCuit = 'CUIT_DEL_RECEPTOR';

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
        'DocTipo' => 80,
        'DocNro' => $receiverCuit,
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
        'CondicionIVAReceptorId' => 1,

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

    echo 'Factura A autorizada.' . PHP_EOL;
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

} catch (ArcaException | RuntimeException $exception) {
    echo $exception->getMessage() . PHP_EOL;

    exit(1);
}
```

Antes de ejecutar el ejemplo:

- Reemplazá `CUIT_DEL_RECEPTOR` por una CUIT válida.
- Configurá el punto de venta correspondiente.
- Verificá que el contribuyente pueda emitir facturas A.

Ejecutá:

```bash
php test-factura-a.php
```

## Respuesta de autorización

El método `createVoucher()` devuelve un arreglo asociativo.

Ejemplo parcial de una respuesta aprobada:

```php
[
    'approved' => true,
    'result' => 'A',
    'cae' => '12345678901234',
    'cae_expiration' => '20261229',
    'point_of_sale' => 1,
    'voucher_type' => 1,
    'voucher_number' => 125,
    'observations' => [],
]
```

Los valores son ilustrativos.

## Detalle de IVA

La estructura `Iva` contiene las bases imponibles y los importes correspondientes a cada alícuota.

| Campo | Descripción |
| --- | --- |
| `Id` | Identificador de la alícuota. |
| `BaseImp` | Base imponible. |
| `Importe` | Importe de IVA. |

En este ejemplo se utiliza el identificador `5`, correspondiente al 21%.

Para utilizar diferentes alícuotas, consultá la guía de [IVA](/facturacion/iva).

## Consultar el comprobante autorizado

Después de obtener el CAE, podés recuperar el comprobante mediante:

```php
$voucher = $wsfe->getVoucher(
    $pointOfSale,
    $voucherType,
    $result['voucher_number']
);
```

## Generar la URL del QR fiscal

A partir del comprobante consultado:

```php
if ($voucher !== null) {
    $qrUrl = $wsfe->getQrUrl($voucher);
}
```

Consultá la guía de [QR fiscal](/facturacion/qr).

## Consideraciones

- La aplicación debe determinar cuándo corresponde emitir una factura A.
- Los importes de IVA deben coincidir con las bases imponibles.
- Una autorización aprobada puede contener observaciones.
- La aplicación debe conservar el CAE y su vencimiento.
- La numeración debe coordinarse cuando existen emisiones simultáneas.
- No deben reintentarse automáticamente las autorizaciones inciertas.

::: warning Homologación
Este ejemplo está destinado exclusivamente a pruebas.

La emisión de facturas A fue verificada en homologación. Las pruebas en producción todavía se encuentran pendientes.
:::

## Siguiente paso

Continuá con la guía de [Factura B](/facturacion/factura-b).
