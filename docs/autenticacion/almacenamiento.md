---
title: Almacenamiento de tickets
description: Almacenamiento automático y reutilización de tickets de acceso.
---

# Almacenamiento de tickets

Webso ARCA SDK almacena y reutiliza automáticamente los tickets de acceso obtenidos mediante WSAA.

De forma predeterminada, utiliza archivos JSON locales. No requiere una base de datos, Redis ni servicios adicionales.

## Configuración

El directorio base se define mediante el parámetro `storage_path`.

::: code-group

```php [PHP]
'storage_path' => dirname(__DIR__) . '/storage',
```

```php [Laravel]
'storage_path' => storage_path('app/private/arca'),
```

:::

La librería crea automáticamente los subdirectorios correspondientes.

```text
storage_path/
└── tickets/
    ├── homologation/
    └── production/
```

Cada ticket se identifica mediante el entorno, el servicio web y la huella digital del certificado.

## Funcionamiento automático

Al solicitar un ticket:

```php
$ticket = $arca->getAccessTicket('wsfe');
```

La librería realiza las siguientes operaciones:

1. Busca un ticket almacenado.
2. Comprueba su vigencia.
3. Reutiliza el ticket si continúa vigente.
4. Solicita y almacena uno nuevo cuando corresponde.

No es necesario administrar manualmente los archivos.

## Consultar un ticket almacenado

Podés consultar un ticket sin realizar una nueva autenticación:

```php
$ticket = $arca->tickets()->getCachedTicket('wsfe');
```

Comprobar su vigencia:

```php
$valid = $ticket?->isValid(0) ?? false;
```

Obtener el directorio de almacenamiento:

```php
$directory = $arca->config()->ticketsDirectory();
```

Estos métodos funcionan tanto en PHP como en Laravel.

## Aplicaciones multiempresa

Si tu aplicación utiliza certificados diferentes para cada empresa, podés compartir el directorio base de almacenamiento.

La librería identifica automáticamente los tickets mediante la huella digital de cada certificado, el servicio y el entorno.

También podés utilizar directorios independientes por empresa:

```php
'storage_path' => storage_path(
    'app/private/arca/' . $empresa->id
),
```

::: warning Certificados compartidos
Si varias empresas utilizan el mismo certificado, servicio y entorno, deben coordinar el almacenamiento de tickets para evitar autenticaciones duplicadas.
:::

## Almacenamiento personalizado

Para aplicaciones que requieren Redis, bases de datos o almacenamiento distribuido, podés implementar la interfaz:

```php
Webso\Arca\Contracts\TicketStorageInterface
```

Y proporcionar tu implementación al inicializar el SDK:

```php
$arca = new Arca($config, $storage);
```

La implementación debe administrar la lectura, escritura, eliminación y sincronización de tickets.

Redis y el almacenamiento en bases de datos no están incluidos de forma nativa.

## Seguridad

- Mantené los tickets fuera del directorio público.
- No publiques los archivos JSON en Git.
- No elimines tickets vigentes ni archivos de bloqueo.
- Utilizá permisos restrictivos de almacenamiento.
- En Linux, utilizá permisos `0700` para los directorios de tickets y `0600` para los archivos JSON.

::: warning Información confidencial
Los tickets contienen tokens y firmas reales. El almacenamiento local predeterminado no cifra su contenido.
:::

## Estado de validación

El almacenamiento local y la reutilización de tickets fueron verificados en homologación.

Las pruebas específicas de concurrencia y almacenamiento distribuido se encuentran pendientes.

## Siguiente paso

Continuá con la guía de [renovación de tickets](/autenticacion/renovacion).
