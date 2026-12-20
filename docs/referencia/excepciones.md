---
title: Excepciones
description: Administrá los errores y excepciones de Webso ARCA SDK.
---

# Excepciones

Webso ARCA SDK utiliza excepciones específicas para identificar errores de configuración, validación, autenticación, comunicación y almacenamiento.

Todas las excepciones propias del SDK heredan de `ArcaException`, que extiende la clase `RuntimeException` de PHP.

## Jerarquía de excepciones

```text
RuntimeException
└── ArcaException
    ├── CertificateException
    ├── AuthenticationException
    ├── ConnectionException
    ├── ValidationException
    ├── WebServiceException
    └── StorageException
```

Todas pertenecen al namespace:

```php
Webso\Arca\Exceptions
```

## Tipos de excepciones

| Excepción | Descripción |
| --- | --- |
| `ArcaException` | Excepción base del SDK. |
| `CertificateException` | Problemas con certificados o claves privadas. |
| `AuthenticationException` | Errores durante la autenticación con WSAA. |
| `ConnectionException` | Errores de comunicación con los servicios. |
| `ValidationException` | Datos o parámetros inválidos. |
| `WebServiceException` | Errores informados por ARCA o respuestas inválidas. |
| `StorageException` | Problemas de almacenamiento de tickets. |

## Capturar cualquier excepción del SDK

```php
use Webso\Arca\Exceptions\ArcaException;

try {
    $types = $arca->wsfe()->getVoucherTypes();

} catch (ArcaException $exception) {
    echo $exception->getMessage();
    echo $exception->getCode();
}
```

## CertificateException

Identifica problemas relacionados con los certificados digitales y las claves privadas.

```php
use Webso\Arca\Exceptions\CertificateException;

try {
    $ticket = $arca->getAccessTicket('wsfe');

} catch (CertificateException $exception) {
    echo $exception->getMessage();
}
```

Puede producirse cuando:

- El certificado o la clave privada no existen.
- Los archivos son inválidos.
- El certificado está vencido.
- La clave privada no corresponde al certificado.
- No es posible leer los archivos.

## AuthenticationException

Identifica errores durante la generación de solicitudes de acceso y la autenticación con WSAA.

```php
use Webso\Arca\Exceptions\AuthenticationException;

try {
    $ticket = $arca->getAccessTicket('wsfe');

} catch (AuthenticationException $exception) {
    if (
        $exception->getCode()
        === AuthenticationException::SERVICE_NOT_AUTHORIZED
    ) {
        echo 'El certificado no está autorizado para este servicio.';
    }
}
```

## ConnectionException

Identifica errores de comunicación con los servicios de ARCA.

Además de los métodos estándar de PHP, proporciona:

| Método | Retorno | Descripción |
| --- | --- | --- |
| `isUncertain()` | `bool` | Indica si el resultado de una autorización es incierto. |

```php
use Webso\Arca\Exceptions\ConnectionException;

try {
    $result = $arca->wsfe()->createVoucher($data);

} catch (ConnectionException $exception) {
    if ($exception->isUncertain()) {
        echo 'El resultado de la autorización es incierto.';
    } else {
        echo $exception->getMessage();
    }
}
```

::: danger Autorizaciones inciertas
Si `isUncertain()` devuelve `true`, el comprobante podría haber sido autorizado por ARCA.

Consultá el comprobante original antes de considerar una nueva solicitud. No reintentes automáticamente.
:::

## ValidationException

Identifica parámetros o datos inválidos detectados por el SDK.

```php
use Webso\Arca\Exceptions\ValidationException;

try {
    $arca->wsfe()->getLastVoucher(0, 11);

} catch (ValidationException $exception) {
    echo $exception->getMessage();
}
```

Las validaciones locales no reemplazan las validaciones fiscales realizadas por ARCA.

## WebServiceException

Permite acceder a los errores y eventos informados por los servicios de ARCA.

### Métodos adicionales

| Método | Retorno | Descripción |
| --- | --- | --- |
| `getService()` | `string` | Servicio involucrado. |
| `getOperation()` | `string` | Operación ejecutada. |
| `getErrors()` | `array` | Errores informados. |
| `getEvents()` | `array` | Eventos informados. |
| `hasErrorCode(int $code)` | `bool` | Comprueba un código de error remoto. |

```php
use Webso\Arca\Exceptions\WebServiceException;

try {
    $person = $arca->padron()->getPerson($cuit);

} catch (WebServiceException $exception) {
    echo $exception->getService();
    echo $exception->getOperation();

    print_r($exception->getErrors());
    print_r($exception->getEvents());
}
```

## StorageException

Identifica errores relacionados con el almacenamiento de tickets.

```php
use Webso\Arca\Exceptions\StorageException;

try {
    $ticket = $arca->getAccessTicket('wsfe');

} catch (StorageException $exception) {
    echo $exception->getMessage();
}
```

Puede producirse por problemas de permisos, lectura, escritura, creación de directorios o bloqueo de archivos.

## Rechazos y observaciones

No todos los resultados negativos generan excepciones.

Una solicitud de autorización puede devolver un comprobante rechazado:

```php
$result = $arca->wsfe()->createVoucher($data);

if (!$result['approved']) {
    print_r($result['observations']);
}
```

Un comprobante aprobado también puede contener observaciones.

```php
if ($result['approved']) {
    echo $result['cae'];

    if (!empty($result['observations'])) {
        print_r($result['observations']);
    }
}
```

La aplicación debe controlar tanto las excepciones como el resultado de la autorización.

## Códigos internos y códigos de ARCA

El método `getCode()` permite acceder al código de la excepción.

Los códigos internos del SDK no deben confundirse con los códigos de error informados por ARCA.

Para consultar errores remotos, utilizá `getErrors()` o `hasErrorCode()` cuando la excepción sea de tipo `WebServiceException`.

## Consideraciones

- Capturá las excepciones específicas antes de `ArcaException`.
- No ignores los errores de autorización.
- No expongas certificados, claves privadas, tokens ni firmas.
- Registrá los errores de forma segura.
- No reintentes automáticamente autorizaciones inciertas.

## Siguiente paso

Consultá la [referencia de códigos de error](/referencia/errores).
