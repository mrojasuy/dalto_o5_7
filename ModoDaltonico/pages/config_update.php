<?php
/**
 * ModoDaltonico - Guarda la configuración global (handler del formulario).
 *
 * @package ModoDaltonico
 */

require_api( 'access_api.php' );
require_api( 'authentication_api.php' );
require_api( 'config_api.php' );
require_api( 'form_api.php' );
require_api( 'gpc_api.php' );
require_api( 'print_api.php' );

form_security_validate( 'plugin_ModoDaltonico_config_update' );

auth_reauthenticate();
access_ensure_global_level( config_get( 'manage_plugin_threshold' ) );

$f_enabled = gpc_get_int( 'enabled', ON ) === OFF ? OFF : ON;
$f_default_active = gpc_get_int( 'default_active', OFF ) === ON ? ON : OFF;
$f_contrast = gpc_get_string( 'contrast_type', 'protanopia' );

if( !in_array( $f_contrast, ModoDaltonicoPlugin::$contrast_types, true ) ) {
	error_parameters( 'contrast_type' );
	trigger_error( ERROR_INVALID_FIELD_VALUE, ERROR );
}

if( plugin_config_get( 'enabled' ) != $f_enabled ) {
	plugin_config_set( 'enabled', $f_enabled );
}
if( plugin_config_get( 'default_active' ) != $f_default_active ) {
	plugin_config_set( 'default_active', $f_default_active );
}
if( plugin_config_get( 'contrast_type' ) !== $f_contrast ) {
	plugin_config_set( 'contrast_type', $f_contrast );
}

form_security_purge( 'plugin_ModoDaltonico_config_update' );

print_header_redirect( plugin_page( 'config', true ) );
