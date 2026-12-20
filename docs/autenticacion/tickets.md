---
title: Tickets de acceso
description: Obtención y consulta de tickets de acceso a ARCA.
---

# Tickets de acceso

Los tickets de acceso son credenciales temporales emitidas por WSAA para utilizar los servicios web de ARCA.

Webso ARCA SDK administra automáticamente su obtención, almacenamiento y renovación.

## Obtener un ticket

::: code-group

```php [PHP]
<?php

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;

$config = require __DIR__ . '/config/arca.php';

$arca = new Arca($config);

$ticket = $arca->getAccessTicket('wsfe');
```

```php [Laravel]
use Webso\Arca\Arca;

$arca = new Arca(config('arca'));

$ticket = $arca->getAccessTicket('wsfe');
```

:::

El método devuelve una instancia de `Webso\Arca\Auth\AccessTicket`.

Si existe un ticket vigente, lo reutiliza. De lo contrario, solicita uno nuevo a WSAA.

::: tip Autenticación automática
No necesitás obtener un ticket manualmente antes de facturar o consultar el padrón. La librería lo hace internamente.
:::

## Servicios disponibles

| Servicio | Identificador |
| --- | --- |
| Facturación electrónica | `wsfe` |
| Constancia de inscripción | `ws_sr_constancia_inscripcion` |

Cada servicio utiliza su propio ticket y requiere la autorización correspondiente en ARCA.

## Métodos y propiedades

La clase `AccessTicket` proporciona los siguientes métodos y propiedades:

| Método o propiedad | Descripción |
| --- | --- |
| `token()` | Token de acceso. |
| `sign()` | Firma del ticket. |
| `generationTime` | Fecha de generación. |
| `expirationTime` | Fecha de vencimiento. |
| `isExpired()` | Comprueba si está vencido. |
| `isValid()` | Comprueba su vigencia. |
| `remainingSeconds()` | Segundos restantes hasta el vencimiento. |

## Consultar la vigencia

```php
$ticket = $arca->getAccessTicket('wsfe');

echo $ticket->generationTime->format('d/m/Y H:i:s');
echo $ticket->expirationTime->format('d/m/Y H:i:s');
echo $ticket->remainingSeconds();
```

Comprobar si el ticket está vigente:

```php
if ($ticket->isValid(0)) {
    echo 'Ticket vigente';
}
```

El método `isValid()` utiliza un margen predeterminado de 60 segundos. Para comprobar la vigencia sin margen adicional, utilizá `isValid(0)`.

Esta comprobación es local y no garantiza la aceptación del ticket por parte de ARCA.

## Consultar tickets almacenados

Comprobar si existe un ticket vigente:

```php
$valid = $arca->hasValidTicket('wsfe');
```

Recuperar un ticket almacenado:

```php
$ticket = $arca->tickets()->getCachedTicket('wsfe');
```

Este último método puede devolver un ticket vencido o `null` si no existe.

Ambas operaciones consultan el almacenamiento sin solicitar nuevas credenciales a WSAA.

## Administrador de tickets

Para integraciones avanzadas, podés acceder directamente al administrador:

```php
$manager = $arca->tickets();
```

| Método | Descripción |
| --- | --- |
| `getTicket($service)` | Obtiene un ticket válido. |
| `getCachedTicket($service)` | Recupera un ticket almacenado. |
| `hasValidTicket($service)` | Comprueba si existe un ticket vigente. |
| `needsRenewal($service)` | Comprueba si necesita renovación. |

## Acceso a las credenciales

```php
$token = $ticket->token();
$sign = $ticket->sign();
```

Estos métodos están destinados a integraciones avanzadas.

::: danger Información confidencial
Nunca publiques el token ni la firma en registros, respuestas HTTP o repositorios Git.
:::

## Siguiente paso

Continuá con la guía de [almacenamiento de tickets](/autenticacion/almacenamiento).
