// CARTA DE VIANDAS: para cambiarla, agregar, borrar o editar renglones.
// Cada plato es ["nombre", "detalle", ["opción", "opción"]].
// El detalle puede quedar vacío: "". Las opciones (guarnición o salsa) son optativas.
const VIANDAS = {
  "Platos calientes": [
    ["Albóndigas de pollo", "Con arroz, ensalada o puré", ["con arroz", "con ensalada", "con puré"]],
    ["Albóndigas de carne", "Con puré"],
    ["Wok de pollo", "Con tallarines"],
    ["Hamburguesas gratinadas", "Con papas"],
    ["Pastel de pollo, papa y calabaza", ""],
    ["Pastel de carne", ""],
    ["Guiso de fideos tirabuzón", "Con vegetales"],
    ["Risotto de vegetales de estación", ""],
    ["Milanesas de berenjena a la napolitana", "Con papas"],
    ["Suprema a la napolitana", "Con papas, arroz, ensalada o puré", ["con papas", "con arroz", "con ensalada", "con puré"]],
    ["Omelette de jamón y queso", "Con ensalada"],
    ["Omelette de vegetales y queso", "Con ensalada"],
    ["Tortilla de papa", "Con ensalada"],
    ["Wok de vegetales", "Con fideos tirabuzón"]
  ],
  "Ensaladas": [
    ["Ensalada de arroz", "Arroz, zanahoria, pollo, tomate y huevo"],
    ["Ensalada Caesar", "Hojas verdes, croutones, pollo, queso y aderezo"],
    ["Ensalada de pollo", "Hojas verdes, pollo, jamón, queso y aderezo"],
    ["Ensalada de olivas negras", "Hojas verdes, tomate, pollo, queso y aceitunas negras"],
    ["Ensalada de repollo", "Repollo blanco y colorado, tomate, zanahoria y lechuga repollada"]
  ],
  "Pastas": [
    ["Capeletis de pollo y verdura", "Con salsa roja o mixta", ["con salsa roja", "con salsa mixta"]],
    ["Ravioles de verdura", "Con salsa roja o mixta", ["con salsa roja", "con salsa mixta"]],
    ["Ñoquis de papa", "Con salsa roja o mixta", ["con salsa roja", "con salsa mixta"]],
    ["Tallarines", "Con salsa roja o mixta", ["con salsa roja", "con salsa mixta"]]
  ]
};
