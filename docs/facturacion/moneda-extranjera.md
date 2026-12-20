---
title: Moneda extranjera
description: Emití comprobantes electrónicos en moneda extranjera y consultá cotizaciones mediante Webso ARCA SDK.
---

# Moneda extranjera

Webso ARCA SDK permite autorizar comprobantes electrónicos en diferentes monedas mediante el servicio WSFEv1 de ARCA.

La moneda y su cotización se informan mediante los campos `MonId` y `MonCotiz`.

## Monedas disponibles

| Código | Moneda |
| --- | --- |
| `PES` | Peso argentino |
| `DOL` | Dólar estadounidense |
| `060` | Euro |

Para consultar el catálogo completo:

```php
$currencies = $arca->wsfe()->getCurrencies();

print_r($currencies);
```

Los identificadores de WSFEv1 no necesariamente coinciden con los códigos internacionales ISO 4217.

## Consultar la cotización

El método `getCurrencyQuotation()` permite obtener la cotización informada por ARCA.

```php
$quotation = $arca->wsfe()
    ->getCurrencyQuotation('DOL');

print_r($quotation);
```

Ejemplo de respuesta:

```php
[
    'MonId' => 'DOL',
    'MonCotiz' => 1191.03,
    'FchCotiz' => '20261218',
]
```

Los valores son ilustrativos.

## Campos de moneda

| Campo | Descripción |
| --- | --- |
| `MonId` | Identificador de moneda. |
| `MonCotiz` | Cotización de la moneda respecto al peso argentino. |
| `CanMisMonExt` | Indicador de cancelación en la misma moneda extranjera. |

El campo `CanMisMonExt` admite los valores `S` o `N`, según corresponda a la modalidad de cancelación de la operación.

La aplicación debe respetar las reglas fiscales de cotización aplicables a cada modalidad.

## Facturación en pesos

```php
'MonId' => 'PES',
'MonCotiz' => 1,
```

## Facturación en dólares

```php
'MonId' => 'DOL',
'MonCotiz' => 1191.03,
'CanMisMonExt' => 'N',
```

::: warning Importes del comprobante
Los importes del comprobante deben expresarse en la moneda seleccionada.

Si la factura es de USD 100, el campo `ImpTotal` debe contener `100.00`, no su equivalente en pesos argentinos.
:::

## Ejemplo completo: factura C en dólares

Desde el directorio raíz de tu aplicación, creá el archivo:

```powershell
New-Item test-moneda-extranjera.php -ItemType File
```

```bash
code test-moneda-extranjera.php
```

### test-moneda-extranjera.php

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
    $currency = 'DOL';

    $quotation = $wsfe->getCurrencyQuotation(
        $currency
    );

    $exchangeRate = $quotation['MonCotiz'];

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
        'ImpTotal' => 100.00,
        'ImpTotConc' => 0.00,
        'ImpNeto' => 100.00,
        'ImpOpEx' => 0.00,
        'ImpTrib' => 0.00,
        'ImpIVA' => 0.00,
        'MonId' => $currency,
        'MonCotiz' => $exchangeRate,
        'CanMisMonExt' => 'N',
        'CondicionIVAReceptorId' => 5,
    ];

    $result = $wsfe->createVoucher($data);

    if (!$result['approved']) {
        echo 'Comprobante rechazado.' . PHP_EOL;

        print_r($result['observations']);

        exit(1);
    }

    echo 'Factura autorizada.' . PHP_EOL;
    echo 'Número: ' . $result['voucher_number'] . PHP_EOL;
    echo 'Moneda: ' . $currency . PHP_EOL;
    echo 'Importe: 100.00' . PHP_EOL;
    echo 'Cotización: ' . $exchangeRate . PHP_EOL;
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
php test-moneda-extranjera.php
```

## Facturas A y B en moneda extranjera

La estructura de IVA también debe expresarse en la moneda seleccionada.

Por ejemplo, para una operación de USD 100 netos con IVA del 21%:

```php
'ImpTotal' => 121.00,
'ImpNeto' => 100.00,
'ImpIVA' => 21.00,
'MonId' => 'DOL',
'MonCotiz' => $exchangeRate,

'Iva' => [
    'AlicIva' => [
        [
            'Id' => 5,
            'BaseImp' => 100.00,
            'Importe' => 21.00,
        ],
    ],
],
```

## Equivalencia en pesos

La aplicación puede calcular el equivalente en pesos para sus registros comerciales.

```php
$total = 100.00;
$exchangeRate = 1191.03;

$totalInPesos = round(
    $total * $exchangeRate,
    2
);
```

Resultado ilustrativo:

```text
USD 100,00 = ARS 119.103,00
```

Este cálculo no modifica los importes enviados a WSFEv1.

## Consultar el comprobante

```php
$voucher = $wsfe->getVoucher(
    $pointOfSale,
    $voucherType,
    $result['voucher_number']
);

if ($voucher !== null) {
    echo $voucher['MonId'];
    echo $voucher['MonCotiz'];
    echo $voucher['ImpTotal'];
}
```

## Consideraciones

- Utilizá los identificadores de moneda informados por ARCA.
- Verificá la fecha y validez fiscal de la cotización.
- Informá todos los importes en la moneda del comprobante.
- Conservá la moneda y cotización originales de cada autorización.
- No confundas la cotización fiscal con la cotización comercial.
- La librería no convierte automáticamente los importes.
- Respetá los requisitos de identificación del receptor.

::: info Estado de validación
La emisión de facturas C en dólares fue verificada en homologación utilizando el código `DOL`.

Las demás monedas, las variantes de cancelación en moneda extranjera y las operaciones en producción todavía requieren pruebas específicas.
:::

## Siguiente paso

Continuá con la guía de [Impuesto al Valor Agregado](/facturacion/iva).
