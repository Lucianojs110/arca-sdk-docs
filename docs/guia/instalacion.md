---
title: Instalación
description: Instalación de Webso ARCA SDK y preparación de la estructura de tu aplicación PHP.
---

# Instalación

Webso ARCA SDK se instala mediante Composer y puede utilizarse en aplicaciones PHP independientes o en proyectos desarrollados con frameworks como Laravel y Symfony.

No requiere una base de datos, servicios intermediarios ni procesos en segundo plano.

## Crear un proyecto PHP

Si ya tenés una aplicación PHP, podés omitir este paso y continuar con la instalación de la librería.

Para crear un proyecto nuevo, ejecutá los siguientes comandos desde tu terminal:

```bash
mkdir mi-aplicacion
cd mi-aplicacion
composer init
```

Composer generará un archivo `composer.json` en el directorio raíz de tu aplicación.

Todos los comandos de esta guía deben ejecutarse desde ese directorio, salvo que se indique lo contrario.

## Instalar la librería

### Desde Packagist

Una vez publicado el paquete en Packagist, la instalación se realizará mediante:

```bash
composer require webso/arca-sdk
```

::: info Disponibilidad
La publicación en Packagist se encuentra pendiente. Actualmente, la instalación puede realizarse desde el repositorio de GitHub, siempre que tengas acceso al mismo.
:::

### Desde GitHub

Desde el directorio raíz de tu aplicación, ejecutá:

```bash
composer config repositories.webso-arca-sdk vcs https://github.com/Lucianojs110/arca-sdk.git
```

Después instalá la versión en desarrollo:

```bash
composer require webso/arca-sdk:dev-main
```

Si el repositorio es privado, Composer solicitará las credenciales correspondientes.

## ¿Dónde se instala la librería?

Composer instalará automáticamente Webso ARCA SDK dentro del directorio `vendor` de tu aplicación.

La estructura inicial será similar a la siguiente:

```text
mi-aplicacion/
├── vendor/
│   ├── webso/
│   │   └── arca-sdk/
│   └── autoload.php
├── composer.json
└── composer.lock
```

::: warning No modificar vendor
El directorio `vendor` es administrado exclusivamente por Composer.

No debés modificar el código de la librería ni almacenar configuraciones, certificados, claves privadas o tickets de acceso dentro de este directorio.

Composer puede reemplazar su contenido durante una instalación o actualización.
:::

## Preparar la estructura de tu aplicación

Para utilizar Webso ARCA SDK en una aplicación PHP independiente, recomendamos la siguiente estructura:

```text
mi-aplicacion/
├── config/
│   └── arca.php
├── storage/
│   ├── certificates/
│   │   ├── homologation/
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

Esta estructura pertenece a tu aplicación, no a la librería.

### Crear los directorios en Windows

Desde PowerShell, ubicado en la raíz de tu aplicación:

```powershell
New-Item -ItemType Directory -Force -Path config, storage/certificates/homologation, storage/certificates/production, public
```

### Crear los directorios en Linux o macOS

```bash
mkdir -p config storage/certificates/homologation storage/certificates/production public
```

El directorio de tickets será creado automáticamente por la librería cuando sea necesario, siempre que disponga de los permisos correspondientes.

### Responsabilidad de cada directorio

| Directorio | Responsabilidad |
| --- | --- |
| `config/` | Configuración propia de tu aplicación. |
| `storage/certificates/` | Certificados digitales y claves privadas. |
| `storage/tickets/` | Tickets de acceso administrados por la librería. |
| `public/` | Archivos accesibles desde el navegador. |
| `vendor/` | Dependencias administradas por Composer. |

### Archivos de la aplicación

| Archivo | Responsabilidad |
| --- | --- |
| `config/arca.php` | Configuración de Webso ARCA SDK. |
| `test-arca.php` | Prueba inicial de instalación. |
| `composer.json` | Dependencias y configuración de Composer. |
| `composer.lock` | Versiones exactas de las dependencias instaladas. |
| `.gitignore` | Exclusión de archivos privados del repositorio Git. |

El archivo `config/arca.php` será creado en la siguiente guía.

## Archivos de ejemplo de la librería

El repositorio de Webso ARCA SDK incluye un directorio `examples/` con ejemplos de configuración y utilización.

Estos archivos están destinados a servir como referencia para los desarrolladores.

Por ejemplo:

```text
vendor/webso/arca-sdk/examples/config.example.php
```

Si este archivo está incluido en la distribución instalada, podés consultarlo como referencia.

Sin embargo, no debés modificarlo ni utilizarlo como archivo de configuración permanente.

La configuración de tu aplicación debe estar ubicada fuera de `vendor`, por ejemplo:

```text
config/arca.php
```

La librería no busca ni carga automáticamente este archivo. Tu aplicación será responsable de cargarlo y proporcionar su contenido al inicializar Webso ARCA SDK.

## Verificar la instalación

Desde el directorio raíz de tu aplicación, ejecutá:

```bash
composer show webso/arca-sdk
```

Composer mostrará la información del paquete instalado.

También podés realizar una prueba sencilla para comprobar que la clase principal de la librería está disponible.

### Crear el archivo test-arca.php

En el directorio raíz de tu aplicación, creá el siguiente archivo:

```text
mi-aplicacion/test-arca.php
```

En Windows, podés crearlo mediante:

```powershell
New-Item test-arca.php -ItemType File
```

En Linux o macOS:

```bash
touch test-arca.php
```

### Contenido de test-arca.php

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;

if (!class_exists(Arca::class)) {
    echo 'No se pudo cargar Webso ARCA SDK.' . PHP_EOL;

    exit(1);
}

echo 'Webso ARCA SDK instalado correctamente.' . PHP_EOL;
```

### Ejecutar la prueba

Desde la raíz de tu aplicación:

```bash
php test-arca.php
```

Resultado esperado:

```text
Webso ARCA SDK instalado correctamente.
```

Esta prueba únicamente verifica que la librería esté instalada y que Composer pueda cargar sus clases.

No requiere certificados digitales, no realiza conexiones con ARCA y no emite comprobantes.

## Instalación en Laravel

Si utilizás Laravel, instalá el paquete mediante Composer desde el directorio raíz de tu proyecto.

No es necesario crear nuevamente los directorios `config`, `storage` o `public`, ya que Laravel dispone de su propia estructura.

Tampoco es necesario:

- Registrar proveedores de servicios obligatorios.
- Publicar archivos de configuración.
- Ejecutar migraciones.
- Modificar archivos dentro de `vendor`.

La configuración específica para Laravel se explica en la guía de [integración con Laravel](/guia/laravel).

## Actualizar la librería

Desde el directorio raíz de tu aplicación:

```bash
composer update webso/arca-sdk
```

Composer actualizará el paquete dentro de las restricciones de versión configuradas.

Los certificados, configuraciones y tickets almacenados fuera de `vendor` no deberían verse afectados por la actualización del paquete.

::: warning Producción
Se recomienda utilizar versiones estables y revisar los cambios de cada versión antes de actualizar una aplicación en producción.
:::

## Desinstalar la librería

Para eliminar el paquete de tu aplicación:

```bash
composer remove webso/arca-sdk
```

Los archivos propios de tu aplicación, incluyendo certificados, configuraciones y tickets, no se eliminan automáticamente.

## Seguridad

Los directorios `config`, `storage` y `vendor` no deben ser accesibles públicamente mediante HTTP.

Si utilizás Apache o Nginx, configurá el directorio público del servidor para que apunte exclusivamente a:

```text
mi-aplicacion/public/
```

No utilices el directorio raíz del proyecto como raíz pública del servidor.

Los certificados, las claves privadas y los tickets deben protegerse mediante permisos adecuados del sistema operativo.

## Siguiente paso

Una vez instalada la librería y preparada la estructura de tu aplicación, continuá con la guía de [configuración](/guia/configuracion), donde aprenderás a crear el archivo `config/arca.php` y a inicializar Webso ARCA SDK.
