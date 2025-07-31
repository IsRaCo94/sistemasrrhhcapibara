# Ciudadanía Digital

### Registar el Sistema de Recursos Humanos - Capibara en Ciudadanía Digital

A continuación se describen las variables requeridas para el correspondiente registro.

- `URL_REGISTRO_CIUDADANIA_DIGITAL`: `https://cuenta.demo.gtic.gob.bo/reg` La url puede cambiar según el ambiente o versión de Ciudadanía Digital que se utilizará para el registro del sistema.
- `URL_SISTEMA_BACKEND`: La url del sistema backend al cual Ciudadanía Digital relizará la redirección para el inicio de sesión y las peticiones de notificación.
- `URL_SISTEMA_FRONTEND`: La url al cual Ciudadanía Digital realizará la redirección cuando se finalice las sesión.
- `CLIENT_NAME`: El nombre sugerido para el sistema cliente `CAPIBARA`.
- `SCOPE`: Los siguientes datos recuperados de Ciudadanía Digital serán requeridos en el sistema: openid profile fecha_nacimiento email celular offline_access
- `CORREO_CONTACTO`: Correo electrónico de contacto del sistema.

Ejecutar la siguiente curl de registro reemplazando el valor de cada variable mencionada arriba según corresponda.

```
curl --location --request POST 'URL_REGISTRO_CIUDADANIA_DIGITAL' \
--header 'Content-Type: application/json' \
--data-raw '{
	"redirect_uris": ["URL_SISTEMA_BACKEND"],
	"post_logout_redirect_uris": ["URL_SISTEMA_FRONTEND"],
	"response_types": ["code"],
	"client_name": "CLIENT_NAME",
	"token_endpoint_auth_method": "client_secret_basic",
	"authorization_params": {
		"scope": "SCOPE"
	},
	"grant_types": ["authorization_code","refresh_token"],
	"application_type": "web",
	"require_auth_time": true,
	"contacts": ["CORREO_CONTACTO"],
	"require_two_factor": true
}' | json_pp
```

La datos de registro del Sistema de Recursos Humanos - Capibara en Ciudadanía Digital serán similares a la siguiente respuesta:

```json
{
  "application_type": "web",
  "authorization_signed_response_alg": "RS256",
  "backchannel_logout_session_required": false,
  "client_id": "sJ1mYF_Lbc6yUwvWyjMMX",
  "client_id_issued_at": 1700690225,
  "client_name": "CAPIBARA",
  "client_secret": "pQp-M6qXfKCPLBoEPRXoEhkwuUPW0Q7LIa0toSyh1TC-rgjZ4WoBkr0182CshvFAtrIwl6nfP-nlrTmk71FCtA",
  "client_secret_expires_at": 0,
  "contacts": ["contacto@agetic.gob.bo"],
  "frontchannel_logout_session_required": false,
  "grant_types": ["authorization_code", "refresh_token"],
  "id_token_signed_response_alg": "RS256",
  "introspection_endpoint_auth_method": "client_secret_basic",
  "introspection_signed_response_alg": "RS256",
  "post_logout_redirect_uris": ["https://capibara.agcs.agetic.gob.bo/login"],
  "redirect_uris": ["https://capibara.agcs.agetic.gob.bo/login"],
  "registration_access_token": "KsBRjPdzvustBFrdTDyLRrvyKltHV89xM9qXFiv-YGA",
  "registration_client_uri": "https://cuenta.demo.gtic.gob.bo/reg/sJ1mYF_Lbc5yTwvVyiMnW",
  "request_uris": [],
  "require_auth_time": true,
  "require_signed_request_object": false,
  "response_types": ["code"],
  "revocation_endpoint_auth_method": "client_secret_basic",
  "subject_type": "public",
  "token_endpoint_auth_method": "client_secret_basic",
  "web_message_uris": []
}
```

### Configurar las variables de entorno en el Sistema de Recursos Humanos - Capibara

Los siguientes variables de entorno del archivo `.env` recibirán el valor de las variables obtenidas en la respuesta de Ciudadanía Digital.

- OIDC_CLIENT_ID = <client_id>
- OIDC_CLIENT_SECRET = <client_secret>
- OIDC_SCOPE = Los valores definidos en la variable SCOPE antes de registrar el sistema.
- OIDC_REDIRECT_URI = <redirect_uris>
- OIDC_POST_LOGOUT_REDIRECT_URI = <post_logout_redirect_uris>

### Generar token para la notificación de aprobaciones de documentos con Ciudadanía Digital

La generación del token requerido para la la notificación de aprobación de documentos con Ciudadanía Digital se describe en los siguientes pasos:

Paso 1: Iniciar sesión en el sistema Capibara con un usuario que posea el rol ADMINISTRADOR.

Paso 2: Dentro del sistema ir al menú de Configuraciones y hacer click en Generar Token.

Paso 3: En la bandeja de generación de token se mostrarán los siguientes datos requeridos:

- Criterio: Seleccionar la vigencia del token, ya sea en días, meses o años.
- Cantidad: Ingresar el número correspondiente al criterio seleccionado. Por ejemplo, si se selecciona "años" como criterio y se slecciona "1" en cantidad, el token tendrá una validez de 1 año.
- Rol: Elegir el rol CIUDADANIA_DIGITAL para la generación del token.

Paso 4: Click en el botón Generar Token, esto generará el token en el recuadro de abajo.

Paso 5: Solicitar la habilitación de aprobación de documentos con Ciudadanía Digital completando los siguientes datos asignando a la variable `link_notificacion_token` el token generado en el paso anterior. Los enlaces que a continuación se muestran son demostrativos, se asume que el sistema cliente ya ha sido registrado previamente.

- client_id: <client_id>
- link_redireccion: https://capibara.agcs.agetic.gob.bo/aprobacion
- link_notificacion: https://capibara.agcs.agetic.gob.bo/ws/api/documentos/callback
- link_notificacion_token: <link_notificacion_token>
