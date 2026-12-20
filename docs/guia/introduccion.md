---
title: Introducción
description: Conocé Webso ARCA SDK, una librería PHP para integrar los servicios de facturación electrónica de Argentina.
---

# Introducción

**Webso ARCA SDK** es una librería PHP de código abierto desarrollada para facilitar la integración de aplicaciones con los servicios web de la Agencia de Recaudación y Control Aduanero (ARCA) de Argentina, anteriormente AFIP.

Permite implementar facturación electrónica directamente desde una aplicación PHP, sin depender de plataformas intermediarias.

## Características

- Autenticación mediante WSAA.
- Gestión de certificados digitales.
- Almacenamiento y renovación automática de tickets.
- Emisión de facturas A, B y C.
- Notas de crédito y débito.
- Comprobantes en moneda extranjera.
- Múltiples alícuotas de IVA.
- Comprobantes con tributos.
- Consulta de comprobantes autorizados.
- Consulta de parámetros fiscales.
- Generación de URL para códigos QR fiscales.
- Consulta del padrón de contribuyentes.
- Manejo de errores mediante excepciones tipadas.
- Soporte para homologación y producción.

## ¿A quién está dirigida?

La librería está orientada a desarrolladores que necesitan incorporar facturación electrónica en sus aplicaciones:

- Sistemas de gestión empresarial (ERP).
- Puntos de venta (POS).
- Tiendas electrónicas.
- Sistemas administrativos.
- Aplicaciones SaaS.
- Integraciones personalizadas.

## Servicios web

Webso ARCA SDK integra los siguientes servicios:

| Servicio | Identificador | Funcionalidad |
| --- | --- | --- |
| WSAA | `wsaa` | Autenticación y autorización |
| WSFEv1 | `wsfe` | Facturación electrónica |
| Padrón | `ws_sr_constancia_inscripcion` | Consulta de contribuyentes |

## Arquitectura

La librería establece una comunicación directa entre tu aplicación y los servicios web de ARCA.

```text
Tu aplicación PHP
        │
        ▼
Webso ARCA SDK
        │
        ├── WSAA
        ├── WSFEv1
        └── Padrón
```

Los certificados digitales y los tickets de acceso son administrados dentro de tu propia infraestructura.

## Independiente del framework

Webso ARCA SDK está desarrollado en PHP y no requiere un framework específico.

Puede utilizarse en aplicaciones PHP independientes o integrarse con frameworks como Laravel y Symfony.

## Código abierto

El proyecto se distribuye bajo licencia MIT.

Podés consultar su código fuente en el repositorio de GitHub:

[Webso ARCA SDK en GitHub](https://github.com/Lucianojs110/arca-sdk)

## Estado del proyecto

La librería se encuentra en desarrollo.

La emisión y consulta de comprobantes fueron probadas en el entorno de homologación de ARCA.

Las pruebas de producción, renovación efectiva de tickets y consultas exitosas al padrón se encuentran pendientes de validación.

## Soporte y consultoría

Webso ofrece servicios de desarrollo de software, integraciones personalizadas y consultoría tecnológica para empresas y desarrolladores.

Para consultas técnicas o comerciales:

- Correo: [lucianojs110@gmail.com](mailto:lucianojs110@gmail.com)

::: info Proyecto independiente
Webso ARCA SDK no es un producto oficial de ARCA ni mantiene afiliación institucional con dicho organismo.
:::

## Primeros pasos

Para comenzar a utilizar la librería, consultá los [requisitos del sistema](/guia/requisitos).
