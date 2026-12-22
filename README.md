# BCH Feature Store — Dataform Core Repository

Este repositorio contiene exclusivamente las definiciones SQLX, contratos, assertions de calidad y pipelines de compilación para el **Feature Store Centralizado en GCP (BCH)**.

---

## 📁 Estructura del Repositorio

* **`definitions/sources/`**: Declaraciones de tablas de origen de dominio (`dominio_clientes`, `dominio_transacciones`, `dominio_riesgo`).
* **`definitions/staging/`**: Modelos de limpieza y métricas agregadas (`stg_clientes`, `stg_transacciones_metricas`, `stg_features_completas`).
* **`definitions/assertions/`**: Assertions de calidad de datos bloqueantes (`assert_unicidad_clientes`, `assert_rangos_balance`, `assert_frescura_datos`).
* **`definitions/publishing/`**: Publicación controlada vía `MERGE` en `fs_publicadas.features_clientes` con auditoría en `fs_control.ejecuciones`.
* **`includes/`**: Constantes y funciones JavaScript compartidas.
* **`workflow_settings.yaml`**: Configuración raíz de compilación de Dataform.
* **`.github/workflows/`**: Pipeline de CI/CD para GitHub Actions.

---

## 🚀 Ejecución y Compilación

```bash
# Instalar dependencias
npm install

# Compilar modelos
npx dataform compile

# Ejecutar pipeline completo en BigQuery
npx dataform run
```
