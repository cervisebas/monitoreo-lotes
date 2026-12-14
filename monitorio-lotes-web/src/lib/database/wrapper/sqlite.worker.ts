
import sqlite3InitModule from '@sqlite.org/sqlite-wasm';

Object.assign(globalThis, {
  sqlite3ApiConfig: {
    disable: {
      vfs: {
        opfs: true,
        'opfs-wl': true,
      },
    },
  },
});

async function initialize() {
  const sqlite3 = await sqlite3InitModule();

  console.log('SQLite version:', sqlite3.version.libVersion);

  const pool = await sqlite3.installOpfsSAHPoolVfs({});

  const db = new pool.OpfsSAHPoolDb('/database.sqlite3');

  console.log('Base de datos inicializada:', db.filename);

  self.onmessage = ({ data }) => {
    const { id, sql, params, method, rowMode } = data;

    try {
      const rows: unknown[] = [];

      if (method === 'script') {
        db.exec(sql);
      } else {
        db.exec({
          sql,
          bind: params,
          rowMode: rowMode ?? 'array',
          resultRows: rows as never,
        });
      }

      self.postMessage({
        id,
        success: true,
        rows,
        changes: db.changes(),
        lastInsertRowid: db.selectValue(
          'SELECT last_insert_rowid()',
        ),
      });
    } catch (error) {
      self.postMessage({
        id,
        success: false,
        error: String(error),
      });
    }
  };

  self.postMessage({ type: 'ready' });
}

initialize().catch((error) => {
  console.error('Error inicializando SQLite:', error);

  self.postMessage({
    type: 'init-error',
    error: String(error),
  });
});
