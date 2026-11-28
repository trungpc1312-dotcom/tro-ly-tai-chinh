export type TxType = 'expense' | 'income'

export interface Category {
  id?: number
  name: string
  icon: string
  color: string
  type: TxType
  order: number
  /** Hidden categories stay attached to old transactions but are not offered for new ones. */
  hidden?: boolean
}

export interface Transaction {
  id?: number
  type: TxType
  /** Whole đồng. */
  amount: number
  /** Always referenced by id so renaming a category updates every transaction and report. */
  categoryId: number
  /** Local date, YYYY-MM-DD. */
  date: string
  note?: string
  createdAt: number
}
