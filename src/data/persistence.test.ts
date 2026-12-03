import assert from 'node:assert/strict'
import test from 'node:test'
import { loadCRMData, saveCRMData } from './persistence.ts'
import { createSeedData } from './seed.ts'

function memoryStorage(initial?: string) {
  let value = initial ?? null
  return {
    getItem: () => value,
    setItem: (_key: string, next: string) => { value = next },
  }
}

test('сохранённые изменения загружаются после повторного открытия CRM', () => {
  const storage = memoryStorage()
  const changed = createSeedData()
  changed.customers[0].name = 'Тестовый клиент'
  assert.equal(saveCRMData(changed, storage), true)
  assert.equal(loadCRMData(storage).customers[0].name, 'Тестовый клиент')
})

test('повреждённые данные в хранилище заменяются безопасным демо-набором', () => {
  const data = loadCRMData(memoryStorage('{bad json'))
  assert.equal(data.schemaVersion, 1)
  assert.ok(data.customers.length > 0)
  assert.ok(data.products.length > 0)
})
