// dev-deps-license-and-repo.js
// eslint-disable-next-line @typescript-eslint/no-var-requires
const pkg = require('./package.json');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const path = require('path');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const fs = require('fs');

const devDeps = Object.keys(pkg.devDependencies || {});
const prodDeps = Object.keys(pkg.dependencies || {});
const result = {};
const iterateDependenciesAndSetResultCallBack = (dep) => {
  try {
    // node_modules 내 실제 경로 구하기 (scope 포함 가능)
    const pkgPath = require.resolve(`${dep}/package.json`);
    const depPkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
    const license = depPkg.license || '';
    let repository = '';

    if (typeof depPkg.repository === 'string') {
      repository = depPkg.repository;
    } else if (depPkg.repository && depPkg.repository.url) {
      repository = depPkg.repository.url
        .replace(/^git\+/, '')
        .replace(/\.git$/, '');
    }

    // repository 정보가 없으면 npmjs 링크로 대체
    if (!repository) {
      repository = `https://www.npmjs.com/package/${dep}`;
    }

    result[dep] = {
      license,
      repository,
    };
  } catch (e) {
    console.log(e);
    result[dep] = {
      license: 'Not found License',
      repository: `https://www.npmjs.com/package/${dep}`,
    };
  }
};
devDeps.forEach(iterateDependenciesAndSetResultCallBack);
prodDeps.forEach(iterateDependenciesAndSetResultCallBack);
fs.writeFileSync(
  path.join(process.cwd(), 'LICENSE_REPORT.json'),
  JSON.stringify(result, null, 2),
);
