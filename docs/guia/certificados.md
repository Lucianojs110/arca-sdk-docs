---
title: Certificados digitales
description: Generá, solicitá y configurá los certificados digitales necesarios para utilizar Webso ARCA SDK.
---

# Certificados digitales

Para acceder a los servicios web de ARCA necesitás un certificado digital X.509 y su correspondiente clave privada.

Webso ARCA SDK utiliza estos archivos para firmar digitalmente las solicitudes de autenticación enviadas al servicio WSAA.

En esta guía aprenderás a generar las credenciales, solicitar un certificado y configurar los servicios web necesarios.

## Archivos necesarios

| Archivo | Descripción |
| --- | --- |
| `private.key` | Clave privada utilizada para firmar las solicitudes. |
| `cert.csr` | Solicitud de certificado digital. |
| `certificate.crt` | Certificado digital emitido por ARCA. |

Para funcionar, la librería necesita únicamente el certificado digital y la clave privada.

El archivo CSR se utiliza durante la solicitud del certificado.

## Ubicación de los certificados

Continuaremos utilizando la estructura de nuestra aplicación definida en las guías anteriores.

```text
mi-aplicacion/
├── config/
│   └── arca.php
├── storage/
│   └── certificates/
│       ├── homologation/
│       │   ├── private.key
│       │   ├── cert.csr
│       │   └── certificate.crt
│       └── production/
├── public/
├── vendor/
├── test-arca.php
└── composer.json
```

Todos los certificados y claves privadas deben almacenarse fuera del directorio `vendor` y del directorio público de la aplicación.

::: danger Seguridad
Nunca almacenes claves privadas dentro de `public/`.

Estos archivos no deben ser accesibles desde Internet ni publicarse en repositorios Git.
:::

## Homologación y producción

ARCA dispone de dos entornos independientes.

| Entorno | Finalidad |
| --- | --- |
| Homologación | Desarrollo y pruebas sin validez fiscal. |
| Producción | Operaciones reales con validez fiscal. |

Cada entorno requiere sus propios certificados y autorizaciones.

Comenzaremos utilizando homologación.

## Generar las credenciales de homologación

Para generar la clave privada y la solicitud CSR utilizaremos el ejecutable de OpenSSL.

### Comprobar OpenSSL

Desde la terminal, ejecutá:

```bash
openssl version
```

Si el comando no está disponible, deberás instalar OpenSSL o incorporarlo al PATH de tu sistema.

::: info OpenSSL y PHP
El ejecutable de OpenSSL se utiliza únicamente para generar las credenciales en esta guía.

Webso ARCA SDK utiliza internamente la extensión nativa OpenSSL de PHP y no necesita ejecutar comandos externos durante su funcionamiento.
:::

### Acceder al directorio de certificados

Desde el directorio raíz de tu aplicación, ejecutá:

```bash
cd storage/certificates/homologation
```

A partir de este momento, los comandos de generación se ejecutarán dentro de:

```text
mi-aplicacion/storage/certificates/homologation/
```

### Generar la clave privada

Ejecutá:

```bash
openssl genrsa -out private.key 2048
```

Este comando genera una clave privada RSA de 2048 bits.

El archivo quedará ubicado en:

```text
mi-aplicacion/storage/certificates/homologation/private.key
```

::: danger Clave privada
No compartas el contenido de `private.key`.

ARCA no necesita recibir tu clave privada para emitir el certificado.

No vuelvas a ejecutar el comando sobre una clave existente que esté asociada a un certificado en uso.
:::

### Generar la solicitud CSR

Desde el mismo directorio, ejecutá:

```bash
openssl req -new -key private.key -subj "/C=AR/O=MiEmpresa/CN=MiAplicacion/serialNumber=CUIT TU_CUIT" -out cert.csr
```

Antes de ejecutar el comando, reemplazá:

| Parámetro | Valor |
| --- | --- |
| `MiEmpresa` | Nombre de tu empresa u organización. |
| `MiAplicacion` | Nombre identificador de tu aplicación. |
| `TU_CUIT` | CUIT correspondiente, sin guiones. |

El archivo generado quedará ubicado en:

```text
mi-aplicacion/storage/certificates/homologation/cert.csr
```

### Verificar los archivos generados

La estructura del directorio deberá ser:

```text
homologation/
├── private.key
└── cert.csr
```

Podés consultar la información de la solicitud mediante:

```bash
openssl req -in cert.csr -noout -text
```

## Solicitar el certificado de homologación

Para obtener un certificado de homologación utilizaremos el servicio de autoservicio de certificados de ARCA, conocido como WSASS.

### Acceder a WSASS

1. Ingresá al [portal de ARCA](https://www.arca.gob.ar/).
2. Iniciá sesión utilizando tu clave fiscal.
3. Buscá el servicio WSASS.
4. Si no está disponible, incorporalo mediante el Administrador de Relaciones de Clave Fiscal.
5. Ingresá al servicio.

### Obtener el contenido del CSR

Desde el directorio donde generaste las credenciales, ejecutá:

En Windows PowerShell:

```powershell
Get-Content cert.csr -Raw
```

En Linux o macOS:

```bash
cat cert.csr
```

El contenido tendrá una estructura similar a:

```text
-----BEGIN CERTIFICATE REQUEST-----
...
-----END CERTIFICATE REQUEST-----
```

Copiá el contenido completo, incluyendo los delimitadores inicial y final.

### Crear el certificado

Dentro de WSASS:

1. Seleccioná la opción para crear un nuevo certificado.
2. Indicá un alias para identificarlo.
3. Pegá el contenido completo del CSR.
4. Confirmá la solicitud.
5. Guardá el certificado emitido.

Como alias podés utilizar:

```text
MiAplicacionHomologacion
```

Se recomienda utilizar nombres alfanuméricos.

### Guardar el certificado

Guardá el certificado emitido por ARCA con el nombre:

```text
certificate.crt
```

Debe quedar ubicado en:

```text
mi-aplicacion/storage/certificates/homologation/certificate.crt
```

Si ARCA muestra el certificado como texto, copiá su contenido completo dentro del archivo.

El contenido debe tener formato PEM:

```text
-----BEGIN CERTIFICATE-----
...
-----END CERTIFICATE-----
```

### Estructura final

Una vez obtenido el certificado, el directorio deberá contener:

```text
homologation/
├── private.key
├── cert.csr
└── certificate.crt
```

## Autorizar los servicios web

Obtener un certificado digital no significa que todos los servicios web de ARCA estén autorizados.

Es necesario autorizar individualmente los servicios que utilizará tu aplicación.

Desde WSASS, ingresá a la opción de creación de autorizaciones y seleccioná el certificado generado, el contribuyente representado y el servicio correspondiente.

### Facturación electrónica

Para utilizar las funcionalidades de facturación electrónica, autorizá:

```text
ws://wsfe
```

Este servicio permite emitir y consultar comprobantes electrónicos.

### Padrón de contribuyentes

Para consultar la constancia de inscripción de contribuyentes, autorizá:

```text
ws://ws_sr_constancia_inscripcion
```

### Servicios disponibles

| Servicio | Identificador en WSASS |
| --- | --- |
| Facturación electrónica | `ws://wsfe` |
| Constancia de inscripción | `ws://ws_sr_constancia_inscripcion` |

Solo necesitás autorizar los servicios que utilizará tu aplicación.

Un mismo certificado puede utilizarse para diferentes servicios web.

No es necesario generar un certificado por cada servicio.

::: info Identificadores de servicios
El prefijo `ws://` corresponde a la identificación del servicio dentro de WSASS.

Al solicitar un ticket mediante Webso ARCA SDK, se utiliza el identificador sin dicho prefijo, por ejemplo `wsfe`.
:::

## Verificar el certificado obtenido

Desde el directorio de certificados de homologación, ejecutá:

```bash
openssl x509 -in certificate.crt -noout -subject -issuer -dates
```

Este comando permite consultar:

- Identificación del titular.
- Autoridad emisora.
- Fecha de inicio de vigencia.
- Fecha de vencimiento.

### Verificar la correspondencia de la clave privada

Para comprobar que el certificado corresponde a la clave privada RSA generada anteriormente, ejecutá:

```bash
openssl x509 -in certificate.crt -noout -modulus
```

Después:

```bash
openssl rsa -in private.key -noout -modulus
```

Ambos comandos deben devolver el mismo módulo RSA.

La librería también realiza internamente esta comprobación.

## Configurar los certificados

Regresá al directorio raíz de tu aplicación:

```bash
cd ../../..
```

Abrí el archivo de configuración creado anteriormente:

```text
mi-aplicacion/config/arca.php
```

Si utilizás Visual Studio Code:

```bash
code config/arca.php
```

Verificá que su contenido sea el siguiente:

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

Reemplazá `TU_CUIT` por la CUIT representada.

Si seguiste la estructura propuesta en las guías anteriores, no será necesario modificar las rutas.

## Realizar la primera autenticación

Ahora que disponemos de un certificado digital y de las autorizaciones correspondientes, podemos realizar una autenticación real contra WSAA.

Utilizaremos el archivo `test-arca.php` creado durante la instalación.

### Ubicación del archivo

```text
mi-aplicacion/test-arca.php
```

### Contenido de test-arca.php

Reemplazá su contenido por:

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ArcaException;

try {
    $config = require __DIR__ . '/config/arca.php';

    $arca = new Arca($config);

    if (!$arca->isHomologation()) {
        echo 'Esta prueba requiere homologación.' . PHP_EOL;

        exit(1);
    }

    echo 'Solicitando ticket de acceso...' . PHP_EOL;

    $ticket = $arca->getAccessTicket('wsfe');

    echo 'Autenticación exitosa.' . PHP_EOL;

    echo 'Entorno: ' . $arca->environment() . PHP_EOL;

    echo 'Generación: '
        . $ticket->generationTime->format('Y-m-d H:i:s P')
        . PHP_EOL;

    echo 'Vencimiento: '
        . $ticket->expirationTime->format('Y-m-d H:i:s P')
        . PHP_EOL;

    echo 'Ticket vigente: '
        . ($ticket->isValid(0) ? 'SI' : 'NO')
        . PHP_EOL;

} catch (ArcaException $exception) {
    echo 'Error: ' . $exception->getMessage() . PHP_EOL;

    echo 'Código: ' . $exception->getCode() . PHP_EOL;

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
Solicitando ticket de acceso...
Autenticación exitosa.
Entorno: homologation
Generación: [fecha y hora de generación]
Vencimiento: [fecha y hora de vencimiento]
Ticket vigente: SI
```

Las fechas dependerán del ticket devuelto por ARCA.

Esta prueba realiza una autenticación real, pero no emite comprobantes electrónicos.

::: tip Autenticación exitosa
Si obtenés un ticket vigente, significa que la autenticación mediante WSAA para el servicio solicitado se realizó correctamente o que se recuperó un ticket vigente previamente almacenado.
:::

## Almacenamiento automático de tickets

Después de obtener el primer ticket, la librería lo almacenará automáticamente en:

```text
mi-aplicacion/storage/tickets/homologation/
```

La estructura de tu aplicación será similar a:

```text
mi-aplicacion/
├── config/
│   └── arca.php
├── storage/
│   ├── certificates/
│   │   └── homologation/
│   │       ├── private.key
│   │       ├── cert.csr
│   │       └── certificate.crt
│   └── tickets/
│       └── homologation/
│           ├── [identificador].json
│           └── [identificador].lock
├── public/
├── vendor/
├── test-arca.php
└── composer.json
```

No es necesario crear ni modificar manualmente estos archivos.

Los tickets contienen información de autenticación confidencial y deben permanecer protegidos.

## Certificados de producción

Para operar en producción, necesitás generar credenciales independientes.

Los archivos deberán ubicarse en:

```text
mi-aplicacion/storage/certificates/production/
```

### Generar las credenciales

Desde el directorio raíz de tu aplicación:

```bash
cd storage/certificates/production
```

Generá una nueva clave privada:

```bash
openssl genrsa -out private.key 2048
```

Generá la solicitud CSR:

```bash
openssl req -new -key private.key -subj "/C=AR/O=MiEmpresa/CN=MiAplicacion/serialNumber=CUIT TU_CUIT" -out cert.csr
```

Reemplazá los valores correspondientes antes de ejecutar el comando.

### Solicitar el certificado

El procedimiento general en producción consiste en:

1. Ingresar al portal de ARCA con clave fiscal.
2. Acceder a Administración de Certificados Digitales.
3. Registrar un certificado utilizando el CSR generado.
4. Descargar el certificado emitido.
5. Acceder al Administrador de Relaciones de Clave Fiscal.
6. Autorizar los servicios web correspondientes.

Guardá el certificado obtenido en:

```text
mi-aplicacion/storage/certificates/production/certificate.crt
```

Los nombres y las opciones del portal pueden cambiar.

Consultá las instrucciones oficiales de ARCA para completar este procedimiento.

::: warning Validación de producción
La integración de Webso ARCA SDK fue probada en homologación.

Las pruebas de producción todavía se encuentran pendientes de validación.
:::

No modifiques todavía la configuración de homologación.

En la siguiente guía aprenderás a administrar ambos entornos de forma independiente.

## Administrador de certificados

Webso ARCA SDK incorpora la clase `CertificateManager`, responsable de administrar y validar los certificados digitales.

Podés acceder a ella mediante:

```php
$certificates = $arca->certificates();
```

Los siguientes ejemplos pueden incorporarse dentro del bloque `try` de `test-arca.php`, después de inicializar la variable `$arca`.

### Obtener la huella digital

```php
$fingerprint = $arca->certificates()->fingerprint();

echo $fingerprint . PHP_EOL;
```

La huella digital SHA-256 identifica el certificado utilizado.

También forma parte de la identificación interna de los tickets de acceso.

### Detectar certificados próximos a vencer

```php
if ($arca->certificates()->isExpiring(30)) {
    echo 'El certificado está próximo a vencer.' . PHP_EOL;
}
```

El parámetro indica el período de comprobación expresado en días.

Tu aplicación puede utilizar este método para implementar alertas administrativas.

La librería no envía notificaciones automáticamente.

## Manejo de errores

Los errores relacionados con certificados digitales se informan mediante `CertificateException`.

### Ejemplo

Dentro de `test-arca.php`, podés utilizar el siguiente código como alternativa a la prueba de autenticación:

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Exceptions\CertificateException;
use Webso\Arca\Exceptions\ArcaException;

try {
    $config = require __DIR__ . '/config/arca.php';

    $arca = new Arca($config);

    echo $arca->certificates()->fingerprint() . PHP_EOL;

} catch (CertificateException $exception) {
    echo 'Error de certificado: '
        . $exception->getMessage()
        . PHP_EOL;

    echo 'Código: ' . $exception->getCode() . PHP_EOL;

    exit(1);

} catch (ArcaException $exception) {
    echo 'Error: ' . $exception->getMessage() . PHP_EOL;

    exit(1);
}
```

### Códigos de error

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

Estos códigos pertenecen a Webso ARCA SDK y no corresponden a códigos oficiales de ARCA.

## Problemas frecuentes

| Problema | Posible solución |
| --- | --- |
| Certificado no encontrado | Revisar la ruta `certificate_path` en `config/arca.php`. |
| Clave privada no encontrada | Revisar la ruta `private_key_path`. |
| Clave privada inválida | Comprobar el formato y la contraseña. |
| Certificado vencido | Solicitar un nuevo certificado. |
| La clave no corresponde | Utilizar la clave privada original del CSR. |
| Servicio no autorizado | Revisar las autorizaciones correspondientes en ARCA. |
| Error de autenticación | Comprobar el entorno, las credenciales y la hora del sistema. |
| Error de almacenamiento | Revisar los permisos del directorio de tickets. |

## Renovación de certificados

Los certificados digitales tienen una fecha de vencimiento.

Antes de que un certificado expire, se recomienda:

1. Generar nuevas credenciales en un directorio privado independiente.
2. Solicitar un nuevo certificado digital.
3. Configurar las autorizaciones necesarias.
4. Verificar el funcionamiento del nuevo certificado.
5. Actualizar las rutas en la configuración de la aplicación.
6. Retirar de forma segura las credenciales anteriores.

Al cambiar el certificado, la librería utilizará su nueva huella digital para identificar los tickets correspondientes.

::: warning Certificados y tickets
La renovación de tickets de acceso no implica la renovación de certificados digitales.

Webso ARCA SDK no solicita ni renueva certificados digitales automáticamente.
:::

## Seguridad

Para proteger las credenciales de tu aplicación:

- No almacenes certificados ni claves privadas dentro de `vendor`.
- Mantené las credenciales fuera del directorio público.
- Utilizá permisos restrictivos en los archivos.
- Separá homologación y producción.
- Realizá copias de seguridad protegidas.
- No publiques credenciales en Git.
- No registres claves privadas, tokens ni firmas en archivos de log.
- Controlá periódicamente las fechas de vencimiento.
- Revocá las credenciales comprometidas mediante los mecanismos correspondientes de ARCA.

## Recursos oficiales

- [Portal de ARCA](https://www.arca.gob.ar/)
- [Servicios web de ARCA](https://www.arca.gob.ar/ws/)
- [Documentación de OpenSSL](https://docs.openssl.org/)

## Siguiente paso

Una vez obtenidos los certificados y realizada la primera autenticación, continuá con la guía de [homologación y producción](/guia/entornos).
