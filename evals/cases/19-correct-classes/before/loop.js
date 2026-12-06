export function process(rows) {
  for (const row of rows) {
    try {
      handle(row)
    } catch {
      // swallowed
    }
  }
}
