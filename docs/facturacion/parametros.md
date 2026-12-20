---
title: Parámetros fiscales
description: Consultá los tipos de comprobantes, documentos, alícuotas de IVA, monedas, tributos y condiciones fiscales disponibles en ARCA mediante Webso ARCA SDK.
---

# Parámetros fiscales

El servicio WSFEv1 proporciona diferentes operaciones para consultar los parámetros fiscales utilizados en la facturación electrónica argentina.

Webso ARCA SDK permite acceder a estos parámetros mediante métodos PHP, sin necesidad de construir solicitudes SOAP manualmente.

Estas consultas permiten obtener información directamente desde ARCA y reducir la dependencia de códigos fiscales definidos manualmente dentro de una aplicación.

## Métodos disponibles

| Método | Operación WSFEv1 | Retorno |
| --- | --- | --- |
| `getVoucherTypes()` | `FEParamGetTiposCbte` | `array` |
| `getDocumentTypes()` | `FEParamGetTiposDoc` | `array` |
| `getVatTypes()` | `FEParamGetTiposIva` | `array` |
| `getConceptTypes()` | `FEParamGetTiposConcepto` | `array` |
| `getCurrencies()` | `FEParamGetTiposMonedas` | `array` |
| `getPointsOfSale()` | `FEParamGetPtosVenta` | `array` |
| `getTaxTypes()` | `FEParamGetTiposTributos` | `array` |
| `getOptionalTypes()` | `FEParamGetTiposOpcional` | `array` |
| `getReceiverVatConditions()` | `FEParamGetCondicionIvaReceptor` | `array` |
| `getCurrencyQuotation()` | `FEParamGetCotizacion` | `array` |
| `getMaxVouchersPerRequest()` | `FECompTotXRequest` | `int` |

Todas estas operaciones requieren autenticación.

La librería administra automáticamente los tickets de acceso correspondientes al servicio `wsfe`.

## Requisitos previos

Para realizar consultas de parámetros necesitás:

- Webso ARCA SDK instalado.
- Una configuración válida.
- Un certificado digital vigente.
- La clave privada correspondiente.
- Autorización para utilizar el servicio `wsfe`.
- Conectividad con los servicios de ARCA.

Si todavía no configuraste la librería, consultá:

- [Instalación](/guia/instalacion)
- [Configuración](/guia/configuracion)
- [Certificados digitales](/guia/certificados)
- [Autenticación mediante WSAA](/autenticacion/wsaa)

## Acceder a los parámetros

Podés acceder a los métodos directamente desde la instancia de `WsfeClient`.

```php
$wsfe = $arca->wsfe();

$types = $wsfe->getVoucherTypes();
```

También podés utilizar el componente especializado `VoucherParameters`.

```php
$parameters = $arca->wsfe()->parameters();

$types = $parameters->getVoucherTypes();
```

Ambas formas utilizan la misma implementación interna.

Para una integración convencional, recomendamos utilizar directamente los métodos de `WsfeClient`.

## Formato de las respuestas

Las consultas que devuelven catálogos proporcionan arreglos PHP con los registros informados por ARCA.

La librería conserva los nombres originales de los campos del servicio web.

Por ejemplo:

```php
[
    [
        'Id' => 1,
        'Desc' => 'FACTURAS A',
        'FchDesde' => '20100917',
        'FchHasta' => 'NULL',
    ],
]
```

Los valores anteriores son ilustrativos.

Según la operación, pueden existir diferentes propiedades, tipos de datos y fechas de vigencia.

::: info Normalización
La librería normaliza las estructuras SOAP a arreglos PHP.

No traduce automáticamente las descripciones ni reemplaza los identificadores fiscales informados por ARCA.
:::

## Tipos de comprobantes

El método `getVoucherTypes()` permite consultar los tipos de comprobantes disponibles en WSFEv1.

```php
$types = $arca->wsfe()->getVoucherTypes();

print_r($types);
```

### Operación utilizada

```text
FEParamGetTiposCbte
```

### Identificadores habituales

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

Esta tabla incluye los principales comprobantes probados durante el desarrollo de Webso ARCA SDK.

No representa necesariamente el catálogo completo de WSFEv1.

### Recorrer los tipos de comprobantes

```php
$types = $arca->wsfe()->getVoucherTypes();

foreach ($types as $type) {
    echo $type['Id']
        . ' - '
        . $type['Desc']
        . PHP_EOL;
}
```

::: warning Autorización fiscal
La existencia de un tipo de comprobante dentro del catálogo no garantiza que el contribuyente representado esté habilitado para emitirlo.

La aplicación debe determinar el comprobante correspondiente según las condiciones fiscales de la operación.
:::

## Tipos de documentos

El método `getDocumentTypes()` permite consultar los tipos de documentos admitidos por WSFEv1.

```php
$documents = $arca->wsfe()->getDocumentTypes();
```

### Operación utilizada

```text
FEParamGetTiposDoc
```

### Identificadores habituales

| Código | Documento |
| --- | --- |
| 80 | CUIT |
| 86 | CUIL |
| 87 | CDI |
| 89 | Libreta de Enrolamiento |
| 90 | Libreta Cívica |
| 91 | Cédula de Identidad extranjera |
| 94 | Pasaporte |
| 96 | DNI |
| 99 | Sin identificar / documento no informado |

### Utilización en un comprobante

Para identificar un receptor mediante CUIT:

```php
$data = [
    'DocTipo' => 80,
    'DocNro' => 'CUIT_DEL_RECEPTOR',
];
```

Reemplazá `CUIT_DEL_RECEPTOR` por una CUIT válida de 11 dígitos.

Para identificar un receptor mediante DNI:

```php
$data = [
    'DocTipo' => 96,
    'DocNro' => 12345678,
];
```

Para una operación en la que esté permitido no identificar al receptor:

```php
$data = [
    'DocTipo' => 99,
    'DocNro' => 0,
];
```

Estos arreglos contienen únicamente los campos relacionados con el documento del receptor.

No constituyen solicitudes completas de autorización.

::: warning Identificación del receptor
El código 99 no debe utilizarse indiscriminadamente para todas las operaciones con consumidores finales.

La obligación de identificar al receptor depende de los requisitos fiscales vigentes y de las características de la operación.
:::

## Alícuotas de IVA

El método `getVatTypes()` permite consultar las alícuotas de IVA informadas por ARCA.

```php
$vatTypes = $arca->wsfe()->getVatTypes();
```

### Operación utilizada

```text
FEParamGetTiposIva
```

### Identificadores habituales

| Código | Alícuota |
| --- | --- |
| 3 | 0% |
| 4 | 10,5% |
| 5 | 21% |
| 6 | 27% |
| 8 | 5% |
| 9 | 2,5% |

Los identificadores anteriores corresponden a alícuotas habituales de WSFEv1.

Consultá el catálogo devuelto por ARCA para obtener la información vigente.

### Ejemplo de IVA del 21%

```php
$data = [
    'ImpNeto' => 10000.00,

    'ImpIVA' => 2100.00,

    'Iva' => [
        'AlicIva' => [
            [
                'Id' => 5,
                'BaseImp' => 10000.00,
                'Importe' => 2100.00,
            ],
        ],
    ],
];
```

### Ejemplo con múltiples alícuotas

```php
$data = [
    'ImpNeto' => 15000.00,

    'ImpIVA' => 2625.00,

    'Iva' => [
        'AlicIva' => [
            [
                'Id' => 5,
                'BaseImp' => 10000.00,
                'Importe' => 2100.00,
            ],
            [
                'Id' => 4,
                'BaseImp' => 5000.00,
                'Importe' => 525.00,
            ],
        ],
    ],
];
```

La aplicación debe calcular correctamente los importes y agrupar las bases imponibles correspondientes a cada alícuota.

::: info Operaciones exentas y no gravadas
Una operación gravada al 0% no es necesariamente equivalente a una operación exenta o no gravada.

WSFEv1 dispone de campos específicos para representar estos conceptos.
:::

Consultá la guía de [Impuesto al Valor Agregado](/facturacion/iva) para conocer las estructuras completas de facturación.

## Conceptos de facturación

El método `getConceptTypes()` permite consultar los conceptos disponibles.

```php
$concepts = $arca->wsfe()->getConceptTypes();
```

### Operación utilizada

```text
FEParamGetTiposConcepto
```

### Identificadores habituales

| Código | Concepto |
| --- | --- |
| 1 | Productos |
| 2 | Servicios |
| 3 | Productos y servicios |

### Productos

```php
$data = [
    'Concepto' => 1,
];
```

### Servicios

```php
$data = [
    'Concepto' => 2,

    'FchServDesde' => '20260101',

    'FchServHasta' => '20260131',

    'FchVtoPago' => '20260210',
];
```

### Productos y servicios

```php
$data = [
    'Concepto' => 3,

    'FchServDesde' => '20260101',

    'FchServHasta' => '20260131',

    'FchVtoPago' => '20260210',
];
```

Las fechas anteriores son ilustrativas y deben reemplazarse por las correspondientes a la operación real.

El formato utilizado por WSFEv1 es `AAAAMMDD`.

Consultá la guía de [conceptos de facturación](/facturacion/conceptos).

## Monedas

El método `getCurrencies()` permite consultar las monedas admitidas por el servicio de facturación electrónica.

```php
$currencies = $arca->wsfe()->getCurrencies();
```

### Operación utilizada

```text
FEParamGetTiposMonedas
```

### Identificadores habituales

| Código | Moneda |
| --- | --- |
| `PES` | Peso argentino |
| `DOL` | Dólar estadounidense |
| `060` | Euro |

Los identificadores utilizados por WSFEv1 no necesariamente coinciden con los códigos internacionales ISO 4217.

Por ejemplo, el dólar estadounidense se identifica mediante `DOL`, no mediante `USD`.

### Facturación en pesos argentinos

```php
$data = [
    'MonId' => 'PES',

    'MonCotiz' => 1,
];
```

### Facturación en moneda extranjera

```php
$data = [
    'MonId' => 'DOL',

    'MonCotiz' => 1200.00,
];
```

La cotización anterior es únicamente ilustrativa.

La aplicación debe utilizar la cotización correspondiente según los requisitos fiscales aplicables.

::: warning Identificadores de moneda
No conviertas automáticamente los identificadores de moneda a números.

Algunos códigos contienen ceros iniciales que deben conservarse.
:::

## Consultar cotizaciones

El método `getCurrencyQuotation()` permite consultar la cotización de una moneda informada por ARCA.

```php
$quotation = $arca->wsfe()
    ->getCurrencyQuotation('DOL');
```

### Operación utilizada

```text
FEParamGetCotizacion
```

### Firma del método

```php
getCurrencyQuotation(string $currencyId): array
```

El argumento debe contener el identificador de moneda utilizado por WSFEv1.

### Respuesta ilustrativa

```php
[
    'MonId' => 'DOL',

    'MonCotiz' => 1200.00,

    'FchCotiz' => '20260101',
]
```

### Propiedades habituales

| Propiedad | Descripción |
| --- | --- |
| `MonId` | Identificador de moneda. |
| `MonCotiz` | Cotización informada. |
| `FchCotiz` | Fecha correspondiente a la cotización, cuando está disponible. |

La librería devuelve los datos informados por el servicio.

### Obtener únicamente la cotización

```php
$quotation = $arca->wsfe()
    ->getCurrencyQuotation('DOL');

$exchangeRate = $quotation['MonCotiz'];

echo $exchangeRate;
```

### Incorporar la cotización a un comprobante

```php
$quotation = $arca->wsfe()
    ->getCurrencyQuotation('DOL');

$data = [
    'MonId' => 'DOL',

    'MonCotiz' => $quotation['MonCotiz'],
];
```

La aplicación debe verificar que la cotización sea adecuada para la fecha y modalidad de la operación.

::: warning Cotización fiscal
La cotización informada por ARCA no debe confundirse necesariamente con la cotización comercial utilizada por una empresa para establecer sus precios.

La aplicación debe distinguir entre ambos conceptos.
:::

### Validaciones locales

La implementación actual comprueba:

- Que el identificador de moneda tenga un formato válido.
- Que la moneda devuelta coincida con la solicitada.
- Que la cotización informada sea numérica, finita y positiva.

Una respuesta inválida puede generar una excepción.

Consultá la guía de [moneda extranjera](/facturacion/moneda-extranjera).

## Puntos de venta

El método `getPointsOfSale()` permite consultar los puntos de venta informados por WSFEv1 para el contribuyente representado.

```php
$points = $arca->wsfe()->getPointsOfSale();
```

### Operación utilizada

```text
FEParamGetPtosVenta
```

### Respuesta ilustrativa

```php
[
    [
        'Nro' => 1,

        'EmisionTipo' => 'CAE',

        'Bloqueado' => 'N',

        'FchBaja' => 'NULL',
    ],
]
```

### Propiedades habituales

| Propiedad | Descripción |
| --- | --- |
| `Nro` | Número del punto de venta. |
| `EmisionTipo` | Modalidad de emisión. |
| `Bloqueado` | Indicador de bloqueo. |
| `FchBaja` | Fecha de baja, cuando corresponde. |

### Recorrer los puntos de venta

```php
$points = $arca->wsfe()->getPointsOfSale();

foreach ($points as $point) {
    echo 'Punto de venta: '
        . $point['Nro']
        . PHP_EOL;
}
```

Si ARCA informa la ausencia de registros mediante el código contemplado por la implementación, la librería puede devolver un arreglo vacío.

```php
if ($points === []) {
    echo 'No se encontraron puntos de venta.';
}
```

Un arreglo vacío no debe interpretarse automáticamente como un error de autenticación.

Consultá la guía de [puntos de venta](/facturacion/puntos-de-venta).

## Tipos de tributos

El método `getTaxTypes()` permite consultar los tipos de tributos adicionales disponibles.

```php
$taxes = $arca->wsfe()->getTaxTypes();
```

### Operación utilizada

```text
FEParamGetTiposTributos
```

### Identificadores habituales

| Código | Tributo |
| --- | --- |
| 1 | Impuestos nacionales |
| 2 | Impuestos provinciales |
| 3 | Impuestos municipales |
| 4 | Impuestos internos |
| 99 | Otros tributos |

La tabla anterior no representa necesariamente todos los tributos disponibles.

La aplicación debe consultar el catálogo vigente y seleccionar el identificador correspondiente a la operación.

### Ejemplo de utilización

```php
$data = [
    'ImpTrib' => 200.00,

    'Tributos' => [
        'Tributo' => [
            [
                'Id' => 99,

                'Desc' => 'Tributo adicional',

                'BaseImp' => 10000.00,

                'Alic' => 2.00,

                'Importe' => 200.00,
            ],
        ],
    ],
];
```

El ejemplo representa un tributo ilustrativo del 2% sobre una base imponible de 10000.

No implica que dicho tributo deba aplicarse a una operación determinada.

Consultá la guía de [tributos adicionales](/facturacion/tributos).

## Datos opcionales

El método `getOptionalTypes()` permite consultar los identificadores de datos opcionales admitidos por WSFEv1.

```php
$optionals = $arca->wsfe()->getOptionalTypes();
```

### Operación utilizada

```text
FEParamGetTiposOpcional
```

Estos parámetros permiten incorporar información adicional requerida para determinadas operaciones o regímenes fiscales.

### Recorrer los datos opcionales

```php
foreach ($optionals as $optional) {
    echo $optional['Id']
        . ' - '
        . $optional['Desc']
        . PHP_EOL;
}
```

### Estructura general

Cuando corresponda incluir datos opcionales en un comprobante, WSFEv1 utiliza una estructura equivalente a:

```php
$data = [
    'Opcionales' => [
        'Opcional' => [
            [
                'Id' => 'CODIGO_OPCIONAL',

                'Valor' => 'VALOR_CORRESPONDIENTE',
            ],
        ],
    ],
];
```

Los valores anteriores son marcadores ilustrativos y no deben enviarse directamente a ARCA.

La aplicación debe reemplazarlos por los identificadores y valores requeridos para la operación.

::: warning Requisitos específicos
Un dato denominado opcional puede resultar obligatorio para determinadas operaciones o regímenes.

La librería no determina automáticamente qué datos opcionales debe incluir cada comprobante.
:::

## Condiciones de IVA del receptor

El método `getReceiverVatConditions()` permite consultar las condiciones frente al IVA del receptor admitidas por WSFEv1.

```php
$conditions = $arca->wsfe()
    ->getReceiverVatConditions();
```

### Operación utilizada

```text
FEParamGetCondicionIvaReceptor
```

### Firma del método

```php
getReceiverVatConditions(
    ?string $voucherClass = null
): array
```

El argumento permite consultar las condiciones correspondientes a una determinada clase de comprobante.

### Consultar todas las condiciones

```php
$conditions = $arca->wsfe()
    ->getReceiverVatConditions();
```

### Consultar condiciones para comprobantes A

```php
$conditions = $arca->wsfe()
    ->getReceiverVatConditions('A');
```

### Consultar condiciones para comprobantes B

```php
$conditions = $arca->wsfe()
    ->getReceiverVatConditions('B');
```

### Consultar condiciones para comprobantes C

```php
$conditions = $arca->wsfe()
    ->getReceiverVatConditions('C');
```

La librería normaliza el argumento eliminando espacios exteriores y convirtiéndolo a mayúsculas.

La disponibilidad de cada clase y sus condiciones depende de la respuesta de ARCA.

### Identificadores habituales

| Código | Condición |
| --- | --- |
| 1 | IVA Responsable Inscripto |
| 4 | IVA Sujeto Exento |
| 5 | Consumidor Final |
| 6 | Responsable Monotributo |
| 7 | Sujeto No Categorizado |
| 8 | Proveedor del Exterior |
| 9 | Cliente del Exterior |
| 10 | IVA Liberado - Ley 19.640 |
| 13 | Monotributista Social |
| 15 | IVA No Alcanzado |
| 16 | Monotributo Trabajador Independiente Promovido |

Estos identificadores se presentan como referencia.

Consultá el servicio para obtener las condiciones disponibles y su compatibilidad con cada clase de comprobante.

### Utilización en un comprobante

Para un receptor Responsable Inscripto:

```php
$data = [
    'CondicionIVAReceptorId' => 1,
];
```

Para un consumidor final:

```php
$data = [
    'CondicionIVAReceptorId' => 5,
];
```

Para un receptor monotributista:

```php
$data = [
    'CondicionIVAReceptorId' => 6,
];
```

::: info Campo requerido
La implementación actual de `createVoucher()` requiere el campo `CondicionIVAReceptorId` dentro de los datos del comprobante.
:::

### Diferencia entre condición fiscal y tipo de documento

Los siguientes campos representan información diferente:

| Campo | Descripción |
| --- | --- |
| `DocTipo` | Tipo de documento del receptor. |
| `DocNro` | Número de documento del receptor. |
| `CondicionIVAReceptorId` | Condición frente al IVA del receptor. |

Por ejemplo:

```php
$data = [
    'DocTipo' => 80,

    'DocNro' => 'CUIT_DEL_RECEPTOR',

    'CondicionIVAReceptorId' => 1,
];
```

En este ejemplo, el receptor se identifica mediante CUIT y su condición frente al IVA es Responsable Inscripto.

El marcador `CUIT_DEL_RECEPTOR` debe reemplazarse por una CUIT válida.

::: warning Determinación de la condición fiscal
El método `getReceiverVatConditions()` devuelve un catálogo de condiciones fiscales.

No determina automáticamente la condición fiscal de una persona a partir de su CUIT.

La aplicación debe obtener y verificar esa información por separado.
:::

## Cantidad máxima de comprobantes por solicitud

El método `getMaxVouchersPerRequest()` permite consultar la cantidad máxima de comprobantes admitidos por WSFEv1 en una solicitud.

```php
$maximum = $arca->wsfe()
    ->getMaxVouchersPerRequest();

echo $maximum;
```

### Operación utilizada

```text
FECompTotXRequest
```

### Tipo de retorno

```php
int
```

La librería comprueba que el valor devuelto sea un número entero positivo.

::: warning Alcance de la implementación
Aunque WSFEv1 informe que admite múltiples comprobantes por solicitud, la implementación actual de Webso ARCA SDK permite autorizar un único comprobante por llamada a `createVoucher()`.

Este método tiene una finalidad informativa y no habilita automáticamente la emisión por lotes.
:::

## Ejemplo completo de consulta de parámetros

Crearemos un script que permita consultar diferentes parámetros desde la terminal.

De esta manera, podremos probar cada operación sin modificar el código fuente para seleccionar un catálogo diferente.

### Estructura del proyecto

```text
mi-aplicacion/
├── config/
│   └── arca.php
├── storage/
├── public/
├── vendor/
├── test-parametros.php
└── composer.json
```

### Crear el archivo

Desde el directorio raíz de tu aplicación.

En Windows:

```powershell
New-Item test-parametros.php -ItemType File
```

En Linux o macOS:

```bash
touch test-parametros.php
```

Abrí el archivo:

```bash
code test-parametros.php
```

### Contenido completo de test-parametros.php

```php
<?php

declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

use Webso\Arca\Arca;
use Webso\Arca\Exceptions\ArcaException;
use Webso\Arca\Exceptions\WebServiceException;

try {
    $config = require __DIR__ . '/config/arca.php';

    $arca = new Arca($config);

    $wsfe = $arca->wsfe();

    $options = [
        '1' => 'Tipos de comprobantes',
        '2' => 'Tipos de documentos',
        '3' => 'Alícuotas de IVA',
        '4' => 'Conceptos',
        '5' => 'Monedas',
        '6' => 'Puntos de venta',
        '7' => 'Tipos de tributos',
        '8' => 'Datos opcionales',
        '9' => 'Condiciones de IVA del receptor',
        '10' => 'Cotización del dólar',
        '11' => 'Cantidad máxima por solicitud',
        '0' => 'Salir',
    ];

    echo 'Webso ARCA SDK' . PHP_EOL;
    echo 'Consulta de parámetros fiscales' . PHP_EOL;

    echo 'Entorno: '
        . $arca->environment()
        . PHP_EOL;

    echo PHP_EOL;

    foreach ($options as $key => $description) {
        echo $key
            . '. '
            . $description
            . PHP_EOL;
    }

    echo PHP_EOL;

    echo 'Seleccioná una opción: ';

    $input = fgets(STDIN);

    if ($input === false) {
        exit(1);
    }

    $option = trim($input);

    if ($option === '0') {
        exit(0);
    }

    if (!array_key_exists($option, $options)) {
        throw new InvalidArgumentException(
            'Opción inválida.'
        );
    }

    echo PHP_EOL;

    echo 'Consultando: '
        . $options[$option]
        . PHP_EOL;

    $result = match ($option) {
        '1' => $wsfe->getVoucherTypes(),

        '2' => $wsfe->getDocumentTypes(),

        '3' => $wsfe->getVatTypes(),

        '4' => $wsfe->getConceptTypes(),

        '5' => $wsfe->getCurrencies(),

        '6' => $wsfe->getPointsOfSale(),

        '7' => $wsfe->getTaxTypes(),

        '8' => $wsfe->getOptionalTypes(),

        '9' => $wsfe->getReceiverVatConditions(),

        '10' => $wsfe->getCurrencyQuotation('DOL'),

        '11' => $wsfe->getMaxVouchersPerRequest(),
    };

    echo PHP_EOL;
    echo 'RESULTADO' . PHP_EOL;
    echo str_repeat('-', 50) . PHP_EOL;

    echo json_encode(
        $result,
        JSON_PRETTY_PRINT
        | JSON_UNESCAPED_UNICODE
        | JSON_UNESCAPED_SLASHES
        | JSON_THROW_ON_ERROR
    );

    echo PHP_EOL;

} catch (WebServiceException $exception) {
    echo 'Error del servicio web: '
        . $exception->getMessage()
        . PHP_EOL;

    echo 'Operación: '
        . $exception->getOperation()
        . PHP_EOL;

    if ($exception->getErrors() !== []) {
        echo 'Errores informados:' . PHP_EOL;

        print_r($exception->getErrors());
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

Desde el directorio raíz de tu aplicación:

```bash
php test-parametros.php
```

### Menú esperado

```text
Webso ARCA SDK
Consulta de parámetros fiscales
Entorno: homologation

1. Tipos de comprobantes
2. Tipos de documentos
3. Alícuotas de IVA
4. Conceptos
5. Monedas
6. Puntos de venta
7. Tipos de tributos
8. Datos opcionales
9. Condiciones de IVA del receptor
10. Cotización del dólar
11. Cantidad máxima por solicitud
0. Salir

Seleccioná una opción:
```

Ingresá el número correspondiente a la consulta que quieras realizar.

El resultado se mostrará en formato JSON.

::: info Consultas de solo lectura
Este script no emite comprobantes electrónicos.

Sin embargo, las operaciones autenticadas pueden solicitar y almacenar un ticket de acceso si todavía no existe uno vigente.
:::

## Convertir parámetros en opciones de selección

Las aplicaciones comerciales suelen utilizar campos de selección para representar los diferentes parámetros fiscales.

Por ejemplo:

- Tipo de documento.
- Condición de IVA.
- Tipo de comprobante.
- Moneda.
- Concepto de facturación.

Podés transformar los registros devueltos por ARCA en una estructura adecuada para tu interfaz.

### Ejemplo con tipos de documentos

```php
$documents = $arca->wsfe()->getDocumentTypes();

$options = [];

foreach ($documents as $document) {
    $options[] = [
        'value' => (string) $document['Id'],

        'label' => (string) $document['Desc'],
    ];
}
```

### Resultado ilustrativo

```json
[
    {
        "value": "80",
        "label": "CUIT"
    },
    {
        "value": "96",
        "label": "DNI"
    },
    {
        "value": "99",
        "label": "Doc. (Otro)"
    }
]
```

Esta transformación pertenece a la aplicación.

Webso ARCA SDK devuelve los parámetros utilizando los nombres originales de WSFEv1.

## Filtrar parámetros según su vigencia

Algunos catálogos proporcionados por ARCA incluyen fechas de inicio y finalización de vigencia.

Entre los campos habituales se encuentran:

| Campo | Descripción |
| --- | --- |
| `FchDesde` | Fecha de inicio de vigencia. |
| `FchHasta` | Fecha de finalización de vigencia. |

La aplicación debe considerar estas fechas cuando utilice los parámetros para construir formularios de facturación.

### Ejemplo de filtrado

El siguiente ejemplo puede incorporarse dentro de un servicio propio de tu aplicación.

```php
$types = $arca->wsfe()->getVoucherTypes();

$today = (new DateTimeImmutable(
    'now',
    new DateTimeZone(
        'America/Argentina/Buenos_Aires'
    )
))->format('Ymd');

$activeTypes = array_values(
    array_filter(
        $types,
        static function (array $type) use ($today): bool {
            $from = trim(
                (string) ($type['FchDesde'] ?? '')
            );

            $until = trim(
                (string) ($type['FchHasta'] ?? '')
            );

            if (
                preg_match('/^\d{8}$/D', $from)
                && strcmp($from, $today) > 0
            ) {
                return false;
            }

            if (
                preg_match('/^\d{8}$/D', $until)
                && strcmp($until, $today) < 0
            ) {
                return false;
            }

            return true;
        }
    )
);
```

Este ejemplo interpreta fechas expresadas en formato `AAAAMMDD`.

Los valores ausentes o no expresados como fechas de ocho dígitos no se utilizan como límites temporales.

::: warning Alcance del filtrado
Este ejemplo es una ayuda para construir interfaces de usuario.

No constituye una validación fiscal completa ni determina por sí mismo si el contribuyente está autorizado para utilizar un parámetro.
:::

## Consultar parámetros desde Laravel

Si registraste Webso ARCA SDK en el contenedor de servicios de Laravel, podés acceder a los parámetros mediante:

```php
use Webso\Arca\Arca;

$arca = app(Arca::class);

$types = $arca->wsfe()->getVoucherTypes();

$documents = $arca->wsfe()->getDocumentTypes();

$conditions = $arca->wsfe()
    ->getReceiverVatConditions();
```

Estas operaciones pueden utilizarse desde:

- Controladores.
- Servicios.
- Componentes Livewire.
- Comandos Artisan.
- Jobs.
- Procesos de sincronización.

Consultá la guía de [integración con Laravel](/guia/laravel).

## Crear un servicio de parámetros en Laravel

En una aplicación empresarial puede resultar conveniente centralizar las consultas de parámetros fiscales y almacenar temporalmente sus resultados.

El siguiente ejemplo utiliza el sistema de caché de Laravel.

No requiere modificar Webso ARCA SDK.

### Crear el directorio

Si todavía no existe el directorio `app/Services`, crealo.

En Windows:

```powershell
New-Item app/Services -ItemType Directory -Force
```

En Linux o macOS:

```bash
mkdir -p app/Services
```

### Crear el archivo

En Windows:

```powershell
New-Item app/Services/ArcaParameterService.php -ItemType File
```

En Linux o macOS:

```bash
touch app/Services/ArcaParameterService.php
```

Abrí el archivo:

```bash
code app/Services/ArcaParameterService.php
```

### Contenido completo

```php
<?php

declare(strict_types=1);

namespace App\Services;

use Closure;
use Illuminate\Support\Facades\Cache;
use Webso\Arca\Arca;

class ArcaParameterService
{
    public function __construct(
        private readonly Arca $arca
    ) {
    }

    public function getVoucherTypes(): array
    {
        return $this->remember(
            'voucher-types',
            fn () => $this->arca->wsfe()
                ->getVoucherTypes()
        );
    }

    public function getDocumentTypes(): array
    {
        return $this->remember(
            'document-types',
            fn () => $this->arca->wsfe()
                ->getDocumentTypes()
        );
    }

    public function getVatTypes(): array
    {
        return $this->remember(
            'vat-types',
            fn () => $this->arca->wsfe()
                ->getVatTypes()
        );
    }

    public function getConceptTypes(): array
    {
        return $this->remember(
            'concept-types',
            fn () => $this->arca->wsfe()
                ->getConceptTypes()
        );
    }

    public function getCurrencies(): array
    {
        return $this->remember(
            'currencies',
            fn () => $this->arca->wsfe()
                ->getCurrencies()
        );
    }

    public function getTaxTypes(): array
    {
        return $this->remember(
            'tax-types',
            fn () => $this->arca->wsfe()
                ->getTaxTypes()
        );
    }

    public function getOptionalTypes(): array
    {
        return $this->remember(
            'optional-types',
            fn () => $this->arca->wsfe()
                ->getOptionalTypes()
        );
    }

    public function getReceiverVatConditions(
        ?string $voucherClass = null
    ): array {
        $voucherClass = $voucherClass === null
            ? null
            : strtoupper(trim($voucherClass));

        return $this->remember(
            'receiver-vat-conditions:'
                . ($voucherClass ?? 'all'),

            fn () => $this->arca->wsfe()
                ->getReceiverVatConditions($voucherClass)
        );
    }

    public function getPointsOfSale(): array
    {
        return $this->arca->wsfe()
            ->getPointsOfSale();
    }

    public function getCurrencyQuotation(
        string $currencyId
    ): array {
        return $this->arca->wsfe()
            ->getCurrencyQuotation($currencyId);
    }

    public function getMaxVouchersPerRequest(): int
    {
        return $this->arca->wsfe()
            ->getMaxVouchersPerRequest();
    }

    private function remember(
        string $parameter,
        Closure $callback
    ): array {
        $key = implode(':', [
            'arca',
            'parameters',
            $this->arca->environment(),
            $this->arca->cuit(),
            $parameter,
        ]);

        return Cache::remember(
            $key,
            now()->addHours(12),
            $callback
        );
    }
}
```

### Utilizar el servicio

Desde un controlador, componente Livewire u otro servicio:

```php
use App\Services\ArcaParameterService;

$parameters = app(ArcaParameterService::class);

$documents = $parameters->getDocumentTypes();

$conditions = $parameters
    ->getReceiverVatConditions('B');
```

El ejemplo supone que la clase `Arca` fue registrada previamente en el contenedor de servicios.

### Funcionamiento de la caché

Los catálogos se almacenan temporalmente durante 12 horas.

Las claves de caché incluyen:

- El entorno.
- La CUIT representada.
- El parámetro consultado.
- La clase de comprobante, cuando corresponde.

Esto permite mantener separados los resultados de diferentes contribuyentes y entornos.

Los puntos de venta, las cotizaciones y la cantidad máxima por solicitud se consultan directamente en este ejemplo.

::: info Configuración de caché
El período de 12 horas es una decisión del ejemplo de integración.

No representa un requisito ni un plazo oficial establecido por ARCA.

La aplicación puede utilizar otros períodos según sus necesidades.
:::

## ¿Es necesario consultar los parámetros antes de cada factura?

No.

Los catálogos fiscales pueden conservarse temporalmente dentro de la aplicación.

Consultar todos los parámetros antes de cada comprobante incrementaría innecesariamente la cantidad de solicitudes realizadas a ARCA.

Sin embargo, la aplicación debe disponer de un mecanismo para mantener actualizada la información.

Una estrategia posible consiste en:

- Consultar los catálogos durante la configuración inicial.
- Almacenar temporalmente los resultados.
- Actualizar los catálogos periódicamente.
- Permitir una actualización administrativa manual.
- Consultar información dinámica cuando resulte necesario.

Webso ARCA SDK no implementa automáticamente una caché de parámetros fiscales.

La caché de parámetros es independiente del almacenamiento de tickets de autenticación.

## Parámetros estáticos y dinámicos

No todos los parámetros requieren la misma frecuencia de actualización.

| Parámetro | Estrategia sugerida |
| --- | --- |
| Tipos de comprobantes | Caché temporal. |
| Tipos de documentos | Caché temporal. |
| Alícuotas de IVA | Caché temporal. |
| Conceptos | Caché temporal. |
| Monedas | Caché temporal. |
| Tributos | Caché temporal. |
| Datos opcionales | Caché temporal. |
| Condiciones de IVA | Caché temporal por clase. |
| Puntos de venta | Consulta según necesidad operativa. |
| Cotizaciones | Consulta según fecha y operación. |
| Cantidad máxima por solicitud | Consulta según necesidad. |

Estas estrategias son recomendaciones de integración.

La aplicación debe adaptarlas a los requisitos fiscales y operativos correspondientes.

## Parámetros y validaciones fiscales

Los parámetros proporcionados por ARCA permiten conocer los identificadores admitidos por WSFEv1.

Sin embargo, no reemplazan las reglas fiscales necesarias para determinar si una operación es válida.

Por ejemplo, conocer el código de una factura A no permite determinar automáticamente si corresponde emitir ese comprobante.

Del mismo modo, conocer las alícuotas disponibles no permite determinar automáticamente cuál corresponde aplicar a un producto.

La aplicación debe administrar estas reglas de acuerdo con la normativa vigente.

## Manejo de errores

Las consultas de parámetros pueden generar excepciones relacionadas con:

- Autenticación.
- Certificados digitales.
- Comunicación SOAP.
- Respuestas inválidas.
- Errores informados por ARCA.
- Parámetros de entrada inválidos.
- Almacenamiento de tickets.

### Capturar errores del servicio web

```php
use Webso\Arca\Exceptions\WebServiceException;

try {
    $types = $arca->wsfe()->getVoucherTypes();

} catch (WebServiceException $exception) {
    echo 'Operación: '
        . $exception->getOperation()
        . PHP_EOL;

    foreach ($exception->getErrors() as $error) {
        echo ($error['Code'] ?? '')
            . ' - '
            . ($error['Msg'] ?? '')
            . PHP_EOL;
    }
}
```

### Capturar errores de conexión

```php
use Webso\Arca\Exceptions\ConnectionException;

try {
    $currencies = $arca->wsfe()->getCurrencies();

} catch (ConnectionException $exception) {
    echo 'No fue posible consultar las monedas.';
}
```

### Capturar errores generales

```php
use Webso\Arca\Exceptions\ArcaException;

try {
    $parameters = $arca->wsfe()->getVoucherTypes();

} catch (ArcaException $exception) {
    echo 'No fue posible obtener los parámetros.';
}
```

Estos ejemplos pueden incorporarse dentro de los scripts o servicios de tu aplicación.

En aplicaciones web, evitá exponer directamente los detalles internos de las excepciones a los usuarios finales.

## Preguntas frecuentes

### ¿Los códigos fiscales están definidos dentro de la librería?

La librería proporciona métodos para consultar los catálogos directamente desde ARCA.

No incluye un catálogo local completo que sustituya las consultas oficiales.

### ¿Puedo almacenar los parámetros en una base de datos?

Sí.

La aplicación puede sincronizar los parámetros con sus propias tablas o mecanismos de almacenamiento.

Webso ARCA SDK no requiere una estructura específica de base de datos.

### ¿Los parámetros son iguales en homologación y producción?

No necesariamente.

Los catálogos, las fechas de vigencia y determinados resultados pueden variar entre entornos.

Mantené separados los datos obtenidos de cada uno.

### ¿Consultar parámetros emite comprobantes?

No.

Las operaciones documentadas en esta sección son consultas.

### ¿Necesito solicitar manualmente un ticket?

No.

La librería administra automáticamente la autenticación para las operaciones protegidas.

### ¿Puedo consultar la cotización de cualquier moneda?

Podés solicitar la cotización utilizando un identificador válido de WSFEv1.

La disponibilidad de la información depende de ARCA.

### ¿Puedo utilizar los códigos de las tablas de esta documentación?

Sí, como referencia para desarrollar la integración.

Sin embargo, las tablas no sustituyen los catálogos oficiales ni las validaciones fiscales vigentes.

### ¿La librería determina automáticamente el IVA de un producto?

No.

La aplicación debe calcular los importes y seleccionar las alícuotas correspondientes.

### ¿La librería determina automáticamente el tipo de factura?

No.

La aplicación debe determinar el comprobante correspondiente según la condición fiscal del emisor, del receptor y las características de la operación.

### ¿Puedo emitir múltiples comprobantes si el máximo informado es mayor que uno?

No mediante la implementación actual de `createVoucher()`.

La librería autoriza un comprobante por solicitud.

## Buenas prácticas

- Consultá los parámetros directamente desde ARCA.
- Conservá los identificadores fiscales originales.
- No confundas códigos de moneda con códigos ISO.
- Considerá las fechas de vigencia.
- Utilizá caché para catálogos que no requieren consultas constantes.
- Mantené separados los entornos.
- Separá la información de diferentes contribuyentes.
- Verificá las condiciones fiscales del receptor.
- No asumas que todos los comprobantes están habilitados.
- No confundas operaciones exentas con alícuotas del 0%.
- Validá las cotizaciones antes de utilizarlas.
- Mantené actualizados los catálogos de tu aplicación.
- Administrá correctamente las excepciones.

## Estado de validación

Webso ARCA SDK incorpora las operaciones de consulta de parámetros documentadas en esta sección.

Durante las pruebas de facturación en homologación se utilizaron diferentes tipos de comprobantes, documentos, condiciones fiscales, conceptos, monedas, alícuotas de IVA y tributos.

También se realizaron consultas de cotización y puntos de venta.

La disponibilidad de registros en homologación depende de los datos existentes en ese entorno.

No todas las operaciones de consulta cuentan todavía con pruebas individuales exhaustivas.

Las pruebas en producción, la validación de todas las variantes de respuesta y los ejemplos de almacenamiento en caché de Laravel todavía se encuentran pendientes de validación integral.

## Recursos oficiales

- [Portal de ARCA](https://www.arca.gob.ar/)
- [Facturación electrónica](https://www.arca.gob.ar/fe/)
- [Servicios web de ARCA](https://www.arca.gob.ar/ws/)

Los catálogos y requisitos fiscales pueden modificarse.

Consultá siempre la documentación técnica y normativa oficial correspondiente.

## Siguiente paso

Continuá con la guía de [puntos de venta](/facturacion/puntos-de-venta), donde conocerás cómo consultar, seleccionar y administrar los puntos de venta utilizados por tu aplicación para emitir comprobantes electrónicos.
