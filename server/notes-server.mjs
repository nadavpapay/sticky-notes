#!/usr/bin/env node
/* A small server that keeps sticky notes in one JSON file, for when notes
   should follow you between browsers or devices. No dependencies.

     node server/notes-server.mjs            # http://localhost:8787/notes
     PORT=9000 NOTES_FILE=~/notes.json node server/notes-server.mjs

   Point the board at it:

     <StickyNotes storage={httpStorage("http://localhost:8787/notes")} />

   GET /notes returns { notes }. POST /notes with { notes } keeps the newer
   copy of each note (by `updated`) and returns the copy it now holds of each,
   in the order sent. Deleted notes are kept as tombstones so a device that
   was away cannot bring them back.

   It has no sign-in. Run it on your own machine or behind something that
   checks who is asking; anyone who can reach it can read and change the
   notes. To mount it in your own Node server, use createNotesHandler(). */

import { createServer } from "node:http"
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs"
import { homedir } from "node:os"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const LIMIT = 5 * 1024 * 1024
const ID = /^[A-Za-z0-9_-]{1,64}$/

function readStore(file) {
  try {
    const doc = JSON.parse(readFileSync(file, "utf8"))
    return doc && typeof doc.notes === "object" && doc.notes ? doc.notes : {}
  } catch {
    return {}
  }
}

function writeStore(file, notes) {
  mkdirSync(dirname(file), { recursive: true })
  const tmp = `${file}.tmp`
  writeFileSync(tmp, JSON.stringify({ notes }))
  renameSync(tmp, file)
}

/** Keeps the newer copy of each incoming note. Returns what is now held of
    each, in the order given. */
export function mergeNotes(held, incoming) {
  return incoming.map((note) => {
    if (!note || typeof note !== "object" || !ID.test(String(note.id)) || typeof note.updated !== "number") return null
    const mine = held[note.id]
    if (!mine || note.updated > mine.updated) held[note.id] = note
    return held[note.id]
  }).filter(Boolean)
}

export function createNotesHandler({ file = resolve(homedir(), ".sticky-notes", "notes.json"), path = "/notes", cors = true } = {}) {
  let held = readStore(file)
  return function handle(req, res) {
    const url = new URL(req.url ?? "/", "http://x")
    if (url.pathname !== path) return false
    if (cors) {
      res.setHeader("Access-Control-Allow-Origin", req.headers.origin ?? "*")
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
      res.setHeader("Access-Control-Allow-Headers", "Content-Type")
      res.setHeader("Vary", "Origin")
    }
    const send = (status, body) => {
      res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" })
      res.end(JSON.stringify(body))
    }
    if (req.method === "OPTIONS") {
      res.writeHead(204)
      res.end()
      return true
    }
    if (req.method === "GET") {
      send(200, { notes: Object.values(held) })
      return true
    }
    if (req.method !== "POST") {
      send(405, { error: "GET or POST" })
      return true
    }
    let size = 0
    const chunks = []
    req.on("data", (c) => {
      size += c.length
      if (size > LIMIT) req.destroy()
      else chunks.push(c)
    })
    req.on("end", () => {
      let body
      try {
        body = JSON.parse(Buffer.concat(chunks).toString("utf8"))
      } catch {
        return send(400, { error: "Send JSON: { notes: [...] }" })
      }
      if (!Array.isArray(body?.notes)) return send(400, { error: "Send JSON: { notes: [...] }" })
      const kept = mergeNotes(held, body.notes)
      try {
        writeStore(file, held)
      } catch (err) {
        held = readStore(file)
        return send(500, { error: `Could not write ${file}: ${err.message}` })
      }
      send(200, { notes: kept })
    })
    return true
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 8787)
  const file = resolve((process.env.NOTES_FILE ?? resolve(homedir(), ".sticky-notes", "notes.json")).replace(/^~(?=\/)/, homedir()))
  const handle = createNotesHandler({ file })
  createServer((req, res) => {
    if (!handle(req, res)) {
      res.writeHead(404, { "Content-Type": "text/plain" })
      res.end("Not found. Notes are at /notes\n")
    }
  }).listen(port, "127.0.0.1", () => {
    console.log(`Sticky notes at http://localhost:${port}/notes, kept in ${file}`)
  })
}
