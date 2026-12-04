# Catálogos pendientes de transcribir (Guía SAU 2025, cap. 2 y 4)

- [ ] forma_crecimiento
- [ ] procedencia
- [ ] estado_madurez
- [ ] ubicacion / localizacion
- [ ] estado_arbol
- [ ] riesgo
- [ ] agentes_dano / sintomas_dano
- [ ] entorno
- [ ] recomendaciones

## Especies (estado al 2026-12-03)

Fuente: `especies sau.xlsx` (copiado de los desplegables del SAU).

- `especie_nombre_cientifico.csv`: 1.069 nombres científicos, sin las especies de prueba del SAU (pruebav5, pruebaSebas, etc.).
- `especie_nombre_comun.csv`: 759 nombres comunes; 125 llegaron con tildes dañadas (columna `tildes_danadas = si`).

Pendiente antes del sprint S2 (HU-06):

- [ ] Relación nombre científico ↔ nombre común ↔ familia. El archivo no la trae.
      Fuente recomendada: SAU → Gestionar Árbol → **Buscar Especies** → Buscar sin filtros (833 especies con
      familia, nombre común, nombre científico, hábito de crecimiento y tipo de origen). Exportar o copiar esa tabla.
- [ ] Corregir las 125 tildes dañadas (salen del mismo export si se guarda en UTF-8).
