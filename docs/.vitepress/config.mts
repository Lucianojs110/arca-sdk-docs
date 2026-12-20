import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'es-AR',

  title: 'Webso ARCA SDK',

  description:
    'Librería PHP de código abierto para integrar los servicios de facturación electrónica de ARCA en Argentina.',

  base: '/sdk-docs/',

  cleanUrls: true,

  appearance: true,

  lastUpdated: true,

  themeConfig: {
    siteTitle: 'Webso ARCA SDK',

    // ==========================================
    // NAVEGACIÓN PRINCIPAL
    // ==========================================

    nav: [
      {
        text: 'Inicio',
        link: '/'
      },
      {
        text: 'Documentación',
        link: '/guia/introduccion',
        activeMatch: '^/(guia|autenticacion|facturacion|padron|referencia)/'
      },
      {
        text: 'Webso',
        items: [
          {
            text: 'Sitio web',
            link: 'https://webso.cloudbanner.online'
          },
          {
            text: 'Repositorio GitHub',
            link: 'https://github.com/Lucianojs110/arca-sdk'
          }
        ]
      }
    ],

    // ==========================================
    // MENÚ LATERAL
    // ==========================================

    sidebar: [
      {
        text: 'Primeros pasos',
        collapsed: false,
        items: [
          { text: 'Introducción', link: '/guia/introduccion' },
          { text: 'Requisitos', link: '/guia/requisitos' },
          { text: 'Instalación', link: '/guia/instalacion' },
          { text: 'Configuración', link: '/guia/configuracion' },
          { text: 'Certificados digitales', link: '/guia/certificados' },
          { text: 'Homologación y producción', link: '/guia/entornos' },
          { text: 'Integración con Laravel', link: '/guia/laravel' }
        ]
      },

      {
        text: 'Autenticación (WSAA)',
        collapsed: false,
        items: [
          { text: 'Autenticación', link: '/autenticacion/wsaa' },
          { text: 'Tickets de acceso', link: '/autenticacion/tickets' },
          { text: 'Almacenamiento de tickets', link: '/autenticacion/almacenamiento' },
          { text: 'Renovación automática', link: '/autenticacion/renovacion' }
        ]
      },

      {
        text: 'Facturación electrónica (WSFE)',
        collapsed: false,
        items: [
          { text: 'Introducción', link: '/facturacion/introduccion' },
          { text: 'Estado del servicio', link: '/facturacion/estado' },
          { text: 'Parámetros y tablas', link: '/facturacion/parametros' },
          { text: 'Puntos de venta', link: '/facturacion/puntos-de-venta' },
          { text: 'Numeración de comprobantes', link: '/facturacion/numeracion' },
          { text: 'Factura A', link: '/facturacion/factura-a' },
          { text: 'Factura B', link: '/facturacion/factura-b' },
          { text: 'Factura C', link: '/facturacion/factura-c' },
          { text: 'Notas de crédito', link: '/facturacion/notas-de-credito' },
          { text: 'Notas de débito', link: '/facturacion/notas-de-debito' },
          { text: 'Productos y servicios', link: '/facturacion/conceptos' },
          { text: 'Moneda extranjera', link: '/facturacion/moneda-extranjera' },
          { text: 'IVA y alícuotas', link: '/facturacion/iva' },
          { text: 'Tributos', link: '/facturacion/tributos' },
          { text: 'Consulta de comprobantes', link: '/facturacion/consultas' },
          { text: 'Código QR fiscal', link: '/facturacion/qr' }
        ]
      },

      {
        text: 'Padrón de contribuyentes',
        collapsed: false,
        items: [
          { text: 'Introducción', link: '/padron/introduccion' },
          { text: 'Consultar contribuyente', link: '/padron/consultas' },
          { text: 'Datos fiscales', link: '/padron/datos-fiscales' }
        ]
      },

      {
        text: 'Referencia técnica',
        collapsed: true,
        items: [
          { text: 'Métodos disponibles', link: '/referencia/metodos' },
          { text: 'Excepciones', link: '/referencia/excepciones' },
          { text: 'Manejo de errores', link: '/referencia/errores' },
          { text: 'Seguridad', link: '/referencia/seguridad' },
          { text: 'Preguntas frecuentes', link: '/referencia/faq' }
        ]
      }
    ],

    // ==========================================
    // BUSCADOR LOCAL
    // ==========================================

    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: 'Buscar',
            buttonAriaLabel: 'Buscar en la documentación'
          },
          modal: {
            displayDetails: 'Mostrar detalles',
            resetButtonTitle: 'Limpiar búsqueda',
            backButtonTitle: 'Volver',
            noResultsText: 'No se encontraron resultados',
            footer: {
              selectText: 'Seleccionar',
              navigateText: 'Navegar',
              closeText: 'Cerrar'
            }
          }
        }
      }
    },

    // ==========================================
    // ÍNDICE DE CADA PÁGINA
    // ==========================================

    outline: {
      level: [2, 3],
      label: 'En esta página'
    },

    // ==========================================
    // NAVEGACIÓN ENTRE DOCUMENTOS
    // ==========================================

    docFooter: {
      prev: 'Anterior',
      next: 'Siguiente'
    },

    lastUpdated: {
      text: 'Última actualización',
      formatOptions: {
        dateStyle: 'short',
        timeStyle: 'short'
      }
    },

    // ==========================================
    // TRADUCCIONES DE INTERFAZ
    // ==========================================

    darkModeSwitchLabel: 'Apariencia',
    lightModeSwitchTitle: 'Cambiar a modo claro',
    darkModeSwitchTitle: 'Cambiar a modo oscuro',
    sidebarMenuLabel: 'Menú',
    returnToTopLabel: 'Volver arriba',
    langMenuLabel: 'Idioma',
    skipToContentLabel: 'Ir al contenido',

    // ==========================================
    // REDES Y REPOSITORIOS
    // ==========================================

    socialLinks: [
      {
        icon: 'github',
        link: 'https://github.com/Lucianojs110/arca-sdk'
      }
    ],

    // ==========================================
    // PIE DE PÁGINA
    // ==========================================

    footer: {
      message:
        'Software de código abierto bajo licencia MIT. Proyecto independiente, sin afiliación oficial con ARCA.',
      copyright:
        'Copyright © 2026 Webso — Desarrollo de Software'
    },

    // ==========================================
    // PÁGINA NO ENCONTRADA
    // ==========================================

    notFound: {
      title: 'Página no encontrada',
      quote: 'La página que estás buscando no existe o fue trasladada.',
      linkLabel: 'Volver al inicio',
      linkText: 'Volver al inicio'
    }
  }
})