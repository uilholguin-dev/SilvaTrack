import { describe, expect, it } from 'vitest';
import { crearProyecto } from '../src/proyectos/crearProyecto';
import { RepoProyectosEnMemoria } from '../src/proyectos/repoEnMemoria';
import { cargarPanel } from '../src/proyectos/panel';

let n = 0;
const nuevoId = () => `0193a7c2-6b1e-7c3a-9f00-${String(++n).padStart(12, '0')}`;

const entrada = {
  nombre: 'Arbolado Comuna 11',
  contrato: 'CT-2026-045',
  municipio: 'medellin',
  fecha_inicio_contrato: '2026-12-01',
};

describe('HU-01 · Crear proyecto', () => {
  it('CA-01.1 · con el nombre vacío no guarda y marca el campo', async () => {
    const repo = new RepoProyectosEnMemoria();
    const r = await crearProyecto(repo, { ...entrada, nombre: '' }, { nuevoId });
    expect(r.tipo).toBe('invalido');
    if (r.tipo === 'invalido') expect(r.errores.nombre).toBeDefined();
    expect(await repo.listar()).toHaveLength(0);
  });

  it('CA-01.2 · con un contrato que ya está en otro proyecto activo pide confirmación y no guarda', async () => {
    const repo = new RepoProyectosEnMemoria();
    await crearProyecto(repo, { ...entrada, nombre: 'Robledo' }, { nuevoId });
    const r = await crearProyecto(repo, entrada, { nuevoId });
    expect(r.tipo).toBe('confirmar_contrato');
    if (r.tipo === 'confirmar_contrato') expect(r.proyectos).toEqual(['Robledo']);
    expect(await repo.listar()).toHaveLength(1);
  });

  it('CA-01.2 · si el Contratista confirma, guarda el proyecto con el contrato repetido', async () => {
    const repo = new RepoProyectosEnMemoria();
    await crearProyecto(repo, { ...entrada, nombre: 'Robledo' }, { nuevoId });
    const r = await crearProyecto(repo, entrada, { nuevoId, confirmarContratoDuplicado: true });
    expect(r.tipo).toBe('creado');
    expect(await repo.listar()).toHaveLength(2);
  });

  it('CA-01.3 · un proyecto creado aparece en el Panel con 0 individuos', async () => {
    const repo = new RepoProyectosEnMemoria();
    const r = await crearProyecto(repo, entrada, { nuevoId });
    expect(r.tipo).toBe('creado');
    const panel = await cargarPanel(repo);
    expect(panel).toHaveLength(1);
    expect(panel[0]).toMatchObject({ nombre: 'Arbolado Comuna 11', estado: 'activo', total_individuos: 0 });
  });

  it('CA-01.4 · un nombre que ya usa otro proyecto se rechaza y marca el campo', async () => {
    const repo = new RepoProyectosEnMemoria();
    await crearProyecto(repo, { ...entrada, contrato: 'CT-1' }, { nuevoId });
    const r = await crearProyecto(repo, { ...entrada, nombre: '  arbolado   comuna 11 ', contrato: 'CT-2' }, { nuevoId });
    expect(r).toEqual({ tipo: 'invalido', errores: { nombre: 'Ya tienes un proyecto con ese nombre' } });
    expect(await repo.listar()).toHaveLength(1);
  });
});
