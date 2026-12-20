---
title: Integración con Laravel
description: Integrá Webso ARCA SDK en Laravel utilizando variables de entorno, configuración centralizada y el contenedor de servicios.
---

# Integración con Laravel

Webso ARCA SDK puede integrarse directamente en aplicaciones Laravel.

La librería es independiente del framework, por lo que no requiere adaptadores adicionales, migraciones ni modificaciones dentro del directorio `vendor`.

En esta guía utilizaremos las herramientas nativas de Laravel para administrar la configuración, las credenciales y la instancia de Webso ARCA SDK.

## Instalación

Desde el directorio raíz de tu proyecto Laravel, instalá la librería mediante Composer.

```bash
composer require webso/arca-sdk
```

::: info Disponibilidad
Mientras el paquete no esté publicado en Packagist, utilizá el procedimiento de instalación desde GitHub explicado en la guía de [instalación](/guia/instalacion).
:::

## Estructura del proyecto

La integración utilizará la siguiente estructura:

```text
mi-aplicacion/
├── app/
│   └── Providers/
│       └── AppServiceProvider.php
├── config/
│   └── arca.php
├── routes/
│   ├── console.php
│   └── web.php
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
├── public/
├── vendor/
├── .env
├── .env.example
├── artisan
└── composer.json
```

Todos los archivos de configuración y las credenciales pertenecen a tu aplicación Laravel.

No es necesario modificar ningún archivo dentro de `vendor/webso/arca-sdk`.

## Preparar el almacenamiento

Utilizaremos el directorio privado de almacenamiento de Laravel para guardar los certificados y los tickets de acceso.

### Windows

Desde PowerShell, ubicado en la raíz de tu proyecto:

```powershell
New-Item -ItemType Directory -Force -Path storage/app/private/arca/certificates/homologation, storage/app/private/arca/certificates/production
```

### Linux o macOS

```bash
mkdir -p storage/app/private/arca/certificates/homologation storage/app/private/arca/certificates/production
```

La librería creará automáticamente los directorios de tickets cuando sean necesarios.

## Incorporar los certificados

Si todavía no disponés de un certificado digital, consultá la guía de [certificados digitales](/guia/certificados).

Para trabajar en homologación, guardá los archivos en:

```text
storage/app/private/arca/certificates/homologation/
├── certificate.crt
└── private.key
```

Para trabajar en producción:

```text
storage/app/private/arca/certificates/production/
├── certificate.crt
└── private.key
```

::: danger Almacenamiento privado
No guardes los certificados, las claves privadas ni los tickets dentro de `storage/app/public` o `public/`.

Estos archivos nunca deben estar disponibles mediante el enlace simbólico generado por `php artisan storage:link`.
:::

## Configurar las variables de entorno

Abrí el archivo `.env` ubicado en el directorio raíz de tu aplicación Laravel.

```bash
code .env
```

Agregá las siguientes variables:

```dotenv
# Webso ARCA SDK

ARCA_CUIT=
ARCA_PRODUCTION=false
ARCA_PRIVATE_KEY_PASSWORD=
```

### Descripción de las variables

| Variable | Descripción |
| --- | --- |
| `ARCA_CUIT` | CUIT del contribuyente representado. |
| `ARCA_PRODUCTION` | Determina si se utiliza producción. |
| `ARCA_PRIVATE_KEY_PASSWORD` | Contraseña de la clave privada, si corresponde. |

Completá `ARCA_CUIT` con los 11 dígitos correspondientes, sin guiones.

Para trabajar en homologación:

```dotenv
ARCA_PRODUCTION=false
```

Para trabajar en producción:

```dotenv
ARCA_PRODUCTION=true
```

Si la clave privada no tiene contraseña, dejá vacía la variable `ARCA_PRIVATE_KEY_PASSWORD`.

::: info Variables de entorno
Estas variables forman parte de la integración propuesta para Laravel.

Webso ARCA SDK no lee directamente el archivo `.env`. Laravel será responsable de cargar estos valores y proporcionarlos a la librería.
:::

## Crear el archivo de configuración

Desde el directorio raíz de tu aplicación Laravel, creá el archivo `config/arca.php`.

### Windows

```powershell
New-Item config/arca.php -ItemType File
```

### Linux o macOS

```bash
touch config/arca.php
```

### Abrir el archivo

```bash
code config/arca.php
```

### Contenido completo de config/arca.php

```php
<?php

declare(strict_types=1);

$production = env('ARCA_PRODUCTION', false);

$environment = $production
    ? 'production'
    : 'homologation';

$storagePath = storage_path('app/private/arca');

$password = env('ARCA_PRIVATE_KEY_PASSWORD');

return [

    /*
    |--------------------------------------------------------------------------
    | CUIT representada
    |--------------------------------------------------------------------------
    */

    'cuit' => (string) env('ARCA_CUIT', ''),

    /*
    |--------------------------------------------------------------------------
    | Entorno de trabajo
    |--------------------------------------------------------------------------
    */

    'production' => $production,

    /*
    |--------------------------------------------------------------------------
    | Certificado digital
    |--------------------------------------------------------------------------
    */

    'certificate_path' => $storagePath
        . '/certificates/'
        . $environment
        . '/certificate.crt',

    /*
    |--------------------------------------------------------------------------
    | Clave privada
    |--------------------------------------------------------------------------
    */

    'private_key_path' => $storagePath
        . '/certificates/'
        . $environment
        . '/private.key',

    /*
    |--------------------------------------------------------------------------
    | Contraseña de la clave privada
    |--------------------------------------------------------------------------
    */

    'private_key_password' => $password === ''
        ? null
        : $password,

    /*
    |--------------------------------------------------------------------------
    | Directorio de almacenamiento
    |--------------------------------------------------------------------------
    */

    'storage_path' => $storagePath,

];
```

Esta configuración selecciona automáticamente el directorio de certificados según el valor de `ARCA_PRODUCTION`.

No es necesario modificar las rutas manualmente al cambiar de entorno.

## Limpiar la caché de configuración

Después de crear o modificar el archivo de configuración, ejecutá:

```bash
php artisan config:clear
```

Si tu aplicación utiliza configuración cacheada en producción, deberás regenerarla después de modificar las variables de entorno:

```bash
php artisan config:cache
```

Si utilizás procesos persistentes, como workers de colas, también deberás reiniciarlos para que carguen la nueva configuración.

## Inicializar la librería

Laravel permite acceder al archivo `config/arca.php` mediante la función `config()`.

La forma más sencilla de inicializar Webso ARCA SDK es:

```php
use Webso\Arca\Arca;

$arca = new Arca(config('arca'));
```

Este código puede utilizarse dentro de un controlador, un servicio, un comando Artisan o un componente Livewire.

No es necesario cargar manualmente el archivo `vendor/autoload.php`, ya que Laravel administra automáticamente la carga de clases mediante Composer.

## Registrar la librería en el contenedor de servicios

Para evitar inicializar manualmente la librería en diferentes partes de la aplicación, recomendamos registrarla en el contenedor de servicios de Laravel.

Esta configuración es opcional.

### Ubicación del archivo

```text
app/Providers/AppServiceProvider.php
```

Abrí el archivo:

```bash
code app/Providers/AppServiceProvider.php
```

### Registrar la instancia

Incorporá la siguiente importación al comienzo del archivo:

```php
use Webso\Arca\Arca;
```

Dentro del método `register()`, agregá:

```php
$this->app->scoped(Arca::class, function () {
    return new Arca(config('arca'));
});
```

Si el proveedor no contiene otras configuraciones, su contenido completo puede ser el siguiente:

```php
<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Webso\Arca\Arca;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->scoped(Arca::class, function () {
            return new Arca(config('arca'));
        });
    }

    public function boot(): void
    {
        //
    }
}
```

::: warning Configuración existente
Si tu archivo `AppServiceProvider.php` ya contiene otras configuraciones, conservá su contenido e incorporá únicamente el registro de Webso ARCA SDK.
:::

El registro mediante `scoped()` permite reutilizar la instancia durante el ciclo de vida de una solicitud o trabajo de cola, evitando mantenerla indefinidamente en procesos persistentes.

## Obtener la instancia de ARCA

Una vez registrada en el contenedor de servicios, podés obtener la instancia mediante:

```php
use Webso\Arca\Arca;

$arca = app(Arca::class);
```

También podés utilizar la inyección de dependencias de Laravel.

Los siguientes ejemplos requieren haber registrado previamente la librería en `AppServiceProvider`.

## Realizar la primera prueba

Utilizaremos un comando Artisan para comprobar la configuración y realizar una autenticación mediante WSAA.

Esta prueba no emite comprobantes electrónicos.

### Crear el comando

Desde el directorio raíz de tu aplicación:

```bash
php artisan make:command ArcaTest
```

Laravel generará el siguiente archivo:

```text
app/Console/Commands/ArcaTest.php
```

Abrí el archivo:

```bash
code app/Console/Commands/ArcaTest.php
```

### Contenido completo de ArcaTest.php

```php
<?php

declare(strict_types=1);

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ArcaException;

class ArcaTest extends Command
{
    protected $signature = 'arca:test';

    protected $description =
        'Comprueba la integración de Webso ARCA SDK';

    public function handle(): int
    {
        try {
            $arca = app(Arca::class);

            if (!$arca->isHomologation()) {
                $this->error(
                    'Esta prueba requiere homologación.'
                );

                return self::FAILURE;
            }

            $this->info('Webso ARCA SDK');

            $this->line('CUIT: ' . $arca->cuit());

            $this->line(
                'Entorno: ' . $arca->environment()
            );

            $this->newLine();

            $this->info(
                'Solicitando ticket de acceso...'
            );

            $ticket = $arca->getAccessTicket('wsfe');

            $this->info('Autenticación exitosa.');

            $this->table(
                ['Propiedad', 'Valor'],
                [
                    [
                        'Generación',
                        $ticket->generationTime
                            ->format('Y-m-d H:i:s P'),
                    ],
                    [
                        'Vencimiento',
                        $ticket->expirationTime
                            ->format('Y-m-d H:i:s P'),
                    ],
                    [
                        'Vigente',
                        $ticket->isValid(0)
                            ? 'SI'
                            : 'NO',
                    ],
                ]
            );

            return $ticket->isValid(0)
                ? self::SUCCESS
                : self::FAILURE;

        } catch (ArcaException $exception) {
            $this->error(
                'Error: ' . $exception->getMessage()
            );

            $this->line(
                'Código: ' . $exception->getCode()
            );

            return self::FAILURE;
        }
    }
}
```

### Ejecutar el comando

```bash
php artisan arca:test
```

### Resultado esperado

```text
Webso ARCA SDK

CUIT: [CUIT configurada]
Entorno: homologation

Solicitando ticket de acceso...

Autenticación exitosa.

+-------------+----------------------------+
| Propiedad   | Valor                      |
+-------------+----------------------------+
| Generación  | [Fecha y hora]             |
| Vencimiento | [Fecha y hora]             |
| Vigente     | SI                         |
+-------------+----------------------------+
```

Las fechas dependerán del ticket obtenido de ARCA.

Si existe un ticket vigente almacenado, la librería podrá reutilizarlo.

## Utilizar la librería desde un controlador

Podés utilizar Webso ARCA SDK mediante la inyección de dependencias de Laravel.

Como ejemplo, crearemos un controlador que consulta el estado de los servidores de facturación electrónica.

### Crear el controlador

```bash
php artisan make:controller ArcaStatusController
```

### Ubicación del archivo

```text
app/Http/Controllers/ArcaStatusController.php
```

Abrí el archivo:

```bash
code app/Http/Controllers/ArcaStatusController.php
```

### Contenido completo

```php
<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ArcaException;

class ArcaStatusController extends Controller
{
    public function __invoke(Arca $arca): JsonResponse
    {
        try {
            $status = $arca->wsfe()->dummy();

            return response()->json([
                'success' => true,
                'environment' => $arca->environment(),
                'servers' => $status,
            ]);

        } catch (ArcaException $exception) {
            return response()->json([
                'success' => false,
                'message' =>
                    'No se pudo consultar el servicio de ARCA.',
            ], 503);
        }
    }
}
```

### Registrar la ruta

Abrí el archivo:

```bash
code routes/web.php
```

Agregá la siguiente importación:

```php
use App\Http\Controllers\ArcaStatusController;
```

Y registrá la ruta:

```php
Route::get('/arca/status', ArcaStatusController::class)
    ->middleware(['auth', 'throttle:10,1'])
    ->name('arca.status');
```

Este ejemplo supone que tu aplicación ya dispone de un sistema de autenticación.

En una aplicación empresarial, incorporá también los permisos correspondientes para restringir el acceso a usuarios autorizados.

### Resultado esperado

Al acceder a `/arca/status` con una sesión autenticada, si todos los servidores funcionan correctamente, obtendrás una respuesta similar a:

```json
{
    "success": true,
    "environment": "homologation",
    "servers": {
        "app_server": "OK",
        "db_server": "OK",
        "auth_server": "OK"
    }
}
```

Esta consulta no emite comprobantes ni requiere obtener un ticket de acceso.

## Utilizar la librería desde un servicio

En aplicaciones empresariales, recomendamos mantener la lógica de facturación separada de los controladores.

Podés crear un servicio propio que utilice Webso ARCA SDK.

### Ubicación del archivo

```text
app/Services/ArcaService.php
```

Si el directorio `app/Services` no existe, crealo previamente.

### Windows

```powershell
New-Item -ItemType Directory -Force -Path app/Services
New-Item app/Services/ArcaService.php -ItemType File
```

### Linux o macOS

```bash
mkdir -p app/Services
touch app/Services/ArcaService.php
```

### Contenido completo

```php
<?php

declare(strict_types=1);

namespace App\Services;

use Webso\Arca\Arca;

class ArcaService
{
    public function __construct(
        private readonly Arca $arca,
    ) {
    }

    public function getServerStatus(): array
    {
        return $this->arca->wsfe()->dummy();
    }

    public function getVoucherTypes(): array
    {
        return $this->arca->wsfe()->getVoucherTypes();
    }

    public function getPointsOfSale(): array
    {
        return $this->arca->wsfe()->getPointsOfSale();
    }

    public function getLastVoucher(
        int $pointOfSale,
        int $voucherType,
    ): int {
        return $this->arca->wsfe()->getLastVoucher(
            $pointOfSale,
            $voucherType,
        );
    }

    public function getVoucher(
        int $pointOfSale,
        int $voucherType,
        int $voucherNumber,
    ): ?array {
        return $this->arca->wsfe()->getVoucher(
            $pointOfSale,
            $voucherType,
            $voucherNumber,
        );
    }
}
```

Este servicio pertenece a tu aplicación Laravel.

No forma parte de Webso ARCA SDK y puede adaptarse libremente a las necesidades de tu sistema.

### Utilizar el servicio

Desde un controlador, comando Artisan u otra clase administrada por el contenedor de Laravel:

```php
use App\Services\ArcaService;

$service = app(ArcaService::class);

$voucherTypes = $service->getVoucherTypes();
```

No es obligatorio crear este servicio para utilizar la librería.

Su finalidad es centralizar las operaciones relacionadas con ARCA dentro de tu aplicación.

## Almacenamiento de tickets

Webso ARCA SDK administra automáticamente los tickets de acceso.

Con la configuración propuesta, los tickets se almacenarán en:

```text
storage/app/private/arca/tickets/
├── homologation/
└── production/
```

No es necesario crear una tabla en la base de datos para almacenar los tickets.

Tampoco es necesario implementar un comando programado para solicitar un ticket antes de cada operación.

La librería administra la obtención, almacenamiento y reutilización de tickets según su vigencia.

::: warning Almacenamiento compartido
Si tu aplicación utiliza varios servidores o contenedores, deberás evaluar cómo compartir el almacenamiento de tickets y coordinar el acceso concurrente.

El almacenamiento local de cada servidor no proporciona coordinación entre servidores independientes.
:::

## Permisos de almacenamiento

El usuario del sistema operativo que ejecuta PHP debe disponer de permisos suficientes para:

- Leer los certificados digitales.
- Leer las claves privadas.
- Crear los directorios de tickets.
- Leer y escribir los tickets de acceso.
- Administrar los archivos de bloqueo.

En Linux, los directorios de tickets deben tener permisos restrictivos.

No utilices permisos `777` para solucionar problemas de acceso.

Si ejecutás PHP mediante Apache, PHP-FPM, Supervisor o workers de Laravel, verificá que los procesos que utilizan la librería tengan acceso al almacenamiento correspondiente.

## Manejo de excepciones

Webso ARCA SDK proporciona excepciones tipadas para identificar diferentes categorías de errores.

| Excepción | Responsabilidad |
| --- | --- |
| `ArcaException` | Excepción base de la librería. |
| `ValidationException` | Datos o configuraciones inválidas. |
| `CertificateException` | Problemas con certificados y claves privadas. |
| `AuthenticationException` | Errores de autenticación mediante WSAA. |
| `ConnectionException` | Problemas de comunicación con ARCA. |
| `StorageException` | Errores de almacenamiento. |
| `WebServiceException` | Errores informados por los servicios web. |

### Ejemplo de manejo de errores

Dentro de un servicio o controlador de tu aplicación, podés utilizar:

```php
use Illuminate\Support\Facades\Log;
use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ArcaException;

try {
    $arca = app(Arca::class);

    $types = $arca->wsfe()->getVoucherTypes();

} catch (ArcaException $exception) {
    Log::warning('Error en integración con ARCA', [
        'exception' => $exception::class,
        'code' => $exception->getCode(),
    ]);

    throw $exception;
}
```

Evitá registrar tokens, firmas, claves privadas, contraseñas o solicitudes SOAP completas.

Revisá también la configuración general de reporte de excepciones de tu aplicación para evitar exponer información confidencial.

## Configuración para múltiples empresas

Si tu aplicación Laravel administra diferentes contribuyentes, podés crear instancias independientes de Webso ARCA SDK.

```php
use Webso\Arca\Arca;

$arcaEmpresaA = new Arca($configEmpresaA);

$arcaEmpresaB = new Arca($configEmpresaB);
```

Cada configuración debe contener su propia CUIT, certificados y directorio de almacenamiento.

La configuración puede provenir de archivos, variables de entorno o una base de datos administrada por tu aplicación.

Actualmente, la librería requiere rutas a los archivos del certificado y de la clave privada.

::: warning Aplicaciones multiempresa
El registro de `Arca::class` en `AppServiceProvider` mostrado anteriormente está orientado a una aplicación con una configuración general.

Si administrás múltiples contribuyentes, deberás resolver la configuración correspondiente a cada empresa antes de crear la instancia.

No compartas una instancia configurada para una empresa con otra empresa diferente.
:::

## Proteger las credenciales

Verificá que el archivo `.gitignore` de tu proyecto Laravel incluya las exclusiones correspondientes.

### Ubicación

```text
mi-aplicacion/.gitignore
```

Agregá las siguientes reglas si todavía no están presentes:

```gitignore
.env
.env.*
!.env.example

/storage/app/private/arca/

*.key
*.crt
*.pem
*.cer
*.csr
*.p12
*.pfx
```

El archivo `config/arca.php` puede versionarse porque obtiene sus valores sensibles mediante variables de entorno.

No debe contener credenciales reales escritas directamente.

## Archivo .env.example

Para facilitar la instalación del proyecto en otros entornos, incorporá las siguientes variables al archivo `.env.example`:

```dotenv
# Webso ARCA SDK

ARCA_CUIT=
ARCA_PRODUCTION=false
ARCA_PRIVATE_KEY_PASSWORD=
```

No incluyas valores confidenciales en este archivo.

## Responsabilidades de la aplicación

Webso ARCA SDK proporciona las herramientas necesarias para comunicarse con los servicios web de ARCA.

La aplicación Laravel es responsable de implementar su propia lógica de negocio.

Entre estas responsabilidades se encuentran:

- Administrar clientes y productos.
- Calcular los importes de las operaciones.
- Determinar las condiciones fiscales correspondientes.
- Controlar la numeración de comprobantes.
- Coordinar solicitudes de facturación simultáneas.
- Almacenar comprobantes y códigos CAE.
- Generar documentos PDF.
- Enviar comprobantes a los clientes.
- Administrar permisos de usuarios.
- Gestionar resultados inciertos y políticas de reintentos.

La librería no impone modelos de base de datos, estructuras comerciales ni procesos administrativos específicos.

## Pasar a producción

Una vez completadas las pruebas de homologación:

1. Obtené los certificados de producción.
2. Autorizá los servicios web correspondientes.
3. Guardá las credenciales en el directorio de producción.
4. Revisá la CUIT representada.
5. Verificá los puntos de venta habilitados.
6. Revisá los controles de numeración y concurrencia.
7. Modificá la variable `ARCA_PRODUCTION`.
8. Actualizá la caché de configuración.
9. Reiniciá los procesos persistentes que utilicen la librería.

En el archivo `.env`:

```dotenv
ARCA_PRODUCTION=true
```

Después ejecutá:

```bash
php artisan config:cache
```

Si utilizás workers de colas administrados por Laravel:

```bash
php artisan queue:restart
```

::: danger Producción
Los comprobantes autorizados en producción tienen validez fiscal.

No utilices datos ficticios ni scripts de emisión de prueba en este entorno.
:::

## Buenas prácticas

- Utilizá `env()` únicamente dentro de los archivos de configuración.
- Accedé a la configuración mediante `config('arca')`.
- Mantené las credenciales fuera del directorio público.
- No modifiques archivos dentro de `vendor`.
- No elimines tickets vigentes innecesariamente.
- Separá la lógica fiscal de los controladores.
- Protegé las rutas relacionadas con facturación.
- Utilizá homologación durante el desarrollo.
- No reintentes automáticamente una autorización cuyo resultado sea incierto.
- Mantené sincronizada la fecha y hora del servidor.

## Siguiente paso

Una vez integrada la librería en Laravel, continuá con la documentación de [autenticación mediante WSAA](/autenticacion/wsaa).

Allí aprenderás cómo funcionan los tickets de acceso, su almacenamiento y los métodos disponibles para consultar su vigencia.
