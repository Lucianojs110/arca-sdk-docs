---
title: Consulta de contribuyentes
description: Consultá personas humanas y jurídicas mediante su CUIT utilizando Webso ARCA SDK.
---

# Consulta de contribuyentes

El método `getPerson()` permite recuperar la información fiscal de un contribuyente mediante su CUIT.

Utiliza la operación `getPersona_v2` del servicio de constancia de inscripción de ARCA.

## Método disponible

```php
$person = $arca->padron()->getPerson($cuit);
```

| Parámetro | Tipo | Descripción |
| --- | --- | --- |
| `$cuit` | `string` | CUIT del contribuyente. |

El método devuelve un arreglo asociativo con la información proporcionada por ARCA.

## Formato de CUIT

La librería admite CUIT con o sin guiones.

Antes de realizar la consulta:

- Elimina espacios y guiones.
- Verifica que contenga 11 dígitos.
- Valida el dígito verificador.

Si la CUIT es inválida, se genera una `ValidationException`.

## Ejemplo completo

Desde el directorio raíz de tu aplicación, creá el archivo:

```powershell
New-Item test-contribuyente.php -ItemType File
```

```bash
code test-contribuyente.php
```

### test-contribuyente.php

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ArcaException;
use Webso\Arca\Exceptions\WebServiceException;

try {
    $config = require __DIR__ . '/config/arca.php';

    $arca = new Arca($config);

    $cuit = 'CUIT_DEL_CONTRIBUYENTE';

    $person = $arca->padron()->getPerson($cuit);

    echo json_encode(
        $person,
        JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR
    ) . PHP_EOL;

} catch (WebServiceException $exception) {
    echo $exception->getMessage() . PHP_EOL;

    print_r($exception->getErrors());

    exit(1);

} catch (ArcaException $exception) {
    echo $exception->getMessage() . PHP_EOL;

    exit(1);
}
```

Reemplazá `CUIT_DEL_CONTRIBUYENTE` por una CUIT válida y ejecutá:

```bash
php test-contribuyente.php
```

## Estructura de la respuesta

Ejemplo ilustrativo de una persona jurídica:

```php
[
    'datosGenerales' => [
        'idPersona' => 0,
        'tipoPersona' => 'JURIDICA',
        'razonSocial' => 'EMPRESA EJEMPLO SA',
        'estadoClave' => 'ACTIVO',

        'domicilioFiscal' => [
            'direccion' => 'CALLE EJEMPLO 123',
            'localidad' => 'PARANA',
            'descripcionProvincia' => 'ENTRE RIOS',
            'codPostal' => '3100',
        ],
    ],
]
```

La respuesta puede contener información adicional del monotributo, régimen general, impuestos y actividades económicas.

Los campos disponibles dependen del contribuyente consultado.

## Acceder a los datos generales

```php
$person = $arca->padron()->getPerson($cuit);

$generalData = $person['datosGenerales'] ?? [];

$name = $generalData['razonSocial']
    ?? trim(
        ($generalData['apellido'] ?? '') . ' ' .
        ($generalData['nombre'] ?? '')
    );

echo $name;
```

## Errores de consulta

| Excepción | Descripción |
| --- | --- |
| `ValidationException` | CUIT inválida. |
| `AuthenticationException` | Error de autenticación. |
| `ConnectionException` | Error de comunicación. |
| `WebServiceException` | Error informado por el padrón o respuesta inválida. |

Cuando el servicio informa que una persona no existe, la librería genera una excepción en lugar de devolver un arreglo vacío.

Algunas respuestas pueden incluir errores parciales relacionados con el monotributo o el régimen general, junto con datos generales válidos.

## Consideraciones

- La CUIT consultada puede ser diferente de la CUIT configurada para autenticarse.
- La información disponible depende de las autorizaciones del servicio.
- La consulta no modifica información fiscal.
- Evitá registrar o exponer datos personales innecesariamente.
- Una CUIT válida no garantiza que exista en el padrón.

::: warning Homologación
El padrón de homologación puede no contener los mismos contribuyentes que producción.

La autenticación y el manejo de errores fueron verificados. La recuperación exitosa de datos fiscales todavía se encuentra pendiente de validación.
:::

## Siguiente paso

Continuá con la guía de [datos fiscales](/padron/datos-fiscales).
