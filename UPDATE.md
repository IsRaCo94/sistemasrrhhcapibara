# Sistema de Recursos Humanos - Capibara

## Manual de actualizaciones

[v1.13.4] 20/08/2025

Descripción

- Se corrige el registro de saldos de vacaciones para gestiones anteriores.

Pasos

1. Descargar la última versión v1.13.4

```
$ git fetch -t
```

2. Cambiar a la versión v1.13.4

```
$ git checkout v1.13.4
```

3. Construír y reiniciar el servicio

[v1.13.3] 15/08/2025

Descripción

- Se corrige la paginación en las bandejas de estudios académicos e idiomas en ficha de personal.

Pasos

1. Descargar la última versión v1.13.3

```
$ git fetch -t
```

2. Cambiar a la versión v1.13.3

```
$ git checkout v1.13.3
```

3. Construír y reiniciar el servicio

[v1.13.2] 15/08/2025

Descripción

- Se corrige la paginación en la bandeja de experiencia laboral en ficha de personal.

Pasos

1. Descargar la última versión v1.13.2

```
$ git fetch -t
```

2. Cambiar a la versión v1.13.2

```
$ git checkout v1.13.2
```

3. Construír y reiniciar el servicio

[v1.13.1] 15/08/2025

Descripción

- Se corrigen expresiones regulares para validación de campos en ficha de personal.
- Otras correcciones menores.

Pasos

1. Descargar la última versión v1.13.1

```
$ git fetch -t
```

2. Cambiar a la versión v1.13.1

```
$ git checkout v1.13.1
```

3. Construír y reiniciar el servicio

[v1.13.0] 13/08/2025

Descripción

- Se agrega la administración de personal registrado a través de Ciudadanía Digital.
- Otras correcciones menores.

Pasos

1. Descargar la última versión v1.13.0

```
$ git fetch -t
```

2. Cambiar a la versión v1.13.0

```
$ git checkout v1.13.0
```

3. Verficiar que la variable de entorno en el archivo `.env` tenga el siguiente valor:

```
NEXT_PUBLIC_CONFIGURACION_APLICACION=CIUDADANIA
```

4. Construír y reiniciar el servicio

[v1.12.1] 04/08/2025

Descripción

- Se agrega la administración de saldos de vacaciones en la bandeja de personal.
- Se agrega bandeja para administración de huellas en lectores biométricos ZKTeco.

Pasos

1. Cambiar a la versión v1.12.1

```
$ git checkout v1.12.1
```

2. Construír y reiniciar el servicio

[v1.0.22] 10/06/2025

Descripción

- Se corrige la verificación de horas mínimas y máximas en el envío de solicitudes de salidas.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[v1.0.21] 02/06/2025

Descripción

- Se corrige la validación de horas en la creacion de respaldos de salida.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[v1.0.20] 19/05/2025

Descripción

- Se corrige el listado de fichas de asistencia para los filtros por fechas para usuarios con rol Superior Jerárquico.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

[v1.0.19] 10/03/2025

Descripción

- Se corrige la visulización de solicitudes de salidas enviadas para consolidacion con Recursos Humanos.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[v1.0.18] 01/01/2025

Descripción

- Se modifica el diseño de la página de inicio de sesión.
- Se agregan variables de entorno para información de la Entidad.
- Se adiciona creación y actualización de saldos de permisos oficiales.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[v1.0.17] 01/01/2025

Descripción

- Se adiciona la verificación de marcaciones de asistencia.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[v1.0.16] 19/12/2024

Descripción

- Se corrige el listado de días feriados para solicitud de vacaciones por horas específicas.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[v1.0.15] 13/12/2024

Descripción

- Se corrige el listado de días feriados en solicitud de vacaciones para configuración por días.
- Se corrige el contador de permisos PPCGH por mes en la bandeja de usuario.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[v1.0.14] 20/11/2024

Descripción

- Se corrige la visualización de las imágenes adjuntas para la consolidación de reguralizaciones de marcado.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[v1.0.13] 14/11/2024

Descripción

- Se mejora el listado de datos de firmas digitales para documentos adjuntos.
- Se corrige el listado de información de datos laborales para usuarios ausentes.
- Se corrigen las fichas de asistencia para permisos con horas consecutivas.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[v1.0.12] 30/10/2024

Descripción

- Se mejora la generación de fichas de asistencia.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[v1.0.11] 26/10/2024

Descripción

- Se adiciona la verificación de código malicioso en archivos pdf adjuntos.
- Se corrige el componente para el listado de fichas de asistencia.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Instalar dependencia

```
$ npm ci
```

3. Construír y reiniciar el servicio

[v1.0.10] 24/10/2024

Descripción

- Se corrige el listado de perfil para el rol técnico.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[v1.0.9]

Descripción

- Se adiciona fecha de firma digital para documentos adjuntos.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[v1.0.8] 23/10/2024

Descripción

- Se mejora el listado de datos de perfil de usuario.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[v1.0.7] 19/10/2024

Descripción

- Se mejoran las fuentes en la lista de asistencia.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[v1.0.6] 14/10/2024

Descripción

- Se corrige el listado de firmas digitales para documentos adjuntos.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[v1.0.5] 10/10/2024

Descripción

- Se corrige la verificación de firmas digitales en edición y modificación de solicitudes de salida.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[v1.0.4] 10/10/2024

Descripción

- Se adiciona el listado de firmas digitales para documentos adjuntos en la creación de solicitudes de salida.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[v1.0.3] 07/10/2024

Descripción

- Se corrige la visualización de respaldo de salidas para usuarios y recursos humanos.
- Se corrige el listado de respaldo de salidas para múltiples usuarios en la bandeja de ficha de asistencia.
- Se adiciona la verificación de documentos firmados digitalmente para adjuntos.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[v1.0.2] 03/10/2024

Descripción

- Se modifica el formato de horas para el listado de horarios pertenecientes a solicitudes de tipo tolerancia de estudios.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[v1.0.1] 30/09/2024

Descripción

- Se corrige la validación de días hábiles, feriados y fines de semana para la regularización de asistencia a través de solicitudes de salidas.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[v1.0.0] 10/07/2024

Descripción

- Se movió el valor del timeout (en milisegundos) al archivo `.env.sample` para su configuración dinámica.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Copiar la variable de entorno del archivo `.env.sample` para la configuración del timeout en el archivo `.env`

```
NEXT_PUBLIC_TIMEOUT=30000
```

3. Construír y reiniciar el servicio
