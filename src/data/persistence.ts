import { createSeedData } from './seed.ts'
import type { CRMData } from './types'

const STORAGE_KEY = 'forma-crm-workspace-v1'
type StorageAdapter = Pick<Storage, 'getItem' | 'setItem'>

function isCRMData(value: unknown): value is CRMData {
  if (typeof value !== 'object' || value === null) return false
  const data = value as Partial<CRMData>
  return data.schemaVersion === 1 && Array.isArray(data.customers) && Array.isArray(data.products)
    && Array.isArray(data.orders) && Array.isArray(data.leads) && Array.isArray(data.tasks)
    && Array.isArray(data.inventoryMovements) && Array.isArray(data.activities)
    && typeof data.settings === 'object' && data.settings !== null
}

export function loadCRMData(storage: StorageAdapter = window.localStorage): CRMData {
  try {
    const saved = storage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed: unknown = JSON.parse(saved)
      if (isCRMData(parsed)) return parsed
    }
  } catch {
    // Если хранилище недоступно или запись повреждена, показываем демонстрационные данные.
  }
  return createSeedData()
}

export function saveCRMData(data: CRMData, storage: StorageAdapter = window.localStorage): boolean {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}

export function clearCRMData(storage: Pick<Storage, 'removeItem'> = window.localStorage): void {
  storage.removeItem(STORAGE_KEY)
}
