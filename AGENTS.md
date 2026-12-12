# AGENTS.md — pi-rust-helper 개발 가이드

글로벌 지침이나 루트 `AGENTS.md`보다 이 문서가 우선합니다(현재 세션의 사용자 직접 지시는 최우선). 패키지 매니저는 `npm`을 사용합니다.

## 적용 범위

`pi-rust-helper`는 `pi-helper-core` 기반의 Rust(`cargo`) 개발 도구 pi 확장입니다. `rustc`/`cargo`가 설치되지 않은 환경에서도 확장 로드 시 예외를 던지지 않고 구조화된 오류를 반환해야 합니다.

## 구조

- `extensions/` — 도구 등록 진입점 및 도구 정의
- `src/core/` — `pi-helper-core` shim(`result.ts`, `runner.ts` 등)
- `src/rust/` — `cargo metadata` 모델, 테스트 실행·선별, `cargo check`/clippy 진단, TDD·완료 게이트 어댑터
- `skills/` — Rust 개발 스킬
- `docs/tools.md` — 자동 생성되는 도구 파라미터/스키마 문서

## 구현 규칙

1. **코어 재구현 금지**: 응답 envelope, 범위 제한 실행기, TDD/완료 증거 게이트는 `pi-helper-core`를 그대로 사용하고, 어댑터 시그널·라벨만 주입하세요.
2. **읽기 전용 검사 무변경**: `cargo metadata`는 lockfile이 있으면 `--locked`, 없으면 `--no-deps`로 호출해 `Cargo.lock`을 조용히 갱신하지 마세요.
3. **rustup 실행 대신 디렉터리 검사**: 선언된 채널 확인은 `~/.rustup/toolchains` 검사로 수행해 읽기 전용 명령이 툴체인 다운로드를 유발하지 않게 하세요.
4. **안전한 실행 및 미리보기**: 사용자 입력을 셸 문자열에 보간하지 말고 인자 배열로 넘기세요. `rust_build` 등 상태를 바꾸는 작업은 미리보기(`ok: false`)가 기본이며 `execute: true` 옵트인과 확인이 필요합니다.
5. **테스트 범위 투명성**: zero-test 실행, `default-members` 한정 실행, doctest 누락을 성공으로 위장하지 말고 명시적으로 진단하세요.

## 검증 및 문서

```bash
npm install
npm run check      # test + typecheck + format:check + docs:check + pack-check
npm run docs       # 도구 설명·스키마·반환 형태 변경 시 docs/tools.md 재생성
npm run test:e2e   # 임시 워크스페이스 대상 E2E 검증
```

- 도구 메타데이터·설명·스키마를 바꾸면 반드시 `npm run docs`를 실행하세요(`docs:check`가 `npm run check`에 포함됨).
- `rustc`/`cargo` 미설치 환경에서는 해당 테스트를 명시적으로 skip해야 하며, 조용히 통과시켜서는 안 됩니다.
- 커밋 전 `npm run check`를 통과해야 합니다. 커밋 메시지는 영어 Conventional Commits 접두사(`feat:`, `fix:`, `test:`, `docs:`, `chore:`) + 한국어 설명을 사용합니다.
