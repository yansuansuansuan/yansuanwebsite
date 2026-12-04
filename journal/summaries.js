const topical = (record) => (record?.events ?? []).filter((event) => event.highlight);

export function dayHighlights(record, limit = 2) {
  const entries = topical(record);
  const ordered = [...entries.filter(({ topic }) => topic !== '日常'), ...entries.filter(({ topic }) => topic === '日常')];
  const chosen = [];
  for (const event of ordered) {
    if (chosen.length === limit) break;
    if (!chosen.some(({ topic }) => topic === event.topic)) chosen.push(event);
  }
  for (const event of ordered) {
    if (chosen.length === limit) break;
    if (!chosen.includes(event)) chosen.push(event);
  }
  return chosen;
}

export function themeHighlights(records) {
  const groups = new Map();
  for (const record of records) {
    for (const event of topical(record)) {
      const items = groups.get(event.topic) ?? [];
      items.push({ ...event, date: record.date });
      groups.set(event.topic, items);
    }
  }
  return [...groups].sort((a, b) => b[1].length - a[1].length).map(([topic, events]) => ({
    topic, count: events.length, events: events.filter((event, index) =>
      index === events.findIndex(({ date }) => date === event.date)),
  }));
}
