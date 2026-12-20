---
title: Almacenamiento de tickets
description: Conocé cómo Webso ARCA SDK almacena, protege y reutiliza los tickets de acceso mediante archivos locales y mecanismos de almacenamiento personalizados.
---

# Almacenamiento de tickets

Webso ARCA SDK incorpora un mecanismo de almacenamiento que permite conservar los tickets de acceso obtenidos mediante WSAA y reutilizarlos mientras permanezcan vigentes.

De forma predeterminada, la librería utiliza archivos JSON almacenados dentro de un directorio privado de tu aplicación.

No requiere una base de datos, Redis ni servicios adicionales para funcionar.

## ¿Por qué almacenar los tickets?

Los tickets de acceso emitidos por WSAA tienen una vigencia limitada.

Durante ese período, pueden reutilizarse para realizar múltiples operaciones sobre el servicio web correspondiente.

Almacenar los tickets permite:

- Evitar solicitudes de autenticación innecesarias.
- Reducir el tiempo de respuesta de las operaciones.
- Reutilizar credenciales entre diferentes ejecuciones de PHP.
- Reducir la dependencia de WSAA durante la vigencia del ticket.
- Evitar solicitudes de autenticación duplicadas.
- Mantener separadas las credenciales de cada servicio y entorno.

::: warning Autenticaciones duplicadas
WSAA puede rechazar una nueva solicitud de autenticación cuando ya existe un ticket vigente para el certificado y el servicio solicitado.

Por este motivo, conservar los tickets correctamente es fundamental para el funcionamiento de la integración.
:::

## Almacenamiento predeterminado

La clase `FileTicketStorage` es responsable de administrar el almacenamiento local de tickets.

Su funcionamiento es automático.

Cuando la aplicación solicita un ticket mediante:

```php
$ticket = $arca->getAccessTicket('wsfe');
```

La librería comprueba si existe un ticket almacenado y determina si puede reutilizarlo.

Si necesita solicitar uno nuevo, lo obtiene mediante WSAA y lo guarda en el almacenamiento configurado.

La aplicación no necesita crear, leer ni modificar manualmente los archivos de tickets.

## Configurar el directorio de almacenamiento

El directorio base de almacenamiento se define mediante el parámetro `storage_path`.

### PHP independiente

Abrí el archivo de configuración de tu aplicación:

```text
mi-aplicacion/config/arca.php
```

Si utilizás configuraciones independientes por entorno, este parámetro se encuentra en:

```text
config/arca-homologation.php
config/arca-production.php
```

La configuración correspondiente es:

```php
'storage_path' => dirname(__DIR__) . '/storage',
```

Este valor indica que la librería utilizará el directorio `storage` ubicado en la raíz de tu aplicación.

### Laravel

En Laravel, el archivo de configuración se encuentra en:

```text
config/arca.php
```

La configuración propuesta en las guías anteriores utiliza:

```php
'storage_path' => storage_path('app/private/arca'),
```

De esta manera, los tickets permanecen dentro del almacenamiento privado de Laravel.

::: info Directorio base
El parámetro `storage_path` indica el directorio base de almacenamiento.

No es necesario agregar manualmente `/tickets` ni el nombre del entorno a esta ruta.

La librería administra automáticamente esos subdirectorios.
:::

## Estructura del almacenamiento

### PHP independiente

La estructura de una aplicación que utiliza ambos entornos será similar a:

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
│       │   ├── [identificador].json
│       │   └── [identificador].lock
│       └── production/
├── public/
├── vendor/
└── composer.json
```

### Laravel

```text
storage/
└── app/
    └── private/
        └── arca/
            ├── certificates/
            │   ├── homologation/
            │   └── production/
            └── tickets/
                ├── homologation/
                └── production/
```

Los directorios y archivos de tickets se crean cuando son necesarios.

No es obligatorio crear previamente todos los subdirectorios.

## ¿Dónde se guardan los tickets?

La ubicación final depende del entorno configurado.

| Aplicación | Entorno | Directorio |
| --- | --- | --- |
| PHP independiente | Homologación | `storage/tickets/homologation/` |
| PHP independiente | Producción | `storage/tickets/production/` |
| Laravel | Homologación | `storage/app/private/arca/tickets/homologation/` |
| Laravel | Producción | `storage/app/private/arca/tickets/production/` |

Estas rutas corresponden a las configuraciones propuestas en esta documentación.

Si utilizás otro valor para `storage_path`, la ubicación final será diferente.

## Identificación de los tickets

Cada ticket se identifica mediante una clave interna generada utilizando:

- El entorno.
- El identificador del servicio web.
- La huella digital SHA-256 del certificado.

La clave resultante se genera mediante SHA-256 y se representa como una cadena hexadecimal de 64 caracteres.

Esta clave se utiliza para identificar los archivos de almacenamiento y bloqueo.

Por ejemplo:

```text
[identificador].json
[identificador].lock
```

Los nombres reales son generados automáticamente por la librería.

No es necesario conocerlos para utilizar Webso ARCA SDK.

### Separación por servicio

Los tickets correspondientes a facturación electrónica y padrón se almacenan de manera independiente.

| Servicio | Identificador |
| --- | --- |
| Facturación electrónica | `wsfe` |
| Constancia de inscripción | `ws_sr_constancia_inscripcion` |

Aunque ambos servicios utilicen el mismo certificado digital, sus tickets tendrán identificadores diferentes.

### Separación por certificado

Si se reemplaza un certificado por otro con una huella digital diferente, la librería utilizará un nuevo identificador de almacenamiento.

Los tickets asociados al certificado anterior no se reutilizarán automáticamente con el nuevo certificado.

### Separación por contribuyente

La CUIT representada no forma parte de la clave interna de almacenamiento.

Si tu aplicación administra diferentes contribuyentes, recomendamos utilizar un directorio base de almacenamiento independiente para cada uno.

## Formato de almacenamiento

Los tickets se almacenan mediante archivos JSON.

Su estructura interna contiene información equivalente a:

```json
{
    "token": "[CREDENCIAL CONFIDENCIAL]",
    "sign": "[FIRMA CONFIDENCIAL]",
    "generation_time": "2026-01-01T08:00:00-03:00",
    "expiration_time": "2026-01-01T20:00:00-03:00"
}
```

Los valores anteriores son únicamente ilustrativos.

Los archivos reales contienen las credenciales devueltas por WSAA.

::: danger Información confidencial
Los archivos JSON contienen tokens y firmas reales.

El almacenamiento predeterminado no cifra el contenido de estos archivos.

Su protección depende de los permisos del sistema operativo y de que permanezcan fuera del acceso público.
:::

El formato interno de almacenamiento no debe utilizarse como mecanismo de integración directa.

Para consultar las propiedades de un ticket, utilizá los métodos públicos de la librería.

## Archivos de bloqueo

Además de los archivos JSON, la librería utiliza archivos con extensión `.lock`.

Estos archivos permiten coordinar el acceso concurrente al almacenamiento mediante el mecanismo `flock()` de PHP.

Por ejemplo:

```text
tickets/
└── homologation/
    ├── [identificador].json
    └── [identificador].lock
```

El archivo `.lock` no representa un error ni una autenticación pendiente.

Su existencia es parte del funcionamiento normal de la librería.

No es necesario eliminarlo después de cada operación.

## Control de concurrencia

En una aplicación PHP pueden existir diferentes procesos que necesiten autenticarse simultáneamente.

Por ejemplo:

- Solicitudes HTTP concurrentes.
- Workers de Laravel.
- Procesos ejecutados mediante Supervisor.
- Comandos Artisan.
- Scripts ejecutados desde la terminal.

Si varios procesos detectan que no existe un ticket vigente, podrían intentar solicitar nuevas credenciales al mismo tiempo.

Para reducir este problema, Webso ARCA SDK incorpora un mecanismo de bloqueo exclusivo por ticket.

### Funcionamiento

```text
Proceso A                 Proceso B
    |                         |
    v                         v
Busca ticket              Busca ticket
    |                         |
No existe                 No existe
    |                         |
Obtiene bloqueo           Espera bloqueo
    |                         |
Solicita ticket               |
    |                         |
Guarda ticket                 |
    |                         |
Libera bloqueo                |
    |                         v
    |                    Obtiene bloqueo
    |                         |
    |                    Busca nuevamente
    |                         |
    |                    Encuentra ticket
    |                         |
    v                         v
Utiliza ticket            Reutiliza ticket
```

Después de obtener el bloqueo, la librería vuelve a comprobar el almacenamiento.

Si otro proceso ya obtuvo un ticket válido, reutiliza ese ticket en lugar de solicitar uno nuevo.

::: info Alcance del bloqueo
Este mecanismo está diseñado para procesos que utilizan el mismo almacenamiento y un sistema de archivos compatible con `flock()`.

No constituye por sí mismo un mecanismo de coordinación distribuida entre servidores independientes.
:::

## Escritura segura de archivos

Para reducir el riesgo de almacenar archivos incompletos, `FileTicketStorage` utiliza archivos temporales durante la escritura.

El proceso general consiste en:

1. Crear un archivo temporal exclusivo.
2. Serializar el ticket en formato JSON.
3. Escribir el contenido completo.
4. Finalizar la escritura.
5. Renombrar el archivo temporal a su ubicación definitiva.
6. Limpiar los archivos temporales cuando corresponda.

Este mecanismo busca evitar que otros procesos lean un archivo parcialmente escrito.

Su comportamiento depende de las características del sistema de archivos utilizado.

No reemplaza una estrategia de copias de seguridad ni garantiza la persistencia ante todos los posibles fallos del sistema.

## Permisos de almacenamiento

La aplicación necesita permisos suficientes para administrar los tickets.

El usuario que ejecuta PHP debe poder:

- Acceder al directorio de almacenamiento.
- Crear los subdirectorios necesarios.
- Leer los tickets existentes.
- Escribir nuevos tickets.
- Crear y utilizar archivos de bloqueo.
- Eliminar archivos temporales.

### Linux y macOS

La implementación predeterminada utiliza permisos restrictivos para proteger las credenciales.

| Elemento | Permisos utilizados |
| --- | --- |
| Directorio de tickets | `0700` |
| Archivos JSON | `0600` |

El directorio de tickets debe estar protegido contra el acceso de otros usuarios del sistema.

### Windows

En Windows, la protección de archivos depende principalmente de las listas de control de acceso del sistema operativo, conocidas como ACL.

Verificá que los directorios de almacenamiento sean accesibles únicamente por los usuarios y procesos autorizados.

Los permisos Unix no ofrecen las mismas garantías en Windows.

## Configurar permisos en Linux

Si utilizás PHP independiente, podés preparar el almacenamiento desde la raíz de tu aplicación:

```bash
mkdir -p storage/tickets/homologation
mkdir -p storage/tickets/production

chmod 700 storage/tickets/homologation
chmod 700 storage/tickets/production
```

Para Laravel:

```bash
mkdir -p storage/app/private/arca/tickets/homologation
mkdir -p storage/app/private/arca/tickets/production

chmod 700 storage/app/private/arca/tickets/homologation
chmod 700 storage/app/private/arca/tickets/production
```

Los directorios deben pertenecer al usuario que ejecutará las operaciones de la librería.

Por ejemplo, si PHP se ejecuta mediante el usuario `www-data` y utilizás Laravel:

```bash
sudo chown -R www-data:www-data storage/app/private/arca/tickets
```

Este comando es únicamente un ejemplo para servidores que utilizan `www-data`.

Adaptá el propietario a la configuración real de tu servidor.

::: warning Procesos con diferentes usuarios
Si ejecutás comandos desde la terminal con un usuario y las solicitudes web con otro, pueden producirse problemas de permisos.

La configuración propuesta utiliza almacenamiento privado y está orientada a procesos que comparten un usuario autorizado.

No utilices permisos `777` para solucionar estos problemas.
:::

## Consultar el almacenamiento desde PHP

No es necesario acceder directamente a los archivos JSON para comprobar si existe un ticket almacenado.

La librería proporciona métodos públicos para realizar estas consultas.

### Ubicación del ejemplo

Utilizaremos el archivo `test-tickets.php` creado en la guía anterior:

```text
mi-aplicacion/test-tickets.php
```

Abrí el archivo desde la raíz de tu aplicación:

```bash
code test-tickets.php
```

### Contenido completo

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ArcaException;

try {
    $config = require __DIR__ . '/config/arca.php';

    $arca = new Arca($config);

    $manager = $arca->tickets();

    $service = 'wsfe';

    echo 'Webso ARCA SDK' . PHP_EOL;

    echo 'Entorno: '
        . $arca->environment()
        . PHP_EOL;

    echo 'Directorio base: '
        . $arca->config()->storageDirectory()
        . PHP_EOL;

    echo 'Directorio de tickets: '
        . $arca->config()->ticketsDirectory()
        . PHP_EOL;

    echo 'Servicio: '
        . $service
        . PHP_EOL;

    $ticket = $manager->getCachedTicket($service);

    if ($ticket === null) {
        echo 'Estado: SIN TICKET' . PHP_EOL;

        exit(0);
    }

    echo 'Estado: '
        . ($ticket->isValid(0) ? 'VIGENTE' : 'NO VIGENTE')
        . PHP_EOL;

    echo 'Generación: '
        . $ticket->generationTime->format(DATE_ATOM)
        . PHP_EOL;

    echo 'Vencimiento: '
        . $ticket->expirationTime->format(DATE_ATOM)
        . PHP_EOL;

    echo 'Segundos restantes: '
        . max(0, $ticket->remainingSeconds())
        . PHP_EOL;

} catch (ArcaException $exception) {
    echo 'Error: '
        . $exception->getMessage()
        . PHP_EOL;

    echo 'Código: '
        . $exception->getCode()
        . PHP_EOL;

    exit(1);
}
```

### Ejecutar la prueba

Desde el directorio raíz de tu aplicación:

```bash
php test-tickets.php
```

### Resultado de ejemplo

```text
Webso ARCA SDK
Entorno: homologation
Directorio base: [ruta]/storage
Directorio de tickets: [ruta]/storage/tickets/homologation
Servicio: wsfe
Estado: VIGENTE
Generación: [fecha y hora]
Vencimiento: [fecha y hora]
Segundos restantes: 32400
```

Las rutas y fechas dependerán de tu configuración y del ticket almacenado.

Esta prueba no solicita nuevas credenciales a WSAA.

Tampoco muestra el token ni la firma.

## Consultar el almacenamiento desde Laravel

Si registraste Webso ARCA SDK en el contenedor de servicios de Laravel, podés consultar el almacenamiento desde un servicio, controlador, comando Artisan o componente Livewire.

```php
use Webso\Arca\Arca;

$arca = app(Arca::class);

$ticket = $arca->tickets()->getCachedTicket('wsfe');
```

Para comprobar su vigencia:

```php
$valid = $ticket?->isValid(0) ?? false;
```

Para obtener el directorio de tickets:

```php
$directory = $arca->config()->ticketsDirectory();
```

Las rutas internas del servidor deben utilizarse únicamente para diagnósticos administrativos.

No se recomienda exponerlas en respuestas públicas de una aplicación web.

## Almacenamiento para múltiples contribuyentes

Si tu aplicación administra diferentes empresas, recomendamos separar sus directorios de almacenamiento.

### Estructura recomendada

```text
mi-aplicacion/
├── config/
│   ├── arca-empresa-a.php
│   └── arca-empresa-b.php
├── storage/
│   ├── empresa-a/
│   │   ├── certificates/
│   │   │   ├── homologation/
│   │   │   └── production/
│   │   └── tickets/
│   └── empresa-b/
│       ├── certificates/
│       │   ├── homologation/
│       │   └── production/
│       └── tickets/
├── public/
└── vendor/
```

En el archivo:

```text
config/arca-empresa-a.php
```

Configurá el directorio correspondiente:

```php
'storage_path' =>
    dirname(__DIR__) . '/storage/empresa-a',
```

En el archivo:

```text
config/arca-empresa-b.php
```

Configurá:

```php
'storage_path' =>
    dirname(__DIR__) . '/storage/empresa-b',
```

Las rutas `certificate_path` y `private_key_path` de cada configuración también deben apuntar a los archivos correspondientes.

Cada instancia de Webso ARCA SDK utilizará su propio almacenamiento.

::: warning Credenciales compartidas
Separar los directorios evita compartir accidentalmente archivos entre contribuyentes.

Sin embargo, si diferentes configuraciones utilizan exactamente el mismo certificado y servicio, WSAA podría considerar que ya existe una autenticación vigente.

En ese escenario, la aplicación debe coordinar la administración de las credenciales compartidas.
:::

## Almacenamiento personalizado

Webso ARCA SDK permite reemplazar el almacenamiento predeterminado mediante la interfaz `TicketStorageInterface`.

Esto permite adaptar la librería a aplicaciones con necesidades específicas.

Por ejemplo:

- Almacenamiento en bases de datos.
- Almacenamiento mediante Redis.
- Almacenamiento cifrado.
- Infraestructuras con múltiples servidores.
- Sistemas de alta disponibilidad.
- Plataformas SaaS.

La librería incluye el almacenamiento local mediante archivos.

Las implementaciones adicionales deben ser desarrolladas por la aplicación que utiliza Webso ARCA SDK.

## Contrato TicketStorageInterface

La interfaz se encuentra disponible en:

```php
Webso\Arca\Contracts\TicketStorageInterface
```

Define las operaciones que debe proporcionar un mecanismo de almacenamiento compatible.

```php
<?php

namespace Webso\Arca\Contracts;

use Closure;
use Webso\Arca\Auth\AccessTicket;

interface TicketStorageInterface
{
    public function get(string $key): ?AccessTicket;

    public function put(
        string $key,
        AccessTicket $ticket
    ): void;

    public function delete(string $key): void;

    public function synchronized(
        string $key,
        Closure $callback
    ): AccessTicket;
}
```

### Responsabilidad de cada método

| Método | Responsabilidad |
| --- | --- |
| `get()` | Recuperar un ticket mediante su identificador. |
| `put()` | Almacenar o reemplazar un ticket. |
| `delete()` | Eliminar un ticket almacenado. |
| `synchronized()` | Ejecutar una operación protegida contra accesos concurrentes. |

### Método get()

Debe devolver una instancia de `AccessTicket` cuando exista un ticket recuperable.

Si no existe, debe devolver `null`.

```php
public function get(string $key): ?AccessTicket;
```

Un ticket almacenado puede estar vencido.

La comprobación de su vigencia corresponde al administrador de tickets.

### Método put()

Debe almacenar el ticket utilizando la clave proporcionada.

```php
public function put(
    string $key,
    AccessTicket $ticket
): void;
```

La implementación debe conservar los datos necesarios para reconstruir posteriormente el objeto `AccessTicket`.

### Método delete()

Debe eliminar el ticket correspondiente a la clave indicada.

```php
public function delete(string $key): void;
```

Este método forma parte del contrato de almacenamiento.

No debe utilizarse para eliminar tickets vigentes de manera rutinaria.

### Método synchronized()

Debe ejecutar la función recibida bajo un mecanismo de sincronización apropiado para la clave indicada.

```php
public function synchronized(
    string $key,
    Closure $callback
): AccessTicket;
```

La implementación debe:

- Obtener un bloqueo exclusivo para la clave.
- Ejecutar la función recibida.
- Devolver el objeto `AccessTicket` resultante.
- Liberar el bloqueo incluso si ocurre una excepción.
- Evitar que otros procesos ejecuten simultáneamente la misma operación protegida.

::: warning Implementaciones personalizadas
Implementar únicamente los métodos de lectura y escritura no es suficiente.

El método `synchronized()` es fundamental para evitar solicitudes de autenticación simultáneas.

En aplicaciones distribuidas, debe utilizarse un mecanismo de bloqueo compartido entre los procesos participantes.
:::

## Utilizar FileTicketStorage explícitamente

Aunque la librería configura automáticamente el almacenamiento local, también podés proporcionar una instancia de `FileTicketStorage` de manera explícita.

Esto resulta útil cuando necesitás controlar directamente el directorio utilizado.

### Crear un archivo de prueba

Desde el directorio raíz de tu aplicación, creá:

```text
mi-aplicacion/test-storage.php
```

En Windows:

```powershell
New-Item test-storage.php -ItemType File
```

En Linux o macOS:

```bash
touch test-storage.php
```

Abrí el archivo:

```bash
code test-storage.php
```

### Contenido completo

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Auth\FileTicketStorage;
use Webso\Arca\Configuration\ArcaConfig;
use Webso\Arca\Exceptions\ArcaException;

try {
    $data = require __DIR__ . '/config/arca.php';

    $config = ArcaConfig::fromArray($data);

    $storage = new FileTicketStorage(
        $config->ticketsDirectory()
    );

    $arca = new Arca($config, $storage);

    if (!$arca->isHomologation()) {
        throw new RuntimeException(
            'Esta prueba requiere homologación.'
        );
    }

    $ticket = $arca->getAccessTicket('wsfe');

    echo 'Ticket obtenido correctamente.' . PHP_EOL;

    echo 'Vencimiento: '
        . $ticket->expirationTime->format(DATE_ATOM)
        . PHP_EOL;

} catch (ArcaException $exception) {
    echo 'Error: '
        . $exception->getMessage()
        . PHP_EOL;

    exit(1);

} catch (Throwable $exception) {
    echo 'Error: '
        . $exception->getMessage()
        . PHP_EOL;

    exit(1);
}
```

### Ejecutar la prueba

```bash
php test-storage.php
```

Resultado esperado:

```text
Ticket obtenido correctamente.
Vencimiento: [fecha y hora]
```

Este ejemplo utiliza explícitamente el almacenamiento local incluido en la librería.

Para una integración convencional, no es necesario realizar esta configuración adicional.

## Inyectar un almacenamiento personalizado

Una vez desarrollada una implementación compatible con `TicketStorageInterface`, podés proporcionarla como segundo argumento del constructor de `Arca`.

```php
$arca = new Arca($config, $storage);
```

La variable `$storage` debe contener una instancia que implemente:

```php
Webso\Arca\Contracts\TicketStorageInterface
```

La librería utilizará esa implementación para administrar los tickets.

No es necesario modificar el código de Webso ARCA SDK.

::: info Extensibilidad
El contrato de almacenamiento permite incorporar nuevos mecanismos sin modificar las clases de autenticación, facturación electrónica o padrón.
:::

## Aplicaciones con múltiples servidores

El almacenamiento local resulta adecuado para aplicaciones que se ejecutan en un único servidor y cuyos procesos pueden compartir los mismos archivos.

En aplicaciones distribuidas, cada servidor podría disponer de su propio almacenamiento.

```text
Servidor A
└── Tickets locales

Servidor B
└── Tickets locales

Servidor C
└── Tickets locales
```

Esta arquitectura puede provocar solicitudes de autenticación duplicadas.

Para estos escenarios, puede resultar conveniente utilizar un almacenamiento compartido.

```text
Servidor A ──┐
             │
Servidor B ──┼── Almacenamiento compartido
             │
Servidor C ──┘
```

El almacenamiento compartido debe incorporar también un mecanismo de bloqueo distribuido.

### Alternativas

| Almacenamiento | Consideraciones |
| --- | --- |
| Archivos locales | Simple y sin dependencias adicionales. |
| Sistema de archivos compartido | Requiere verificar la compatibilidad de los bloqueos. |
| Redis | Permite compartir datos y coordinar bloqueos si se implementa correctamente. |
| Base de datos | Permite centralizar los tickets y aplicar controles transaccionales. |

Redis y las bases de datos no forman parte de las dependencias obligatorias de Webso ARCA SDK.

Las implementaciones correspondientes deben ser proporcionadas por la aplicación.

## ¿Qué sucede si un archivo está dañado?

Si un archivo contiene JSON inválido o no puede reconstruirse como un ticket válido, el almacenamiento puede tratarlo como un ticket no disponible.

Cuando una operación requiera autenticación, la librería intentará obtener un nuevo ticket.

Sin embargo, WSAA podría rechazar la solicitud si considera que todavía existe una autenticación vigente.

Los errores de lectura del sistema de archivos se informan mediante excepciones de almacenamiento.

Por este motivo, se recomienda proteger los archivos contra modificaciones externas y conservar copias de seguridad cuando la infraestructura lo requiera.

## ¿Se pueden eliminar los tickets vencidos?

Los tickets vencidos pueden ser reemplazados automáticamente cuando la librería obtiene nuevas credenciales.

No es necesario implementar una tarea periódica de limpieza para el funcionamiento normal de la integración.

Si tu aplicación administra muchos certificados o contribuyentes, podés implementar una política propia de mantenimiento del almacenamiento.

Esta política debe evitar eliminar:

- Tickets que todavía se encuentren vigentes.
- Archivos que estén siendo utilizados por otros procesos.
- Archivos de bloqueo activos.

Eliminar un archivo de bloqueo mientras otro proceso lo utiliza puede comprometer la coordinación entre procesos.

No elimines archivos `.lock` durante el funcionamiento normal de la aplicación.

## ¿Qué sucede al actualizar la librería?

Los tickets se almacenan fuera del directorio `vendor`.

Por lo tanto, una actualización mediante Composer no debería eliminar los archivos de almacenamiento de tu aplicación.

```bash
composer update webso/arca-sdk
```

La configuración, los certificados y los tickets permanecen bajo la responsabilidad de tu aplicación.

Revisá las notas de cada versión antes de actualizar, especialmente si existen cambios relacionados con el formato de almacenamiento.

## Manejo de errores de almacenamiento

Los problemas relacionados con el almacenamiento se informan mediante la excepción:

```php
Webso\Arca\Exceptions\StorageException
```

### Códigos disponibles

| Código | Constante | Descripción |
| --- | --- | --- |
| 6001 | `DIRECTORY_CREATION_FAILED` | No se pudo crear el directorio. |
| 6002 | `INVALID_PERMISSIONS` | Permisos de almacenamiento inválidos. |
| 6003 | `READ_FAILED` | Error de lectura. |
| 6004 | `WRITE_FAILED` | Error de escritura. |
| 6005 | `DELETE_FAILED` | Error al eliminar un archivo. |
| 6006 | `TEMPORARY_FILE_FAILED` | Error al crear un archivo temporal. |
| 6007 | `LOCK_FAILED` | Error al obtener un bloqueo. |
| 6008 | `SERIALIZATION_FAILED` | Error al serializar el ticket. |
| 6009 | `INVALID_CALLBACK_RESULT` | Resultado inválido de una operación sincronizada. |

Estos códigos pertenecen a Webso ARCA SDK y no corresponden a códigos oficiales de ARCA.

### Ejemplo de manejo específico

Dentro del archivo `test-storage.php`, podés incorporar un bloque específico para los errores de almacenamiento.

Importá la excepción:

```php
use Webso\Arca\Exceptions\StorageException;
```

Antes del bloque que captura `ArcaException`, agregá:

```php
catch (StorageException $exception) {
    echo 'Error de almacenamiento: '
        . $exception->getMessage()
        . PHP_EOL;

    echo 'Código: '
        . $exception->getCode()
        . PHP_EOL;

    exit(1);
}
```

La excepción específica debe capturarse antes de `ArcaException`, ya que deriva de esta última.

## Problemas frecuentes

| Problema | Posible solución |
| --- | --- |
| No se crea el directorio | Revisar los permisos y la ruta de almacenamiento. |
| No se puede escribir el ticket | Verificar el usuario que ejecuta PHP. |
| No se puede leer el ticket | Revisar los permisos y el propietario del archivo. |
| Permisos inválidos | Aplicar permisos restrictivos al directorio. |
| Autenticaciones duplicadas | Comprobar que los procesos compartan el almacenamiento y los bloqueos. |
| Ticket no encontrado | Verificar el entorno, el servicio y el certificado utilizado. |
| Error después de cambiar el certificado | Revisar las nuevas credenciales y autorizaciones. |
| Error después de cambiar de servidor | Verificar la migración del almacenamiento y sus permisos. |
| Archivo JSON dañado | Revisar modificaciones externas y posibles fallos del sistema de archivos. |

## Copias de seguridad

Los tickets contienen credenciales temporales, pero perder un ticket vigente puede impedir temporalmente una nueva autenticación.

Si tu infraestructura requiere continuidad operativa, evaluá incluir el almacenamiento de tickets dentro de una estrategia de copias de seguridad protegidas.

Las copias deben:

- Permanecer fuera del acceso público.
- Tener acceso restringido.
- Utilizar cifrado cuando corresponda.
- Evitar restaurar tickets de otros entornos o certificados.
- Mantener una política de retención adecuada.

No almacenes copias de credenciales en repositorios Git.

## Seguridad del almacenamiento

### PHP independiente

En el archivo `.gitignore` de tu aplicación:

```gitignore
/vendor/
/storage/

/config/arca.php
/config/arca-homologation.php
/config/arca-production.php
/config/arca-empresa-*.php
```

### Laravel

En el archivo `.gitignore` de tu aplicación:

```gitignore
/storage/app/private/arca/

.env
.env.*
!.env.example
```

Además de excluir los archivos del control de versiones, asegurate de que el servidor web no permita acceder directamente a los directorios privados.

::: danger Acceso público
Nunca almacenes tickets dentro de:

- `public/`
- `storage/app/public/`
- Directorios públicos de descarga.
- Repositorios Git.
- Directorios de archivos compartidos sin protección.
:::

## Buenas prácticas

- Mantené los tickets fuera de `vendor`.
- Utilizá almacenamiento privado.
- Permití que la librería administre los archivos automáticamente.
- No modifiques manualmente los archivos JSON.
- No elimines tickets vigentes innecesariamente.
- No elimines archivos de bloqueo durante la ejecución.
- Utilizá permisos restrictivos.
- Separá homologación y producción.
- Separá el almacenamiento de diferentes contribuyentes.
- No registres tokens ni firmas.
- Coordiná el almacenamiento cuando utilices múltiples servidores.
- Protegé las copias de seguridad.
- No deshabilites los mecanismos de sincronización.

## Estado de validación

Durante las pruebas realizadas en homologación se verificó correctamente:

- Creación del almacenamiento local.
- Escritura de tickets en archivos JSON.
- Recuperación de tickets almacenados.
- Reutilización de tickets entre diferentes ejecuciones de PHP.
- Separación de tickets por servicio.

La librería incorpora mecanismos de bloqueo y escritura mediante archivos temporales.

Las pruebas específicas de concurrencia, recuperación ante fallos de escritura y almacenamiento distribuido todavía se encuentran pendientes de validación.

Las implementaciones mediante Redis o bases de datos no están incluidas actualmente en Webso ARCA SDK.

## Siguiente paso

Continuá con la guía de [renovación de tickets](/autenticacion/renovacion).

Allí conocerás cómo la librería determina cuándo debe solicitar nuevas credenciales, cómo administra el vencimiento y cómo responde ante errores de autenticación.
