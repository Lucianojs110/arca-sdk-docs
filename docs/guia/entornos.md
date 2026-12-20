---
title: Homologación y producción
description: Configurá y administrá los entornos de homologación y producción de Webso ARCA SDK.
---

# Homologación y producción

ARCA dispone de dos entornos independientes para acceder a sus servicios web.

Webso ARCA SDK permite trabajar con ambos entornos mediante el parámetro `production`, sin necesidad de modificar el código interno de la librería.

## Diferencias entre entornos

| Característica | Homologación | Producción |
| --- | --- | --- |
| Finalidad | Desarrollo y pruebas | Operaciones reales |
| Validez fiscal | No | Sí |
| Certificados | De homologación | De producción |
| Autorizaciones | Independientes | Independientes |
| Tickets de acceso | Independientes | Independientes |
| Numeración de comprobantes | De prueba | Fiscal |
| Parámetro `production` | `false` | `true` |

::: danger Operaciones reales
Los comprobantes autorizados en producción tienen validez fiscal.

No utilices el entorno de producción para realizar pruebas de emisión de comprobantes.
:::

## Entorno predeterminado

Por seguridad, Webso ARCA SDK utiliza homologación de forma predeterminada.

En el archivo `config/arca.php` de tu aplicación:

```php
'production' => false,
```

Para utilizar producción:

```php
'production' => true,
```

El valor debe ser booleano.

No utilices cadenas de texto como `'true'` o `'false'`.

## Separar las configuraciones

Aunque es posible utilizar un único archivo de configuración, recomendamos mantener archivos independientes para cada entorno.

Esto permite evitar cambios accidentales de credenciales y reducir el riesgo de realizar operaciones fiscales durante las pruebas.

Todos los archivos deben ubicarse dentro de tu aplicación, fuera del directorio `vendor`.

## Estructura del proyecto

A partir de las guías anteriores, incorporaremos dos archivos de configuración adicionales.

```text
mi-aplicacion/
├── config/
│   ├── arca.php
│   ├── arca-homologation.php
│   └── arca-production.php
├── storage/
│   ├── certificates/
│   │   ├── homologation/
│   │   │   ├── certificate.crt
│   │   │   └── private.key
│   │   └── production/
│   │       ├── certificate.crt
│   │       └── private.key
│   └── tickets/
│       ├── homologation/
│       └── production/
├── public/
├── vendor/
├── test-arca.php
├── composer.json
├── composer.lock
└── .gitignore
```

El archivo `config/arca.php` continuará siendo el punto de entrada de la configuración.

Los archivos adicionales contendrán las credenciales específicas de cada entorno.

## Crear la configuración de homologación

Desde el directorio raíz de tu aplicación, creá el siguiente archivo.

### Windows

```powershell
New-Item config/arca-homologation.php -ItemType File
```

### Linux o macOS

```bash
touch config/arca-homologation.php
```

### Ubicación

```text
mi-aplicacion/config/arca-homologation.php
```

### Contenido completo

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

Reemplazá `TU_CUIT` por la CUIT representada, utilizando 11 dígitos sin guiones.

Esta configuración utilizará los certificados obtenidos mediante WSASS.

## Crear la configuración de producción

Desde el directorio raíz de tu aplicación, creá el siguiente archivo.

### Windows

```powershell
New-Item config/arca-production.php -ItemType File
```

### Linux o macOS

```bash
touch config/arca-production.php
```

### Ubicación

```text
mi-aplicacion/config/arca-production.php
```

### Contenido completo

```php
<?php

declare(strict_types=1);

$basePath = dirname(__DIR__);

return [
    'cuit' => 'TU_CUIT',

    'production' => true,

    'certificate_path' =>
        $basePath . '/storage/certificates/production/certificate.crt',

    'private_key_path' =>
        $basePath . '/storage/certificates/production/private.key',

    'private_key_password' => null,

    'storage_path' => $basePath . '/storage',
];
```

Reemplazá `TU_CUIT` por la CUIT representada en producción.

Los certificados deben haber sido emitidos para este entorno y contar con las autorizaciones correspondientes.

::: warning Credenciales independientes
No utilices certificados de homologación en producción ni certificados de producción en homologación.
:::

## Seleccionar el entorno

Ahora modificaremos el archivo `config/arca.php` creado anteriormente.

Este archivo será responsable de seleccionar la configuración correspondiente.

### Ubicación

```text
mi-aplicacion/config/arca.php
```

### Contenido completo

```php
<?php

declare(strict_types=1);

$environment = getenv('ARCA_ENVIRONMENT');

if ($environment === false) {
    $environment = 'homologation';
}

return match ($environment) {
    'homologation' => require __DIR__ . '/arca-homologation.php',

    'production' => require __DIR__ . '/arca-production.php',

    default => throw new InvalidArgumentException(
        'El entorno de ARCA configurado no es válido.'
    ),
};
```

La variable `ARCA_ENVIRONMENT` permite seleccionar el entorno sin modificar los archivos PHP.

Los valores admitidos son:

| Valor | Entorno |
| --- | --- |
| `homologation` | Homologación |
| `production` | Producción |

Si la variable no está definida, se utilizará homologación.

Si contiene un valor inválido, la aplicación lanzará una excepción.

::: info Configuración de la aplicación
La variable `ARCA_ENVIRONMENT` forma parte de este ejemplo de integración.

No es una variable obligatoria de Webso ARCA SDK.

La librería recibe el arreglo de configuración resultante y utiliza su parámetro `production` para seleccionar los servicios web correspondientes.
:::

## Configurar el entorno desde la terminal

Los siguientes comandos deben ejecutarse desde el directorio raíz de tu aplicación.

### Windows PowerShell

Para seleccionar homologación:

```powershell
$env:ARCA_ENVIRONMENT = "homologation"
```

Para seleccionar producción:

```powershell
$env:ARCA_ENVIRONMENT = "production"
```

Para eliminar la variable de la sesión actual:

```powershell
Remove-Item Env:ARCA_ENVIRONMENT
```

### Linux o macOS

Para seleccionar homologación:

```bash
export ARCA_ENVIRONMENT=homologation
```

Para seleccionar producción:

```bash
export ARCA_ENVIRONMENT=production
```

Para eliminar la variable de la sesión actual:

```bash
unset ARCA_ENVIRONMENT
```

Estas variables se aplican a la sesión de terminal correspondiente y a los procesos iniciados desde ella.

Para aplicaciones web, configurá las variables de entorno mediante los mecanismos disponibles en tu servidor o plataforma de alojamiento.

## Inicializar la librería

La forma de inicializar Webso ARCA SDK no cambia.

Desde cualquier archivo PHP ubicado en el directorio raíz de tu aplicación:

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;

$config = require __DIR__ . '/config/arca.php';

$arca = new Arca($config);
```

La aplicación selecciona la configuración y la librería determina automáticamente los servidores que debe utilizar.

No es necesario configurar manualmente las URLs de ARCA.

## Comprobar el entorno seleccionado

Utilizaremos el archivo `test-arca.php` creado durante las guías anteriores.

Esta prueba permite comprobar el entorno seleccionado sin emitir comprobantes ni solicitar tickets de acceso.

### Ubicación

```text
mi-aplicacion/test-arca.php
```

### Contenido completo

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;

try {
    $config = require __DIR__ . '/config/arca.php';

    $arca = new Arca($config);

    echo 'Webso ARCA SDK' . PHP_EOL;

    echo 'CUIT: ' . $arca->cuit() . PHP_EOL;

    echo 'Entorno: ' . $arca->environment() . PHP_EOL;

    echo 'Homologación: '
        . ($arca->isHomologation() ? 'SI' : 'NO')
        . PHP_EOL;

    echo 'Producción: '
        . ($arca->isProduction() ? 'SI' : 'NO')
        . PHP_EOL;

} catch (Throwable $exception) {
    echo 'Error: ' . $exception->getMessage() . PHP_EOL;

    exit(1);
}
```

### Ejecutar la prueba

```bash
php test-arca.php
```

### Resultado esperado en homologación

```text
Webso ARCA SDK
CUIT: [CUIT configurada]
Entorno: homologation
Homologación: SI
Producción: NO
```

### Resultado esperado en producción

```text
Webso ARCA SDK
CUIT: [CUIT configurada]
Entorno: production
Homologación: NO
Producción: SI
```

Esta prueba verifica únicamente la configuración seleccionada.

No comprueba las autorizaciones fiscales, la validez de los certificados ni la conectividad con ARCA.

## Servidores utilizados

Webso ARCA SDK administra internamente las direcciones de los servicios web mediante la clase `ServiceEndpoints`.

### Autenticación WSAA

Homologación:

```text
https://wsaahomo.afip.gov.ar/ws/services/LoginCms
```

Producción:

```text
https://wsaa.afip.gov.ar/ws/services/LoginCms
```

### Facturación electrónica WSFEv1

Homologación:

```text
https://wswhomo.afip.gov.ar/wsfev1/service.asmx
```

Producción:

```text
https://servicios1.afip.gov.ar/wsfev1/service.asmx
```

### Padrón de contribuyentes

Homologación:

```text
https://awshomo.afip.gov.ar/sr-padron/webservices/personaServiceA5
```

Producción:

```text
https://aws.afip.gov.ar/sr-padron/webservices/personaServiceA5
```

La librería selecciona automáticamente estas direcciones según el entorno configurado.

::: info Dominios de AFIP
Algunos servicios web continúan utilizando dominios históricos de AFIP.

Las direcciones indicadas corresponden a los endpoints configurados actualmente en Webso ARCA SDK.
:::

## Almacenamiento independiente de tickets

Los tickets de acceso se almacenan automáticamente en directorios separados según el entorno.

```text
storage/
└── tickets/
    ├── homologation/
    └── production/
```

Un ticket obtenido en homologación no se reutiliza en producción.

La identificación interna de cada ticket tiene en cuenta:

- El entorno.
- El servicio web solicitado.
- La huella digital del certificado.

No es necesario eliminar los tickets al cambiar de entorno.

Si administrás múltiples contribuyentes representados, recomendamos utilizar directorios de almacenamiento independientes para cada uno.

## Trabajar con ambos entornos simultáneamente

También es posible crear dos instancias independientes de Webso ARCA SDK dentro de una misma aplicación.

### Crear el archivo de prueba

Desde el directorio raíz de tu aplicación, creá:

```text
mi-aplicacion/test-entornos.php
```

### Contenido completo

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;

$homologation = new Arca(
    require __DIR__ . '/config/arca-homologation.php'
);

$production = new Arca(
    require __DIR__ . '/config/arca-production.php'
);

echo 'Instancia 1: '
    . $homologation->environment()
    . PHP_EOL;

echo 'Instancia 2: '
    . $production->environment()
    . PHP_EOL;
```

### Ejecutar la prueba

```bash
php test-entornos.php
```

Resultado esperado:

```text
Instancia 1: homologation
Instancia 2: production
```

Cada instancia utilizará su propia configuración, certificados y entorno.

Esta prueba no realiza operaciones fiscales.

## Proteger los scripts de prueba

Los scripts destinados a emitir comprobantes de prueba deberían verificar explícitamente que la librería se encuentre en homologación.

Después de inicializar `$arca`, incorporá la siguiente validación:

```php
if (!$arca->isHomologation()) {
    throw new RuntimeException(
        'Este script solo puede ejecutarse en homologación.'
    );
}
```

Esta comprobación debe realizarse antes de solicitar la autorización de cualquier comprobante.

La librería permite emitir comprobantes en producción cuando está configurada para hacerlo.

La responsabilidad de impedir operaciones accidentales corresponde a la aplicación que la utiliza.

## Proteger los archivos de configuración

Abrí el archivo `.gitignore` ubicado en el directorio raíz de tu aplicación.

Agregá las siguientes exclusiones si todavía no están presentes:

```gitignore
/vendor/
/storage/

/config/arca.php
/config/arca-homologation.php
/config/arca-production.php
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
```

Nunca publiques configuraciones que contengan contraseñas o credenciales reales.

Podés compartir archivos de ejemplo con valores ficticios para facilitar la configuración de otros desarrolladores.

## Antes de pasar a producción

Antes de habilitar operaciones reales, verificá los siguientes puntos:

- La integración fue probada en homologación.
- El certificado de producción está vigente.
- La clave privada corresponde al certificado.
- La CUIT representada es correcta.
- Los servicios web están autorizados.
- El punto de venta está habilitado para facturación electrónica.
- La aplicación controla la numeración de los comprobantes.
- La aplicación administra correctamente las solicitudes simultáneas.
- Los errores de comunicación no generan reintentos indiscriminados.
- Los comprobantes autorizados se almacenan correctamente.
- Los certificados y tickets están protegidos.
- El servidor mantiene su fecha y hora sincronizadas.
- La configuración de producción fue revisada.

::: warning Resultados inciertos
Si ocurre un error de comunicación durante la autorización de un comprobante, es posible que ARCA haya procesado la solicitud.

Antes de volver a emitirlo, consultá el comprobante correspondiente y verificá su información.

No asumas que un error de conexión significa que el comprobante fue rechazado.
:::

## Estado de validación de la librería

Webso ARCA SDK fue probado en el entorno de homologación.

Las pruebas realizadas incluyen:

- Autenticación mediante WSAA.
- Almacenamiento y reutilización de tickets.
- Emisión de facturas A, B y C.
- Notas de crédito y débito.
- Comprobantes en moneda extranjera.
- Comprobantes con diferentes alícuotas de IVA.
- Comprobantes con tributos.
- Consulta de comprobantes autorizados.
- Generación de URL del QR fiscal.
- Conectividad y autenticación del servicio de padrón.

La renovación efectiva de tickets, las consultas exitosas al padrón y las pruebas de producción todavía se encuentran pendientes de validación.

## Buenas prácticas

- Utilizá homologación durante el desarrollo.
- Mantené configuraciones independientes por entorno.
- No compartas certificados ni claves privadas entre entornos.
- Protegé los archivos mediante permisos restrictivos.
- No elimines tickets vigentes innecesariamente.
- No deshabilites la validación TLS.
- No utilices comprobantes reales para realizar pruebas.
- Controlá explícitamente el entorno antes de emitir comprobantes.

## Siguiente paso

Si utilizás Laravel, continuá con la guía de [integración con Laravel](/guia/laravel).

Si utilizás PHP independiente, podés continuar directamente con la documentación de [autenticación mediante WSAA](/autenticacion/wsaa).
