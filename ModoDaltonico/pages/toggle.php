<?php
/**
 * ModoDaltonico - Handler CSRF del botón flotante.
 *
 * Recibe POST activo=on|off y responde JSON {ok: true|false}.
 * NO persiste nada en el servidor: el estado vive solo en localStorage.
 * Tras validar, purga el token usado y devuelve uno nuevo para que el
 * botón pueda pulsarse varias veces sin recargar la página.
 *
 * @package ModoDaltonico
 */

require_api( 'authentication_api.php' );
require_api( 'form_api.php' );
require_api( 'gpc_api.php' );

auth_ensure_user_authenticated();

$t_form = ModoDaltonicoPlugin::TOGGLE_FORM;

form_security_validate( $t_form );

$f_activo = strtolower( trim( gpc_get_string( 'activo', '' ) ) );
$t_ok = in_array( $f_activo, array( 'on', 'off' ), true );

form_security_purge( $t_form );

$t_response = array( 'ok' => $t_ok );
if( $t_ok ) {
	$t_response['activo'] = $f_activo;
}
$t_response['token'] = form_security_token( $t_form );

header( 'Content-Type: application/json; charset=utf-8' );
header( 'Cache-Control: no-store' );
if( !$t_ok ) {
	http_response_code( 400 );
}
echo json_encode( $t_response );
exit;
