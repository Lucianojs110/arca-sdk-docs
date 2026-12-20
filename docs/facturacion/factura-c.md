---
title: Factura C
description: Emití facturas electrónicas C mediante Webso ARCA SDK y obtené el Código de Autorización Electrónico.
---

# Factura C

Webso ARCA SDK permite solicitar la autorización de facturas C mediante el servicio WSFEv1 de ARCA.

La factura C se identifica mediante el código de comprobante `11` y es utilizada, entre otros contribuyentes, por responsables monotributistas.

A diferencia de las facturas A y B, no se discrimina el IVA de la operación.

## Datos del ejemplo

Emitiremos una factura C correspondiente a una venta de productos a un consumidor final.

| Concepto | Valor |
| --- | --- |
| Tipo de comprobante | 11 - Factura C |
| Concepto | 1 - Productos |
| Tipo de documento | 99 - Sin identificar |
| Número de documento | 0 |
| Condición IVA del receptor | 5 - Consumidor Final |
| Importe neto | $1.500,00 |
| IVA | $0,00 |
| Importe total | $1.500,00 |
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
New-Item test-factura-c.php -ItemType File
```

```bash
code test-factura-c.php
```

### test-factura-c.php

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
    $voucherType = 11;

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
        'ImpTotal' => 1500.00,
        'ImpTotConc' => 0.00,
        'ImpNeto' => 1500.00,
        'ImpOpEx' => 0.00,
        'ImpTrib' => 0.00,
        'ImpIVA' => 0.00,
        'MonId' => 'PES',
        'MonCotiz' => 1,
        'CondicionIVAReceptorId' => 5,
    ];

    $result = $wsfe->createVoucher($data);

    if (!$result['approved']) {
        echo 'Comprobante rechazado.' . PHP_EOL;

        print_r($result['observations']);

        exit(1);
    }

    echo 'Factura C autorizada.' . PHP_EOL;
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
php test-factura-c.php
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
    'voucher_type' => 11,
    'voucher_number' => 125,
    'observations' => [],
]
```

Los valores son ilustrativos.

## Tratamiento del IVA

En una factura C no se debe enviar la estructura `Iva`.

Para una operación sin tributos adicionales:

```php
'ImpTotal' => 1500.00,
'ImpNeto' => 1500.00,
'ImpTotConc' => 0.00,
'ImpOpEx' => 0.00,
'ImpTrib' => 0.00,
'ImpIVA' => 0.00,
```

El importe neto coincide con el importe total en este ejemplo.

::: warning Importante
No debe confundirse una factura C con una factura A o B gravada al 0%.

En la factura C no corresponde discriminar alícuotas de IVA.
:::

## Identificación del receptor

### Consumidor final sin identificar

Cuando la normativa permite no identificar al receptor:

```php
'DocTipo' => 99,
'DocNro' => 0,
'CondicionIVAReceptorId' => 5,
```

### Consumidor final identificado

```php
'DocTipo' => 96,
'DocNro' => 12345678,
'CondicionIVAReceptorId' => 5,
```

### Responsable Inscripto

```php
'DocTipo' => 80,
'DocNro' => 'CUIT_DEL_RECEPTOR',
'CondicionIVAReceptorId' => 1,
```

Reemplazá los datos ilustrativos por los correspondientes al receptor.

La aplicación debe determinar cuándo es obligatorio identificarlo.

## Facturación de servicios

Para emitir una factura C correspondiente a servicios, modificá el concepto e incorporá las fechas requeridas:

```php
'Concepto' => 2,
'FchServDesde' => '20261201',
'FchServHasta' => '20261231',
'FchVtoPago' => '20270110',
```

Las fechas son ilustrativas y deben adaptarse a la operación.

Consultá la guía de [conceptos de facturación](/facturacion/conceptos).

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

- No incluyas la estructura `Iva`.
- Informá `ImpIVA` con valor cero.
- Utilizá un punto de venta habilitado.
- Conservá el CAE y su vencimiento.
- Coordiná la numeración entre procesos concurrentes.
- No reintentes automáticamente autorizaciones inciertas.

::: info Estado de validación
La emisión de facturas C fue verificada en homologación para productos, servicios, productos y servicios, y operaciones en moneda extranjera.

Las pruebas en producción todavía se encuentran pendientes.
:::

## Siguiente paso

Continuá con la guía de [notas de crédito](/facturacion/notas-de-credito).
