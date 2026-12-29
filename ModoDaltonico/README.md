# Modo Daltónico — Plugin para MantisBT

## Español

### Instalación
1. Copie la carpeta `ModoDaltonico/` en `mantisbt/plugins/` (el nombre de la carpeta debe ser exactamente `ModoDaltonico`).
2. Entre como administrador y vaya a **Administración → Complementos** (*Manage → Manage Plugins*).
3. En **Complementos disponibles**, pulse **Instalar** junto a *Modo Daltónico*.

### Configuración global
- En **Complementos instalados**, haga clic en el nombre **Modo Daltónico**; o use la entrada **Modo Daltónico** del menú principal (visible solo para quien puede administrar plugins).
- Opciones:
  - **Estado del plugin**: Activar (por defecto) / Desactivar. Desactivado, no se carga nada.
  - **Activación por defecto**: estado inicial para navegadores sin preferencia guardada (por defecto, desactivado).
  - **Tipo de contraste por defecto**: Protanopia, Deuteranopia o Tritanopia.

### Uso
- Abajo a la derecha aparece un **botón flotante**. Púlselo para encender o apagar el modo.
- El **selector** junto al botón cambia el tipo de daltonismo; el cambio se ve al instante.
- Con el modo activo se muestra un **indicador** («Modo daltónico activo: …»).
- La preferencia se guarda en el `localStorage` del navegador: se mantiene entre pestañas y sesiones, sin cookies ni servidor.
- Si el navegador no puede cargar los filtros, la página se muestra sin cambios (fallback seguro).

### Compatibilidad
- MantisBT 2.0 o superior (PHP 5.5+).
- Últimas versiones de Google Chrome, Microsoft Edge y Safari.

### Notas técnicas
- El color se corrige con un filtro SVG `feColorMatrix` (daltonización) aplicado a los hijos de `<body>`; no se reescriben los colores de MantisBT y los grises (textos/fondos neutros) no cambian.
- Personalización con variables CSS `--md-*` en `files/modoDaltonico.css`.
- Otros plugins pueden modificar la configuración del cliente con el evento `EVENT_MODODALTONICO_CLIENT_CONFIG` (tipo *chain*).
- Los elementos `position: fixed` que estén *dentro* de un contenedor filtrado se posicionan respecto a ese contenedor mientras el modo esté activo (limitación de los filtros CSS).

---

## English

### Installation
1. Copy the `ModoDaltonico/` folder into `mantisbt/plugins/` (folder name must be exactly `ModoDaltonico`).
2. Log in as administrator and open **Manage → Manage Plugins**.
3. Under **Available Plugins**, click **Install** next to *Colorblind Mode*.

### Global configuration
- Under **Installed Plugins**, click the **Colorblind Mode** name, or use the **Colorblind Mode** main-menu entry (shown only to users who can manage plugins).
- Options: **Plugin status** (Enable by default / Disable), **Default activation** (off by default), **Default contrast type** (Protanopia, Deuteranopia, Tritanopia).

### Usage
- A **floating button** appears at the bottom right. Click it to turn the mode on or off.
- The **selector** next to it changes the colorblindness type; the change is applied immediately.
- While active, an **indicator** ("Colorblind mode active: …") is shown.
- The preference is stored in the browser's `localStorage` (kept across tabs and sessions, no cookies or server).
- If filters cannot load, the page is shown unchanged (safe fallback).

### Compatibility
- MantisBT 2.0 or later (PHP 5.5+).
- Latest Google Chrome, Microsoft Edge and Safari.
