'use strict';
// Small storage layer: Azure Tables for accounts, Azure Blobs for cards. In automatic tests it keeps everything in memory.
const test = process.env.APP_STORAGE === 'memory';
const mem = { rows: new Map(), blobs: new Map(), n: 0 };
const TABLE = 'mamasaid', BOX = 'mamasaid-cards';
let ready = null, table = null, box = null;

async function open() {
  if (test) return;
  if (!ready) ready = (async () => {
    const { TableClient } = require('@azure/data-tables');
    const { BlobServiceClient } = require('@azure/storage-blob');
    table = TableClient.fromConnectionString(process.env.APP_STORAGE, TABLE);
    box = BlobServiceClient.fromConnectionString(process.env.APP_STORAGE).getContainerClient(BOX);
    await table.createTable();
    await box.createIfNotExists(); // private: no public access
  })().catch(e => { ready = null; throw e; });
  return ready;
}
const k = (p, r) => `${p}|${r}`;
const gone = e => e.statusCode === 404;

module.exports = {
  async get(p, r) {
    await open();
    if (test) { const v = mem.rows.get(k(p, r)); return v ? { ...v } : null; }
    try { return await table.getEntity(p, r); } catch (e) { if (gone(e)) return null; throw e; }
  },
  async put(p, r, data) {
    await open();
    if (test) { mem.rows.set(k(p, r), { ...data, partitionKey: p, rowKey: r, etag: String(++mem.n) }); return; }
    await table.upsertEntity({ ...clean(data), partitionKey: p, rowKey: r }, 'Replace');
  },
  // Saves only if nobody else changed the row since it was read. Returns false if someone did.
  async swap(row, data) {
    await open();
    const p = row.partitionKey, r = row.rowKey;
    if (test) { const now = mem.rows.get(k(p, r)); if (!now || now.etag !== row.etag) return false; mem.rows.set(k(p, r), { ...data, partitionKey: p, rowKey: r, etag: String(++mem.n) }); return true; }
    try { await table.updateEntity({ ...clean(data), partitionKey: p, rowKey: r }, 'Replace', { etag: row.etag }); return true; }
    catch (e) { if (e.statusCode === 412 || gone(e)) return false; throw e; }
  },
  async del(p, r) {
    await open();
    if (test) { mem.rows.delete(k(p, r)); return; }
    try { await table.deleteEntity(p, r); } catch (e) { if (!gone(e)) throw e; }
  },
  async all(p) {
    await open();
    if (test) return [...mem.rows.values()].filter(v => v.partitionKey === p).map(v => ({ ...v }));
    const out = []; for await (const e of table.listEntities({ queryOptions: { filter: `PartitionKey eq '${p}'` } })) out.push(e); return out;
  },
  async putBlob(name, buffer, type) {
    await open();
    if (test) { mem.blobs.set(name, { buffer, type }); return; }
    await box.getBlockBlobClient(name).uploadData(buffer, { blobHTTPHeaders: { blobContentType: type } });
  },
  async getBlob(name) {
    await open();
    if (test) return mem.blobs.get(name) || null;
    const b = box.getBlockBlobClient(name);
    try { const d = await b.downloadToBuffer(); return { buffer: d, type: (await b.getProperties()).contentType }; } catch (e) { if (gone(e)) return null; throw e; }
  },
  async delBlobs(prefix) {
    await open();
    if (test) { for (const n of [...mem.blobs.keys()]) if (n.startsWith(prefix)) mem.blobs.delete(n); return; }
    for await (const b of box.listBlobsFlat({ prefix })) await box.deleteBlob(b.name);
  },
  _mem: mem
};
function clean(data) { const { etag, timestamp, partitionKey, rowKey, 'odata.metadata': _, ...rest } = data; return rest; }
