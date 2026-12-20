---
title: Renovación de tickets
description: Renovación automática de los tickets de acceso a ARCA.
---

# Renovación de tickets

Webso ARCA SDK administra automáticamente la vigencia y renovación de los tickets de acceso.

La renovación se realiza bajo demanda, cuando una operación necesita autenticación.

## Funcionamiento automático

Al solicitar un ticket:

```php
$ticket = $arca->getAccessTicket('wsfe');
```

La librería:

- Reutiliza el ticket si continúa vigente.
- Solicita uno nuevo si no existe o está vencido.
- Almacena automáticamente las nuevas credenciales.

Las operaciones de facturación y padrón realizan este proceso internamente.

```php
$types = $arca->wsfe()->getVoucherTypes();
```

::: tip Sin tareas programadas
No necesitás configurar cron, Laravel Scheduler, workers ni comandos Artisan para renovar los tickets.
:::

## ¿Cuándo se renueva?

Por ejemplo, si WSAA emite un ticket con vencimiento a las 20:00:

| Hora | Operación | Comportamiento |
| --- | --- | --- |
| 08:00 | Primera operación | Obtiene un ticket. |
| 10:00 | Emisión de factura | Reutiliza el ticket. |
| 20:00 | Vencimiento | No realiza ninguna acción. |
| 21:30 | Nueva operación | Solicita un nuevo ticket. |

Cada servicio, certificado y entorno administra sus tickets de forma independiente.

## Consultar el estado

Podés comprobar si un ticket necesita renovación:

```php
$needsRenewal = $arca->tickets()->needsRenewal('wsfe');
```

Consultar su vencimiento sin solicitar nuevas credenciales:

```php
$ticket = $arca->tickets()->getCachedTicket('wsfe');

$expiration = $ticket?->expirationTime;
$valid = $ticket?->isValid(0) ?? false;
```

Estos métodos funcionan tanto en PHP como en Laravel.

## Margen de renovación

De forma predeterminada, el administrador reutiliza los tickets hasta su vencimiento.

El objeto `AccessTicket` permite comprobar su vigencia utilizando diferentes márgenes:

```php
$ticket->isValid(0);   // Sin margen adicional
$ticket->isValid();    // Margen de 60 segundos
$ticket->isValid(300); // Margen de 5 minutos
```

Estas comprobaciones no modifican la política automática de renovación.

## Errores de autenticación

WSAA puede rechazar una nueva autenticación cuando ya existe un ticket vigente para el mismo certificado y servicio.

Ante determinados errores de conexión o autenticación existente, la librería puede reutilizar un ticket anterior si todavía es válido.

Si no dispone de credenciales vigentes, informa el error mediante una excepción.

::: warning Importante
No elimines tickets vigentes para forzar su renovación. WSAA podría rechazar una nueva autenticación hasta que expire el ticket anterior.
:::

Consultá la referencia de [excepciones](/referencia/excepciones) para conocer cómo manejar estos errores.

## Vencimiento del certificado

La renovación de tickets no renueva el certificado digital.

Podés comprobar si tu certificado está próximo a vencer:

```php
if ($arca->certificates()->isExpiring(30)) {
    echo 'El certificado está próximo a vencer.';
}
```

Los certificados vencidos deben reemplazarse mediante los procedimientos correspondientes de ARCA.

## Estado de validación

La autenticación, el almacenamiento y la reutilización de tickets fueron verificados en homologación.

La renovación efectiva después del vencimiento, la concurrencia, la recuperación ante errores y las pruebas en producción todavía están pendientes de validación integral.

## Siguiente paso

Continuá con la [introducción a facturación electrónica](/facturacion/introduccion).
