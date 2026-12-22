# BCH Feature Store — Dataform Core Repository

Este repositorio contiene exclusivamente las definiciones SQLX, contratos, assertions de calidad y pipelines de compilación para el **Feature Store Centralizado en GCP (BCH)**.

---

## 📁 Estructura del Repositorio

| Directorio / Archivo | Tipo de Recurso | Capa / Propósito Arquitectónico | Detalle de Modelos y Objetos |
| :--- | :--- | :--- | :--- |
| **`definitions/sources/`** | Declaración JS/SQLX | **Fuentes de Dominio (Data Mesh)** | `declarations.js`: Punteros a `dominio_clientes.clientes`, `dominio_transacciones.transacciones` y `dominio_riesgo.evaluacion_riesgo`. |
| **`definitions/staging/`** | Modelos SQLX (`table`) | **Capa Staging (Privada)** | `stg_clientes.sqlx`, `stg_transacciones_metricas.sqlx`, `stg_features_completas.sqlx` (limpieza, normalización y agregación). |
| **`definitions/assertions/`** | Assertions SQLX (`assertion`) | **Calidad de Datos (Compuertas Bloqueantes)** | `assert_unicidad_clientes.sqlx`, `assert_rangos_balance.sqlx`, `assert_frescura_datos.sqlx` (impiden la publicación si detectan anomalías). |
| **`definitions/publishing/`** | Operación SQLX (`operations`) | **Capa Publicada (Serving ML)** | `pub_features_clientes.sqlx`: Operación idempotente `MERGE` en `fs_publicadas.features_clientes` y auditoría en `fs_control.ejecuciones`. |
| **`includes/`** | Código JavaScript (`.js`) | **Librería de Macros y Constantes** | `constants.js`: Versión semántica (`v1.0.0`), nombres de conjuntos de features y parámetros globales reutilizables. |
| **`workflow_settings.yaml`** | Archivo YAML | **Configuración Raíz de Dataform** | Define `defaultProject: arq-stefanini-bch`, `defaultLocation: us-central1`, `defaultDataset: fs_staging`. Reemplaza a `dataform.json`. |
| **`package.json`** | Archivo JSON | **Gestión de Paquetes npm** | Declara las dependencias de `@dataform/core` y herramientas de desarrollo. |
| **`.github/workflows/`** | Flujo YAML | **Automatización CI/CD** | `dataform_deploy.yml`: Valida la sintaxis en Pull Requests y ejecuta el despliegue automático en `main` usando Service Account Key. |

---

## 📋 Requerimientos y Dependencias de Ejecución

### 1. Requerimientos de Software y Entorno Local

| Componente | Versión Mínima | Propósito | Comando de Verificación |
| :--- | :--- | :--- | :--- |
| **Node.js** | `>= 18.x` o `>= 20.x LTS` | Entorno de ejecución para compilar y correr Dataform CLI | `node --version` |
| **npm** | `>= 9.x` | Gestor de dependencias de Node.js | `npm --version` |
| **Git** | `>= 2.39` | Control de versiones y sincronización con GitHub / GCP | `git --version` |

---

### 2. Dependencias npm (`package.json`)

| Paquete | Tipo | Versión | Propósito Crítico |
| :--- | :--- | :--- | :--- |
| **`@dataform/core`** | `dependencies` | `^3.2.1` | **Obligatorio en `dependencies`:** Motor de resolución de Dataform. Google Cloud Dataform requiere que resida aquí para compilar en la consola web. |
| **`@dataform/cli`** | `devDependencies` | `^3.2.1` | Herramienta CLI para ejecutar comandos locales (`npx dataform compile`, `npx dataform run`). |

**Instalación inicial:**
```bash
npm install
```

---

### 3. Requerimientos de Autenticación y Credenciales

Para ejecutar modelos directamente contra BigQuery desde la terminal se requieren dos configuraciones:

1. **Archivo de contexto local (`.df-credentials.json`):**  
   Archivo local (protegido por `.gitignore`) con el proyecto y región de destino:
   ```json
   {
     "projectId": "arq-stefanini-bch",
     "location": "us-central1"
   }
   ```

2. **Cuenta de Servicio con permisos BigQuery:**  
   Asignar la variable de entorno hacia la clave JSON de `sa-fs-transform`:
   * **PowerShell (Windows):**
     ```powershell
     $env:GOOGLE_APPLICATION_CREDENTIALS="../credentials/sa-fs-transform-key.json"
     ```
   * **Bash (Linux / macOS):**
     ```bash
     export GOOGLE_APPLICATION_CREDENTIALS="../credentials/sa-fs-transform-key.json"
     ```

#### Permisos mínimos de la Cuenta de Servicio (`sa-fs-transform`):
* `roles/bigquery.jobUser` en el proyecto GCP (`arq-stefanini-bch`).
* `roles/bigquery.dataViewer` en los datasets de origen (`dominio_clientes`, `dominio_transacciones`, `dominio_riesgo`).
* `roles/bigquery.dataEditor` en los datasets de destino (`fs_staging`, `fs_publicadas`, `fs_control`).

---

## ⚡ Diferencia: Compilación vs. Ejecución

| Acción | Comando | ¿Requiere credenciales GCP? | ¿Escribe en BigQuery? | Descripción |
| :--- | :--- | :---: | :---: | :--- |
| **Compilar** | `npx dataform compile` | **NO** | **NO** | Valida el grafo de dependencias, sintaxis SQLX y referencias `${ref()}` en seco sin costo. |
| **Ejecutar** | `npx dataform run` | **SÍ** | **SÍ** | Corre el pipeline completo: crea staging, evalúa assertions, ejecuta el `MERGE` y audita en `fs_control`. |

---

## 🚀 Guía de Comandos de Uso Frecuente

```bash
# 1. Compilar todo el proyecto (Validación de sintaxis en seco)
npx dataform compile

# 2. Ejecutar el pipeline completo de punta a punta
npx dataform run

# 3. Compilar en seco simulando la ejecución sin escribir (Dry-Run)
npx dataform run --dry-run

# 4. Ejecutar únicamente un modelo o tabla específica
npx dataform run --actions fs_staging.stg_clientes

# 5. Ejecutar un modelo y todas las tablas hijas que dependen de él
npx dataform run --actions fs_staging.stg_clientes --include-dependents

# 6. Ejecutar por Tag (ej: solo staging o solo assertions)
npx dataform run --tags staging
npx dataform run --tags assertions
npx dataform run --tags publication
```
