---
title: Preguntas frecuentes
description: Respuestas a las preguntas frecuentes sobre Webso ARCA SDK.
---

# Preguntas frecuentes

## General

### ¿Webso ARCA SDK es gratuito?

Sí. Es una librería de código abierto distribuida bajo licencia MIT.

### ¿Es una librería oficial de ARCA?

No. Es un proyecto independiente desarrollado por Webso para facilitar la integración con los servicios de ARCA.

### ¿Necesito utilizar Laravel?

No. La librería funciona con PHP 8.2 o superior y puede integrarse con Laravel, Symfony u otras aplicaciones PHP.

### ¿Necesito instalar una base de datos?

No. El SDK no requiere una base de datos.

Los tickets de acceso se almacenan de forma predeterminada en archivos locales.

### ¿Necesito instalar OpenSSL?

PHP debe tener habilitada la extensión `openssl`.

No es necesario ejecutar comandos externos de OpenSSL durante el funcionamiento del SDK.

La herramienta de línea de comandos puede utilizarse para generar los certificados y las claves privadas.

## Certificados y autenticación

### ¿Puedo utilizar el mismo certificado para facturación y padrón?

Sí, siempre que esté autorizado para ambos servicios.

Cada servicio utiliza su propio ticket de acceso.

### ¿Puedo utilizar un certificado de homologación en producción?

No. Cada entorno requiere sus propios certificados y autorizaciones.

### ¿Tengo que solicitar un ticket antes de emitir cada factura?

No. La librería administra automáticamente la obtención y reutilización de los tickets.

### ¿Necesito configurar un cron para renovar los tickets?

No. La renovación se realiza automáticamente cuando una operación requiere un ticket y no existe uno vigente.

### ¿Dónde se almacenan los tickets?

Dentro del directorio definido mediante `storage_path`, separados por entorno.

```text
storage/
└── tickets/
    ├── homologation/
    └── production/
```

### ¿Los tickets se almacenan cifrados?

No. El almacenamiento predeterminado utiliza archivos JSON protegidos mediante permisos de acceso.

Consultá la guía de [seguridad](/referencia/seguridad).

## Facturación electrónica

### ¿Qué comprobantes puedo emitir?

La librería permite solicitar la autorización de comprobantes mediante WSFEv1.

Se realizaron pruebas en homologación con:

- Facturas A, B y C.
- Notas de crédito A, B y C.
- Notas de débito A, B y C.
- Comprobantes en moneda extranjera.
- Comprobantes con diferentes alícuotas de IVA y tributos.
- Comprobantes de productos y servicios.

### ¿Puedo emitir facturas A en homologación?

Sí. El entorno de homologación permite realizar pruebas con diferentes tipos de comprobantes, sujetos a las validaciones del servicio.

### ¿Los comprobantes de homologación tienen validez fiscal?

No. Son comprobantes utilizados exclusivamente para pruebas.

### ¿La librería calcula automáticamente el IVA?

No. La aplicación debe calcular los importes y proporcionar los datos fiscales correspondientes.

El SDK realiza validaciones básicas de consistencia.

### ¿La librería administra la numeración?

Permite consultar el último comprobante autorizado y obtener el siguiente número.

La coordinación de emisiones concurrentes es responsabilidad de la aplicación.

### ¿Puedo crear puntos de venta desde el SDK?

No. Los puntos de venta deben administrarse mediante los servicios habilitados por ARCA.

La librería permite consultar los puntos de venta disponibles.

### ¿Qué sucede si se interrumpe la conexión durante una autorización?

El resultado podría ser incierto.

Antes de realizar una nueva solicitud, consultá el comprobante original para determinar si fue autorizado.

No reintentes automáticamente.

### ¿Puedo emitir varios comprobantes en una sola solicitud?

La implementación actual autoriza un comprobante por solicitud.

### ¿La librería genera facturas en PDF?

No. El diseño, generación e impresión de comprobantes corresponde a la aplicación que integra el SDK.

### ¿La librería genera el QR fiscal?

Genera los datos, el JSON, la representación Base64 y la URL correspondiente al QR fiscal.

La generación de la imagen del código QR corresponde a la aplicación.

## Padrón de contribuyentes

### ¿Puedo consultar una CUIT diferente de la configurada?

Sí. La CUIT utilizada para autenticarse puede ser diferente de la CUIT consultada.

### ¿Puedo obtener el nombre y domicilio fiscal de un contribuyente?

Sí, cuando estos datos están disponibles en la respuesta del padrón.

### ¿La librería determina automáticamente la condición frente al IVA?

No. La librería devuelve la información proporcionada por ARCA.

La interpretación de la condición fiscal corresponde a la aplicación.

### ¿Por qué una CUIT válida no aparece en homologación?

El padrón de homologación puede contener información diferente de la disponible en producción.

Una CUIT válida no garantiza que exista en el entorno consultado.

## Alcance del proyecto

### ¿El SDK fue probado en producción?

Todavía no.

Se realizaron 17 escenarios de facturación exitosos en homologación, además de pruebas de autenticación, consultas, QR fiscal y validaciones locales.

Las pruebas en producción, renovación efectiva de tickets, concurrencia y recuperación exitosa de datos del padrón permanecen pendientes.

### ¿La librería incluye constatación de comprobantes?

No. El servicio WSCDC no forma parte del alcance actual del SDK.

### ¿La librería genera certificados digitales?

No. Utiliza certificados y claves privadas previamente obtenidos y autorizados.

### ¿Dónde puedo reportar un problema?

Podés reportar errores o solicitar mejoras mediante el repositorio oficial del proyecto:

[GitHub — Webso ARCA SDK](https://github.com/Lucianojs110/arca-sdk)

No incluyas certificados, claves privadas, tickets ni información fiscal sensible en los reportes.

### ¿Cómo puedo contactar al desarrollador?

**Webso — Desarrollo de software**

Correo electrónico: [lucianojs110@gmail.com](mailto:lucianojs110@gmail.com)
