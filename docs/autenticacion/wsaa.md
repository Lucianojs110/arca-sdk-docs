---
title: Autenticación mediante WSAA
description: Autenticación automática con los servicios web de ARCA.
---

# Autenticación mediante WSAA

El Web Service de Autenticación y Autorización (WSAA) proporciona las credenciales temporales necesarias para acceder a los servicios web de ARCA.

Webso ARCA SDK administra automáticamente todo el proceso utilizando el certificado digital y la clave privada de tu aplicación.

## Requisitos previos

Antes de comenzar, asegurate de haber completado:

- [Instalación del SDK](/guia/instalacion).
- [Configuración de la aplicación](/guia/configuracion).
- [Obtención y autorización del certificado digital](/guia/certificados).

## Autenticación automática

No necesitás autenticarte manualmente antes de emitir un comprobante o consultar el padrón.

Por ejemplo:

```php
$types = $arca->wsfe()->getVoucherTypes();
```

La librería obtiene o reutiliza automáticamente las credenciales necesarias antes de ejecutar la operación.

## Probar la autenticación

También podés solicitar un ticket directamente para comprobar que tu configuración funciona.

::: code-group

```php [PHP]
<?php

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;

$config = require __DIR__ . '/config/arca.php';

$arca = new Arca($config);

$ticket = $arca->getAccessTicket('wsfe');

echo 'Autenticación correcta' . PHP_EOL;
echo $ticket->expirationTime->format('d/m/Y H:i:s');
```

```php [Laravel]
use Webso\Arca\Arca;

$arca = new Arca(config('arca'));

$ticket = $arca->getAccessTicket('wsfe');

echo 'Autenticación correcta';
echo $ticket->expirationTime->format('d/m/Y H:i:s');
```

:::

Los ejemplos utilizan la configuración definida en las guías anteriores. En aplicaciones multiempresa, también podés inicializar `Arca` con los datos obtenidos de una base de datos.

Para PHP independiente, guardá el ejemplo en `test-arca.php` y ejecutá:

```bash
php test-arca.php
```

En Laravel, podés utilizar el ejemplo desde un controlador, servicio, componente Livewire o comando Artisan.

Esta prueba no emite comprobantes electrónicos.

## Servicios disponibles

| Servicio | Identificador |
| --- | --- |
| Facturación electrónica | `wsfe` |
| Constancia de inscripción | `ws_sr_constancia_inscripcion` |

Cada servicio requiere su propia autorización y ticket de acceso.

```php
$billingTicket = $arca->getAccessTicket('wsfe');

$padronTicket = $arca->getAccessTicket(
    'ws_sr_constancia_inscripcion'
);
```

## Funcionamiento interno

Cuando no existe un ticket vigente, la librería:

1. Genera la solicitud de acceso XML (TRA).
2. Firma digitalmente la solicitud mediante CMS.
3. Envía la solicitud a WSAA mediante SOAP.
4. Obtiene el ticket de acceso (TA).
5. Almacena las credenciales para reutilizarlas.

La firma digital utiliza la extensión OpenSSL de PHP. No requiere ejecutar comandos externos de OpenSSL durante la autenticación.

La clave privada nunca se envía a ARCA.

## Problemas frecuentes

| Problema | Posible solución |
| --- | --- |
| Servicio no autorizado | Revisar las autorizaciones en ARCA. |
| Certificado vencido | Obtener un certificado vigente. |
| Autenticación ya existente | Revisar los tickets almacenados. |
| Error de conexión | Verificar Internet y disponibilidad de WSAA. |
| Error de almacenamiento | Revisar las rutas y permisos. |
| Fecha u hora incorrecta | Sincronizar el reloj del servidor. |

Consultá la referencia de [excepciones](/referencia/excepciones) para conocer los errores disponibles.

::: warning Seguridad
No publiques certificados privados, claves privadas, tokens ni firmas. Mantené las credenciales fuera del directorio público y de los repositorios Git.
:::

## Estado de validación

La autenticación y reutilización de tickets para facturación electrónica y constancia de inscripción fueron verificadas en homologación.

Las pruebas en producción, renovación efectiva después del vencimiento y concurrencia todavía están pendientes de validación integral.

## Siguiente paso

Continuá con la guía de [tickets de acceso](/autenticacion/tickets).
