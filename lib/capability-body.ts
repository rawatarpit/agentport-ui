const types = ['string', 'number', 'integer', 'boolean'] as const
export type BodyType = typeof types[number]
export type BodyField = { name: string; type: BodyType; required: boolean }
export type BodySchema = {
  type: 'object'
  properties: Record<string, { type: BodyType }>
  required: string[]
}

export function supportsBody(method: string, path: string) {
  return ['POST', 'PUT', 'PATCH'].includes(method) && !/[{}]/.test(path)
}

function validName(name: string) {
  return /^[a-zA-Z][a-zA-Z0-9_]{0,63}$/.test(name)
    && !/^(constructor|prototype)$/i.test(name)
    && !/password|secret|token|credential|api_?key|authorization|cookie|cvv|card_?number|private_?key/i.test(name)
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function fieldsFromSample(text: string): BodyField[] {
  if (text.length > 8192) throw new Error('Use a sample under 8 KB.')
  let sample: unknown
  try {
    sample = JSON.parse(text)
  } catch {
    throw new Error('Paste valid JSON with double-quoted field names.')
  }
  if (!isObject(sample) || !Object.keys(sample).length || Object.keys(sample).length > 32) {
    throw new Error('Use a JSON object with 1 to 32 fields.')
  }
  return Object.entries(sample).map(([name, value]) => {
    if (!validName(name)) throw new Error('Use field names starting with a letter, with only letters, numbers or underscores. Leave out credentials and card details.')
    if (typeof value === 'string') return { name, type: 'string', required: true }
    if (typeof value === 'boolean') return { name, type: 'boolean', required: true }
    if (typeof value === 'number' && Number.isFinite(value)) {
      return { name, type: Number.isInteger(value) ? 'integer' : 'number', required: true }
    }
    throw new Error('Use text, numbers or true/false. Nested objects, lists and null are unsupported.')
  })
}

export function bodySchema(fields: BodyField[]): BodySchema | undefined {
  if (!fields.length) return undefined
  return {
    type: 'object',
    properties: Object.fromEntries(fields.map(field => [field.name, { type: field.type }])),
    required: fields.filter(field => field.required).map(field => field.name),
  }
}

export function bodyFields(schema?: BodySchema): BodyField[] {
  if (!schema) return []
  return Object.entries(schema.properties).map(([name, property]) => ({
    name, type: property.type, required: schema.required.includes(name),
  }))
}

export function validBodySchema(value: unknown): value is BodySchema {
  if (!isObject(value) || value.type !== 'object' || Object.keys(value).length !== 3
    || !isObject(value.properties) || !Array.isArray(value.required)) return false
  const entries = Object.entries(value.properties)
  if (!entries.length || entries.length > 32 || value.required.length > entries.length) return false
  const names = new Set(Object.keys(value.properties))
  return entries.every(([name, field]) => validName(name) && isObject(field)
    && Object.keys(field).length === 1 && types.some(type => type === field.type))
    && new Set(value.required).size === value.required.length
    && value.required.every(name => typeof name === 'string' && names.has(name))
}

export function previewBody(fields: BodyField[]) {
  const examples = { string: 'Example', boolean: true, integer: 1, number: 1.5 }
  return JSON.stringify(Object.fromEntries(fields.map(field => [field.name, examples[field.type]])), null, 2)
}
