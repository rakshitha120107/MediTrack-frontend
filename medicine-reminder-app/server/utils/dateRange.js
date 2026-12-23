// Builds a UTC range covering one calendar day, e.g. "2026-12-16"
const dayRange = (dateStr) => {
  const start = new Date(`${dateStr}T00:00:00.000Z`);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return { $gte: start, $lt: end };
};

module.exports = dayRange;