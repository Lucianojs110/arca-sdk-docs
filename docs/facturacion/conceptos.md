---
title: Conceptos de facturación
description: Emití comprobantes electrónicos de productos, servicios o ambos mediante Webso ARCA SDK.
---

# Conceptos de facturación

WSFEv1 permite identificar la naturaleza de una operación mediante el campo `Concepto`.

Según el concepto seleccionado, puede ser necesario informar fechas adicionales en la solicitud de autorización.

## Conceptos disponibles

| Código | Concepto |
| --- | --- |
| 1 | Productos |
| 2 | Servicios |
| 3 | Productos y servicios |

Podés consultar los conceptos directamente desde ARCA:

```php
$concepts = $arca->wsfe()->getConceptTypes();

print_r($concepts);
```

Este método utiliza la operación `FEParamGetTiposConcepto`.

## Productos

Para facturar exclusivamente productos, utilizá el concepto `1`.

```php
'Concepto' => 1,
```

No corresponde incluir las fechas de prestación de servicios ni de vencimiento de pago asociadas a los conceptos 2 y 3.

## Servicios

Para facturar servicios, utilizá el concepto `2`.

```php
'Concepto' => 2,
'FchServDesde' => '20261201',
'FchServHasta' => '20261231',
'FchVtoPago' => '20270110',
```

## Productos y servicios

Cuando una misma operación incluye productos y servicios, utilizá el concepto `3`.

```php
'Concepto' => 3,
'FchServDesde' => '20261201',
'FchServHasta' => '20261231',
'FchVtoPago' => '20270110',
```

Las fechas anteriores son ilustrativas y deben adaptarse a la operación.

## Campos adicionales

Los conceptos `2` y `3` requieren los siguientes campos:

| Campo | Descripción |
| --- | --- |
| `FchServDesde` | Fecha de inicio del servicio. |
| `FchServHasta` | Fecha de finalización del servicio. |
| `FchVtoPago` | Fecha de vencimiento del pago. |

Todas las fechas deben utilizar el formato `AAAAMMDD`.

Por ejemplo:

```text
20261201 = 01/12/2026
```

## Ejemplo completo: factura C de servicios

Desde el directorio raíz de tu aplicación, creá el archivo:

```powershell
New-Item test-servicios.php -ItemType File
```

```bash
code test-servicios.php
```

### test-servicios.php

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

    $today = new DateTimeImmutable(
        'now',
        new DateTimeZone('America/Argentina/Buenos_Aires')
    );

    $serviceFrom = $today->modify('first day of this month');
    $serviceTo = $today;
    $paymentDue = $today->modify('+10 days');

    $data = [
        'PtoVta' => $pointOfSale,
        'CbteTipo' => $voucherType,
        'Concepto' => 2,
        'DocTipo' => 99,
        'DocNro' => 0,
        'CbteDesde' => $number,
        'CbteHasta' => $number,
        'CbteFch' => $today->format('Ymd'),

        'FchServDesde' => $serviceFrom->format('Ymd'),
        'FchServHasta' => $serviceTo->format('Ymd'),
        'FchVtoPago' => $paymentDue->format('Ymd'),

        'ImpTotal' => 15000.00,
        'ImpTotConc' => 0.00,
        'ImpNeto' => 15000.00,
        'ImpOpEx' => 0.00,
        'ImpTrib' => 0.00,
        'ImpIVA' => 0.00,
        'MonId' => 'PES',
        'MonCotiz' => 1,
        'CondicionIVAReceptorId' => 5,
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
php test-servicios.php
```

Para probar una operación que incluya productos y servicios, modificá el campo `Concepto`:

```php
'Concepto' => 3,
```

## Validaciones

Webso ARCA SDK comprueba que:

- El concepto sea `1`, `2` o `3`.
- Los conceptos `2` y `3` incluyan las fechas requeridas.
- Las fechas tengan un formato válido.
- La fecha de inicio del servicio no sea posterior a la fecha de finalización.

ARCA realiza las validaciones fiscales adicionales durante la autorización.

::: warning Fechas de facturación
La fecha del comprobante, el período del servicio y el vencimiento del pago representan datos diferentes.

La aplicación debe establecerlos según las características de la operación y los requisitos fiscales vigentes.
:::

## Compatibilidad

Los conceptos pueden utilizarse en facturas A, B y C, así como en las notas de crédito y débito correspondientes, respetando las reglas fiscales aplicables.

::: info Estado de validación
Los tres conceptos fueron probados correctamente mediante facturas C en homologación.

Las pruebas en producción todavía se encuentran pendientes.
:::

## Siguiente paso

Continuá con la guía de [moneda extranjera](/facturacion/moneda-extranjera).
