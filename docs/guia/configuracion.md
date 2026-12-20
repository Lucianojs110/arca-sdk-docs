---
title: Configuración
description: Configurá Webso ARCA SDK dentro de tu aplicación PHP, sin modificar el directorio vendor.
---

# Configuración

Una vez instalada la librería mediante Composer, el siguiente paso es crear la configuración dentro de tu propia aplicación.

Webso ARCA SDK no requiere modificar archivos dentro de `vendor`.

La aplicación es responsable de definir la configuración, administrar sus credenciales y proporcionar los parámetros necesarios al inicializar la librería.

Esta guía está orientada a aplicaciones PHP independientes. Si utilizás Laravel, consultá la guía de [integración con Laravel](/guia/laravel).

## Estructura del proyecto

Utilizaremos la estructura preparada durante la instalación:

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
│   ├── webso/
│   │   └── arca-sdk/
│   └── autoload.php
├── test-arca.php
├── composer.json
├── composer.lock
└── .gitignore
```

Todos los archivos que crearemos pertenecen a tu aplicación.

El directorio `vendor` contiene únicamente las dependencias instaladas mediante Composer.

::: info Estructura recomendada
Esta organización es una recomendación, no una estructura obligatoria impuesta por la librería.

Podés utilizar otros directorios siempre que proporciones las rutas correspondientes en la configuración.
:::

## Crear el archivo de configuración

Desde el directorio raíz de tu aplicación, creá un archivo llamado `arca.php` dentro del directorio `config`.

### Windows

```powershell
New-Item config/arca.php -ItemType File
```

### Linux o macOS

```bash
touch config/arca.php
```

### Ubicación del archivo

```text
mi-aplicacion/config/arca.php
```

### Contenido de config/arca.php

```php
<?php

declare(strict_types=1);

$basePath = dirname(__DIR__);

return [
    'cuit' => 'TU_CUIT',

    'production' => false,

    'certificate_path' =>
        $basePath . '/storage/certificates/homologation/certificate.crt',

    'private_key_path' =>
        $basePath . '/storage/certificates/homologation/private.key',

    'private_key_password' => null,

    'storage_path' => $basePath . '/storage',
];
```

Reemplazá `TU_CUIT` por la CUIT del contribuyente representado, utilizando exactamente 11 dígitos sin guiones.

El archivo devuelve un arreglo PHP que posteriormente será utilizado para inicializar la librería.

::: warning Ubicación de la configuración
El archivo debe estar ubicado en `config/arca.php`, dentro de tu aplicación.

No debe crearse dentro de `vendor/webso/arca-sdk`.
:::

## Parámetros de configuración

| Parámetro | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `cuit` | string | Sí | CUIT del contribuyente representado. |
| `production` | bool | No | Entorno de trabajo. |
| `certificate_path` | string | Sí | Ruta del certificado digital. |
| `private_key_path` | string | Sí | Ruta de la clave privada. |
| `private_key_password` | string o null | No | Contraseña de la clave privada. |
| `storage_path` | string | Sí | Directorio base de almacenamiento. |

### CUIT

Identifica al contribuyente representado ante ARCA.

Dentro de `config/arca.php`, configurá:

```php
'cuit' => 'TU_CUIT',
```

El valor debe contener exactamente 11 dígitos.

La CUIT representada debe contar con las autorizaciones correspondientes para utilizar los servicios web solicitados.

### Entorno de trabajo

Dentro de `config/arca.php`, el parámetro `production` determina el entorno utilizado.

```php
'production' => false,
```

| Valor | Entorno |
| --- | --- |
| `false` | Homologación |
| `true` | Producción |

El valor predeterminado es `false`.

::: danger Producción
Los comprobantes autorizados en producción tienen validez fiscal.

Durante el desarrollo y las pruebas de integración, mantené este parámetro en `false`.
:::

### Certificado digital

El parámetro `certificate_path` indica la ubicación del certificado emitido por ARCA.

```php
'certificate_path' =>
    $basePath . '/storage/certificates/homologation/certificate.crt',
```

Con esta configuración, el archivo deberá estar ubicado en:

```text
mi-aplicacion/storage/certificates/homologation/certificate.crt
```

El certificado debe estar en formato PEM, independientemente de la extensión utilizada.

### Clave privada

El parámetro `private_key_path` indica la ubicación de la clave privada correspondiente al certificado.

```php
'private_key_path' =>
    $basePath . '/storage/certificates/homologation/private.key',
```

El archivo deberá estar ubicado en:

```text
mi-aplicacion/storage/certificates/homologation/private.key
```

La clave privada debe corresponder al certificado digital utilizado.

Si todavía no disponés de estos archivos, consultá la guía de [certificados digitales](/guia/certificados).

### Contraseña de la clave privada

Si la clave privada no está protegida mediante una contraseña, utilizá:

```php
'private_key_password' => null,
```

Si está protegida, proporcioná la contraseña mediante un mecanismo seguro de configuración.

Por ejemplo, utilizando una variable de entorno:

```php
'private_key_password' =>
    getenv('ARCA_PRIVATE_KEY_PASSWORD') ?: null,
```

No almacenes contraseñas reales en archivos versionados.

### Directorio de almacenamiento

El parámetro `storage_path` define el directorio base utilizado por la librería.

```php
'storage_path' => $basePath . '/storage',
```

En nuestro ejemplo corresponde a:

```text
mi-aplicacion/storage/
```

La librería organiza automáticamente los tickets de acceso según el entorno:

```text
storage/
└── tickets/
    ├── homologation/
    └── production/
```

No es necesario crear manualmente los archivos de tickets.

La aplicación debe disponer de permisos suficientes para crear, leer y escribir en los directorios correspondientes.

En sistemas Unix, los directorios de tickets deben tener permisos restrictivos y pertenecer al usuario que ejecuta PHP.

## ¿Por qué utilizamos dirname(__DIR__)?

El archivo de configuración está ubicado dentro del directorio `config`.

Por lo tanto, dentro de `config/arca.php`:

```php
__DIR__
```

Hace referencia a:

```text
mi-aplicacion/config/
```

Mientras que:

```php
dirname(__DIR__)
```

Hace referencia al directorio raíz:

```text
mi-aplicacion/
```

Esto permite construir correctamente las rutas hacia los certificados y el almacenamiento, independientemente del directorio desde el cual se ejecute PHP.

## Inicializar Webso ARCA SDK

Durante la instalación creamos un archivo llamado `test-arca.php` para comprobar que Composer pudiera cargar la librería.

Ahora vamos a reemplazar su contenido para cargar nuestra configuración e inicializar Webso ARCA SDK.

### Ubicación del archivo

```text
mi-aplicacion/test-arca.php
```

Este archivo debe estar en el directorio raíz de tu aplicación, junto a `composer.json`.

### Contenido de test-arca.php

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ArcaException;

try {
    $config = require __DIR__ . '/config/arca.php';

    $arca = new Arca($config);

    echo 'Webso ARCA SDK configurado correctamente.' . PHP_EOL;

    echo 'CUIT: ' . $arca->cuit() . PHP_EOL;

    echo 'Entorno: ' . $arca->environment() . PHP_EOL;

} catch (ArcaException $exception) {
    echo 'Error: ' . $exception->getMessage() . PHP_EOL;

    exit(1);
}
```

### Ejecutar la prueba

Desde el directorio raíz de tu aplicación:

```bash
php test-arca.php
```

### Resultado esperado

```text
Webso ARCA SDK configurado correctamente.
CUIT: [CUIT configurada]
Entorno: homologation
```

El resultado mostrará la CUIT que hayas configurado.

::: info Alcance de la prueba
Esta prueba comprueba que la configuración pueda cargarse y que la librería pueda inicializarse.

Todavía no realiza una autenticación ante ARCA, no verifica completamente los certificados y no emite comprobantes.
:::

## ¿Cómo funciona la configuración?

El proceso de inicialización es el siguiente:

```text
test-arca.php
      │
      ├── vendor/autoload.php
      │
      ├── config/arca.php
      │
      ▼
new Arca($config)
      │
      ▼
Webso ARCA SDK
```

La aplicación carga el archivo de configuración:

```php
$config = require __DIR__ . '/config/arca.php';
```

Y proporciona su contenido a la librería:

```php
$arca = new Arca($config);
```

Webso ARCA SDK no busca automáticamente el archivo `config/arca.php`.

La ubicación y el mecanismo de carga son responsabilidad de la aplicación.

## Consultar la configuración

Los siguientes ejemplos pueden incorporarse al archivo `test-arca.php`, después de inicializar la variable `$arca`.

### Obtener la CUIT

```php
echo $arca->cuit();
```

### Obtener el entorno

```php
echo $arca->environment();
```

Valores posibles:

```text
homologation
production
```

### Comprobar si utiliza homologación

```php
if ($arca->isHomologation()) {
    echo 'Entorno de homologación';
}
```

### Comprobar si utiliza producción

```php
if ($arca->isProduction()) {
    echo 'Entorno de producción';
}
```

### Obtener el objeto de configuración

```php
$config = $arca->config();
```

## Configuración avanzada

Además de utilizar un arreglo PHP, la librería permite trabajar directamente con la clase `ArcaConfig`.

Esta alternativa es opcional y no requiere modificar el archivo `config/arca.php`.

### Ubicación del ejemplo

```text
mi-aplicacion/test-arca.php
```

### Inicializar mediante ArcaConfig

Podés reemplazar el contenido de `test-arca.php` por:

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Configuration\ArcaConfig;

$data = require __DIR__ . '/config/arca.php';

$config = ArcaConfig::fromArray($data);

$arca = new Arca($config);

echo $arca->environment() . PHP_EOL;
```

La clase `ArcaConfig` es inmutable.

Una vez creada, sus propiedades no pueden modificarse.

Ambas formas de inicialización son válidas:

```php
$arca = new Arca($data);
```

```php
$arca = new Arca($config);
```

No es necesario utilizar ambas simultáneamente.

## Configuración para múltiples contribuyentes

Si tu aplicación administra diferentes empresas o contribuyentes, podés utilizar archivos de configuración independientes.

Por ejemplo:

```text
mi-aplicacion/
├── config/
│   ├── arca-empresa-a.php
│   └── arca-empresa-b.php
├── storage/
│   ├── empresa-a/
│   │   ├── certificates/
│   │   └── tickets/
│   └── empresa-b/
│       ├── certificates/
│       └── tickets/
└── vendor/
```

Cada archivo debe devolver su propio arreglo de configuración, indicando la CUIT, las rutas de los certificados y el directorio de almacenamiento correspondiente.

Desde un archivo PHP ubicado en la raíz de la aplicación, podés inicializar las instancias de la siguiente manera:

```php
<?php

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;

$configEmpresaA = require __DIR__ . '/config/arca-empresa-a.php';

$configEmpresaB = require __DIR__ . '/config/arca-empresa-b.php';

$empresaA = new Arca($configEmpresaA);

$empresaB = new Arca($configEmpresaB);
```

::: warning Aislamiento
Utilizá directorios de almacenamiento independientes para cada contribuyente representado.

Esto evita compartir accidentalmente credenciales y tickets entre empresas.
:::

## Manejo de errores

Los errores de configuración se informan mediante excepciones tipadas.

Algunos ejemplos son:

| Situación | Excepción |
| --- | --- |
| CUIT con formato inválido | `ValidationException` |
| Parámetro obligatorio faltante | `ValidationException` |
| Tipo de configuración incorrecto | `ValidationException` |
| Certificado inexistente al utilizarlo | `CertificateException` |
| Error de almacenamiento | `StorageException` |

La referencia completa de excepciones se encuentra disponible en la sección de [excepciones](/referencia/excepciones).

## Proteger los archivos privados

Si utilizás Git, creá o modificá el archivo `.gitignore` ubicado en la raíz de tu aplicación.

### Ubicación del archivo

```text
mi-aplicacion/.gitignore
```

### Contenido recomendado

```gitignore
/vendor/
/storage/

/config/arca.php
/config/arca-empresa-*.php

.env
.env.*
!.env.example

*.key
*.crt
*.pem
*.cer
*.csr
*.p12
*.pfx
*.p7b
*.p7m
```

Si necesitás compartir la estructura de configuración con otros desarrolladores, podés crear un archivo de ejemplo sin credenciales reales:

```text
config/arca.example.php
```

Este archivo puede contener los nombres de los parámetros y valores de referencia, pero nunca claves privadas, contraseñas o tickets reales.

## Seguridad del servidor web

Si tu aplicación utiliza Apache o Nginx, el directorio público debe apuntar exclusivamente a:

```text
mi-aplicacion/public/
```

Los siguientes directorios deben permanecer fuera del acceso público:

```text
config/
storage/
vendor/
```

El archivo `test-arca.php` también debe permanecer fuera del directorio público.

Las pruebas de integración se ejecutarán desde la terminal.

## Buenas prácticas

- Mantené la configuración fuera de `vendor`.
- Separá los certificados de homologación y producción.
- Protegé las claves privadas mediante permisos restrictivos.
- No publiques credenciales en repositorios Git.
- No registres tokens, firmas ni claves privadas en archivos de log.
- No elimines tickets vigentes innecesariamente.
- No deshabilites la validación de certificados TLS.
- Mantené sincronizada la fecha y hora del servidor.

## Siguiente paso

Una vez creada la configuración de tu aplicación, continuá con la guía de [certificados digitales](/guia/certificados).

Allí aprenderás a generar las credenciales necesarias, obtener el certificado emitido por ARCA y ubicar los archivos dentro del directorio `storage/certificates` de tu aplicación.
