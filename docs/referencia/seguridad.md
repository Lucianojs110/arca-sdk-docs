---
title: Seguridad
description: Buenas prácticas de seguridad para integrar Webso ARCA SDK en aplicaciones PHP.
---

# Seguridad

La integración con los servicios de ARCA requiere administrar certificados digitales, claves privadas, tickets de acceso e información fiscal.

Webso ARCA SDK proporciona mecanismos de autenticación y almacenamiento, pero la seguridad de la infraestructura y de la aplicación es responsabilidad del integrador.

## Certificados y claves privadas

Los certificados y las claves privadas deben almacenarse fuera del directorio público de la aplicación.

Estructura recomendada:

```text
mi-aplicacion/
├── config/
├── public/
├── storage/
│   ├── certificates/
│   │   ├── homologation/
│   │   └── production/
│   └── tickets/
└── vendor/
```

El servidor web debe utilizar `public/` como directorio raíz.

Nunca almacenes claves privadas dentro de `public/` ni dentro de `vendor/`.

## Control de versiones

Incorporá las siguientes exclusiones al archivo `.gitignore` de tu aplicación:

```gitignore
/vendor/
/storage/
/config/arca.php
/config/arca-homologation.php
/config/arca-production.php

.env
.env.*
!.env.example

*.key
*.pem
*.crt
*.cer
*.csr
*.p12
*.pfx
```

Los archivos de configuración de ejemplo no deben contener credenciales reales.

::: warning Credenciales expuestas
Si una clave privada fue publicada accidentalmente, eliminar el archivo del repositorio no es suficiente.

Evaluá su revocación y reemplazo.
:::

## Permisos de archivos

En Linux, utilizá permisos restrictivos para los directorios y archivos sensibles.

Desde el directorio raíz de la aplicación:

```bash
chmod 700 storage/certificates
chmod 700 storage/certificates/homologation
chmod 700 storage/certificates/production
```

Para la clave privada:

```bash
chmod 600 storage/certificates/homologation/private.key
```

El usuario que ejecuta PHP debe contar con los permisos necesarios.

En Windows, configurá los permisos correspondientes mediante las ACL del sistema de archivos.

No utilices permisos `777` para resolver problemas de acceso.

## Tickets de acceso

Los tickets contienen credenciales temporales utilizadas para acceder a los servicios de ARCA.

El almacenamiento predeterminado utiliza archivos JSON locales con permisos restrictivos en sistemas Unix.

::: warning Almacenamiento
Los tickets no se encuentran cifrados por el SDK.

El directorio de almacenamiento debe permanecer protegido contra accesos no autorizados.
:::

No registres ni expongas los siguientes valores:

```php
$ticket->token();
$ticket->sign();
```

Consultá la guía de [almacenamiento de tickets](/autenticacion/almacenamiento).

## Comunicación segura

Webso ARCA SDK utiliza conexiones HTTPS y verifica los certificados TLS de los servicios remotos.

La infraestructura debe mantener actualizados:

- PHP y sus extensiones.
- OpenSSL.
- Certificados de autoridades de confianza.
- Sistema operativo.
- Dependencias de Composer.

No desactives la verificación TLS para solucionar errores de conexión.

## Separación de entornos

Utilizá certificados independientes para homologación y producción.

Los tickets de ambos entornos se almacenan en directorios separados.

Para evitar emisiones reales durante el desarrollo:

```php
if (!$arca->isHomologation()) {
    throw new RuntimeException(
        'Esta operación solo está permitida en homologación.'
    );
}
```

## Aplicaciones con múltiples contribuyentes

Cada contribuyente debe contar con su propia configuración y un almacenamiento correctamente aislado.

La aplicación debe verificar que el usuario autenticado tenga autorización para operar con el contribuyente seleccionado.

Nunca permitas que un usuario seleccione libremente rutas de certificados o credenciales pertenecientes a otros contribuyentes.

## Registro de errores

Registrá únicamente la información necesaria para diagnosticar problemas.

```php
use Webso\Arca\Exceptions\ArcaException;

try {
    $result = $arca->wsfe()->createVoucher($data);

} catch (ArcaException $exception) {
    error_log(sprintf(
        '[ARCA] %s - Código: %d',
        get_class($exception),
        $exception->getCode()
    ));

    throw $exception;
}
```

Evitá registrar solicitudes SOAP completas, claves privadas, tickets y datos personales innecesarios.

## Seguridad en las autorizaciones

La aplicación debe implementar:

- Control de acceso a las operaciones de facturación.
- Coordinación de emisiones concurrentes.
- Prevención de comprobantes duplicados.
- Registro persistente de las solicitudes y sus resultados.
- Recuperación de autorizaciones inciertas.
- Auditoría de operaciones fiscales.

El SDK no administra usuarios, permisos ni registros comerciales.

## Vencimiento de certificados

Podés comprobar si un certificado está próximo a vencer:

```php
if ($arca->certificates()->isExpiring(30)) {
    echo 'El certificado vence dentro de los próximos 30 días.';
}
```

La aplicación debe organizar la renovación de los certificados antes de su vencimiento.

## Lista de verificación para producción

- [ ] Certificado vigente y autorizado.
- [ ] Clave privada protegida.
- [ ] Almacenamiento fuera del directorio público.
- [ ] Permisos de archivos correctamente configurados.
- [ ] Conexiones HTTPS verificadas.
- [ ] Entorno de producción configurado correctamente.
- [ ] Reloj del servidor sincronizado.
- [ ] Control de acceso a las operaciones.
- [ ] Prevención de emisiones duplicadas.
- [ ] Registro seguro de errores.
- [ ] Procedimiento de renovación de certificados.

::: info Alcance
Estas recomendaciones no sustituyen una auditoría de seguridad de la aplicación.

Las pruebas de producción y de concurrencia del SDK todavía se encuentran pendientes.
:::

## Siguiente paso

Consultá las [preguntas frecuentes](/referencia/faq).
