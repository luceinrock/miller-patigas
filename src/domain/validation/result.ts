export type ValidationResult =
  | { ok: true }
  | { ok: false; errors: string[] }

export function validationOk(): ValidationResult {
  return { ok: true }
}

export function validationError(...errors: string[]): ValidationResult {
  return { ok: false, errors }
}

export function mergeResults(...results: ValidationResult[]): ValidationResult {
  const errors = results.flatMap((r) => (r.ok ? [] : r.errors))
  if (errors.length === 0) return validationOk()
  return validationError(...errors)
}