---
title: Referencia de métodos
description: Referencia de los métodos públicos disponibles en Webso ARCA SDK.
---

# Referencia de métodos

Esta sección reúne los principales métodos públicos de Webso ARCA SDK, organizados por funcionalidad.

## Inicialización

```php
use Webso\Arca\Arca;

$config = require __DIR__ . '/config/arca.php';

$arca = new Arca($config);
```

## Clase principal

Namespace: `Webso\Arca\Arca`.

| Método | Retorno | Descripción |
| --- | --- | --- |
| `config()` | `ArcaConfig` | Configuración de la instancia. |
| `cuit()` | `string` | CUIT configurada. |
| `environment()` | `string` | Entorno actual. |
| `isProduction()` | `bool` | Comprueba si utiliza producción. |
| `isHomologation()` | `bool` | Comprueba si utiliza homologación. |
| `certificates()` | `CertificateManager` | Administrador de certificados. |
| `tickets()` | `TicketManager` | Administrador de tickets. |
| `getAccessTicket($service)` | `AccessTicket` | Obtiene un ticket de acceso. |
| `hasValidTicket($service)` | `bool` | Comprueba si existe un ticket válido. |
| `wsfe()` | `WsfeClient` | Cliente de facturación electrónica. |
| `padron()` | `PadronClient` | Cliente del padrón. |

## Autenticación

```php
$ticket = $arca->getAccessTicket('wsfe');
```

### Servicios disponibles

| Identificador | Servicio |
| --- | --- |
| `wsfe` | Facturación electrónica. |
| `ws_sr_constancia_inscripcion` | Constancia de inscripción. |

### TicketManager

```php
$tickets = $arca->tickets();
```

| Método | Retorno |
| --- | --- |
| `getTicket(string $service)` | `AccessTicket` |
| `getCachedTicket(string $service)` | `AccessTicket\|null` |
| `hasValidTicket(string $service)` | `bool` |
| `needsRenewal(string $service)` | `bool` |

### AccessTicket

| Método | Retorno |
| --- | --- |
| `token()` | `string` |
| `sign()` | `string` |
| `isExpired()` | `bool` |
| `isValid(int $marginSeconds = 60)` | `bool` |
| `remainingSeconds()` | `int` |

Propiedades públicas:

| Propiedad | Tipo |
| --- | --- |
| `generationTime` | `DateTimeImmutable` |
| `expirationTime` | `DateTimeImmutable` |

Consultá la guía de [autenticación](/autenticacion/wsaa).

## Facturación electrónica

Namespace: `Webso\Arca\Billing\WsfeClient`.

```php
$wsfe = $arca->wsfe();
```

### Estado del servicio

| Método | Retorno |
| --- | --- |
| `dummy()` | `array` |
| `isAvailable()` | `bool` |

### Parámetros fiscales

| Método | Retorno |
| --- | --- |
| `getVoucherTypes()` | `array` |
| `getDocumentTypes()` | `array` |
| `getVatTypes()` | `array` |
| `getConceptTypes()` | `array` |
| `getCurrencies()` | `array` |
| `getPointsOfSale()` | `array` |
| `getTaxTypes()` | `array` |
| `getOptionalTypes()` | `array` |
| `getReceiverVatConditions(?string $voucherClass = null)` | `array` |
| `getCurrencyQuotation(string $currencyId)` | `array` |
| `getMaxVouchersPerRequest()` | `int` |

Consultá la guía de [parámetros fiscales](/facturacion/parametros).

### Numeración

| Método | Retorno |
| --- | --- |
| `getLastVoucher(int $pointOfSale, int $voucherType)` | `int` |
| `getNextVoucherNumber(int $pointOfSale, int $voucherType)` | `int` |

```php
$number = $wsfe->getNextVoucherNumber(1, 11);
```

### Autorización

| Método | Retorno |
| --- | --- |
| `createVoucher(array $data)` | `array` |

```php
$result = $wsfe->createVoucher($data);
```

El arreglo `$data` debe contener todos los campos fiscales requeridos.

Consultá las guías de [Factura A](/facturacion/factura-a), [Factura B](/facturacion/factura-b) y [Factura C](/facturacion/factura-c).

### Consultas

| Método | Retorno |
| --- | --- |
| `getVoucher(int $pointOfSale, int $voucherType, int $voucherNumber)` | `array\|null` |
| `voucherExists(int $pointOfSale, int $voucherType, int $voucherNumber)` | `bool` |

```php
$voucher = $wsfe->getVoucher(1, 11, 125);
```

### QR fiscal

| Método | Retorno |
| --- | --- |
| `getQrData(array $voucher)` | `array` |
| `getQrJson(array $voucher)` | `string` |
| `getQrBase64(array $voucher)` | `string` |
| `getQrUrl(array $voucher)` | `string` |

```php
if ($voucher !== null) {
    $url = $wsfe->getQrUrl($voucher);
}
```

Consultá la guía de [QR fiscal](/facturacion/qr).

## Padrón de contribuyentes

Namespace: `Webso\Arca\Padron\PadronClient`.

```php
$padron = $arca->padron();
```

| Método | Retorno |
| --- | --- |
| `dummy()` | `array` |
| `isAvailable()` | `bool` |
| `getPerson(string $cuit)` | `array` |
| `getGeneralData(string $cuit)` | `array` |
| `getFiscalAddress(string $cuit)` | `array\|null` |
| `getName(string $cuit)` | `string` |
| `getStatus(string $cuit)` | `string\|null` |
| `isActive(string $cuit)` | `bool` |

Consultá la guía de [padrón de contribuyentes](/padron/introduccion).

## Convenciones

- Los métodos utilizan nombres en inglés.
- Los datos fiscales conservan los nombres de campos utilizados por ARCA.
- Las consultas devuelven arreglos asociativos cuando corresponde.
- Los errores se gestionan mediante excepciones.
- La autenticación se realiza automáticamente cuando es necesaria.

Esta referencia resume los métodos principales de integración y no incluye todos los componentes internos del SDK.

## Siguiente paso

Continuá con la [referencia de excepciones](/referencia/excepciones).
