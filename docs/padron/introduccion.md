---
title: Padrón de contribuyentes
description: Consultá información fiscal de contribuyentes mediante Webso ARCA SDK.
---

# Padrón de contribuyentes

Webso ARCA SDK permite consultar información fiscal de personas humanas y jurídicas mediante el servicio de constancia de inscripción de ARCA.

El servicio permite recuperar datos identificatorios, domicilios fiscales, impuestos, actividades y otra información disponible del contribuyente.

## Servicio utilizado

| Parámetro | Valor |
| --- | --- |
| Servicio | Constancia de inscripción |
| Identificador WSAA | `ws_sr_constancia_inscripcion` |
| Operación principal | `getPersona_v2` |
| Protocolo | SOAP |

Para utilizar este servicio, el certificado debe estar autorizado para acceder a `ws_sr_constancia_inscripcion`.

Consultá la guía de [certificados digitales](/guia/certificados).

## Acceder al servicio

```php
$padron = $arca->padron();
```

La autenticación y administración de tickets se realizan automáticamente cuando una operación los requiere.

El padrón utiliza un ticket de acceso independiente del utilizado para facturación electrónica.

## Métodos disponibles

| Método | Descripción |
| --- | --- |
| `dummy()` | Consulta el estado del servicio. |
| `isAvailable()` | Comprueba la disponibilidad del servicio. |
| `getPerson()` | Recupera la información del contribuyente. |
| `getGeneralData()` | Recupera los datos generales. |
| `getFiscalAddress()` | Recupera el domicilio fiscal. |
| `getName()` | Recupera el nombre o razón social. |
| `getStatus()` | Recupera el estado de la clave fiscal del contribuyente informado por el padrón. |
| `isActive()` | Comprueba si el estado informado es `ACTIVO`. |

## Consultar el estado del servicio

Desde el directorio raíz de tu aplicación, creá el archivo:

```powershell
New-Item test-padron.php -ItemType File
```

```bash
code test-padron.php
```

### test-padron.php

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ArcaException;

try {
    $config = require __DIR__ . '/config/arca.php';

    $arca = new Arca($config);

    $status = $arca->padron()->dummy();

    print_r($status);

} catch (ArcaException $exception) {
    echo $exception->getMessage() . PHP_EOL;

    exit(1);
}
```

Ejecutá:

```bash
php test-padron.php
```

Ejemplo de respuesta:

```php
[
    'app_server' => 'OK',
    'db_server' => 'OK',
    'auth_server' => 'OK',
]
```

Esta operación no requiere un ticket de acceso.

## Consultar un contribuyente

```php
$person = $arca->padron()->getPerson(
    'CUIT_DEL_CONTRIBUYENTE'
);

print_r($person);
```

Reemplazá el valor por una CUIT válida de 11 dígitos.

La respuesta puede contener las siguientes secciones:

| Sección | Información |
| --- | --- |
| `datosGenerales` | Identificación y datos generales. |
| `datosMonotributo` | Información del régimen simplificado. |
| `datosRegimenGeneral` | Impuestos y actividades del régimen general. |
| `metadata` | Información adicional de la respuesta. |

Las secciones disponibles dependen del contribuyente y de la respuesta del servicio.

## Consideraciones

- El SDK valida el formato y dígito verificador de la CUIT.
- El servicio requiere autorización independiente de WSFEv1.
- Las consultas no modifican información fiscal.
- La librería no determina automáticamente la condición frente al IVA.
- El estado `ACTIVO` no garantiza por sí solo la habilitación para facturar.
- Los datos obtenidos deben tratarse de forma segura.

::: info Estado de validación
La autenticación, reutilización de tickets, disponibilidad del servicio y recepción de errores fueron verificadas en homologación.

La recuperación exitosa de datos de un contribuyente y las pruebas en producción todavía se encuentran pendientes.
:::

## Siguiente paso

Continuá con la guía de [consulta de contribuyentes](/padron/consultas).
