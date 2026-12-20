---
title: Códigos de error
description: Referencia de los códigos de error internos de Webso ARCA SDK.
---

# Códigos de error

Webso ARCA SDK utiliza códigos internos para identificar errores específicos y facilitar su tratamiento desde la aplicación.

Estos códigos son independientes de los códigos de error informados por ARCA.

## Certificados

Clase: `CertificateException`.

| Código | Constante | Descripción |
| --- | --- | --- |
| 1001 | `CERTIFICATE_NOT_FOUND` | Certificado no encontrado. |
| 1002 | `PRIVATE_KEY_NOT_FOUND` | Clave privada no encontrada. |
| 1003 | `INVALID_CERTIFICATE` | Certificado inválido. |
| 1004 | `INVALID_PRIVATE_KEY` | Clave privada inválida. |
| 1005 | `CERTIFICATE_EXPIRED` | Certificado vencido. |
| 1006 | `CERTIFICATE_NOT_YET_VALID` | Certificado todavía no vigente. |
| 1007 | `KEY_MISMATCH` | La clave privada no corresponde al certificado. |
| 1008 | `CERTIFICATE_READ_ERROR` | Error de lectura del certificado. |
| 1009 | `PRIVATE_KEY_READ_ERROR` | Error de lectura de la clave privada. |

## Autenticación

Clase: `AuthenticationException`.

| Código | Constante | Descripción |
| --- | --- | --- |
| 2001 | `INVALID_SERVICE` | Identificador de servicio inválido. |
| 2002 | `TRA_GENERATION_FAILED` | Error al generar el TRA. |
| 2003 | `CMS_SIGNING_FAILED` | Error al firmar el CMS. |
| 2004 | `LOGIN_FAILED` | Error de autenticación. |
| 2005 | `INVALID_RESPONSE` | Respuesta de WSAA inválida. |
| 2006 | `INVALID_ACCESS_TICKET` | Ticket de acceso inválido. |
| 2007 | `EXPIRED_ACCESS_TICKET` | Ticket de acceso vencido. |
| 2008 | `SERVICE_NOT_AUTHORIZED` | Servicio no autorizado. |
| 2009 | `ALREADY_AUTHENTICATED` | Ya existe una autenticación vigente. |

## Comunicación

Clase: `ConnectionException`.

| Código | Constante | Descripción |
| --- | --- | --- |
| 3001 | `WSDL_LOAD_FAILED` | Error al cargar el WSDL. |
| 3002 | `SOAP_CLIENT_FAILED` | Error al crear el cliente SOAP. |
| 3003 | `REQUEST_FAILED` | Error durante la solicitud. |
| 3004 | `CONNECTION_TIMEOUT` | Tiempo de espera agotado. |
| 3005 | `SERVICE_UNAVAILABLE` | Servicio no disponible. |
| 3006 | `UNCERTAIN_RESULT` | Resultado de autorización incierto. |

::: danger Código 3006
El comprobante podría haber sido autorizado por ARCA.

Consultá el comprobante original antes de considerar una nueva solicitud.
:::

## Validación

Clase: `ValidationException`.

| Código | Constante | Descripción |
| --- | --- | --- |
| 4001 | `REQUIRED_FIELD` | Campo obligatorio faltante. |
| 4002 | `INVALID_FIELD` | Campo inválido. |
| 4003 | `INVALID_AMOUNT` | Importe inválido. |
| 4004 | `INVALID_DATE` | Fecha inválida. |
| 4005 | `INVALID_DOCUMENT` | Documento inválido. |
| 4006 | `INVALID_VOUCHER_TYPE` | Tipo de comprobante inválido. |
| 4007 | `INVALID_POINT_OF_SALE` | Punto de venta inválido. |
| 4008 | `INVALID_VOUCHER_NUMBER` | Número de comprobante inválido. |
| 4009 | `INVALID_CURRENCY` | Moneda inválida. |
| 4010 | `INVALID_EXCHANGE_RATE` | Cotización inválida. |
| 4011 | `INVALID_ASSOCIATED_VOUCHER` | Comprobante asociado inválido. |
| 4012 | `INVALID_VAT` | Datos de IVA inválidos. |
| 4013 | `INVALID_TAX` | Datos de tributos inválidos. |
| 4014 | `INVALID_QR_DATA` | Datos del QR fiscal inválidos. |
| 4015 | `INVALID_CONFIGURATION` | Configuración inválida. |

## Almacenamiento

Clase: `StorageException`.

| Código | Constante | Descripción |
| --- | --- | --- |
| 6001 | `DIRECTORY_CREATION_FAILED` | Error al crear un directorio. |
| 6002 | `INVALID_PERMISSIONS` | Permisos inválidos. |
| 6003 | `READ_FAILED` | Error de lectura. |
| 6004 | `WRITE_FAILED` | Error de escritura. |
| 6005 | `DELETE_FAILED` | Error de eliminación. |
| 6006 | `TEMPORARY_FILE_FAILED` | Error al crear un archivo temporal. |
| 6007 | `LOCK_FAILED` | Error de bloqueo. |
| 6008 | `SERIALIZATION_FAILED` | Error de serialización. |
| 6009 | `INVALID_CALLBACK_RESULT` | Resultado inválido de la operación sincronizada. |

::: info Disponibilidad
Esta referencia incluye las constantes definidas por el SDK.

No todos los códigos tienen necesariamente una ruta de ejecución específica en la implementación actual.
:::

## Errores informados por ARCA

La clase `WebServiceException` permite recuperar los errores originales del servicio.

```php
use Webso\Arca\Exceptions\WebServiceException;

try {
    $types = $arca->wsfe()->getVoucherTypes();

} catch (WebServiceException $exception) {
    print_r($exception->getErrors());
}
```

Los códigos remotos dependen del servicio y de la operación ejecutada.

Para conocer su significado, consultá la documentación técnica correspondiente de ARCA.

## Utilizar las constantes

Es recomendable utilizar las constantes de las excepciones en lugar de comparar directamente valores numéricos.

```php
use Webso\Arca\Exceptions\CertificateException;

try {
    $ticket = $arca->getAccessTicket('wsfe');

} catch (CertificateException $exception) {
    if (
        $exception->getCode()
        === CertificateException::CERTIFICATE_EXPIRED
    ) {
        echo 'Es necesario renovar el certificado.';
    } else {
        throw $exception;
    }
}
```

## Diagnóstico de errores frecuentes

| Problema | Verificación recomendada |
| --- | --- |
| Certificado inválido | Revisar el archivo y su formato. |
| Servicio no autorizado | Revisar las autorizaciones del certificado. |
| Error SOAP | Verificar conexión, extensión SOAP y disponibilidad del servicio. |
| Error de almacenamiento | Revisar permisos del directorio de tickets. |
| Importe inválido | Revisar la consistencia de los importes fiscales. |
| Resultado incierto | Consultar el comprobante original. |

## Siguiente paso

Continuá con la guía de [seguridad](/referencia/seguridad).
