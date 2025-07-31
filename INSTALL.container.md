# Manual de instalación para docker y k8s

- [Manual de instalación para docker y k8s](#manual-de-instalación-para-docker-y-k8s)
  - [Docker](#docker)
  - [1. Requerimientos](#1-requerimientos)
  - [2. Instalación](#2-instalación)
    - [2.1 Clonación del proyecto e instalación de dependencias](#21-clonación-del-proyecto-e-instalación-de-dependencias)
    - [2.2 Archivos de configuración.](#22-archivos-de-configuración)
  - [3 Despliegue de la aplicación](#3-despliegue-de-la-aplicación)
  - [Recomendaciones](#recomendaciones)
  - [Kubernetes](#kubernetes)
    - [1 Requisitos](#1-requisitos)
    - [2 Manifiestos](#2-manifiestos)
    - [3 Aplicación de los manifiestos](#3-aplicación--de-los-manifiestos)

## Docker

## 1. Requerimientos

| Nombre   | Versión | Descripción                                    |
| -------- | ------- | ---------------------------------------------- |
| `Docker` | ^23.0.4 | https://docs.docker.com/engine/install/debian/ |

## 2. Instalación

### 2.1 Clonación del proyecto e instalación de dependencias

```bash
# Clonación del proyecto
git clone https://gitlab.agetic.gob.bo/agetic/agetic/crp/recursos-humanos/control-registro-personal/recursos-humanos-frontend

# Ingresamos dentro de la carpeta del proyecto
cd recursos-humanos-frontend

# Cambiamos a la rama develop
git checkout develop

export CI_COMMIT_SHORT_SHA=<SHA>
export CI_COMMIT_MESSAGE=<MESSAGE>
export CI_COMMIT_REF_NAME=<NAME>

# Instalamos dependencias
docker build -t recursos-humanos-frontend:<VERSION> .
```

Nota.- Reemplazar la versión del aplicativo en `<VERSION\>`

`<SHA>` : Sha del commit.

`<MESSAGE>` : Mensaje del commit.

`<NAME>`: Título del commit.

### 2.2 Archivos de configuración.

Crear los archivos de configuración con base en los archivos `sample` y modificar los valores que sean necesarios.

Los valores se encuentran descritos en: [INSTALL.md](./INSTALL.md)

```bash
cp .env.sample .env

cp src/common/params/index.ts.sample src/common/params/index.ts
```

## 3 Despliegue de la aplicación

Antes del despliegue de la aplicación configurar el archivo `.env` según se muestre en [INSTALL.md](./INSTALL.md).

En el siguiente comando se montará el archivo `.env` en el contenedor.

**Nota.-** Se debe poner la ruta absoluta del archivo `.env` en este caso la ruta es `/opt/agetic/utilitarios/recursos-humanos-frontend/.env`

```bash
docker run -p 8080:3000 --name recursos-humanos-frontend -v ${PWD}/.env:/home/node/app/.env recursos-humanos-frontend:<VERSION>
```

Notar que el puerto expuesto es el **3000**.

## Recomendaciones

```bash
docker update --restart unless-stopped recursos-humanos-frontend

sudo systemctl enable docker.service
```

## Kubernetes

### 1 Requisitos

- Cluster de kubernetes
- Registry

**Nota:** Al publicar las imágenes en el registry poner como tag la versión de los manifiestos.

### 2 Manifiestos

Los manifiestos del proyecto se encuentran en la siguiente ruta:

- [scripts/k8s/deployment.yaml](./scripts/k8s/deployment.yaml)
- [scripts/k8s/service.yaml](./scripts/k8s/service.yaml)

**Nota.** Dentro de los manifiestos `deployment` actualizar las secciones y tomar en cuenta los detalles:

- Donde se especifica la imagen y la version del contenedor.

```
89    image: >-
        hub.upat.agetic.gob.bo/recursos-humanos/recursos-humanos-frontend:790e38c2
```

- Las credenciales de acceso al registry

```
106   - name: recursos-humanos-frontend-testing-harbor
```

- El manifiesto actual utiliza vault para el almacenamiento de secretos estos puede verlos.

```
21    vault.hashicorp.com/agent-inject: 'true'
```

### 3 Aplicación de los manifiestos

```bash
kubectl apply -f deployment.yaml -n <NAMESPACE>
```

Donde:
`<NAMESPACE>` = Es el espacio de trabajo utilizado para la aplicación.
