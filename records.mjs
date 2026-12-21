const MAX_PLAYERS = 100

// Membership rows keep a match available to everyone else after an old
// player is evicted. Their identifier is cleared by the foreign key.
export function createRecords(db, transaction) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS players (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, avatar INTEGER NOT NULL, last_seen INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS matches (
      id INTEGER PRIMARY KEY, time INTEGER NOT NULL, code TEXT NOT NULL, mode TEXT NOT NULL,
      count INTEGER NOT NULL, packs TEXT NOT NULL, rounds INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS results (
      match INTEGER NOT NULL REFERENCES matches ON DELETE CASCADE,
      player TEXT REFERENCES players ON DELETE SET NULL, seat INTEGER NOT NULL,
      card INTEGER NOT NULL, won INTEGER NOT NULL,
      PRIMARY KEY (match, seat)
    );
    CREATE INDEX IF NOT EXISTS player_history ON results (player, match DESC);
  `)
  const find = db.prepare('SELECT name, avatar FROM players WHERE id = ?')
  const update = db.prepare('UPDATE players SET name=?, avatar=?, last_seen=? WHERE id=?')
  const seen = db.prepare('UPDATE players SET last_seen=? WHERE id=?')
  const add = db.prepare('INSERT INTO players VALUES (?, ?, ?, ?)')
  const oldest = db.prepare('SELECT id FROM players ORDER BY last_seen, rowid')
  const forget = db.prepare('DELETE FROM players WHERE id = ?')
  const clean = db.prepare('DELETE FROM matches WHERE NOT EXISTS (SELECT 1 FROM results WHERE match = matches.id AND player IS NOT NULL)')
  const totals = db.prepare('SELECT count(*) AS games, coalesce(sum(won), 0) AS wins FROM results WHERE player=?')
  const match = db.prepare('INSERT INTO matches (time,code,mode,count,packs,rounds) VALUES (?,?,?,?,?,?) RETURNING id')
  const result = db.prepare('INSERT INTO results VALUES (?,?,?,?,?)')
  const history = db.prepare(`
    SELECT m.time, m.mode, m.count, CASE WHEN v.seat IS NOT NULL THEN coalesce(w.name, '匿名玩家') END AS winner, r.won, r.card
    FROM results r JOIN matches m ON r.match = m.id
    LEFT JOIN results v ON v.match = r.match AND v.won = 1
    LEFT JOIN players w ON w.id = v.player
    WHERE r.player = ? ORDER BY r.match DESC LIMIT 100
  `)

  function profileFor(id) {
    const row = find.get(id)
    if (row) return { ...row, ...totals.get(id) }
  }

  return {
    profileFor,
    load({ id, name, avatar }, active) {
      const profile = profileFor(id)
      if (profile) {
        seen.run(Date.now(), id)
        return profile
      }
      const all = oldest.all()
      const victim = all.find(row => !active.has(row.id))
      if (all.length >= MAX_PLAYERS && !victim) return null
      transaction(() => {
        if (all.length >= MAX_PLAYERS) {
          forget.run(victim.id)
          clean.run()
        }
        add.run(id, name, avatar, Date.now())
      })
      return { name, avatar, wins: 0, games: 0 }
    },
    edit: (id, name, avatar) => update.run(name, avatar, Date.now(), id),
    touch: id => seen.run(Date.now(), id),
    history: id => history.all(id).map(row => ({ ...row, won: Boolean(row.won) })),
    finish(room, winner) {
      transaction(() => {
        const { id } = match.get(Date.now(), room.code, room.mode, room.players.length, room.packs.join(','), room.round)
        for (const p of room.players) result.run(id, p.id, p.seat, p.card, Number(p === winner))
      })
    },
  }
}
