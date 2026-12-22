// Declaraciones de los datasets y tablas de dominio de origen (Data Mesh)
declare({
  database: "arq-stefanini-bch",
  schema: "dominio_clientes",
  name: "clientes",
  description: "Tabla de dominio Clientes con demografía y saldos"
});

declare({
  database: "arq-stefanini-bch",
  schema: "dominio_transacciones",
  name: "transacciones",
  description: "Tabla de dominio Transacciones particionada por fecha de movimiento"
});

declare({
  database: "arq-stefanini-bch",
  schema: "dominio_riesgo",
  name: "evaluacion_riesgo",
  description: "Tabla de dominio Riesgo con score crediticio y comportamiento de mora"
});
