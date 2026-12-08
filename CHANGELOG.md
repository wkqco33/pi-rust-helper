# Changelog

All notable changes are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project follows
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.2.2] - 2026-12-09

### Changed

- `rust_test`/`rust_check`는 `Cargo.lock`이 존재할 때 기본으로 `--locked`를 전달해 lockfile의 의도치 않은 변경을 방지합니다(`locked: false`로 해제 가능).
- `rust_validation_bundle`이 `cargo clippy --message-format=json`의 프로젝트 `warning` 진단을 파싱해 `warnings`에 포함합니다.
- `rust_check`/`rust_build`에 `extraArgs`를 추가하고 `rust_test_select`의 `checkAllFeatures` 컴파일 동작을 설명에 명시했습니다.

### Fixed

- `diagnoseRustFailure`에 borrow checker(`E0382`, `E0502`, `E0499` 등)와 lifetime(`E0106`, `E0597` 등) 오류 분류를 추가하고 첫 에러의 `rendered` 스니펫을 `evidence`에 포함했습니다.
- `effectiveChannel` 우선순위를 실제 rustup 규칙(`RUSTUP_TOOLCHAIN` > 디렉토리 오버라이드 > `rust-toolchain.toml`)에 맞게 수정했습니다.

## [0.2.1] - 2026-12-05

### Changed

- `pi-helper-core`를 `^0.1.7`로 올리고, 로컬에 복사돼 있던 Git 변경 수집 shim과 `text`/`messageOf`/`readTextIfExists`/버전 읽기 구현을 core에서 가져옵니다.
- `TOOL_VERSION`을 `package.json`에서 읽습니다.

## [0.2.0] - 2026-11-23

### Fixed

- `rust_test` 미리보기는 Cargo를 실행하지 않습니다. 미리보기의 `expectedMembers`에는 명시한 패키지만 표시하고 실제 워크스페이스 구성은 실행 시 확인합니다.
- TDD 체크포인트와 테스트 선별에 staged·unstaged·untracked 파일을 반영하며, Git 조회가 실패하면 검증 근거 부족으로 처리합니다.

## [0.1.2] - 2026-09-21

### Fixed

- A project named through `path` now runs cargo and git in the resolved project root instead of `ctx.cwd`. `cargo metadata` (project inspection and test selection), `cargo test`/`cargo check`/`cargo build` (through the command preview's `cwd`), the validation bundle, and the `git diff` discovery behind `rust_test`/`rust_tdd_checkpoint` previously ran in the session directory, which failed with "could not find `Cargo.toml`" or silently read the wrong tree.

### Added

- `rust_tdd_checkpoint` accepts an optional `path` for git discovery.

## [0.1.1] - 2026-09-21

### Fixed

- Strip ANSI escape sequences from cargo and rustc output before parsing. GitHub
  Actions sets `CARGO_TERM_COLOR=always`, which wrapped the `Running …` and
  `Doc-tests …` headers in colour escapes, so `includedDocTests` was reported as
  false and the false-green contract tests failed on CI while passing locally.

## [0.1.0] - 2026-09-21

### Added

- Initial `pi-rust-helper` extension: ten `rust_*` tools built on the shared
  `pi-helper-core` envelope, adapter, validation, and selection contracts. The
  core is consumed as the published `pi-helper-core@^0.1.1`, so CI installs from
  the registry with no sibling checkout.
- `src/rust/toolchain.ts`: toolchain discovery that reads `~/.rustup` instead of
  invoking rustup. rustup 1.29 auto-installs a toolchain named by
  `rust-toolchain.toml` even for `rustup toolchain list`, so the declared channel
  is compared against the installed directory names before `rustc` is run, and
  `TOOLCHAIN_NOT_INSTALLED` prevents an accidental download.
- `src/rust/metadata.ts`: the workspace model from
  `cargo metadata --format-version 1`. A lockfile is read with `--locked` and a
  missing lockfile with `--no-deps`, so reading the model never rewrites
  `Cargo.lock` and lockfile drift (`LOCKFILE_DRIFT`) is reported, not repaired.
- `src/rust/commands.ts` and `src/rust/risk.ts`: argument-array command builders
  and cargo/rustup risk rules. `cargo test` defaults to `--workspace` because a
  bare run only covers `default-members`.
- `src/rust/output.ts`: a libtest text parser that pairs the `Running …` headers
  on stderr with the result lines on stdout and reads `compiler-artifact` JSON
  records to report `ranTargets` and `testedPackages` authoritatively.
- `src/rust/failure.ts`: structured `compiler-message` diagnosis keyed by error
  code (E0432/E0433/E0463/E0599/E0277/E0061/E0412/…), with registry and toolchain
  frames classified as library locations.
- `src/rust/dependencies.ts`: an opt-in unused-dependency scan (`rust_project_inspect` with `scanUnusedDependencies=true`) with a bounded file/byte budget, ignoring `target/` and optional dependencies, and reporting an incomplete scan instead of a clean one when the budget is hit.
- `rust_test_select` `checkAllFeatures`: compiles the affected crates with `--all-features` and reports `FEATURE_COMPILATION_FAILED` when a change only builds under the default feature set.
- `rust_project_inspect` dependency summary: duplicate versions, registry/git/path source counts, and `DUPLICATE_DEPENDENCY_MAJOR` when majors disagree.
- Tools: `rust_environment`, `rust_project_inspect`, `rust_test`,
  `rust_test_select`, `rust_check`, `rust_failure_diagnose`, `rust_tdd_checkpoint`,
  `rust_build`, `rust_validation_bundle`, `rust_completion_evidence`.
- False-green detections: `ZERO_TESTS_RUN`, `DEFAULT_MEMBERS_ONLY`,
  `SCOPE_INCOMPLETE`, `DOCTESTS_SKIPPED`, `LOCKFILE_DRIFT`, `MSRV_UNSATISFIED`,
  `WORKSPACE_MEMBER_MISSING`, `TOOLCHAIN_NOT_INSTALLED`, `PREVIEW_ONLY`,
  `FEATURE_COMPILATION_FAILED`, `DUPLICATE_DEPENDENCY_MAJOR`, `UNUSED_DEPENDENCY`.
- Regression fixtures and tests that pin the behaviours the plan measured:
  a `default-members` workspace, a zero-test crate, a compile error, an MSRV
  above the installed toolchain, and an unused dependency.
- `npm run docs:check` verifies `docs/tools.md` against the registered tool
  schemas, and `npm run pack-check` verifies the published tarball contents.
