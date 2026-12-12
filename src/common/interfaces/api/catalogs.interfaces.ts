import type { DateTimeString } from './common.interfaces';

export type ManifestationType = 'sintomas' | 'habitos' | 'emociones';

export interface CreateAliasRequest {
  nombre: string;
  diagnosticoId: number;
}

export type UpdateAliasRequest = Partial<CreateAliasRequest>;

export interface AliasResponse {
  id: number;
  nombre: string;
  diagnostico?: DiagnosticoResponse;
}

export interface CreateDiagnosticoRequest {
  nombre: string;
  slug: string;
  grupo?: string;
  resueltas?: Record<string, unknown>;
  medlineplus?: unknown[];
  orden?: number;
  activo?: boolean;
}

export type UpdateDiagnosticoRequest = Partial<CreateDiagnosticoRequest>;

export interface AsignarManifestacionesRequest {
  itemsId: number[];
}

export interface DiagnosticoResponse {
  id: number;
  nombre: string;
  slug: string;
  grupo?: string | null;
  resueltas?: Record<string, unknown> | null;
  medlineplus?: unknown[] | null;
  orden: number;
  activo: boolean;
  createdAt?: DateTimeString;
  updatedAt?: DateTimeString;
  alias?: AliasResponse[] | string[];
  diagnosticoManifestaciones?: DiagnosticoManifestacionResponse[];
  sintomas?: ManifestacionResponse[];
  habitos?: ManifestacionResponse[];
  emociones?: ManifestacionResponse[];
  productos?: ProductoResponse[];
}

export interface DiagnosticoManifestacionResponse {
  id: number;
  sugerencia: string | null;
  manifestacion: ManifestacionResponse;
}

export interface CreateManifestacionRequest {
  nombre: string;
  fuente?: string;
  estado?: boolean;
  tipo: ManifestationType;
}

export type UpdateManifestacionRequest = Partial<CreateManifestacionRequest>;

export interface QueryManifestaciones {
  tipo?: ManifestationType;
}

export interface ManifestacionResponse {
  id: number;
  nombre: string;
  fuente?: string | null;
  estado: boolean;
  createdAt?: DateTimeString;
  updatedAt?: DateTimeString;
  tipo: ManifestationType;
  diagnosticoManifestaciones?: DiagnosticoManifestacionResponse[];
}

export interface CatalogoDiagnosticoRequest {
  clave: string;
  grupo: string;
  alias: string[];
  sintomas: string[];
  habitos: string[];
  emociones: string[];
  medlineplus: unknown[];
}

export interface CatalogosImportRequest {
  success?: boolean;
  data: {
    version?: string;
    fuente?: string;
    generales?: {
      sintomas?: string[];
      habitos?: string[];
      reglasHabitosPorSintoma?: {
        palabras: string[];
        habitos: string[];
      }[];
    };
    diagnosticos: CatalogoDiagnosticoRequest[];
  };
}

export interface CatalogosImportResponse {
  version?: string;
  elementos: { creados: number; existentes: number };
  diagnosticos: { creados: number; actualizados: number };
  alias: { creados: number };
  relaciones: { creadas: number; existentes: number };
}

export interface CreateProductoRequest {
  wooCommerceId: number;
  diagnosticoId: number;
}

export type UpdateProductoRequest = Partial<CreateProductoRequest>;

export interface QueryProducts {
  page?: number;
  perPage?: number;
  search?: string;
}

export interface ProductoResponse {
  id: number;
  wooCommerceId: number;
  nombre: string;
  descripcionCorta: string;
  precio: number;
  activo: boolean;
  diagnostico?: DiagnosticoResponse;
}

export type StockStatus = 'instock' | 'outofstock' | 'onbackorder';

export interface ProductImageResponse {
  src: string;
  alt: string;
  srcset: string;
  sizes: string;
  thumbnail: string;
}

export interface ProductResponse {
  id: number;
  sku: string;
  name: string;
  shortDescription: string;
  slug: string;
  url: string;
  inStock: boolean;
  stockStatus: StockStatus;
  pricing: {
    current: number;
    regular: number;
    sale: number | null;
    onSale: boolean;
    discountPercent: number;
  };
  images: ProductImageResponse[];
}
