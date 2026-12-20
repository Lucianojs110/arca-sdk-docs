---
title: Requisitos
description: Requisitos técnicos y fiscales para utilizar Webso ARCA SDK.
---

# Requisitos

Antes de instalar Webso ARCA SDK, asegurate de que tu entorno de desarrollo cumpla con los siguientes requisitos.

## Requisitos del sistema

| Componente | Requisito |
| --- | --- |
| PHP | 8.2 o superior |
| Arquitectura | 64 bits recomendada |
| Composer | 2.x |
| Sistema operativo | Windows, Linux o macOS |
| Conexión a Internet | Acceso HTTPS a los servicios de ARCA |

La arquitectura de 64 bits es obligatoria para utilizar el generador de URL del QR fiscal.

## Extensiones de PHP

La librería utiliza las siguientes extensiones:

| Extensión | Funcionalidad |
| --- | --- |
| `openssl` | Certificados digitales y firma CMS |
| `soap` | Comunicación con los servicios web de ARCA |
| `dom` | Generación y procesamiento de documentos XML |
| `libxml` | Procesamiento seguro de XML |
| `json` | Serialización de tickets y datos fiscales |

### Comprobar la versión de PHP

```bash
php -v
```

### Comprobar las extensiones instaladas

```bash
php -m
```

### Comprobar Composer

```bash
composer --version
```

## Configuración en Windows

Si utilizás Laragon, XAMPP u otro entorno de desarrollo local, verificá que las extensiones necesarias estén habilitadas en el archivo `php.ini`.

```ini
extension=openssl
extension=soap
```

Las extensiones DOM, LibXML y JSON normalmente están disponibles en las distribuciones habituales de PHP.

Para conocer la ubicación del archivo de configuración utilizado por PHP:

```bash
php --ini
```

Después de modificar la configuración, reiniciá el servidor web si corresponde.

## Configuración en Linux

En distribuciones basadas en Debian o Ubuntu, podés instalar las extensiones necesarias mediante APT.

Por ejemplo, para PHP 8.3:

```bash
sudo apt install php8.3-cli php8.3-soap php8.3-xml
```

Adaptá la versión de los paquetes a la versión de PHP instalada en tu servidor.

::: tip
Si utilizás varias versiones de PHP, verificá que las extensiones estén habilitadas en la versión que ejecutará la aplicación.
:::

## Requisitos fiscales

Para acceder a los servicios web de ARCA necesitás:

- Una CUIT habilitada.
- Un certificado digital válido.
- La clave privada correspondiente al certificado.
- Autorización para utilizar los servicios web requeridos.
- Un punto de venta habilitado para facturación electrónica, cuando corresponda.

### Servicios requeridos

| Servicio | Identificador |
| --- | --- |
| Facturación electrónica | `wsfe` |
| Constancia de inscripción | `ws_sr_constancia_inscripcion` |

Solo necesitás autorizar los servicios que utilizará tu aplicación.

## Almacenamiento

La librería necesita un directorio con permisos de lectura y escritura para almacenar los tickets de acceso.

Se recomienda utilizar una estructura similar a la siguiente:

```text
storage/
├── certificates/
│   ├── homologation/
│   └── production/
└── tickets/
    ├── homologation/
    └── production/
```

La ubicación del almacenamiento se define mediante la configuración de la librería.

::: warning Seguridad
Los certificados, las claves privadas y los tickets de acceso deben almacenarse fuera del directorio público de la aplicación.

Nunca publiques estos archivos en repositorios Git ni permitas su descarga mediante HTTP.
:::

## Fecha y hora del sistema

El servidor debe mantener su fecha y hora correctamente sincronizadas.

WSAA utiliza fechas de generación y vencimiento para validar las solicitudes de autenticación y los tickets de acceso.

Una diferencia significativa entre la hora del servidor y la de ARCA puede provocar errores de autenticación.

Se recomienda utilizar sincronización automática mediante NTP.

## Conectividad

La aplicación debe poder establecer conexiones HTTPS salientes mediante el puerto 443.

No es necesario habilitar conexiones entrantes para utilizar la librería.

La validación de certificados TLS debe permanecer habilitada.

## Frameworks compatibles

Webso ARCA SDK no depende de ningún framework.

Puede integrarse en:

- Aplicaciones PHP independientes.
- Laravel.
- Symfony.
- CodeIgniter.
- Sistemas ERP y POS desarrollados en PHP.
- Aplicaciones que utilicen Composer.

## Siguiente paso

Una vez comprobados los requisitos, continuá con la [instalación de la librería](/guia/instalacion).
