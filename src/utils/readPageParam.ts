export const readPageParam = (value: string | null) => {
  const page = Number(value)
  return value !== null && Number.isFinite(page) && page >= 1 ? Math.floor(page) : null
}
