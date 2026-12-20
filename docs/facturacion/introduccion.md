---
title: Introducción a facturación electrónica
description: Integrá la facturación electrónica de ARCA mediante WSFEv1 con Webso ARCA SDK.
---

# Facturación electrónica

Webso ARCA SDK permite integrar la facturación electrónica argentina mediante el servicio web WSFEv1 de ARCA.

La librería proporciona una interfaz PHP para solicitar la autorización de comprobantes, consultar operaciones realizadas, obtener parámetros fiscales y generar los datos del código QR fiscal.

No es necesario implementar manualmente la autenticación, construir solicitudes SOAP ni administrar los tickets de acceso.

## Características principales

- Emisión de facturas A, B y C.
- Emisión de notas de crédito.
- Emisión de notas de débito.
- Obtención del Código de Autorización Electrónico (CAE).
- Consulta de comprobantes autorizados.
- Consulta de puntos de venta.
- Consulta de parámetros fiscales.
- Consulta de cotizaciones de monedas.
- Comprobantes en moneda extranjera.
- Diferentes alícuotas de IVA.
- Importes exentos y no gravados.
- Tributos adicionales.
- Asociación de comprobantes.
- Generación de datos y URL del QR fiscal.
- Manejo de errores mediante excepciones tipadas.

## ¿Qué es WSFEv1?

WSFEv1 es el servicio web de facturación electrónica mediante el cual las aplicaciones pueden solicitar la autorización de determinados comprobantes electrónicos ante ARCA.

La comunicación se realiza mediante SOAP y requiere credenciales de autenticación obtenidas previamente mediante WSAA.

Webso ARCA SDK administra internamente estas comunicaciones.

La aplicación proporciona los datos fiscales del comprobante y recibe el resultado de la solicitud de autorización.

## Requisitos previos

Antes de comenzar a utilizar las funcionalidades de facturación electrónica, necesitás:

- Una instalación funcional de Webso ARCA SDK.
- Una CUIT representada.
- Un certificado digital vigente.
- La clave privada correspondiente.
- Autorización para utilizar el servicio `wsfe`.
- Un punto de venta habilitado para el sistema de facturación electrónica correspondiente.
- Una configuración válida del entorno de trabajo.

Si todavía no completaste estos pasos, consultá:

- [Instalación](/guia/instalacion)
- [Configuración](/guia/configuracion)
- [Certificados digitales](/guia/certificados)
- [Homologación y producción](/guia/entornos)
- [Autenticación mediante WSAA](/autenticacion/wsaa)

## Comprobantes disponibles

Los siguientes tipos de comprobantes fueron probados durante el desarrollo de Webso ARCA SDK.

| Código | Comprobante |
| --- | --- |
| 1 | Factura A |
| 2 | Nota de débito A |
| 3 | Nota de crédito A |
| 6 | Factura B |
| 7 | Nota de débito B |
| 8 | Nota de crédito B |
| 11 | Factura C |
| 12 | Nota de débito C |
| 13 | Nota de crédito C |

Estos códigos corresponden a los identificadores utilizados por WSFEv1.

La librería permite consultar los tipos de comprobantes informados por ARCA mediante el método `getVoucherTypes()`.

::: info Disponibilidad de comprobantes
Que un tipo de comprobante esté disponible en WSFEv1 no significa que todos los contribuyentes estén habilitados para emitirlo.

La condición fiscal del emisor, la condición del receptor y las autorizaciones correspondientes determinan qué comprobantes pueden emitirse.
:::

## Arquitectura de facturación

La facturación electrónica se encuentra organizada en componentes especializados.

```text
Webso ARCA SDK
       |
       v
      Arca
       |
       v
   WsfeClient
       |
       +-- WsfeConnection
       |
       +-- VoucherParameters
       |
       +-- VoucherQuery
       |
       +-- VoucherAuthorization
       |
       +-- VoucherQr
```

### Componentes internos

| Clase | Responsabilidad |
| --- | --- |
| `WsfeClient` | Interfaz principal de facturación electrónica. |
| `WsfeConnection` | Comunicación SOAP y autenticación. |
| `VoucherParameters` | Consulta de parámetros fiscales. |
| `VoucherQuery` | Consulta y numeración de comprobantes. |
| `VoucherAuthorization` | Solicitud de autorización electrónica. |
| `VoucherQr` | Generación de datos y URL del QR fiscal. |

Para utilizar estas funcionalidades no es necesario instanciar manualmente cada componente.

La clase principal `Arca` proporciona acceso a todas las operaciones mediante el método `wsfe()`.

## Acceder al servicio de facturación

Una vez inicializada la librería:

```php
$wsfe = $arca->wsfe();
```

La variable `$wsfe` contiene una instancia de:

```php
Webso\Arca\Billing\WsfeClient
```

Desde esta instancia podés acceder a las operaciones de facturación electrónica.

Por ejemplo:

```php
$types = $wsfe->getVoucherTypes();
```

También podés ejecutar las operaciones directamente:

```php
$types = $arca->wsfe()->getVoucherTypes();
```

Ambas formas son válidas.

## Primera consulta al servicio

Antes de comenzar a emitir comprobantes, es recomendable verificar la disponibilidad de los servidores de facturación electrónica.

Utilizaremos el método `dummy()`, que permite consultar el estado de los servidores sin solicitar un ticket de acceso.

### Estructura del proyecto

Continuaremos utilizando la estructura definida en las guías anteriores:

```text
mi-aplicacion/
├── config/
│   └── arca.php
├── storage/
│   ├── certificates/
│   └── tickets/
├── public/
├── vendor/
├── test-wsfe.php
└── composer.json
```

### Crear el archivo de prueba

Desde el directorio raíz de tu aplicación.

En Windows:

```powershell
New-Item test-wsfe.php -ItemType File
```

En Linux o macOS:

```bash
touch test-wsfe.php
```

Abrí el archivo:

```bash
code test-wsfe.php
```

### Contenido completo de test-wsfe.php

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ArcaException;

try {
    $config = require __DIR__ . '/config/arca.php';

    $arca = new Arca($config);

    $wsfe = $arca->wsfe();

    echo 'Webso ARCA SDK' . PHP_EOL;

    echo 'Servicio: WSFEv1' . PHP_EOL;

    echo 'Entorno: '
        . $arca->environment()
        . PHP_EOL;

    echo PHP_EOL;
    echo 'Consultando servidores...' . PHP_EOL;

    $status = $wsfe->dummy();

    echo 'Servidor de aplicaciones: '
        . $status['app_server']
        . PHP_EOL;

    echo 'Servidor de base de datos: '
        . $status['db_server']
        . PHP_EOL;

    echo 'Servidor de autenticación: '
        . $status['auth_server']
        . PHP_EOL;

    $available =
        $status['app_server'] === 'OK'
        && $status['db_server'] === 'OK'
        && $status['auth_server'] === 'OK';

    echo PHP_EOL;

    echo 'Servicio disponible: '
        . ($available ? 'SI' : 'NO')
        . PHP_EOL;

    exit($available ? 0 : 1);

} catch (ArcaException $exception) {
    echo 'Error de ARCA SDK: '
        . $exception->getMessage()
        . PHP_EOL;

    echo 'Código: '
        . $exception->getCode()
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

Desde el directorio raíz de tu aplicación:

```bash
php test-wsfe.php
```

### Resultado esperado

```text
Webso ARCA SDK
Servicio: WSFEv1
Entorno: homologation

Consultando servidores...
Servidor de aplicaciones: OK
Servidor de base de datos: OK
Servidor de autenticación: OK

Servicio disponible: SI
```

Esta operación no emite comprobantes electrónicos.

Tampoco verifica que el contribuyente esté autorizado para facturar ni que el certificado digital sea válido.

## Autenticación automática

Las operaciones autenticadas de WSFEv1 requieren un ticket correspondiente al servicio:

```text
wsfe
```

Webso ARCA SDK administra automáticamente la obtención de estas credenciales.

Por ejemplo:

```php
$types = $arca->wsfe()->getVoucherTypes();
```

Al ejecutar esta consulta, la librería:

1. Busca un ticket vigente para `wsfe`.
2. Reutiliza el ticket si está disponible.
3. Solicita nuevas credenciales mediante WSAA si corresponde.
4. Incorpora el token, la firma y la CUIT representada.
5. Ejecuta la operación SOAP.
6. Interpreta la respuesta de ARCA.

No es necesario solicitar manualmente un ticket antes de cada operación.

## Flujo de facturación electrónica

El proceso general de emisión de un comprobante puede representarse de la siguiente manera:

```text
Aplicación comercial
        |
        v
Preparar datos fiscales
        |
        v
Consultar numeración
        |
        v
Solicitar autorización
        |
        v
   Respuesta de ARCA
        |
        +-- Aprobado
        |      |
        |      +-- Guardar CAE
        |      +-- Guardar vencimiento
        |      +-- Guardar comprobante
        |      +-- Generar QR
        |      +-- Generar documento
        |
        +-- Rechazado
        |      |
        |      +-- Revisar observaciones
        |      +-- Corregir datos
        |
        +-- Resultado incierto
               |
               +-- Consultar comprobante
               +-- Conciliar resultado
```

La aplicación debe administrar correctamente cada uno de estos resultados.

## Consultar parámetros fiscales

WSFEv1 proporciona diferentes operaciones para consultar los parámetros utilizados durante la emisión de comprobantes.

### Tipos de comprobantes

```php
$types = $arca->wsfe()->getVoucherTypes();
```

### Tipos de documentos

```php
$documents = $arca->wsfe()->getDocumentTypes();
```

### Alícuotas de IVA

```php
$vatTypes = $arca->wsfe()->getVatTypes();
```

### Conceptos

```php
$concepts = $arca->wsfe()->getConceptTypes();
```

### Monedas

```php
$currencies = $arca->wsfe()->getCurrencies();
```

### Tributos

```php
$taxes = $arca->wsfe()->getTaxTypes();
```

### Datos opcionales

```php
$optionals = $arca->wsfe()->getOptionalTypes();
```

### Condiciones de IVA del receptor

```php
$conditions = $arca->wsfe()
    ->getReceiverVatConditions();
```

También podés consultar las condiciones correspondientes a una clase de comprobante:

```php
$conditions = $arca->wsfe()
    ->getReceiverVatConditions('A');
```

### Cotización de una moneda

```php
$quotation = $arca->wsfe()
    ->getCurrencyQuotation('DOL');
```

### Cantidad máxima de comprobantes por solicitud

```php
$maximum = $arca->wsfe()
    ->getMaxVouchersPerRequest();
```

::: info Autorización individual
Aunque WSFEv1 permite consultar la cantidad máxima de comprobantes admitidos por solicitud, la implementación actual de Webso ARCA SDK autoriza un comprobante por llamada a `createVoucher()`.
:::

Consultá la guía de [parámetros fiscales](/facturacion/parametros) para conocer cada operación en detalle.

## Consultar puntos de venta

Los puntos de venta identifican los establecimientos o sistemas mediante los cuales un contribuyente emite comprobantes electrónicos.

Podés consultar los puntos de venta informados por WSFEv1 mediante:

```php
$points = $arca->wsfe()->getPointsOfSale();
```

La aplicación debe seleccionar un punto de venta habilitado para la modalidad de facturación correspondiente.

No debe asumir que todos los contribuyentes utilizan el punto de venta número 1.

La administración y habilitación de puntos de venta se realiza mediante los servicios correspondientes de ARCA.

Webso ARCA SDK permite consultarlos, pero no crearlos ni habilitarlos.

Consultá la guía de [puntos de venta](/facturacion/puntos-de-venta).

## Numeración de comprobantes

La numeración de los comprobantes se administra de manera independiente según el punto de venta y el tipo de comprobante.

Por ejemplo, para consultar el último número autorizado de una factura C:

```php
$pointOfSale = 1;

$voucherType = 11;

$lastNumber = $arca->wsfe()->getLastVoucher(
    $pointOfSale,
    $voucherType
);
```

Para obtener el siguiente número:

```php
$nextNumber = $arca->wsfe()->getNextVoucherNumber(
    $pointOfSale,
    $voucherType
);
```

El método `getNextVoucherNumber()` consulta el último número autorizado y devuelve el siguiente.

::: warning Numeración concurrente
Consultar el siguiente número no significa reservarlo ante ARCA.

Si diferentes procesos emiten comprobantes simultáneamente para el mismo contribuyente, punto de venta y tipo de comprobante, la aplicación debe coordinar esas operaciones.

Webso ARCA SDK no administra automáticamente la numeración comercial ni implementa un bloqueo de emisión de comprobantes.
:::

Consultá la guía de [numeración de comprobantes](/facturacion/numeracion).

## Datos de un comprobante

Webso ARCA SDK utiliza arreglos PHP que conservan los nombres de los campos utilizados por WSFEv1.

Esto permite mantener una correspondencia directa con la documentación técnica de ARCA.

### Campos principales

| Campo | Descripción |
| --- | --- |
| `PtoVta` | Punto de venta. |
| `CbteTipo` | Tipo de comprobante. |
| `Concepto` | Concepto de la operación. |
| `DocTipo` | Tipo de documento del receptor. |
| `DocNro` | Número de documento del receptor. |
| `CbteDesde` | Número inicial del comprobante. |
| `CbteHasta` | Número final del comprobante. |
| `CbteFch` | Fecha del comprobante. |
| `ImpTotal` | Importe total. |
| `ImpTotConc` | Importe neto no gravado. |
| `ImpNeto` | Importe neto correspondiente a la operación. |
| `ImpOpEx` | Importe de operaciones exentas. |
| `ImpTrib` | Importe de tributos adicionales. |
| `ImpIVA` | Importe total de IVA. |
| `MonId` | Identificador de moneda. |
| `MonCotiz` | Cotización de la moneda. |
| `CondicionIVAReceptorId` | Condición frente al IVA del receptor. |

Según el tipo de comprobante y las características de la operación, también pueden requerirse campos adicionales.

Por ejemplo:

- Detalle de alícuotas de IVA.
- Detalle de tributos.
- Fechas de prestación de servicios.
- Fecha de vencimiento de pago.
- Comprobantes asociados.
- Datos opcionales.
- Indicadores relacionados con moneda extranjera.

## Conceptos de facturación

WSFEv1 utiliza diferentes códigos para identificar el concepto de una operación.

| Código | Concepto |
| --- | --- |
| 1 | Productos. |
| 2 | Servicios. |
| 3 | Productos y servicios. |

Los comprobantes correspondientes a servicios o productos y servicios requieren información adicional sobre el período de prestación y el vencimiento de pago.

Consultá la guía de [conceptos de facturación](/facturacion/conceptos).

## Solicitar autorización electrónica

La autorización de comprobantes se realiza mediante el método:

```php
$result = $arca->wsfe()->createVoucher($data);
```

El argumento `$data` debe contener los datos fiscales completos del comprobante.

La librería realiza validaciones locales antes de enviar la solicitud.

Posteriormente, construye la estructura SOAP requerida por WSFEv1 y procesa la respuesta de ARCA.

::: info Validaciones
Las validaciones locales permiten detectar determinados errores antes de enviar una solicitud.

No reemplazan las validaciones fiscales realizadas por ARCA ni garantizan que un comprobante sea autorizado.
:::

## Primera factura electrónica

El siguiente ejemplo muestra cómo solicitar la autorización de una factura C en homologación.

Está destinado exclusivamente a contribuyentes y configuraciones de prueba habilitados para emitir este tipo de comprobante.

### Crear el archivo

Desde el directorio raíz de tu aplicación.

En Windows:

```powershell
New-Item test-factura.php -ItemType File
```

En Linux o macOS:

```bash
touch test-factura.php
```

Abrí el archivo:

```bash
code test-factura.php
```

### Ubicación

```text
mi-aplicacion/test-factura.php
```

### Contenido completo de test-factura.php

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ArcaException;
use Webso\Arca\Exceptions\ConnectionException;

try {
    $config = require __DIR__ . '/config/arca.php';

    $arca = new Arca($config);

    if (!$arca->isHomologation()) {
        throw new RuntimeException(
            'Esta prueba solo puede ejecutarse en homologación.'
        );
    }

    $wsfe = $arca->wsfe();

    // Reemplazar por un punto de venta habilitado.
    $pointOfSale = 1;

    // Factura C.
    $voucherType = 11;

    // Fecha actual en Argentina.
    $timezone = new DateTimeZone(
        'America/Argentina/Buenos_Aires'
    );

    $date = new DateTimeImmutable(
        'now',
        $timezone
    );

    echo 'Webso ARCA SDK' . PHP_EOL;
    echo 'Emisión de factura C en homologación'
        . PHP_EOL;

    echo 'Punto de venta: '
        . $pointOfSale
        . PHP_EOL;

    echo 'Importe: $1500.00' . PHP_EOL;

    echo PHP_EOL;

    echo '¿Confirmar emisión de prueba? (s/N): ';

    $confirmation = fgets(STDIN);

    if (
        $confirmation === false
        || strtolower(trim($confirmation)) !== 's'
    ) {
        echo 'Operación cancelada.' . PHP_EOL;

        exit(0);
    }

    $voucherNumber = $wsfe->getNextVoucherNumber(
        $pointOfSale,
        $voucherType
    );

    $data = [
        'PtoVta' => $pointOfSale,

        'CbteTipo' => $voucherType,

        'Concepto' => 1,

        'DocTipo' => 99,

        'DocNro' => 0,

        'CbteDesde' => $voucherNumber,

        'CbteHasta' => $voucherNumber,

        'CbteFch' => $date->format('Ymd'),

        'ImpTotal' => 1500.00,

        'ImpTotConc' => 0.00,

        'ImpNeto' => 1500.00,

        'ImpOpEx' => 0.00,

        'ImpTrib' => 0.00,

        'ImpIVA' => 0.00,

        'MonId' => 'PES',

        'MonCotiz' => 1,

        'CondicionIVAReceptorId' => 5,
    ];

    echo 'Solicitando autorización del comprobante '
        . $voucherNumber
        . '...'
        . PHP_EOL;

    $result = $wsfe->createVoucher($data);

    echo PHP_EOL;

    if (!$result['approved']) {
        echo 'Comprobante rechazado.' . PHP_EOL;

        print_r($result['observations']);

        exit(1);
    }

    echo 'Comprobante autorizado correctamente.'
        . PHP_EOL;

    echo 'Punto de venta: '
        . $result['point_of_sale']
        . PHP_EOL;

    echo 'Tipo de comprobante: '
        . $result['voucher_type']
        . PHP_EOL;

    echo 'Número: '
        . $result['voucher_number']
        . PHP_EOL;

    echo 'CAE: '
        . $result['cae']
        . PHP_EOL;

    echo 'Vencimiento del CAE: '
        . $result['cae_expiration']
        . PHP_EOL;

    if (!empty($result['observations'])) {
        echo PHP_EOL;
        echo 'Observaciones:' . PHP_EOL;

        print_r($result['observations']);
    }

} catch (ConnectionException $exception) {
    if ($exception->isUncertain()) {
        echo 'El resultado de la autorización es incierto.'
            . PHP_EOL;

        echo 'Consultá el comprobante antes de volver '
            . 'a solicitar su autorización.'
            . PHP_EOL;

        if (isset($voucherNumber)) {
            echo 'Número solicitado: '
                . $voucherNumber
                . PHP_EOL;
        }

    } else {
        echo 'Error de conexión: '
            . $exception->getMessage()
            . PHP_EOL;
    }

    exit(1);

} catch (ArcaException $exception) {
    echo 'Error de ARCA SDK: '
        . $exception->getMessage()
        . PHP_EOL;

    echo 'Código: '
        . $exception->getCode()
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
php test-factura.php
```

La aplicación solicitará una confirmación antes de emitir el comprobante.

Ingresá `s` para continuar.

### Resultado esperado

```text
Webso ARCA SDK
Emisión de factura C en homologación
Punto de venta: 1
Importe: $1500.00

¿Confirmar emisión de prueba? (s/N): s

Solicitando autorización del comprobante [número]...

Comprobante autorizado correctamente.
Punto de venta: 1
Tipo de comprobante: 11
Número: [número autorizado]
CAE: [código de autorización]
Vencimiento del CAE: [fecha AAAAMMDD]
```

Los valores reales dependerán de la respuesta de ARCA.

::: warning Ejemplo de desarrollo
Este ejemplo está destinado a pruebas individuales en homologación.

No implementa persistencia de comprobantes, coordinación de emisiones concurrentes ni recuperación automática de operaciones pendientes.

No debe utilizarse directamente como sistema de facturación de producción.
:::

## Resultado de una autorización

El método `createVoucher()` devuelve un arreglo con información normalizada sobre la respuesta de ARCA.

### Propiedades disponibles

| Propiedad | Descripción |
| --- | --- |
| `approved` | Indica si el comprobante fue aprobado. |
| `result` | Resultado informado por ARCA. |
| `cae` | Código de Autorización Electrónico, si corresponde. |
| `cae_expiration` | Fecha de vencimiento del CAE. |
| `point_of_sale` | Punto de venta. |
| `voucher_type` | Tipo de comprobante. |
| `voucher_number` | Número del comprobante. |
| `voucher_date` | Fecha del comprobante. |
| `reprocess` | Indicador de reproceso informado por ARCA. |
| `observations` | Observaciones de la autorización. |
| `events` | Eventos informados por el servicio. |
| `header` | Cabecera de la respuesta original. |
| `detail` | Detalle de la respuesta original. |

### Resultado aprobado

```php
if ($result['approved']) {
    $cae = $result['cae'];

    $expiration = $result['cae_expiration'];

    $number = $result['voucher_number'];
}
```

La aplicación debe almacenar estos datos junto con la información fiscal del comprobante.

### Resultado rechazado

```php
if (!$result['approved']) {
    $observations = $result['observations'];

    print_r($observations);
}
```

Un comprobante rechazado no debe tratarse como autorizado.

La aplicación debe revisar las observaciones correspondientes antes de realizar una nueva solicitud.

## Observaciones y eventos

ARCA puede devolver observaciones incluso cuando un comprobante fue aprobado.

Por este motivo, no debe determinarse el resultado de una autorización únicamente a partir de la existencia de observaciones.

La propiedad principal para identificar una autorización exitosa es:

```php
$result['approved']
```

Las observaciones pueden consultarse mediante:

```php
$result['observations']
```

Los eventos generales del servicio pueden consultarse mediante:

```php
$result['events']
```

La aplicación puede conservar esta información para tareas de auditoría y diagnóstico.

## ¿Qué es el CAE?

El Código de Autorización Electrónico (CAE) es el código otorgado por ARCA al autorizar un comprobante electrónico.

Webso ARCA SDK devuelve este código mediante la propiedad:

```php
$result['cae']
```

También devuelve su fecha de vencimiento:

```php
$result['cae_expiration']
```

El CAE debe conservarse junto con los datos fiscales del comprobante.

::: info Vencimiento del CAE
La fecha de vencimiento del CAE no debe confundirse con la fecha de vencimiento de pago de una factura.

Tampoco significa que el comprobante autorizado deje de existir cuando se alcanza esa fecha.
:::

## Consultar un comprobante autorizado

Podés recuperar la información de un comprobante mediante:

```php
$voucher = $arca->wsfe()->getVoucher(
    1,
    11,
    1
);
```

Los argumentos corresponden a:

1. Punto de venta.
2. Tipo de comprobante.
3. Número de comprobante.

El método devuelve un arreglo con la información del comprobante cuando está disponible.

Si ARCA informa que el comprobante no existe mediante la respuesta contemplada por la librería, devuelve `null`.

Otros errores pueden generar una excepción.

```php
if ($voucher === null) {
    echo 'Comprobante no encontrado.';
} else {
    print_r($voucher);
}
```

También podés comprobar su existencia mediante:

```php
$exists = $arca->wsfe()->voucherExists(
    1,
    11,
    1
);
```

Consultá la guía de [consulta de comprobantes](/facturacion/consultas).

## Generación del QR fiscal

Webso ARCA SDK permite generar los datos necesarios para construir el código QR fiscal de un comprobante autorizado mediante CAE.

Primero recuperá el comprobante desde ARCA:

```php
$voucher = $arca->wsfe()->getVoucher(
    1,
    11,
    1
);
```

Después generá la URL:

```php
if ($voucher !== null) {
    $url = $arca->wsfe()->getQrUrl($voucher);
}
```

La librería también permite obtener:

```php
$data = $arca->wsfe()->getQrData($voucher);

$json = $arca->wsfe()->getQrJson($voucher);

$base64 = $arca->wsfe()->getQrBase64($voucher);
```

Estas operaciones requieren un comprobante autorizado compatible con la implementación actual del QR.

::: info Imagen del código QR
Webso ARCA SDK genera los datos y la URL correspondiente al QR fiscal.

No genera directamente una imagen PNG, SVG ni un documento PDF.

La aplicación puede utilizar una librería de generación de códigos QR para representar visualmente la URL obtenida.
:::

Consultá la guía de [QR fiscal](/facturacion/qr).

## Facturación desde Laravel

Si utilizás Laravel y registraste Webso ARCA SDK en el contenedor de servicios, podés acceder a WSFEv1 mediante:

```php
use Webso\Arca\Arca;

$arca = app(Arca::class);

$wsfe = $arca->wsfe();
```

Desde esta instancia podés realizar consultas:

```php
$types = $wsfe->getVoucherTypes();

$points = $wsfe->getPointsOfSale();
```

O solicitar autorizaciones:

```php
$result = $wsfe->createVoucher($data);
```

La variable `$data` debe contener los datos fiscales completos y previamente preparados por tu aplicación.

En sistemas empresariales, recomendamos implementar la emisión dentro de un servicio propio que administre:

- Validación de operaciones comerciales.
- Cálculo de importes.
- Numeración.
- Concurrencia.
- Persistencia de comprobantes.
- Recuperación de resultados inciertos.

La librería no requiere modelos Eloquent ni migraciones específicas.

## Resultados inciertos

Una solicitud de autorización puede presentar un error de comunicación después de haber sido recibida por ARCA.

Por ejemplo, si la conexión se interrumpe mientras el servicio está procesando el comprobante, la aplicación podría no recibir la respuesta correspondiente.

Esto no significa necesariamente que el comprobante haya sido rechazado.

Webso ARCA SDK contempla esta situación mediante:

```php
ConnectionException::UNCERTAIN_RESULT
```

La excepción proporciona el método:

```php
$exception->isUncertain()
```

Ante un resultado incierto, la aplicación debe:

1. Conservar los datos originales de la solicitud.
2. Identificar el punto de venta, tipo y número solicitado.
3. Consultar el comprobante correspondiente.
4. Comparar la información recuperada con la operación original.
5. Resolver el estado antes de realizar una nueva autorización.

::: danger No duplicar comprobantes
No incrementes automáticamente el número de comprobante después de un error de comunicación.

Tampoco consideres que una única consulta sin resultados demuestra necesariamente que la autorización no fue procesada.

La aplicación debe implementar una política de conciliación antes de reintentar operaciones cuyo resultado sea incierto.
:::

## Manejo de errores

Las operaciones de facturación electrónica pueden generar diferentes excepciones.

| Excepción | Descripción |
| --- | --- |
| `ValidationException` | Datos del comprobante inválidos. |
| `AuthenticationException` | Problemas de autenticación. |
| `CertificateException` | Problemas con certificados digitales. |
| `ConnectionException` | Errores de comunicación o resultados inciertos. |
| `WebServiceException` | Errores informados por WSFEv1 o respuestas inválidas. |
| `StorageException` | Problemas de almacenamiento de tickets. |

Todas estas excepciones derivan de:

```php
Webso\Arca\Exceptions\ArcaException
```

Un rechazo informado en el detalle de una autorización puede devolverse como un resultado con `approved` igual a `false`.

Otros errores del servicio pueden generar una excepción.

Por lo tanto, la aplicación debe contemplar ambos mecanismos.

## Responsabilidades de la librería

Webso ARCA SDK se encarga de:

- Administrar la autenticación mediante WSAA.
- Generar y reutilizar tickets de acceso.
- Comunicarse con WSFEv1.
- Construir las solicitudes SOAP.
- Realizar validaciones locales de los datos.
- Interpretar las respuestas de ARCA.
- Obtener códigos de autorización.
- Consultar comprobantes.
- Consultar parámetros fiscales.
- Generar datos y URL del QR fiscal.
- Informar errores mediante excepciones.

## Responsabilidades de la aplicación

Webso ARCA SDK no es un sistema administrativo ni un sistema de gestión comercial completo.

La aplicación que utiliza la librería es responsable de:

- Administrar clientes.
- Administrar productos y servicios.
- Determinar precios y descuentos.
- Calcular impuestos.
- Determinar el tipo de comprobante correspondiente.
- Determinar la condición fiscal del receptor.
- Controlar la numeración.
- Coordinar solicitudes simultáneas.
- Almacenar comprobantes autorizados.
- Administrar cuentas corrientes.
- Gestionar pagos y cobranzas.
- Generar documentos PDF.
- Generar imágenes del código QR.
- Enviar comprobantes a los clientes.
- Implementar auditorías.
- Administrar permisos de usuarios.
- Conciliar operaciones con resultados inciertos.

Esta separación permite utilizar Webso ARCA SDK en diferentes tipos de aplicaciones sin imponer una estructura comercial específica.

## Alcance de WSFEv1

WSFEv1 recibe información fiscal resumida del comprobante.

La librería no envía automáticamente un listado comercial de productos con sus descripciones, cantidades y precios unitarios.

La aplicación debe conservar el detalle de los productos o servicios y calcular los importes fiscales correspondientes.

Por ejemplo:

```text
Venta
├── Cliente
├── Productos
│   ├── Producto A
│   └── Producto B
├── Descuentos
├── Impuestos
└── Total
        |
        v
Datos fiscales para WSFEv1
        |
        v
Webso ARCA SDK
        |
        v
ARCA
```

La autorización electrónica no reemplaza el almacenamiento del detalle comercial de la operación.

## Funcionalidades no incluidas

La implementación actual de Webso ARCA SDK está enfocada en la autenticación, facturación mediante WSFEv1 y consulta de constancia de inscripción.

Actualmente no incluye:

- Autorización mediante CAEA.
- Emisión de múltiples comprobantes en una misma solicitud.
- Facturación de exportación mediante WSFEX.
- Facturación mediante otros servicios web especializados.
- Constatación de comprobantes mediante WSCDC.
- Generación automática de certificados o solicitudes CSR.
- Generación de documentos PDF.
- Generación de imágenes QR.
- Administración automática de puntos de venta.
- Envío de comprobantes por correo electrónico.
- Persistencia comercial de comprobantes.
- Control distribuido de numeración.

Estas funcionalidades no deben considerarse disponibles por el solo hecho de que ARCA proporcione servicios relacionados.

## Estado de validación

Durante el desarrollo de Webso ARCA SDK se realizaron pruebas contra los servicios reales de homologación de ARCA.

### Escenarios probados

| Escenario | Estado |
| --- | --- |
| Factura A | Verificado |
| Factura B | Verificado |
| Factura C | Verificado |
| Nota de crédito A | Verificado |
| Nota de crédito B | Verificado |
| Nota de crédito C | Verificado |
| Nota de débito A | Verificado |
| Nota de débito B | Verificado |
| Nota de débito C | Verificado |
| Factura C de servicios | Verificado |
| Factura C de productos y servicios | Verificado |
| Factura C en moneda extranjera | Verificado |
| Factura B con múltiples alícuotas de IVA | Verificado |
| Factura B con importes exentos y no gravados | Verificado |
| Factura B con tributos adicionales | Verificado |
| Factura B con alícuota de IVA del 0% | Verificado |
| Nota de crédito C parcial | Verificado |

Los 17 escenarios fueron autorizados correctamente en homologación y sus comprobantes fueron consultados posteriormente.

También se realizaron pruebas de generación de datos y URL del QR fiscal.

::: warning Alcance de las pruebas
Los resultados corresponden al entorno de homologación.

Las pruebas de producción, concurrencia de emisiones y recuperación integral de resultados inciertos todavía se encuentran pendientes de validación.

Los comprobantes emitidos en homologación no tienen validez fiscal.
:::

## Buenas prácticas

- Utilizá homologación durante el desarrollo.
- Consultá los parámetros fiscales vigentes.
- No asumas que todos los contribuyentes utilizan los mismos puntos de venta.
- Validá los datos antes de solicitar una autorización.
- Calculá los importes monetarios utilizando mecanismos de precisión adecuados.
- Controlá la numeración de manera concurrente.
- Conservá los datos originales de cada solicitud.
- Almacená el CAE y su vencimiento.
- Conservá las observaciones y eventos relevantes.
- No confundas errores de conexión con rechazos fiscales.
- No reintentes automáticamente operaciones inciertas.
- Protegé los certificados y tickets de acceso.
- Mantené actualizada la integración según los cambios normativos y técnicos de ARCA.

## Documentación de facturación

### Consultas y configuración

- [Estado del servicio](/facturacion/estado)
- [Parámetros fiscales](/facturacion/parametros)
- [Puntos de venta](/facturacion/puntos-de-venta)
- [Numeración de comprobantes](/facturacion/numeracion)

### Emisión de comprobantes

- [Factura A](/facturacion/factura-a)
- [Factura B](/facturacion/factura-b)
- [Factura C](/facturacion/factura-c)
- [Notas de crédito](/facturacion/notas-de-credito)
- [Notas de débito](/facturacion/notas-de-debito)

### Características fiscales

- [Conceptos de facturación](/facturacion/conceptos)
- [Moneda extranjera](/facturacion/moneda-extranjera)
- [Impuesto al Valor Agregado](/facturacion/iva)
- [Tributos adicionales](/facturacion/tributos)

### Operaciones adicionales

- [Consulta de comprobantes](/facturacion/consultas)
- [QR fiscal](/facturacion/qr)

## Recursos oficiales

- [Portal de ARCA](https://www.arca.gob.ar/)
- [Facturación electrónica](https://www.arca.gob.ar/fe/)
- [Servicios web de ARCA](https://www.arca.gob.ar/ws/)

Webso ARCA SDK es un proyecto independiente de código abierto y no pertenece a ARCA.

La documentación oficial de ARCA constituye la referencia para los requisitos fiscales y técnicos de los servicios web.

## Siguiente paso

Continuá con la guía de [estado del servicio](/facturacion/estado), donde conocerás los métodos disponibles para comprobar la disponibilidad de WSFEv1 antes de realizar operaciones de facturación electrónica.
