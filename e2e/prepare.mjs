// Packs the built packages, installs them into copies of the fixture apps in a
// folder outside this workspace, and builds the apps.
//
// Workspace symlinks hide packaging bugs (missing files, CSS that never loads,
// two copies of the store), so these apps install tarballs, as a real site does.
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { appsDir, workDir } from './paths.mjs'

const run = promisify(execFile)
const here = dirname(fileURLToPath(import.meta.url))
const packages = ['core', 'vue', 'nuxt']
const apps = {
  nuxt: { build: ['nuxt', 'build'] },
  // The oldest Nuxt that packages/nuxt says it supports. The same app, on other versions.
  nuxt3: { fixture: 'nuxt', build: ['nuxt', 'build'], versions: { nuxt: '3.13.0', 'vue-router': '4.6.5' } },
  astro: { build: ['astro', 'build'] },
}

async function sh(cmd, args, cwd) {
  try {
    return (await run(cmd, args, { cwd, maxBuffer: 64 * 1024 * 1024, env: { ...process.env, NUXT_TELEMETRY_DISABLED: '1', ASTRO_TELEMETRY_DISABLED: '1' } })).stdout
  } catch (error) {
    console.error(`\n${cmd} ${args.join(' ')} failed in ${cwd}\n${error.stdout ?? ''}\n${error.stderr ?? ''}`)
    process.exit(1)
  }
}

async function pack(name) {
  const out = join(workDir, 'tarballs', name)
  rmSync(out, { recursive: true, force: true })
  mkdirSync(out, { recursive: true })
  const stdout = await sh('pnpm', ['pack', '--pack-destination', out], join(here, '..', 'packages', name))
  const file = join(out, basename(stdout.trim().split('\n').pop()))
  // The content hash in the name makes pnpm notice a rebuilt tarball.
  const hash = createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10)
  const hashed = join(out, `${name}-${hash}.tgz`)
  renameSync(file, hashed)
  return [`@qookie-consent/${name}`, `file:${hashed}`]
}

async function prepareApp(name, { fixture = name, build, versions = {} }, tarballs) {
  const dir = join(appsDir, name)
  // Keep node_modules between runs; everything else comes from the fixture.
  for (const entry of ['app', 'src', 'public', '.nuxt', '.output', 'dist', '.astro', 'pnpm-lock.yaml']) {
    rmSync(join(dir, entry), { recursive: true, force: true })
  }
  cpSync(join(here, 'fixtures', fixture), dir, { recursive: true })

  const manifestPath = join(dir, 'package.json')
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  for (const dep of Object.keys(manifest.dependencies)) {
    manifest.dependencies[dep] = tarballs[dep] ?? versions[dep] ?? manifest.dependencies[dep]
  }
  manifest.pnpm = { ...manifest.pnpm, overrides: tarballs }
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2))

  await sh('pnpm', ['install', '--ignore-workspace', '--prefer-offline', '--no-frozen-lockfile'], dir)
  await sh('pnpm', ['exec', ...build], dir)
  console.log(`${name}: installed and built in ${dir}`)
}

const tarballs = Object.fromEntries(await Promise.all(packages.map(pack)))
await Promise.all(Object.entries(apps).map(([name, app]) => prepareApp(name, app, tarballs)))
