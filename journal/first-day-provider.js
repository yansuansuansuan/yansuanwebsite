// The owner's one-day plaintext exception. Other dates still use the empty provider.
const singlePublicTestDate = '2026-12-04';
export async function loadFirstDay(emptyProvider) {
  try {
    const source = new URL('./records/2026-12-04.json', import.meta.url);
    const response = await fetch(source, { cache: 'no-cache' });
    if (!response.ok) return { provider: emptyProvider, date: null };
    const { schemaVersion, record, layouts } = await response.json();
    if (schemaVersion !== 1 || record?.date !== singlePublicTestDate ||
      record.fictional !== false || !Array.isArray(layouts)) return { provider: emptyProvider, date: null };
    return {
      date: singlePublicTestDate,
      provider: {
        ...emptyProvider,
        audience: 'public-sanitized',
        getRecord: (date) => date === singlePublicTestDate ? record : null,
        getPageLayouts: (id) => id === 'day:' + singlePublicTestDate ? layouts : [],
      },
    };
  } catch {
    return { provider: emptyProvider, date: null };
  }
}
