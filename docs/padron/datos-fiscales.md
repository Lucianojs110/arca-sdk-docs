---
title: Datos fiscales
description: Recuperá nombres, domicilios fiscales y estados de contribuyentes mediante Webso ARCA SDK.
---

# Datos fiscales

Webso ARCA SDK proporciona métodos auxiliares para acceder a información específica de un contribuyente sin procesar manualmente toda la respuesta del padrón.

## Métodos disponibles

Todos los métodos reciben una CUIT de tipo `string`.

| Método | Retorno | Descripción |
| --- | --- | --- |
| `getGeneralData()` | `array` | Datos generales. |
| `getFiscalAddress()` | `array\|null` | Domicilio fiscal. |
| `getName()` | `string` | Nombre o razón social. |
| `getStatus()` | `string\|null` | Estado informado por el padrón. |
| `isActive()` | `bool` | Indica si el estado es ACTIVO. |

## Datos generales

```php
$data = $arca->padron()->getGeneralData($cuit);

print_r($data);
```

## Nombre o razón social

```php
$name = $arca->padron()->getName($cuit);

echo $name;
```

Para personas humanas, el método obtiene el apellido y nombre.

Para personas jurídicas, obtiene la razón social.

## Domicilio fiscal

```php
$address = $arca->padron()->getFiscalAddress($cuit);

if ($address !== null) {
    print_r($address);
}
```

Ejemplo ilustrativo:

```php
[
    'direccion' => 'CALLE EJEMPLO 123',
    'localidad' => 'PARANA',
    'descripcionProvincia' => 'ENTRE RIOS',
    'codPostal' => '3100',
]
```

## Estado del contribuyente

```php
$status = $arca->padron()->getStatus($cuit);

echo $status ?? 'No informado';
```

Para comprobar si el estado informado es `ACTIVO`:

```php
if ($arca->padron()->isActive($cuit)) {
    echo 'Contribuyente activo.';
}
```

El estado corresponde al campo `estadoClave` informado por el padrón.

No representa por sí solo una autorización para emitir comprobantes.

## Obtener varios datos en una sola consulta

::: tip Rendimiento
Cada método auxiliar realiza una consulta independiente al padrón.

Si necesitás recuperar varios datos del mismo contribuyente, utilizá `getPerson()` una sola vez.
:::

Desde el directorio raíz de tu aplicación, creá el archivo:

```powershell
New-Item test-datos-fiscales.php -ItemType File
```

```bash
code test-datos-fiscales.php
```

### test-datos-fiscales.php

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ArcaException;

try {
    $config = require __DIR__ . '/config/arca.php';

    $arca = new Arca($config);

    $cuit = 'CUIT_DEL_CONTRIBUYENTE';

    $person = $arca->padron()->getPerson($cuit);

    $general = $person['datosGenerales'] ?? [];

    $name = $general['razonSocial']
        ?? trim(
            ($general['apellido'] ?? '') . ' ' .
            ($general['nombre'] ?? '')
        );

    $address = $general['domicilioFiscal'] ?? null;

    $status = $general['estadoClave'] ?? null;

    echo 'Nombre: ' . $name . PHP_EOL;
    echo 'Estado: ' . ($status ?? 'No informado') . PHP_EOL;
    echo 'Activo: ' . ($status === 'ACTIVO' ? 'Sí' : 'No') . PHP_EOL;

    echo 'Domicilio fiscal:' . PHP_EOL;

    print_r($address);

} catch (ArcaException $exception) {
    echo $exception->getMessage() . PHP_EOL;

    exit(1);
}
```

Reemplazá la CUIT del ejemplo y ejecutá:

```bash
php test-datos-fiscales.php
```

## Información tributaria

La respuesta de `getPerson()` también puede contener información del monotributo y del régimen general.

```php
$monotributo = $person['datosMonotributo'] ?? null;

$generalRegime = $person['datosRegimenGeneral'] ?? null;
```

Estas secciones pueden incluir impuestos, actividades económicas y datos del régimen correspondiente.

La ausencia de una sección no permite determinar automáticamente la condición fiscal del contribuyente.

## Consideraciones

- La librería no determina automáticamente la condición frente al IVA.
- Los datos disponibles dependen de la respuesta de ARCA.
- Las consultas no modifican información fiscal.
- Evitá almacenar datos personales innecesarios.

::: info Estado de validación
La autenticación y el manejo de errores del padrón fueron verificados en homologación.

Los métodos de extracción de datos fiscales todavía requieren validación con una respuesta exitosa del servicio.
:::

## Siguiente paso

Continuá con la [referencia de métodos](/referencia/metodos).
