import { mkdirSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const dir = process.env.QOOKIE_E2E_DIR ?? join(tmpdir(), 'qookie-e2e')
mkdirSync(dir, { recursive: true })

export const workDir = realpathSync(dir)
export const appsDir = join(workDir, 'apps')
