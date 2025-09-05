# HongTong backend

![Statements](https://img.shields.io/badge/statements-88.8%25-yellow.svg?style=flat)![Branches](https://img.shields.io/badge/branches-71.28%25-red.svg?style=flat)![Functions](https://img.shields.io/badge/functions-78.17%25-red.svg?style=flat)![Lines](https://img.shields.io/badge/lines-88.67%25-yellow.svg?style=flat)
_NOTICE: 테스트 실행 시 깃허브 액션에 secrets 로 `AWS_CONFIG_KEY` 세팅 필요합니다._

_NOTICE: env 는 환경별로`.local.env`, `.test.env`, `.development.env`, `.production.env` 세팅 필요합니다._

리모 레파지토리 생성시 해당 보일러 플레이트 코드 다운받으셔서 해당 보일러 플레이트 코드 디렉토리를 루트 디렉토리로 레파지토리 생성해주시면 됩니다.

## List

- `.github` Github 기본적인 설정 정의 디렉토리입니다. 풀리퀘스트시 소스브랜치를 닫는 액션 및 린트&테스트 실행 액션이 정의되어있습니다.
    - `ISSUE_TEMPLATE` 이슈 생성시 사용하는 이슈 템플릿 디렉토리입니다. bug report, docs plan, work plan 등이 있습니다.
- `workflows` Github actions 의 workflow 정의 파일입니다. 기본적으로 풀리퀘스트시 소스 디렉토리 삭제, Lint&Test 실행 작업이 정의 되어있습니다.
- `delete-merged-branch-config.yml` 풀리퀘스트시 제거되는 브랜치 규칙이 정의된 파일로 기본적으로 삭제되면 안되는 브랜치에 대해서 정의 되어있습니다.
- `README` 프로젝트 위키 및 문서정리용 디렉토리로 MD 문서와 관련 에셋을 추가하는 디렉토리입니다.
- `README.md` 프로젝트 설명과 위키 정리해놓은 README 내부 문서링크 정리된 문서 파일입니다.
- `.gitignore` 회사에서 사용하는 기본적인 프로젝트들에서 공통적으로 git ignore 해야할 내용 설정 파일입니다. 상황에 맞게 수정 혹은 생성하여 사용합니다.

## DOCUMENT ORDER

문서의 정리는 현재 보고 있는 README.md 에 아래와 같은 형태로 작성합니다.

- [INTERNAL-문서1](./README/FIRST-README.md#first-readme): 내부 문서는 앞에 `INTERNAL-`붙이고 외부 문서는 아래 처럼 그냥 링크 나타낼 수 있는 이름을 작성합니다.
- [Google](https://google.com): 외부 링크입니다. 구글 사이트로 연결됩니다.

## NAMING RULE

파일과 폴더 네이밍 규칙은 아래와 같습니다.

- folder: 마지막 단어 복수단위 (example: users, user-profiles)
- file: entity 단어 단수형태 뒤 온점(.)을 붙이고 사용용도에 맞는 이름으로 생성 (example: user.default-select, user-profile.default-select)

### Notice

프로젝트에서 몇 가지 주의해야하는 내용이 있는데 해당 내용은 아래를 참고한다.
> 프로젝트의 DB 데이터중에 초기화(초기 템플릿성격 데이터)를 관리자페이지 등에서 넣는 경우도 있겠지만 변경에 민감해야하는 데이터는 담당 개발자가 관리할 수 있도록 해야한다.
>
> 프로젝트에서 orm 을 TypeORM 을 이용중이며 해당 ORM 은 migration 기능을 제공하며
> 이를 통해서 해당 기능 구현이 가능하다.(서버 시작시 체크해서 넣고 하는건 좋은 방법이 아니다.)
> 해서 개별 TypeORM 마이그레이션 기능을 이용한 구현을 위한 커스텀 세팅들이 추가 되었으며 각각 스크립트와 설정은 다음과 같은 규칙을 가진다.
> [TypeORM Migration reference](https://orkhan.gitbook.io/typeorm/docs/migrations#generating-migrations)
> ## DataSource 규칙
> - 각각 초기화할 마이그레이션 DataSource 는 `root/src/database/database-migration-{RESOURCE NAME}.datasource.ts` 파일에 작성한다.
> - 위 DataSource 객체의 환경에는 migrations(실행할 스크립트 경로)와 migrationTableName 을 명시적으로 세팅한다.(Default 인 migrations 네이밍은 사용하지 않도록
    한다.)
> - migrations 에 들어갈 경로는 root/src/handler/리소스이름/migrations/*리소스이름.migration.ts 로 한다.
> ## 마이그레이션 스크립트 작성 규칙
> 마이그레이션 스크립트는 package.json 에 작성하며 패키지 매니저는 yarn 을 사용할 거로 가정하고 작성한다.
> - 각각 DataSource 생성시 환경 변수 주입을 위해 `cross-env {local, test, development, production}` 하는 스크립트는 `env:환경이름` 으로 작성한다.
> - DataSource 생성 스크립트는 리소스이름:typeorm 네이밍으로 작성하고
    내용은 `typeorm-ts-node-commonjs --dataSource src/database/database-migration-리소스이름.datasource.ts` 으로 작성한다.
> - 마이그레이션 스크립트 생성 스크립트는 `리소스이름:create환경이름` 으로 작성한다.
    내용은 `yarn env:local typeorm migration:create ./src/handler/리소스이름/migrations/리소스이름.migration` 형태로 작성한다.
> - 마이그레이션 스크립트 실행(템플릿 데이터 저장(up 함수))은 `리소스이름:save환경이름` 으로 작성하고 내용은 다음과
    같다.  `yarn 위에서정의한환경주입스크립트 yarn 위에서정의한데이터소스생성스크립트 migration:run`
> - 마이그레이션 스크립트 실행(템플릿 데이터 삭제(down 함수))은 `리소스이름:revert환경이름` 으로 작성하고 내용은 다음과
    같다. `yarn env:local yarn subscribe:typeorm migration:revert`
> ### 직책 & 직종 미리준비된 xlsx 에 대해서 json 파일 생성
> 직책 직종 데이터의 경우 관리되고 있는 프로젝트의 job-title-template-vX.xlsx 에 대해서 jobPositionAndOccupationTemplate.json 파일을 생성하고 배포시 루트에
> 포함하도록 한다.
> 코드상에서도 루트에 해당 파일이 있다고 가정하고 작업한다.
> 해당 파일 생성 코드는 `job-title-parsing-from-xlsx.spec.ts` 이며 테스트 실행시 같이 실행된다.
> ### 팀은 Migration 코드에서 Default Team 을 생성.
> 팀은 Migration 코드에서 변수로 담긴 데이터 관리하도록 한다.`
> ### 위험성 평가에서 사용하는 대분류,소분류,위험요인,개선대책 생성
> 미리정의된 대분류, 소분류, 위험요인, 개선대책은 각각 아래 엔티티로 정의 되어있다.
> - 대분류 : RiskMetaMajorCategory
> - 소분류 : RiskMetaSubCategory
> - 위험요인: RiskMetaRiskFactorCategory
> - 개선대책: RiskMetaCounterMeasureCategory
    > 각 엔티티에 미리준비된 xlsx 파일로 마이그레이션은 risk-categories/migrations 코드로 작성한다.
>
> 그리고 xlsx 파일은 파일 extension 앞에 v-x 로(x에는 1,2,3,...) 추가하도록한다.
> 파일 추가하면 constants 에 해당 파일 이름 상수로 선언하고 마이그레이션 코드 생성해서 처리하는 곳에 해당 상수로 처리하도록 한다.

> ### MongoDB 덤프&덤프데이터 삽입
> MongoDB 관련해서도 유틸리티 스크립트가 package.json 에 정의 되어있다.
> 이 유틸리티 스크립트 실행시에도 주의 할 점이 있다. 환경변수에 따라 처리 되므로
> 스크립트 실행전에 항상 local, test 환경변수를 확인하고 실행하도록 한다.
> 스크립트는 다음과 같다.
> 
> ```yarn dumpMongo:test```
> 
> ```yarn dumpMongo:local```
> 
> 각각 `.test.env` 와 `.local.env` 파일에 정의된 환경 변수에 따라 MongoDB 접속 시도 및 덤프 작업 진행한다.
> 그리고 스크립트가 실행되고 나면 루트 디렉토리에 `backup` 디렉토리가 생성되고 그 아래로 컬렉션들 덤프한 json 이 생성된다.
> 이 데이터를 MongoDB 에 삽입하는 스크립트는 각각 아래와 같다.
>
> ```yarn restoreMongo:test```
>
> ```yarn restoreMongo:local```

이외에도 몇 가지 JSON 파일로 메타데이터 만드는데 해당 내용은 아래와 같다.

> ## 작업계획서 가이드 데이터
> `root/src/handler/documents/templates` 아래의 xlsx 를 parse.spec 파일로 테스트 실행하여 루트에 `work-plan-guide.json` 파일을 생성한다.
> 평시에는 테스트 돌아가지 않도록 skip 해놓고 데이터가 업데이트 되었거나 json 파일 유실시에만 실행하도록 한다.
> 실행은 다음 스크립트로 실행한다.
> `jest src/handler/documents/templates/work-plan-guide-년-월-일-parse.spec`
> 년 월 일은 해당 xlsx 업데이트의 경우에는 파일 이름 수정하고 해당 년 월 일로 하도록 한다.

### DB 및 인프라 관련 주의점.

일부 API 에서는 템플릿 데이터를 이용해서 대량의 삽입이 일어나는 API 들이 존재한다. 이 떄 한트랜잭션 처리에 수분이 걸리는 경우도
존재하므로 DB 기본 옵션(락대기시간)을 아래와 같이 조금 수정해준다.

```
set innodb_lock_wait_timeout=300;
show variables like 'innodb_lock_wait_timeout';
```

그리고 로드밸런서와 nginx 도 커넥션 관련 타임아웃 설정을 늘려주도록 한다.


### ERD 및 ERD 생성.

`TypeORM` 과 함께 사용 가능한 [erdia](https://github.com/imjuni/erdia) 를 이용해서 ERD 생성을 하도록 스크립트를 추가 해 놨다.

먼저 cli 이용해서 사용하는건 typescript 기준으로 [erdia init](#erdia-init) 과 [erdia init](#erd-build) 를 사용하여 실행 할 수 있다.

##### erdia init
```
TS_NODE_PROJECT=tsconfig.json yarn ts-node -r tsconfig-paths/register node_modules/erdia/dist/cjs/cli.cjs init
```

##### ERD build
```
TS_NODE_PROJECT=tsconfig.json yarn ts-node -r tsconfig-paths/register node_modules/erdia/dist/cjs/cli.cjs build -d [your dataSource path] -o erdiagram
```

실제로 사용하기 위해 작성해놓은 코드는 프로젝트 루트의 `generate-erdia.ts` 이다.

해당 코드를 실행하는 스크립트는 `package.json` 의 script 섹션에 다음과 같이 정의되어 있다.
```
"drawErd:dev": "cross-env NODE_ENV=development ts-node generate-erdia.ts"
"drawErd:local": "cross-env NODE_ENV=local ts-node generate-erdia.ts"
"drawErd:prod": "cross-env NODE_ENV=production ts-node generate-erdia.ts"
```

실행은 `yarn drawErd:local` 과 같이 실행하면 다음과 같은 구조로 파일이 생성된다.
```
-client
--erd
---html
----hong-tong-api.svg
----index.html
----mermaid.html
---md
----hong-tong-api.md
```

`html` 안의 파일들은 erd 를 html 과 벡터 이미지로 만든 것 그리고 md 는 mermaid 이용해서 markdown 으로 출력된 erd 이다.

주의 할 점은 View Table 과 같은 경우 정확히 파싱 못하는 경우 가 있으므로 주의 하도록 한다.