---
title: Configuración
description: Configurá Webso ARCA SDK en aplicaciones PHP y Laravel.
---

# Configuración

Webso ARCA SDK permite configurar los certificados, el contribuyente representado, el entorno y el almacenamiento de tickets.

La configuración pertenece a tu aplicación. No es necesario modificar archivos dentro de `vendor`.

## Parámetros de configuración

| Parámetro | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `cuit` | string | Sí | CUIT del contribuyente representado. |
| `production` | bool | No | Entorno de trabajo. Predeterminado: `false`. |
| `certificate_path` | string | Sí | Ruta del certificado digital. |
| `private_key_path` | string | Sí | Ruta de la clave privada. |
| `private_key_password` | string o null | No | Contraseña de la clave privada. |
| `storage_path` | string | Sí | Directorio base de almacenamiento. |

## Configuración en PHP

### Estructura recomendada

```text
mi-aplicacion/
├── config/
│   └── arca.php
├── storage/
│   ├── certificates/
│   │   ├── homologation/
│   │   │   ├── certificate.crt
│   │   │   └── private.key
│   │   └── production/
│   └── tickets/
├── public/
├── vendor/
├── test-arca.php
└── composer.json
```

### Crear el archivo de configuración

Desde el directorio raíz de tu aplicación:

::: code-group

```powershell [Windows]
New-Item config/arca.php -ItemType File
```

```bash [Linux / macOS]
touch config/arca.php
```

:::

### config/arca.php

```php
<?php

declare(strict_types=1);

$basePath = dirname(__DIR__);

$production = false;

$environment = $production
    ? 'production'
    : 'homologation';

return [
    'cuit' => 'TU_CUIT',

    'production' => $production,

    'certificate_path' =>
        $basePath . "/storage/certificates/{$environment}/certificate.crt",

    'private_key_path' =>
        $basePath . "/storage/certificates/{$environment}/private.key",

    'private_key_password' => null,

    'storage_path' => $basePath . '/storage',
];
```

Reemplazá `TU_CUIT` por la CUIT del contribuyente, utilizando 11 dígitos sin guiones.

### Inicializar la librería

En el archivo `test-arca.php`, ubicado en la raíz de tu aplicación:

```php
<?php

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;

$config = require __DIR__ . '/config/arca.php';

$arca = new Arca($config);

echo $arca->cuit() . PHP_EOL;
echo $arca->environment() . PHP_EOL;
```

Ejecutá:

```bash
php test-arca.php
```

## Configuración en Laravel

En Laravel utilizaremos el archivo `.env` para definir los parámetros de configuración y el directorio privado de almacenamiento para proteger los certificados.

### Estructura recomendada

```text
mi-aplicacion/
├── app/
├── config/
│   └── arca.php
├── storage/
│   └── app/
│       └── private/
│           └── arca/
│               ├── certificates/
│               │   ├── homologation/
│               │   │   ├── certificate.crt
│               │   │   └── private.key
│               │   └── production/
│               └── tickets/
├── .env
└── composer.json
```

### Variables de entorno

Agregá las siguientes variables al archivo `.env` de tu aplicación Laravel:

```dotenv
ARCA_CUIT=TU_CUIT
ARCA_PRODUCTION=false
ARCA_PRIVATE_KEY_PASSWORD=
```

### Crear los directorios

Desde el directorio raíz de Laravel:

::: code-group

```powershell [Windows]
New-Item -ItemType Directory -Force -Path storage/app/private/arca/certificates/homologation, storage/app/private/arca/certificates/production
```

```bash [Linux / macOS]
mkdir -p storage/app/private/arca/certificates/{homologation,production}
```

:::

### Crear el archivo de configuración

::: code-group

```powershell [Windows]
New-Item config/arca.php -ItemType File
```

```bash [Linux / macOS]
touch config/arca.php
```

:::

### config/arca.php

```php
<?php

$production = env('ARCA_PRODUCTION', false);

$environment = $production
    ? 'production'
    : 'homologation';

$storagePath = storage_path('app/private/arca');

$password = env('ARCA_PRIVATE_KEY_PASSWORD');

return [
    'cuit' => (string) env('ARCA_CUIT', ''),

    'production' => $production,

    'certificate_path' =>
        $storagePath . "/certificates/{$environment}/certificate.crt",

    'private_key_path' =>
        $storagePath . "/certificates/{$environment}/private.key",

    'private_key_password' =>
        $password === null || $password === ''
            ? null
            : (string) $password,

    'storage_path' => $storagePath,
];
```

### Limpiar la caché de configuración

```bash
php artisan config:clear
```

### Inicializar la librería

Desde cualquier controlador, servicio, componente Livewire o comando Artisan:

```php
use Webso\Arca\Arca;

$arca = new Arca(config('arca'));
```

No es necesario cargar manualmente `vendor/autoload.php`, ya que Laravel se encarga de hacerlo.

### Probar la configuración

Ejecutá:

```bash
php artisan tinker
```

Dentro de Tinker:

```php
$arca = new \Webso\Arca\Arca(config('arca'));

$arca->cuit();

$arca->environment();
```

El entorno esperado es:

```text
homologation
```

::: info Alcance de la prueba
Esta prueba verifica la inicialización del SDK. No realiza una autenticación ante ARCA ni emite comprobantes.
:::

Para registrar la librería en el contenedor de servicios y utilizar inyección de dependencias, consultá la guía de [integración con Laravel](/guia/laravel).

## Entornos disponibles

| Valor de production | Entorno |
| --- | --- |
| `false` | Homologación |
| `true` | Producción |

Cada entorno requiere sus propios certificados y autorizaciones.

::: danger Producción
Los comprobantes autorizados en producción tienen validez fiscal.

Durante el desarrollo, mantené `production` en `false`.
:::

## Consultar la configuración

Una vez inicializada la instancia, los siguientes métodos funcionan tanto en PHP como en Laravel.

```php
$arca->cuit();

$arca->environment();

$arca->isHomologation();

$arca->isProduction();

$arca->config();
```

## Almacenamiento de tickets

La librería crea automáticamente los directorios necesarios para almacenar los tickets.

```text
storage_path/
└── tickets/
    ├── homologation/
    └── production/
```

El usuario que ejecuta PHP debe tener permisos de lectura y escritura sobre los directorios correspondientes.

No es necesario crear manualmente los archivos de tickets.

## Configuración para múltiples contribuyentes

Podés inicializar diferentes instancias del SDK proporcionando una configuración independiente para cada contribuyente.

```php
$empresaA = new Arca($configEmpresaA);

$empresaB = new Arca($configEmpresaB);
```

Cada configuración debe identificar la CUIT representada, los certificados correspondientes y el almacenamiento de tickets.

Evitá duplicar el almacenamiento de tickets para un mismo certificado, servicio y entorno, ya que podría generar solicitudes de autenticación innecesarias.

## Seguridad

- No almacenes certificados ni claves privadas dentro de `public`.
- No modifiques archivos dentro de `vendor`.
- No publiques credenciales reales en Git.
- Protegé los directorios de almacenamiento.
- Utilizá certificados independientes para cada entorno.

Consultá la guía de [seguridad](/referencia/seguridad).

## Siguiente paso

Continuá con la guía de [certificados digitales](/guia/certificados).
