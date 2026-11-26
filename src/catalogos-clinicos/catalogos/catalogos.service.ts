import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, EntityManager } from 'typeorm';
import { CatalogoDiagnosticoJson, CatalogosJson, ImportResultado } from './dto/catalogos.types';
import { Manifestacion, TipoManifestacion } from '../manifestaciones/entities/manifestacion.entity';
import { Diagnostico } from '../diagnosticos/entities/diagnostico.entity';
import { Alias } from '../alias/entities/alias.entity';
import { DiagnosticoManifestacion } from '../diagnosticos/entities/diagnostico-manifestacion.entity';

type TipoClave = TipoManifestacion;
const TIPOS: TipoClave[] = [TipoManifestacion.SINTOMAS, TipoManifestacion.HABITOS, TipoManifestacion.EMOCIONES];
const CHUNK = 500;

const GENERAL_NOMBRE = 'General';
const GENERAL_GRUPO = 'general';

/** minúsculas, sin acentos, espacios colapsados: para comparar nombres */
const norm = (s: string) =>
  (s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

const clean = (s: string) => (s ?? '').replace(/\s+/g, ' ').trim();

const slugify = (s: string) =>
  norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const chunk = <T>(arr: T[], size = CHUNK): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
};

@Injectable()
export class CatalogosService {
  private readonly logger = new Logger(CatalogosService.name);

  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async importar(json: CatalogosJson): Promise<ImportResultado> {
    const data = json?.data;
    if (!data || !Array.isArray(data.diagnosticos)) {
      throw new BadRequestException(
        'El JSON no tiene la estructura esperada (data.diagnosticos).',
      );
    }

    // Todo en una transacción: si algo falla, no queda nada a medias.
    return this.dataSource.transaction((em) => this.procesar(em, json));
  }

  private async procesar(
    em: EntityManager,
    json: CatalogosJson,
  ): Promise<ImportResultado> {
    const { data } = json;
    const fuente = data.fuente ?? null;

    // 1) Entradas a importar: diagnóstico "General" (con los datos de
    //    data.generales) + los diagnósticos del JSON.
    //    NOTA: data.generales.reglasHabitosPorSintoma se ignora por ahora.
    const general: CatalogoDiagnosticoJson = {
      clave: GENERAL_NOMBRE,
      grupo: GENERAL_GRUPO,
      alias: [],
      sintomas: data.generales?.sintomas ?? [],
      habitos: data.generales?.habitos ?? [],
      emociones: [],
      medlineplus: [],
    };
    const entradas: { json: CatalogoDiagnosticoJson; orden: number }[] = [
      { json: general, orden: 0 },
      ...data.diagnosticos.map((d, i) => ({ json: d, orden: i + 1 })),
    ];

    // Elementos únicos por tipo
    const unicos: Record<TipoClave, Map<string, string>> = {
      sintomas: new Map(),
      habitos: new Map(),
      emociones: new Map(),
    };
    for (const { json: d } of entradas) {
      for (const tipo of TIPOS) {
        for (const n of d[tipo] ?? []) {
          const limpio = clean(n);
          if (limpio && !unicos[tipo].has(norm(limpio))) {
            unicos[tipo].set(norm(limpio), limpio);
          }
        }
      }
    }

    // 2) Manifestaciones: insertar solo las que faltan
    const existentes = await em.find(Manifestacion);
    const elementoPorClave = new Map<string, Manifestacion>(); // "tipo|nombre"
    for (const e of existentes) {
      const clave = e.tipo;
      if (clave) elementoPorClave.set(`${clave}|${norm(e.nombre)}`, e);
    }

    const nuevos: Manifestacion[] = [];
    let elementosExistentes = 0;
    for (const tipo of TIPOS) {
      for (const [k, nombre] of unicos[tipo]) {
        if (elementoPorClave.has(`${tipo}|${k}`)) {
          elementosExistentes++;
          continue;
        }
        const el = em.create(Manifestacion, {
          nombre,
          fuente: fuente ?? undefined,
          estado: true,
          tipo,
        });
        nuevos.push(el);
        elementoPorClave.set(`${tipo}|${k}`, el);
      }
    }
    for (const parte of chunk(nuevos)) await em.save(Manifestacion, parte);

    // 4) Diagnosticos (upsert por slug) + alias
    const diagBd = await em.find(Diagnostico);
    const diagPorSlug = new Map(diagBd.map((d) => [d.slug, d]));
    const aliasBd = await em.find(Alias, { relations: { diagnostico: true } });
    const aliasPorDiag = new Map<number, Set<string>>();
    for (const a of aliasBd) {
      if (!aliasPorDiag.has(a.diagnostico.id)) {
        aliasPorDiag.set(a.diagnostico.id, new Set());
      }
      aliasPorDiag.get(a.diagnostico.id)!.add(norm(a.nombre));
    }

    let diagCreados = 0;
    let diagActualizados = 0;
    const aliasNuevos: Alias[] = [];
    const slugsUsados = new Set<string>();
    const diagnosticos: { json: CatalogoDiagnosticoJson; ent: Diagnostico }[] = [];

    for (const { json: d, orden } of entradas) {
      const nombre = clean(d.clave);
      if (!nombre) continue;

      let slug = slugify(nombre);
      let n = 2;
      while (slugsUsados.has(slug)) slug = `${slugify(nombre)}-${n++}`;
      slugsUsados.add(slug);

      let ent = diagPorSlug.get(slug);
      if (ent) {
        ent.nombre = nombre;
        ent.grupo = d.grupo;
        ent.orden = orden;
        ent.medlineplus = d.medlineplus ?? [];
        diagActualizados++;
      } else {
        ent = em.create(Diagnostico, {
          nombre,
          slug,
          grupo: d.grupo,
          resueltas: 0,
          medlineplus: d.medlineplus ?? [],
          orden,
          activo: true,
        } as unknown as Partial<Diagnostico>);
        diagCreados++;
      }
      ent = await em.save(Diagnostico, ent);
      diagnosticos.push({ json: d, ent });

      const vistos = aliasPorDiag.get(ent.id) ?? new Set<string>();
      for (const a of d.alias ?? []) {
        const limpio = clean(a);
        if (!limpio || vistos.has(norm(limpio))) continue;
        vistos.add(norm(limpio));
        aliasNuevos.push(
          em.create(Alias, { nombre: limpio, diagnostico: ent } as Partial<Alias>),
        );
      }
    }
    for (const parte of chunk(aliasNuevos)) await em.save(Alias, parte);

    // 5) DiagnosticoManifestacion: relaciones diagnóstico <-> manifestación
    const relBd = await em.find(DiagnosticoManifestacion, {
      relations: { diagnostico: true, manifestacion: true },
    });
    const relExistentes = new Set(
      relBd.map((r) => `${r.diagnostico.id}|${r.manifestacion.id}`),
    );

    const relNuevas: DiagnosticoManifestacion[] = [];
    let relYaExistian = 0;
    for (const { json: d, ent } of diagnosticos) {
      for (const tipo of TIPOS) {
        for (const nombre of d[tipo] ?? []) {
          const el = elementoPorClave.get(`${tipo}|${norm(nombre)}`);
          if (!el) continue;
          const k = `${ent.id}|${el.id}`;
          if (relExistentes.has(k)) {
            relYaExistian++;
            continue;
          }
          relExistentes.add(k);
          relNuevas.push(
            em.create(DiagnosticoManifestacion, {
              diagnostico: ent,
              manifestacion: el,
              sugerencia: null, // el JSON no trae sugerencias
            }),
          );
        }
      }
    }
    for (const parte of chunk(relNuevas)) {
      await em.save(DiagnosticoManifestacion, parte);
    }

    const resultado: ImportResultado = {
      version: data.version,
      elementos: { creados: nuevos.length, existentes: elementosExistentes },
      diagnosticos: { creados: diagCreados, actualizados: diagActualizados },
      alias: { creados: aliasNuevos.length },
      relaciones: { creadas: relNuevas.length, existentes: relYaExistian },
    };
    this.logger.log(`Importación completada: ${JSON.stringify(resultado)}`);
    return resultado;
  }
}
