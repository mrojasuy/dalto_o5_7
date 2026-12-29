<?php
/**
 * ModoDaltonico - Plugin de accesibilidad para MantisBT 2.x
 *
 * Aplica filtros de corrección de color (daltonización) para usuarios con
 * protanopia, deuteranopia o tritanopia, mediante un botón flotante.
 * El estado visual se guarda solo en localStorage del navegador.
 *
 * @package ModoDaltonico
 * @license GPL-2.0-or-later
 */

/**
 * Clase principal del plugin.
 */
class ModoDaltonicoPlugin extends MantisPlugin
{
	/** Tipos de contraste admitidos. */
	public static $contrast_types = array( 'protanopia', 'deuteranopia', 'tritanopia' );

	/** Nombre del formulario/token CSRF usado por pages/toggle.php. */
	const TOGGLE_FORM = 'plugin_ModoDaltonico_toggle';

	/**
	 * Datos de registro del plugin.
	 *
	 * @return void
	 */
	public function register()
	{
		$this->name = plugin_lang_get( 'name' );
		$this->description = plugin_lang_get( 'description' );
		$this->page = 'config';

		$this->version = '1.0.0';
		$this->requires = array(
			'MantisCore' => '2.0.0',
		);

		$this->author = 'Equipo ModoDaltonico';
		$this->contact = '';
		$this->url = '';
	}

	/**
	 * Valores por defecto de configuración.
	 *
	 * - enabled:        ON  => plugin activo (RF6, "Activar" por defecto).
	 * - default_active: OFF => modo daltónico apagado si el navegador aún
	 *                          no tiene preferencia en localStorage.
	 * - contrast_type:  tipo inicial de corrección.
	 *
	 * @return array
	 */
	public function config()
	{
		return array(
			'enabled' => ON,
			'default_active' => OFF,
			'contrast_type' => 'protanopia',
		);
	}

	/**
	 * Eventos propios del plugin: permite a otros plugins ajustar la
	 * configuración enviada al navegador (tipo CHAIN).
	 *
	 * @return array
	 */
	public function events()
	{
		return array(
			'EVENT_MODODALTONICO_CLIENT_CONFIG' => EVENT_TYPE_CHAIN,
		);
	}

	/**
	 * Hooks a eventos de MantisBT.
	 *
	 * @return array
	 */
	public function hooks()
	{
		return array(
			'EVENT_MENU_MAIN' => 'menu_main',
			'EVENT_LAYOUT_RESOURCES' => 'layout_resources',
		);
	}

	/**
	 * Instalación: no requiere tablas; solo valida el entorno.
	 *
	 * @return boolean
	 */
	public function install()
	{
		return version_compare( PHP_VERSION, '5.5.0', '>=' );
	}

	/**
	 * Desinstalación: elimina la configuración guardada del plugin.
	 *
	 * @return void
	 */
	public function uninstall()
	{
		foreach( array_keys( $this->config() ) as $t_key ) {
			plugin_config_delete( $t_key );
		}
	}

	/**
	 * EVENT_MENU_MAIN: enlace a la configuración global del plugin.
	 * Solo visible para usuarios con permiso de administrar plugins.
	 *
	 * @param string $p_event Nombre del evento.
	 * @return array
	 */
	public function menu_main( $p_event )
	{
		return array(
			array(
				'title' => plugin_lang_get( 'configuracion' ),
				'access_level' => config_get( 'manage_plugin_threshold' ),
				'url' => plugin_page( 'config' ),
				'icon' => 'fa-adjust',
			),
		);
	}

	/**
	 * EVENT_LAYOUT_RESOURCES: incluye CSS/JS y la configuración del cliente.
	 *
	 * Los datos PHP->JS viajan en el atributo data-config de un <meta>,
	 * ya que la CSP de MantisBT bloquea <script> inline. El JS construye
	 * window.ModoDaltonicoConfig a partir de ese atributo.
	 *
	 * Si el plugin está desactivado (RF6) no se emite nada: la página se
	 * muestra exactamente como sin el plugin (fallback seguro, CNF3).
	 *
	 * @param string $p_event Nombre del evento.
	 * @return string
	 */
	public function layout_resources( $p_event )
	{
		if( ON != plugin_config_get( 'enabled' ) ) {
			return '';
		}

		$t_contrast = plugin_config_get( 'contrast_type' );
		if( !in_array( $t_contrast, self::$contrast_types, true ) ) {
			$t_contrast = 'protanopia';
		}

		$t_config = array(
			'initialActive' => ( ON == plugin_config_get( 'default_active' ) ),
			'contrastType' => $t_contrast,
			'toggleUrl' => plugin_page( 'toggle' ),
			'tokenName' => self::TOGGLE_FORM . '_token',
			'token' => auth_is_user_authenticated()
				? form_security_token( self::TOGGLE_FORM )
				: '',
			'activeLabel' => plugin_lang_get( 'modo_activo' ),
			'inactiveLabel' => plugin_lang_get( 'modo_inactivo' ),
			'strings' => array(
				'name' => plugin_lang_get( 'name' ),
				'activar' => plugin_lang_get( 'activar' ),
				'desactivar' => plugin_lang_get( 'desactivar' ),
				'indicadorActivo' => plugin_lang_get( 'indicador_activo' ),
				'selectorModo' => plugin_lang_get( 'selector_modo' ),
				'ayudaBoton' => plugin_lang_get( 'ayuda_boton' ),
				'widgetLabel' => plugin_lang_get( 'widget_label' ),
				'protanopia' => plugin_lang_get( 'protanopia' ),
				'deuteranopia' => plugin_lang_get( 'deuteranopia' ),
				'tritanopia' => plugin_lang_get( 'tritanopia' ),
			),
		);

		$t_config = event_signal( 'EVENT_MODODALTONICO_CLIENT_CONFIG', $t_config );

		return "\t" . '<link rel="stylesheet" type="text/css" href="'
			. string_attribute( plugin_file( 'modoDaltonico.css' ) ) . '" />' . "\n"
			. "\t" . '<meta name="modo-daltonico-config" id="modo-daltonico-config" data-config="'
			. string_attribute( json_encode( $t_config ) ) . '" />' . "\n"
			. "\t" . '<script type="text/javascript" src="'
			. string_attribute( plugin_file( 'modoDaltonico.js' ) ) . '"></script>' . "\n";
	}
}
