# Sistema de Recursos Humanos - Capibara

## Manual de actualizaciones

[1.9.1] 14/07/2025 DEMO

Descripción

- Se corrige la generación de reportes con datos sincronizados desde el sistema Wara.
- Se corrige la edición de datos laborales para consultores.

Pasos

1. Bajar cambios de la rama demo

```
$ git pull origin demo
```

2. Construír y reiniciar el servicio

[1.9.0] 23/06/2025 DEMO

Descripción

- Se agrega el registro de usuarios por Ciudadanía Digital y validación de usuarios.

Pasos

1. Bajar cambios de la rama demo

```
$ git pull origin demo
```

2. Ejecutar semillas adicionales

```
$ npm run extra-seeds:run
```

3. Construír y reiniciar el servicio

[1.8.0] 10/06/2025 DEMO

Descripción

- Se adiciona el servicio de recuperación marcaciones de lectores biométricos ZKTeco.
- Se modifica la bandeja de registros de huellas para lectores biométricos ZKTeco.
- Se refactoriza el proceso de registro de nuevas marcaciones de asistencia desde lectores biométricos AGETIC y ZKTeco.
- Otros correcciones menores.

Pasos

1. Bajar cambios de la rama demo

```
$ git pull origin demo
```

2. Ejecutar semillas adicionales

```
$ npm run extra-seeds:run
```

3. Copiar las variables de entorno del archivo `.env.sample` a `.env`

```
OBTENER_ASISTENCIA_ZKTECO='*/5 * * * *'
URL_RECOLECTOR_MARCACIONES_ZKTECO=https://zkteco.demo.agetic.gob.bo
ESTA_HABILITADO_RECUPERACION_MARCACIONES_ZKTECO=true
```

4. Construír y reiniciar el servicio

[1.7.0] 19/03/2025 DEMO

Descripción

- Se actualiza el registro de datos laborales.
- Se adiciona el cálculo automático de vacaciones.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama demo

```
$ git pull origin demo
```

2. Ejecutar semillas

```
$ npm run seeds:run
```

3. Ejecutar semillas adicionales

```
$ npm run extra-seeds:run
```

4. Copiar la variable de entorno del archivo `.env.sample` a `.env`

```
CALCULAR_VACACIONES='59 23 * * *'
```

5. Construír y reiniciar el servicio

[1.6.0] 20/01/2025

Descripción

- Se adiciona una bandeja para la administración de saldos de vacaciones.
- Se adicionan permisos para el consumo de nuevos servicios.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semillas

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[1.5.9] 11/04/2025

Descripción

- Se implementaron índices en las tablas asistencias y marcaciones, mejorando el rendimiento de consultas.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semillas

```
$ npm run seeds:run
```

3. Reiniciar el servicio

[1.5.8] 10/03/2025

Descripción

- Se corrige la visulización de solicitudes de salidas enviadas para consolidacion con Recursos Humanos.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.5.7] 18/02/2025

Descripción

- Se corrige la observación de solicitudes de salidas para interinatos expirados.

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semillas

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[1.5.6] 04/02/2025

Descripción

- Se corrige la generación de reportes con solicitudes correlativas.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.5.5] 02/02/2025

Descripción

- Se corrige la generación de reportes de asistencia para usuarios inactivos.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.5.4] 30/01/2025

Descripción

- Se adiciona ajuste de validación de solicitudes de salida continuas.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.5.3] 29/01/2025

Descripción

- Se adiciona el borrado de ficha de asistencia por usuario.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semillas

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[1.5.2] 14/01/2025

Descripción

- Se corrige la asignación de horarios para usuarios con vacaciones.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semillas

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[1.5.1] 02/01/2025

Descripción

- Se corrije la verificación de marcaciones para usuarios.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.5.0] 01/01/2025

Descripción

- Se adiciona la verificación de marcaciones de asistencia.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semillas

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[1.4.3] 23/12/2024

Descripción

- Se corrige generación de fichas de asistencias repetidas en el corte mensual de enero de 2025.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semillas

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[1.4.2] 23/12/2024

Descripción

- Se corrige la validación de gestión en fecha de corte para solicitud de salidad.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.4.1] 19/12/2024

Descripción

- Se corrige el listado de feriados en reporte de vacaciones solicitadas.
- Se agrega migración para regla casbin de servicio parar filtrado de feriados.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.4.0] 12/12/2024

Descripción

- Se corrije la verificación de feriados en días de vacaciones solicitadas.
- Se agrega migración para regla casbin de servicio parar filtrado de feriados.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semillas

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[1.3.25] 10/12/2024

Descripción

- Se corrije la verificacion de días feriados en la creacion de solicitudes de salidas de tipo vacaciones.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.3.24] 06/12/2024

Descripción

- Se modifica el flujo por defecto para la creación de solicitudes de salida para Director i.a. de la unidad administrativa finaciera.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.3.23] 05/12/2024

Descripción

- Se corrige la creación de solicitudes de salida para Director i.a. de la unidad de administrativa finaciera.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.3.22] 20/11/2024

Descripción

- Se corrige la visualización de las imágenes adjuntas para la consolidación de reguralizaciones de marcado.
- Se corrige la generación de reportes de refrigerio para solicitudes vacaciones y permisos personales.
- Se mejora la generación de solicitudes de vacaciones para fin e inicio de nueva gestión (diciembre/enero).
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.3.21] 14/11/2024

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

[1.3.20] 04/11/2024

Descripción

- Se mejoran las excepciones en el proceso de autorización para ingreso al sistema a través de Ciudadanía Digital.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.3.19] 30/10/2024

Descripción

- Se mejora la generación de fichas de asistencia para usuarios.
- Se corrije la generación de reportes de asistencia por tipo de funcionario.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.3.18] 26/10/2024

Descripción

- Se adiciona la verificación de código malicioso en archivos pdf adjuntos.
- Se corrige la creación de reportes de refrigerios para asuetos.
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

[1.3.17] 24/10/2024

Descripción

- Se actualiza la unidad organizacional de recursos humanos.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semillas

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[1.3.16] 24/10/2024

Descripción

- Se corrige el listado de perfil para el rol técnico.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semillas

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[1.3.15] 24/10/2024

Descripción

- Se adiciona listado de información en perfil de usuario.
- Se adiciona la herramienta [compodoc](https://compodoc.app/) para la generación de estática de documentación del sistema.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Instalar dependencia compodoc

```
$ npm ci
```

3. Ejecutar semillas

```
$ npm run seeds:run
```

4. Construír y reiniciar el servicio

[1.3.14] 23/10/2024

Descripción

- Se actualiza la administración de configuraciones para el usuario Administrador.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semillas

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[1.3.13] 19/10/2024

Descripción

- Se corrigen los listados de asistencias personales según parámetros de búsqueda.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.3.12] 17/10/2024

Descripción

- Se corrigen las excepciones para la desencriptación de valores.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.3.11] 17/10/2024

Descripción

- Se mejoran los logs de excepciones en el registro de huella de usuario en los lectores biométricos.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.3.10] 15/10/2024

Descripción

- Se modifica la administración de configuraciones para el usuario Administrador.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semillas

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[1.3.9] 14/10/2024

Descripción

- Se corrige el límite de documentos adjuntos para datos laborales.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.3.8] 10/10/2024

Descripción

- Se adiciona el listado de firmas digitales en documentos adjuntos para solicitudes de salida.
- Se corrigen las omisiones para marcaciones con horas y minutos exactos en los periodos de ingreso y salida.
- Se corrigen las marcaciones para permisos dentro de un periodo.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Habilitar la verificación de documentos firmados digitalmente a través de la variable de entorno

```
# Verificar si un archivo esta firmado digitalmente
VERIFICAR_FIRMA_DOCUMENTO=true
```

3. Construír y reiniciar el servicio

[1.3.7] 07/10/2024

Descripción

- Se corrige la visualización de respaldo de salidas para Usuario y Recursos Humanos.
- Se corrige el listado de respaldo de salidas para múltiples usuarios en la bandeja de ficha de asistencia.
- Se adiciona la verificación de documentos firmados digitalmente para adjuntos.
- Otras correcciones menores.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.3.6] 03/10/2024

Descripción

- Se corrige la verificación de documentos firmados digitalmente por Recursos Humanos.
- Se modifica el formato de horas para el listado de horarios pertenecientes a solicitudes de tipo tolerancia de estudios.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semillas

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[1.3.5] 01/10/2024

Descripción

- Se inactivan los saldos expirados para permisos PPCGH correspondientes al periodo de cierre 09/2024.
- Se adicionan limitaciones de tasa (rate limiting con @nestjs/throttler) para endpoints generales y para endpoints con cálculo costosos de información.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Instalar el paquete @nestjs/throttler

```
$ npm ci
```

3. Ejecutar semillas

```
$ npm run seeds:run
```

4. Agregar la siguientes variables de entorno con sus valores por defecto del archivo `.env.sample` al `.env`

```
TTL_GENERAL=60000
LIMITE_GLOBAL=300
TTL_ASISTENCIA=60000
LIMITE_ASISTENCIA=300
```

5. Construír y reiniciar el servicio

[1.3.4] 30/09/2024

Descripción

- Se corrige la validación de días hábiles, feriados y fines de semana para la regularización de asistencia a través de solicitudes de salidas.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Construír y reiniciar el servicio

[1.3.3]

Descripción

- Se corrigen los estados de sincronización para la generación de fichas de asistencia.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semillas

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[1.3.2] 26/09/2024

Descripción

- Se agrega la actualización de secuencia para los cites de solicitudes de salidas.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semillas

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[1.3.1] 25/09/2024

Descripción

- Se agregan reglas casbin adicionales.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semillas

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[1.3.0] 24/09/2024

Descripción

- Se agrega el registro de saldos de vacaciones y licencias desde un archivo csv.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semillas

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[1.2.1] 16/09/2024

Descripción

- Se mejoran procesos de encriptación.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Agregar la siguientes variables de entorno con sus valores por defecto del archivo `.env.sample` al `.env`

```
# Ejemplo de clave secreta de 32 caracteres para encriptación, reemplazar por similar.
ENCRIPTACION_SECRET=ca7e4fee8c2a4409a1a7ec84550ebb6e
# Valor por defecto para el vector inicializador.
VECTOR_INICIALIZADOR=43a9f44f25568912a54b751234567890
```

3. Construír y reiniciar el servicio

[1.2.0] 16/09/2024

Descripción

- Se adiciona el paquete sharp para la redimención de imágenes.
- Se mejora la generación de reportes (Wkhtmltopdf) con fotos de funcionarios.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Instalar el paquete sharp

```
$ npm run ci
```

3. Agregar la siguientes variables de entorno con sus valores por defecto del archivo `.env.sample` al `.env`

```
ANCHO_ALTO_FOTO_REPORTE=64
ANCHO_ALTO_FOTO_USUARIO=151
```

4. Construír y reiniciar el servicio

[1.1.2] 12/09/2024

Descripción

- Se agrega una variable de entorno para la sincronización con el Sistema de Estructura Orgnanizacional - Wara.
- Se actualizan variables de configuración para documentos adjuntos.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semillas

```
$ npm run seeds:run
```

3. Copiar las variables entorno del archivo `.env.sample` al archivo `.env`.

```
TAMANO_MAX_MB_ADJUNTO=5
CANTIDAD_MAX_ADJUNTOS=1
TOKEN_SERVICIO_EXTERNO_ORGANIGRAMA=
```

4. Obtener el token de sincronización siguiendo las instrucciones del archivo `INSTALL.md`, sección 2.8 descrito en el repositorio del sistema Wara y asignarlo a la variable `TOKEN_SERVICIO_EXTERNO_ORGANIGRAMA` mencionada en el paso 3.

5. Construír y reiniciar el servicio

[1.1.1] 09/09/2024

Descripción

- Se corrige permiso de configuración de flujos de aprobación.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar el seeder para efectuar el cambio

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[1.1.0] 03/09/2024

Descripción

- Se adicionan los reportes detallados de personal y organigrama.
- Se realizaron correcciones en las plantillas odt para la generación de reportes.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar el seeder para efectuar el cambio

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[1.0.1] 30/08/2024

Descripción

- Se adiciona atributo a la tabla de unidad organizacional para diferenciar la unidad de recursos humanos.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar el seeder para efectuar el cambio

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[1.0.0] 22/08/2024

Descripción

- Se adiciona el módulo de comisiones e interinatos.
- Se adiciona la configuración de flujos de aprobación de solicitudes de salida.
- Se adiciona la sincronizacion de huellas en lectores biométricos.
- Se adicionan semillas para registro por defecto de solicitudes de salida.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Actualizar las siguientes variables de entorno

```
SABADO_ES_HABIL=false
CONFIGURACION_SISTEMA="SEGIP"
SECUENCIA_CITE_SSM=1
```

3. Limpiar la base de datos e insertar registros por defecto

```
$ npm run setup
```

4. Construír y reiniciar el servicio

[0.3.3] 22/07/2024

Descripción

- Se definen valores por defecto para los permisos de respaldo de salidas.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar la semilla para aplicar los cambios mencionados en la descripción

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[0.3.2] 18/07/2024

Descripción

- Se adiciona la opción de configuración de permisos para su contabilización dentro del periodo de cierre.
- Se actualizan los flujos de aprobación de solicitudes de salidas con el puesto actual de los partcipantes.
- Se inserta reglas casbin para edicion de solicitud de salida en nueva página.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar la semilla para aplicar los cambios mencionados en la descripción

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[0.3.1] 15/07/2024

Descripción

- Se corrije el registro de solicitudes de salida de tipo licencias mensuales con errores de tipo de fecha.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semilla para corregir flujo con error de aprobación

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[0.3.0] 11/07/2024

Descripción

- Se agregaron migraciones para la actualización de tipos de atributos en las tablas solicitudes de salidas y flujos.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semilla para realizar la modificación en la tablas mencionadas

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[0.2.1] 05/07/2024

Descripción

- Se actualizó la secuencia de la clave primaria en la tabla dispositivos_usuarios (desfase generado por migración).

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semilla para realizar la actualización mencionadas

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[0.2.0] 05/07/2024

Descripción

- Se agregó el estado ACEPTADO en las tablas solicitudes_salida y eventos_flujos para solicitudes de salida aprobadas por el Inmediato superior.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Ejecutar semilla para realizar la modificación en la tablas mencionadas

```
$ npm run seeds:run
```

3. Construír y reiniciar el servicio

[0.1.0] 04/07/2024

Descripción

- Se agregaron variables de entorno para el servicio de contrastación de datos de persona con el SEGIP.

Pasos

1. Bajar cambios de la rama master

```
$ git pull origin master
```

2. Copiar las siguientes variables de entorno del archivo `.env.sample` al `.env` asignando los valores correspondientes:

```
IOP_SEGIP_URL=
IOP_SEGIP_TOKEN=
```

3. Construír y reiniciar el servicio
