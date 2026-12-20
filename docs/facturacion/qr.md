---
title: QR fiscal
description: Generá los datos y la URL del código QR fiscal mediante Webso ARCA SDK.
---

# QR fiscal

Webso ARCA SDK permite generar los datos necesarios para construir el código QR fiscal de un comprobante electrónico autorizado mediante CAE.

La librería genera la estructura de datos, su representación JSON, la codificación Base64 y la URL correspondiente.

## Métodos disponibles

| Método | Retorno | Descripción |
| --- | --- | --- |
| `getQrData()` | `array` | Datos del QR fiscal. |
| `getQrJson()` | `string` | Datos en formato JSON. |
| `getQrBase64()` | `string` | JSON codificado en Base64. |
| `getQrUrl()` | `string` | URL completa del QR fiscal. |

Todos los métodos reciben el arreglo obtenido mediante `getVoucher()`.

## Generar la URL

```php
$voucher = $arca->wsfe()->getVoucher(1, 11, 125);

if ($voucher !== null) {
    $qrUrl = $arca->wsfe()->getQrUrl($voucher);

    echo $qrUrl;
}
```

La URL generada utiliza la siguiente estructura:

```text
https://www.arca.gob.ar/fe/qr/?p=DATOS_CODIFICADOS
```

## Ejemplo completo

Desde el directorio raíz de tu aplicación, creá el archivo:

```powershell
New-Item test-qr.php -ItemType File
```

```bash
code test-qr.php
```

### test-qr.php

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ArcaException;

try {
    $config = require __DIR__ . '/config/arca.php';

    $arca = new Arca($config);

    $wsfe = $arca->wsfe();

    $voucher = $wsfe->getVoucher(
        1,
        11,
        125
    );

    if ($voucher === null) {
        throw new RuntimeException(
            'Comprobante no encontrado.'
        );
    }

    $qrData = $wsfe->getQrData($voucher);
    $qrJson = $wsfe->getQrJson($voucher);
    $qrBase64 = $wsfe->getQrBase64($voucher);
    $qrUrl = $wsfe->getQrUrl($voucher);

    echo 'Datos del QR:' . PHP_EOL;

    print_r($qrData);

    echo PHP_EOL . 'JSON:' . PHP_EOL;
    echo $qrJson . PHP_EOL;

    echo PHP_EOL . 'Base64:' . PHP_EOL;
    echo $qrBase64 . PHP_EOL;

    echo PHP_EOL . 'URL:' . PHP_EOL;
    echo $qrUrl . PHP_EOL;

} catch (RuntimeException $exception) {
    echo $exception->getMessage() . PHP_EOL;

    exit(1);
}
```

Reemplazá el punto de venta, tipo y número por los correspondientes a un comprobante autorizado.

```bash
php test-qr.php
```

## Estructura de datos

El método `getQrData()` devuelve un arreglo con la estructura requerida para el QR fiscal.

| Campo | Descripción |
| --- | --- |
| `ver` | Versión del formato. |
| `fecha` | Fecha del comprobante. |
| `cuit` | CUIT del emisor. |
| `ptoVta` | Punto de venta. |
| `tipoCmp` | Tipo de comprobante. |
| `nroCmp` | Número de comprobante. |
| `importe` | Importe total. |
| `moneda` | Identificador de moneda. |
| `ctz` | Cotización. |
| `tipoDocRec` | Tipo de documento del receptor. |
| `nroDocRec` | Número de documento del receptor. |
| `tipoCodAut` | Tipo de código de autorización. |
| `codAut` | Código de autorización. |

El SDK utiliza la versión `1` del formato y el identificador `E` para autorizaciones mediante CAE.

## Generar la imagen del QR

Webso ARCA SDK genera la URL fiscal, pero no genera imágenes QR.

Podés utilizar cualquier librería compatible con códigos QR para convertir la URL en una imagen PNG o SVG e incorporarla al comprobante impreso o PDF.

```php
$qrUrl = $wsfe->getQrUrl($voucher);
```

La URL completa debe utilizarse como contenido del código QR.

::: tip Privacidad
Es recomendable generar la imagen localmente, evitando enviar los datos fiscales del comprobante a servicios externos innecesarios.
:::

## Validaciones

La librería verifica, entre otros datos:

- Que el comprobante esté aprobado.
- Que el tipo de emisión sea CAE.
- Que el CAE contenga 14 dígitos.
- Que la fecha y los importes sean válidos.
- Que la moneda y cotización sean válidas.
- Que los datos de identificación estén presentes.

La generación del QR requiere PHP de 64 bits.

## Excepciones

Si los datos del comprobante son inválidos, se genera una `ValidationException` con el código interno `INVALID_QR_DATA`.

Consultá la [referencia de excepciones](/referencia/excepciones).

## Consideraciones

- Utilizá los datos originales del comprobante autorizado.
- No modifiques los importes ni la cotización.
- No generes el QR a partir de una solicitud rechazada.
- La generación del QR no realiza una nueva autorización.
- Actualmente se admiten comprobantes autorizados mediante CAE, no CAEA.

::: info Estado de validación
La generación de datos, JSON, Base64 y URL fue verificada con comprobantes autorizados en homologación.

La validación mediante el portal público de ARCA y las pruebas en producción todavía se encuentran pendientes.
:::

## Siguiente paso

Continuá con la [introducción al padrón de contribuyentes](/padron/introduccion).
