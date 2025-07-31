# Manual de instalación para docker y k8s

## Docker

## 1. Requerimientos

| Nombre   | Versión | Descripción                                    | Instalación |
| -------- | ------- | ---------------------------------------------- | ----------- |
| `Docker` | ^23.0.4 | https://docs.docker.com/engine/install/debian/ |

## 2. Instalación

### 2.1 Clonación del proyecto e instalación de dependencias

```bash
# Clonación del proyecto
git clone https://gitlab.agetic.gob.bo/agetic/agetic/crp/recursos-humanos/control-registro-personal/recursos-humanos-backend.git

# Ingresamos dentro de la carpeta del proyecto
cd recursos-humanos-backend

# Cambiamos a la rama master
git checkout master

export CI_COMMIT_SHORT_SHA=<SHA>
export CI_COMMIT_MESSAGE=<MESSAGE>
export CI_COMMIT_REF_NAME=<NAME>
# Instalamos dependencias
docker build -t recursos-humanos-backend:<VERSION> .
```

Nota.- Reemplazar la versión del aplicativo en _\<VERSION\>_
<SHA> : Sha del commit.
<MESSAGE> : Mensaje del commit.
<NAME>: título del commit.

### 2.2 Archivos de configuración.

Crear los archivos de configuración con base en los archivos `sample` y modificar los valores que sean necesarios.

Los valores se encuentran descritos en: [INSTALL.md](./INSTALL.md)

```bash
cp .env.sample .env

cp src/common/params/index.ts.sample src/common/params/index.ts

```

## 3 Creación y configuración de la Base de Datos

Los pasos para la configuración de la base de datos estan en el archivo [INSTALL.md](./INSTALL.md)
En esta sección se necesita tener las credenciales de la base de datos.

Para más detalles ver el archivo [database/scripts/CREATE_DATABASE.md](./database/scripts/CREATE_DATABASE.md)

## 4 Despliegue de la aplicación

Antes del despliegue de la aplicación configurar el archivo .env según se muestre en [INSTALL.md](./INSTALL.md)

En el siguiente comando se montará el archivo .env en el contenedor

**Nota.-** Se debe poner la ruta absoluta del archivo `.env ` . Puede emplear el comando `pwd` para ver la ruta absoluta del archivo.

```bash
docker run -p 3000:3000 --name recursos-humanos-backend -v ${PWD}/.env:/home/node/app/.env recursos-humanos-backend:<VERSION>
```

Notar que el puerto expuesto es el **3000** declarado dentro del archivo dockerfile.

## Recomendaciones

```bash
docker update --restart unless-stopped recursos-humanos-backend

sudo systemctl enable docker.service
```

## Kubernetes

### 1 Requisitos

- Cluster de kubernetes
- Registry

**Nota:** Al publicar las imágenes en el registry poner como tag la versión de los manifiestos.

### 2 Manifiestos

Los manifiestos del proyecto se encuentran en la siguiente ruta:

```
scripts/k8s/deployment.yaml
scripts/k8s/service.yaml

```

**Nota**
Dentro de los manifiestos "deployment" actualizar las secciones y tomar en cuenta los detalles:

- Donde se especifica la imagen y la version del contenedor.

```
91    image: hub.upat.agetic.gob.bo/recursos-humanos/recursos-humanos-backend:83d19168
```

- Las credenciales de acceso al registry

```
187    - name: recursos-humanos-backend-testing-harbor
```

- El manifiesto actual utiliza vault para el almacenamiento de secretos estos puede verlos.

```
9    vault.hashicorp.com/agent-inject: "true"
```

### 3 Aplicación de los manifiestos

```
kubectl apply -f deployment.yaml -n <NAMESPACE>
```

Donde: <NAMESPACE> = Es el espacio de trabajo utilizado para la aplicación.
