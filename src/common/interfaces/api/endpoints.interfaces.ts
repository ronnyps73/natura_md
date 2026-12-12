import type * as A from './auth.interfaces';
import type * as C from './catalogs.interfaces';
import type * as Common from './common.interfaces';
import type * as Clinical from './clinical.interfaces';
import type * as Files from './files.interfaces';
import type * as AI from './ai.interfaces';
import type * as Misc from './misc.interfaces';
import type * as Treatments from './treatments.interfaces';
import type * as Users from './users.interfaces';

type Endpoint<Body, Query, Params, Data> = Common.ApiEndpointContract<
  Body,
  Query,
  Params,
  Data
>;

export interface ApiEndpointContracts {
  'POST /api/auth/register': Endpoint<
    A.RegisterRequest,
    never,
    never,
    A.AuthResponse
  >;
  'POST /api/auth/login': Endpoint<
    A.LoginRequest,
    never,
    never,
    A.AuthResponse
  >;
  'GET /api/auth/me': Endpoint<never, never, never, Users.UsuarioResponse>;
  'POST /api/auth/change-password': Endpoint<
    A.ChangePasswordRequest,
    never,
    never,
    A.MessageResponse
  >;
  'POST /api/auth/forgot-password': Endpoint<
    A.ForgotPasswordRequest,
    never,
    never,
    A.MessageResponse
  >;
  'POST /api/auth/reset-password': Endpoint<
    A.ResetPasswordRequest,
    never,
    never,
    A.MessageResponse
  >;
  'DELETE /api/auth/delete-account': Endpoint<
    never,
    never,
    never,
    A.MessageResponse
  >;
  'POST /api/auth/logout': Endpoint<never, never, never, A.MessageResponse>;
  'POST /api/auth/logout-all': Endpoint<never, never, never, A.MessageResponse>;

  'GET /api/usuarios': Endpoint<
    never,
    Users.QueryUsuarios,
    never,
    Common.PaginatedResponse<Users.UsuarioResponse>
  >;
  'POST /api/usuarios': Endpoint<
    Users.CreateUsuarioRequest,
    never,
    never,
    Users.UsuarioResponse
  >;
  'GET /api/usuarios/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    Users.UsuarioResponse
  >;
  'PATCH /api/usuarios/:id': Endpoint<
    Users.UpdateUsuarioRequest,
    never,
    { id: Common.ApiId },
    Users.UsuarioResponse
  >;
  'PATCH /api/usuarios/:id/estado': Endpoint<
    Users.UpdateEstadoUsuarioRequest,
    never,
    { id: Common.ApiId },
    A.MessageResponse
  >;
  'PATCH /api/usuarios/me': Endpoint<
    Users.UpdatePerfilRequest,
    never,
    never,
    Users.UsuarioResponse
  >;
  'DELETE /api/usuarios/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    never
  >;

  'GET /api/pacientes': Endpoint<
    never,
    Users.QueryPacientes,
    never,
    Common.PaginatedResponse<Users.PacienteResponse>
  >;
  'POST /api/pacientes': Endpoint<
    Users.CreatePacienteRequest,
    never,
    never,
    Users.PacienteResponse
  >;
  'GET /api/pacientes/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    Users.PacienteResponse
  >;
  'PATCH /api/pacientes/:id': Endpoint<
    Users.UpdatePacienteRequest,
    never,
    { id: Common.ApiId },
    Users.PacienteResponse
  >;
  'GET /api/pacientes/me': Endpoint<
    never,
    never,
    never,
    Users.PacienteResponse
  >;
  'PATCH /api/pacientes/me': Endpoint<
    Users.UpdatePacienteRequest,
    never,
    never,
    Users.PacienteResponse
  >;
  'DELETE /api/pacientes/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    never
  >;

  'POST /api/alias': Endpoint<
    C.CreateAliasRequest,
    never,
    never,
    C.AliasResponse
  >;
  'GET /api/alias': Endpoint<never, never, never, C.AliasResponse[]>;
  'GET /api/alias/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    C.AliasResponse
  >;
  'PATCH /api/alias/:id': Endpoint<
    C.UpdateAliasRequest,
    never,
    { id: Common.ApiId },
    C.AliasResponse
  >;
  'DELETE /api/alias/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    never
  >;

  'POST /api/catalogos/importar': Endpoint<
    Files.UploadCatalogosRequest,
    never,
    never,
    C.CatalogosImportResponse
  >;
  'POST /api/diagnosticos': Endpoint<
    C.CreateDiagnosticoRequest,
    never,
    never,
    C.DiagnosticoResponse
  >;
  'GET /api/diagnosticos': Endpoint<
    never,
    never,
    never,
    C.DiagnosticoResponse[]
  >;
  'GET /api/diagnosticos/minimal': Endpoint<
    never,
    never,
    never,
    C.DiagnosticoResponse[]
  >;
  'GET /api/diagnosticos/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    C.DiagnosticoResponse
  >;
  'PATCH /api/diagnosticos/:id': Endpoint<
    C.UpdateDiagnosticoRequest,
    never,
    { id: Common.ApiId },
    C.DiagnosticoResponse
  >;
  'POST /api/diagnosticos/:id/manifestaciones': Endpoint<
    C.AsignarManifestacionesRequest,
    never,
    { id: Common.ApiId },
    C.DiagnosticoManifestacionResponse[]
  >;
  'DELETE /api/diagnosticos/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    never
  >;

  'POST /api/manifestaciones': Endpoint<
    C.CreateManifestacionRequest,
    never,
    never,
    C.ManifestacionResponse
  >;
  'GET /api/manifestaciones': Endpoint<
    never,
    C.QueryManifestaciones,
    never,
    C.ManifestacionResponse[]
  >;
  'GET /api/manifestaciones/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    C.ManifestacionResponse
  >;
  'PATCH /api/manifestaciones/:id': Endpoint<
    C.UpdateManifestacionRequest,
    never,
    { id: Common.ApiId },
    C.ManifestacionResponse
  >;
  'DELETE /api/manifestaciones/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    never
  >;

  'POST /api/productos': Endpoint<
    C.CreateProductoRequest,
    never,
    never,
    C.ProductoResponse
  >;
  'GET /api/productos': Endpoint<
    never,
    C.QueryProducts,
    never,
    Common.ProductPaginatedResponse<C.ProductoResponse>
  >;
  'GET /api/productos/woocommerce': Endpoint<
    never,
    C.QueryProducts,
    never,
    Common.ProductPaginatedResponse<C.ProductResponse>
  >;
  'GET /api/productos/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    C.ProductoResponse
  >;
  'PATCH /api/productos/:id': Endpoint<
    C.UpdateProductoRequest,
    never,
    { id: Common.ApiId },
    C.ProductoResponse
  >;
  'DELETE /api/productos/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    never
  >;

  'POST /api/consultas': Endpoint<
    Clinical.CreateConsultaRequest,
    never,
    never,
    Clinical.ConsultaResponse
  >;
  'POST /api/consultas/:consultaId/diagnosticos': Endpoint<
    Clinical.AddDiagnosticosConsultaRequest,
    never,
    { consultaId: Common.ApiId },
    Clinical.EvaluacionResponse[]
  >;
  'POST /api/consultas/:consultaId/diagnosticos/:diagnosticoId/manifestaciones': Endpoint<
    Clinical.AddManifestacionesConsultaRequest,
    never,
    { consultaId: Common.ApiId; diagnosticoId: Common.ApiId },
    Clinical.EvaluacionResponse
  >;
  'GET /api/consultas': Endpoint<
    never,
    never,
    never,
    Clinical.ConsultaResponse[]
  >;
  'GET /api/consultas/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    Clinical.ConsultaResponse
  >;
  'GET /api/consultas/:id/relations': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    Clinical.ConsultaRelationsResponse
  >;
  'GET /api/consultas/:id/evaluaciones': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    Clinical.ConsultaResponse | null
  >;
  'GET /api/consultas/:id/minimal': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    Clinical.ConsultaMinimalResponse
  >;
  'PATCH /api/consultas/:id': Endpoint<
    Clinical.UpdateConsultaRequest,
    never,
    { id: Common.ApiId },
    Clinical.ConsultaResponse
  >;
  'DELETE /api/consultas/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    never
  >;

  'POST /api/evaluaciones': Endpoint<
    Clinical.CreateEvaluacionRequest,
    never,
    never,
    Clinical.EvaluacionResponse
  >;
  'GET /api/evaluaciones': Endpoint<
    never,
    never,
    never,
    Clinical.EvaluacionResponse[]
  >;
  'GET /api/evaluaciones/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    Clinical.EvaluacionResponse
  >;
  'GET /api/evaluaciones/:id/productos': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    Clinical.EvaluacionConProductosResponse
  >;
  'GET /api/evaluaciones/:id/diagnostico': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    Clinical.EvaluacionResponse
  >;
  'GET /api/evaluaciones/:id/tratamientos': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    Clinical.EvaluacionResponse
  >;
  'GET /api/evaluaciones/:id/planes': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    Clinical.EvaluacionResponse
  >;
  'GET /api/evaluaciones/:id/relations': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    Clinical.EvaluacionResponse
  >;
  'GET /api/evaluaciones/:id/minimal': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    Clinical.EvaluacionRelationsMinimalResponse
  >;
  'PATCH /api/evaluaciones/:id': Endpoint<
    Clinical.UpdateEvaluacionRequest,
    never,
    { id: Common.ApiId },
    Clinical.EvaluacionResponse
  >;
  'DELETE /api/evaluaciones/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    never
  >;

  'POST /api/planes': Endpoint<
    Treatments.CreatePlanRequest,
    never,
    never,
    Treatments.PlaneResponse
  >;
  'GET /api/planes': Endpoint<
    never,
    never,
    never,
    Treatments.PlaneResponse[]
  >;
  'GET /api/planes/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    Treatments.PlaneResponse
  >;
  'GET /api/planes/:id/minimal': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    Treatments.PlanMinimalResponse
  >;
  'PATCH /api/planes/:id': Endpoint<
    Treatments.UpdatePlanRequest,
    never,
    { id: Common.ApiId },
    Treatments.PlaneResponse
  >;
  'DELETE /api/planes/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    never
  >;

  'POST /api/recomendaciones': Endpoint<
    Treatments.CreateRecomendacionRequest,
    never,
    never,
    Treatments.RecomendacionResponse
  >;
  'GET /api/recomendaciones': Endpoint<
    never,
    never,
    never,
    Treatments.RecomendacionResponse[]
  >;
  'GET /api/recomendaciones/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    Treatments.RecomendacionResponse
  >;
  'PATCH /api/recomendaciones/:id': Endpoint<
    Treatments.UpdateRecomendacionRequest,
    never,
    { id: Common.ApiId },
    Treatments.RecomendacionResponse
  >;
  'DELETE /api/recomendaciones/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    never
  >;

  'POST /api/tratamientos': Endpoint<
    Treatments.CreateTratamientoRequest,
    never,
    never,
    Treatments.TratamientoResponse
  >;
  'POST /api/tratamientos/:tratamientoId/productos': Endpoint<
    Treatments.CreateTratamientoProductoRequest,
    never,
    { tratamientoId: Common.ApiId },
    Treatments.TratamientoResponse
  >;
  'GET /api/tratamientos': Endpoint<
    never,
    Treatments.QueryTratamientos,
    never,
    Common.PaginatedResponse<Treatments.TratamientoResponse>
  >;
  'GET /api/tratamientos/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    Treatments.TratamientoResponse
  >;
  'PATCH /api/tratamientos/:id': Endpoint<
    Treatments.UpdateTratamientoRequest,
    never,
    { id: Common.ApiId },
    Treatments.TratamientoResponse
  >;
  'DELETE /api/tratamientos/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    never
  >;

  'POST /api/protocolos-doctors': Endpoint<
    Treatments.CreateProtocoloDoctorRequest,
    never,
    never,
    Treatments.ProtocoloDoctorListResponse
  >;
  'GET /api/protocolos-doctors': Endpoint<
    never,
    Treatments.QueryProtocolosDoctors,
    never,
    Common.PaginatedResponse<Treatments.ProtocoloDoctorListResponse>
  >;
  'GET /api/protocolos-doctors/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    Treatments.ProtocoloDoctorListResponse
  >;
  'PATCH /api/protocolos-doctors/:id': Endpoint<
    Treatments.UpdateProtocoloDoctorRequest,
    never,
    { id: Common.ApiId },
    Treatments.ProtocoloDoctorListResponse
  >;
  'DELETE /api/protocolos-doctors/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    never
  >;

  'POST /api/laboratorios': Endpoint<
    Files.CreateLaboratorioRequest & Files.UploadArchivoRequest,
    never,
    never,
    {
      laboratorioSaved: Files.LaboratorioResponse;
      files: Files.FtpUploadResponse[];
    }
  >;
  'GET /api/laboratorios': Endpoint<
    never,
    never,
    never,
    Files.LaboratorioResponse[]
  >;
  'GET /api/laboratorios/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    Files.LaboratorioResponse
  >;

  'POST /api/archivos/upload': Endpoint<
    Files.UploadArchivoRequest,
    never,
    never,
    Files.FtpUploadResponse[]
  >;
  'GET /api/archivos/:filename': Endpoint<
    never,
    never,
    { filename: string },
    Blob
  >;
  'GET /api/archivos/:filename/download': Endpoint<
    never,
    never,
    { filename: string },
    Blob
  >;
  'DELETE /api/archivos/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    never
  >;
  'POST /api/files-ftp/upload': Endpoint<
    Files.UploadFilesFtpRequest,
    never,
    never,
    Files.FtpUploadResponse
  >;
  'GET /api/files-ftp/:filename/read': Endpoint<
    never,
    never,
    { filename: string },
    Blob
  >;
  'GET /api/files-ftp/:filename/download': Endpoint<
    never,
    never,
    { filename: string },
    Blob
  >;
  'DELETE /api/files-ftp/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    never
  >;

  'GET /api/sessions': Endpoint<
    never,
    never,
    never,
    Misc.SessionResponse[]
  >;
  'DELETE /api/sessions/:id': Endpoint<
    never,
    never,
    { id: string },
    A.MessageResponse
  >;

  'POST /api/deepseek/evaluacion/:evaluacionId': Endpoint<
    AI.GenerateEvaluationRequest,
    never,
    { evaluacionId: Common.ApiId },
    AI.GenerateEvaluationResponse
  >;
  'POST /api/deepseek/chat': Endpoint<
    AI.DeepSeekChatRequest,
    never,
    never,
    AI.DeepSeekChatResponse
  >;
  'GET /api/deepseek/saldo': Endpoint<
    never,
    never,
    never,
    AI.DeepSeekBalanceResponse
  >;

  'POST /api/reports': Endpoint<
    Misc.CreateReportRequest,
    never,
    never,
    Misc.ReportResponse
  >;
  'GET /api/reports': Endpoint<never, never, never, Misc.ReportResponse>;
  'GET /api/reports/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    Misc.ReportResponse
  >;
  'PATCH /api/reports/:id': Endpoint<
    Misc.UpdateReportRequest,
    never,
    { id: Common.ApiId },
    Misc.ReportResponse
  >;
  'DELETE /api/reports/:id': Endpoint<
    never,
    never,
    { id: Common.ApiId },
    Misc.ReportResponse
  >;
}

export type ApiEndpointPath = keyof ApiEndpointContracts;
export type ApiRequestFor<Path extends ApiEndpointPath> =
  ApiEndpointContracts[Path]['request'];
export type ApiResponseFor<Path extends ApiEndpointPath> =
  ApiEndpointContracts[Path]['response'];
