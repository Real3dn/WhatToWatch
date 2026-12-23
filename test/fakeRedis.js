// In-memory stand-in for Upstash's REST API, just the commands api/marks.js uses.
export function fakeRedis() {
  const db = {};
  const run = ([cmd, key, ...fields]) => {
    const [field, value] = fields;
    const hash = (db[key] ??= {});
    if (cmd === 'HGETALL') return Object.entries(hash).flat();
    if (cmd === 'HSET') return (hash[field] = value), 1;
    if (cmd === 'HKEYS') return Object.keys(hash);
    if (cmd === 'HDEL') return fields.filter((f) => delete hash[f]).length;
    throw new Error(`unexpected command ${cmd}`);
  };
  return async (_url, init) => Response.json(JSON.parse(init.body).map((c) => ({ result: run(c) })));
}
