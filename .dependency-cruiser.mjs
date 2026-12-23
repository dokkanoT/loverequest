// CLAUDE.mdの「層のルール」を機械で確かめる。ルールを変えるときは、両方を直す。

const testFiles = '[.]test[.]tsx?$'
const appTypeFile = '^src/server/app[.]ts$'
const authFile = '^src/server/auth[.]ts$'
const environmentFile = '^src/environment[.]ts$'

// 層ごとに「importしてよい場所」だけを並べ、書いていない場所は全部止める。
// 止める場所を並べる形だと、新しい層を足したときに漏れるため。
function allowOnly(layer, allowedPaths) {
  return {
    name: `${layer.replaceAll('/', '-')}-layer`,
    comment: `src/${layer} からimportしてよいのは、自分の層と ${allowedPaths.join(', ') || 'npmのパッケージ'} だけ`,
    severity: 'error',
    // テストは、つないだ全体を上の層から呼ぶことがある。
    from: { path: `^src/${layer}/`, pathNot: testFiles },
    to: {
      path: '^src/',
      pathNot: [`^src/${layer}/`, ...allowedPaths],
    },
  }
}

/** @type {import('dependency-cruiser').IConfiguration} */
export default {
  forbidden: [
    allowOnly('app', [
      '^src/features/',
      '^src/shared/',
      '^src/domain/',
      appTypeFile,
    ]),
    allowOnly('features', [
      '^src/offline/',
      '^src/shared/',
      '^src/domain/',
      appTypeFile,
    ]),
    allowOnly('offline', ['^src/shared/', '^src/domain/', appTypeFile]),
    allowOnly('shared', ['^src/domain/', appTypeFile]),
    allowOnly('server/routes', [
      authFile,
      '^src/server/middleware/',
      '^src/server/services/',
      '^src/domain/',
    ]),
    allowOnly('server/middleware', [
      authFile,
      '^src/server/services/',
      '^src/domain/',
    ]),
    allowOnly('server/services', ['^src/server/repositories/', '^src/domain/']),
    allowOnly('server/repositories', ['^src/db/', '^src/domain/']),
    allowOnly('db', ['^src/domain/', environmentFile]),
    allowOnly('domain', []),
    {
      name: 'server-app-only-connects-routes',
      comment: 'src/server/app.ts はルートをつなぐだけ',
      severity: 'error',
      from: { path: appTypeFile },
      to: {
        path: '^src/',
        pathNot: ['^src/server/routes/', '^src/server/middleware/'],
      },
    },
    {
      name: 'server-auth-only-connects-database',
      comment: 'src/server/auth.ts はBetter AuthをDBにつなぐだけ',
      severity: 'error',
      from: { path: authFile },
      to: { path: '^src/', pathNot: ['^src/db/', environmentFile] },
    },
    {
      name: 'server-app-is-type-only',
      comment:
        '画面側がサーバーから受け取ってよいのは型だけ。Honoにつなぐ src/app/api は例外',
      severity: 'error',
      from: {
        path: '^src/(app|features|offline|shared)/',
        pathNot: ['^src/app/api/', testFiles],
      },
      to: { path: appTypeFile, dependencyTypesNot: ['type-only'] },
    },
    {
      name: 'no-circular',
      comment: '互いにimportし合うと、読む順番が決まらない',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    // 型だけのimportも、層の飛び越しとして数える。
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
  },
}
