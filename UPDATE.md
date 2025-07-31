# Sistema de Recursos Humanos - Capibara

## Manual de actualizaciones

[1.10.1] 14/07/2025 DEMO

Descripción

- Se corrige el registro de datos laborales para consultores.

Pasos

1. Bajar cambios de la rama demo

```
$ git pull origin demo
```

2. Construír y reiniciar el servicio

[1.1.2] 23/06/2025 DEMO

Descripción

- Se agrega el registro de usuarios por Ciudadanía Digital y validación de usuarios.
- Se corrige la visulización de solicitudes de salidas enviadas para consolidacion con Recursos Humanos.

Pasos

1. Bajar cambios de la rama demo

```
$ git pull origin demo
```

2. Copiar las variables de entorno del archivo `.env.sample` al `.env`

```
NEXT_PUBLIC_SIGLA_ENTIDAD="AGETIC"
NEXT_PUBLIC_URL_ENTIDAD="https://agetic.gob.bo"
```

3. Construír y reiniciar el servicio

[1.1.1] 10/06/2025 DEMO

Descripción

- Se agrega bandeja para administración de huellas en lectores biométricos ZKTeco.

Pasos

1. Bajar cambios de la rama demo

```
$ git pull origin demo
```

2. Construír y reiniciar el servicio

[1.1.0] 23/04/2025 DEMO

Descripción

- Se agrega la administración de saldos de vacaciones en la bandeja de personal.

Pasos

1. Bajar cambios de la rama demo

```
$ git pull origin demo
```

2. Construír y reiniciar el servicio

[1.0.19] 10/03/2025

Descripción

- Se corrige la visulización de solicitudes de salidas enviadas para consolidacion con Recursos Humanos.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.0.18] 01/01/2025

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

[1.0.17] 01/01/2025

Descripción

- Se adiciona la verificación de marcaciones de asistencia.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.0.16] 19/12/2024

Descripción

- Se corrige el listado de días feriados para solicitud de vacaciones por horas específicas.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.0.15] 13/12/2024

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

[1.0.14] 20/11/2024

Descripción

- Se corrige la visualización de las imágenes adjuntas para la consolidación de reguralizaciones de marcado.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.0.13] 14/11/2024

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

[1.0.12] 30/10/2024

Descripción

- Se mejora la generación de fichas de asistencia.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.0.11] 26/10/2024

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

[1.0.10] 24/10/2024

Descripción

- Se corrige el listado de perfil para el rol técnico.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.0.9]

Descripción

- Se adiciona fecha de firma digital para documentos adjuntos.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.0.8] 23/10/2024

Descripción

- Se mejora el listado de datos de perfil de usuario.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.0.7] 19/10/2024

Descripción

- Se mejoran las fuentes en la lista de asistencia.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.0.6] 14/10/2024

Descripción

- Se corrige el listado de firmas digitales para documentos adjuntos.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.0.5] 10/10/2024

Descripción

- Se corrige la verificación de firmas digitales en edición y modificación de solicitudes de salida.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.0.4] 10/10/2024

Descripción

- Se adiciona el listado de firmas digitales para documentos adjuntos en la creación de solicitudes de salida.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.0.3] 07/10/2024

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

[1.0.2] 03/10/2024

Descripción

- Se modifica el formato de horas para el listado de horarios pertenecientes a solicitudes de tipo tolerancia de estudios.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.0.1] 30/09/2024

Descripción

- Se corrige la validación de días hábiles, feriados y fines de semana para la regularización de asistencia a través de solicitudes de salidas.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.0.0] 10/07/2024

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
