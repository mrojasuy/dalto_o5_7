# Lista de archivos y variables — Plugin ModoDaltonico

| Ruta | Descripción |
|---|---|
| `ModoDaltonico/ModoDaltonico.php` | Clase `ModoDaltonicoPlugin`: `register()`, `config()`, `events()`, `hooks()`, `install()`, `uninstall()`. Hooks a `EVENT_MENU_MAIN` (enlace a config) y `EVENT_LAYOUT_RESOURCES` (CSS, JS y datos del cliente). |
| `ModoDaltonico/pages/config.php` | Página de configuración global (layout ACE, formulario con `form_security_field`). Destino de `register()->page`. |
| `ModoDaltonico/pages/config_update.php` | Handler del formulario: `form_security_validate`, `gpc_get_int/string`, lista blanca, `plugin_config_set`, `form_security_purge`, redirección. |
| `ModoDaltonico/pages/toggle.php` | Handler CSRF del botón (POST `activo=on\|off`) → JSON `{ok, activo, token}`. Sin persistencia en servidor. |
| `ModoDaltonico/files/modoDaltonico.css` | Filtros por modo, ayudas visuales no cromáticas, widget flotante `.md-toggle` (aria-pressed), variables `--md-*`. |
| `ModoDaltonico/files/modoDaltonico.js` | Lee config → `window.ModoDaltonicoConfig`, localStorage, filtros SVG, `toggleActive()`, `setMode()`, sincronización entre pestañas, fallback. |
| `ModoDaltonico/lang/strings_english.txt` | Textos en inglés (`$s_plugin_ModoDaltonico_*`). |
| `ModoDaltonico/lang/strings_spanish.txt` | Textos en español (`$s_plugin_ModoDaltonico_*`). |
| `ModoDaltonico/README.md` | Guía breve de instalación y uso (ES/EN). |

## Configuración del servidor (`plugin_config_get/set`)

| Clave | Valores | Por defecto | Uso |
|---|---|---|---|
| `enabled` | `ON` / `OFF` | `ON` | RF6: activar/desactivar el plugin. OFF = no se emiten recursos. |
| `default_active` | `ON` / `OFF` | `OFF` | Estado inicial (`initialActive`) si no hay `md_active` en localStorage. |
| `contrast_type` | `protanopia` / `deuteranopia` / `tritanopia` | `protanopia` | Modo inicial (`contrastType`) si no hay `md_mode`. |

## Cliente

- `window.ModoDaltonicoConfig`: `initialActive`, `contrastType`, `toggleUrl`, `tokenName`, `token`, `activeLabel`, `inactiveLabel`, `strings`.
- localStorage: `md_active` (`'1'`/`'0'`), `md_mode` (nombre del modo).
- Token CSRF: formulario `plugin_ModoDaltonico_toggle`; configuración: `plugin_ModoDaltonico_config_update`.
- Evento propio: `EVENT_MODODALTONICO_CLIENT_CONFIG` (`EVENT_TYPE_CHAIN`).
