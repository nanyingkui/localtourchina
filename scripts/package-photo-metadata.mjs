// Strip embedded locations from reviewed JPEGs in the staging tree only.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const known = new Map([
  ['90119c1a1a310424a53282a57b2a3ee8a40244bec8c50cc629a18ed101054aad', [
    'assets/food/2026-10-03/sanya-yexiaoji-haitang68-3.jpg',
  ]],
  ['3933ff887227017299cf36717f91db280228c98927064694a517ede86ecc737b', [
    'assets/food/2026-10-03/sanya-zhengapo-firstmarket-2.jpg',
  ]],
  ['3ac46e0e0f0747a9d4d4163e9b1c355da7ae8aedd86304b988a90f1b55c53d4e', [
    'assets/food/2026-10-03/sanya-zhengapo-firstmarket-3.jpg',
  ]],
  ['21e468da4f580b3f2d61280be4874164bf60431881705e6dee419237ce1dcd83', [
    'assets/media/attractions/forest-east.jpg',
  ]],
  ['3a3b5c538c4adf6d78ab8a0a22dbcb62511ecbb3d5123d1a89ef7a5bd4a8b8c4', [
    'assets/media/attractions/forest-south.jpg',
  ]],
  ['34c3139b23aa7f82104e03ac1eb8b411eb0fff93228d2e377c39d25e3e794b56', [
    'assets/media/attractions/furong-town.jpg',
  ]],
  ['7fbd0d35adba5c1c0900e3ba633f78daf56eb86e703cbd60d6bdb19c6f8c1f11', [
    'assets/media/hero-mobile.jpg',
    'assets/media/hero/home-mobile.jpg',
  ]],
  ['9684a343529943aa7da3fa5c820bbdfdea5bc16a7eec52db4352f6fe01c63489', [
    'assets/notebook/23479a60b752/photos/furong-riverside-evening.jpg',
    'assets/notebook/29d2f065bbaa/photos/furong-riverside-evening.jpg',
    'assets/notebook/405f1da552c8/photos/furong-riverside-evening.jpg',
    'assets/notebook/4fb73cbd9150/photos/furong-riverside-evening.jpg',
    'assets/notebook/5b4b5b8e615f/photos/furong-riverside-evening.jpg',
    'assets/notebook/6f5bd75b1316/photos/furong-riverside-evening.jpg',
    'assets/notebook/80995870be02/photos/furong-riverside-evening.jpg',
    'assets/notebook/816c3da57e1a/photos/furong-riverside-evening.jpg',
    'assets/notebook/9d02b65ee233/photos/furong-riverside-evening.jpg',
    'assets/notebook/9d5a561af28a/photos/furong-riverside-evening.jpg',
    'assets/notebook/bfeacd45dd7d/photos/furong-riverside-evening.jpg',
    'assets/notebook/f905c123f4fd/photos/furong-riverside-evening.jpg',
    'assets/routes/furong-town/furong-town-riverside-evening.jpg',
  ]],
  ['3a9572c271e8dc8ca12e9616e77accda66b1255938e3c57bf0325a72cc426949', [
    'assets/notebook/405f1da552c8/photos/tianmen-owner.jpg',
    'assets/notebook/5b4b5b8e615f/photos/tianmen-owner.jpg',
    'assets/notebook/80995870be02/photos/tianmen-owner.jpg',
    'assets/notebook/bfeacd45dd7d/photos/tianmen-owner.jpg',
    'assets/notebook/f905c123f4fd/photos/tianmen-owner.jpg',
  ]],
  ['9b1a8a1e1aaa34b7e5989ed38077871451464f554226b556f86e1acc99c90d33', [
    'assets/routes/furong-town/furong-town-waterfall-hero.jpg',
  ]],
  ['a3f3eb2a07167be469094ca5f69f6ad4949f96760714b0cfe1db319cdad31a3c', [
    'assets/routes/south-gate/huangshizhai-panorama.jpg',
  ]],
].flatMap(([hash, paths]) => paths.map(file => [file, hash])))
assert.equal(known.size, 28)
export const gpsPaths = Object.freeze([...known.keys()])
const digest = buf => createHash('sha256').update(buf).digest('hex')

// Keep the APP1 length intact to preserve MPF offsets and encoded pixels.
function inspect(buf) {
  const exif = buf.indexOf('Exif\0\0', 0, 'latin1')
  assert(exif >= 6 && buf.readUInt16BE(0) === 0xffd8 && buf.readUInt16BE(exif - 4) === 0xffe1)
  const tiff = exif + 6, end = exif - 2 + buf.readUInt16BE(exif - 2)
  assert(end < buf.length && buf[end] === 0xff && buf.readUInt32BE(tiff) === 0x4d4d002a)
  const ifd = tiff + buf.readUInt32BE(tiff + 4), n = buf.readUInt16BE(ifd)
  assert(ifd + 6 + n * 12 <= end)
  const fields = new Map()
  for (let i = 0; i < n; ++i) {
    const at = ifd + 2 + i * 12
    fields.set(buf.readUInt16BE(at), buf.subarray(at, at + 12))
  }
  return { tiff, end, fields }
}

export function cleanGPS(file, original) {
  if (!known.has(file)) return original
  assert.equal(digest(original), known.get(file), 'Review updated photo before release: ' + file)
  const { tiff, end, fields } = inspect(original)
  assert(fields.has(0x8825), '缺少预期 GPS 字段 ' + file)
  // 仅保留方向及分辨率单位这两个单值 SHORT，原图没有方向时也不新增。
  const keep = [0x0112, 0x0128].map(key => fields.get(key)).filter(Boolean)
  const result = Buffer.from(original)
  result.fill(0, tiff, end)
  result.write('4d4d002a00000008', tiff, 'hex')
  result.writeUInt16BE(keep.length, tiff + 8)
  keep.forEach((field, i) => {
    assert(field.readUInt16BE(2) === 3 && field.readUInt32BE(4) === 1)
    field.copy(result, tiff + 10 + i * 12, 0, 10)
  })
  const after = inspect(result)
  assert(!after.fields.has(0x8825))
  assert.equal(after.fields.get(0x0112)?.readUInt16BE(8), fields.get(0x0112)?.readUInt16BE(8))
  assert(result.subarray(0, tiff).equals(original.subarray(0, tiff)))
  assert(result.subarray(end).equals(original.subarray(end)))
  return result
}

const root = fileURLToPath(new URL('../', import.meta.url))
const files = new Set(JSON.parse(readFileSync(join(root, 'public-release-manifest.json'), 'utf8')))
for (const file of gpsPaths) {
  if (!files.has(file)) continue
  const target = join(root, '_site', file)
  writeFileSync(target, cleanGPS(file, readFileSync(target)))
}
