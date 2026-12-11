export type Vista =
  | 'hoy'
  | 'gallinas'
  | 'recoleccion'
  | 'inventario'
  | 'ventas'
  | 'gastos'
  | 'caja'
  | 'proceso'
  | 'ajustes'

export type GradeId = 'sin_pesar' | 'c' | 'b' | 'a' | 'aa' | 'aaa' | 'jumbo'

export type Calibres = Record<GradeId, number>

export type Etapa =
  | 'pollita'
  | 'levante'
  | 'postura'
  | 'clueca'
  | 'muda'
  | 'enferma'
  | 'vendida'
  | 'muerta'
  | 'descartada'

export type PresentacionId = 'unidad' | 'docena' | 'media_cubeta' | 'cubeta'

export type Pago = 'efectivo' | 'transferencia' | 'fiado'

export type CategoriaGasto =
  | 'alimento'
  | 'aves'
  | 'salud'
  | 'empaque'
  | 'cama'
  | 'transporte'
  | 'servicios'
  | 'mano_obra'
  | 'infraestructura'
  | 'otro'

export type MotivoAjuste = 'merma' | 'regalo' | 'compost' | 'limpieza'

export type OrigenAve = 'comprada' | 'nacida'

export interface Hen {
  id: string
  numero: string
  nombre: string
  fechaIngreso: string
  fechaNacimiento: string
  origen: OrigenAve
  etapa: Etapa
  fechaInicioPostura: string
  fechaBaja: string
  motivoBaja: string
  valorVenta: number
  notas: string
}

export interface MarcaGallina {
  henId: string
  puso: boolean
  /** Si entra al denominador del porcentaje de postura de ese día. */
  cuenta?: boolean
}

export interface Collection {
  id: string
  fecha: string
  porGallina: MarcaGallina[]
  calibres: Calibres
  sucios: number
  fisurados: number
  rotos: number
  deformes: number
  consumo: number
  notas: string
}

export interface Sale {
  id: string
  fecha: string
  cliente: string
  presentacion: PresentacionId
  cantidad: number
  precioUnitario: number
  total: number
  huevos: number
  calidad: 'vendible' | 'segunda'
  desglose: Calibres
  pago: Pago
  cobrado: boolean
  notas: string
}

export interface Expense {
  id: string
  fecha: string
  categoria: CategoriaGasto
  concepto: string
  monto: number
  notas: string
}

export interface OtroIngreso {
  id: string
  fecha: string
  tipo: 'gallinaza' | 'otro'
  detalle: string
  monto: number
}

export interface Ajuste {
  id: string
  fecha: string
  motivo: MotivoAjuste
  cantidad: number
  origen: GradeId | 'segunda'
  notas: string
}

export interface Finca {
  nombre: string
  precios: Record<PresentacionId | 'segunda_unidad', number>
}

export interface Db {
  version: 1
  finca: Finca
  hens: Hen[]
  collections: Collection[]
  sales: Sale[]
  expenses: Expense[]
  otros: OtroIngreso[]
  ajustes: Ajuste[]
}

export interface VentaInput {
  fecha: string
  cliente: string
  presentacion: PresentacionId
  cantidad: number
  precioUnitario: number
  calidad: 'vendible' | 'segunda'
  calibre: GradeId | 'mixto'
  pago: Pago
  notas: string
}
