#  Web IDE 기반 실시간 협업 플랫폼 (Hyeonjun Web IDE)

> **컴퓨터소프트웨어공학과 학부 졸업 과제 / 프로젝트 백서** > 본 프로젝트는 웹 브라우저 환경에서 동작하는 반응형 UI 프레임과 가상 파일 시스템, 그리고 실시간 팀 협업을 위한 인덱싱 검색 채팅 모듈이 통합된 풀스택 Web IDE 아키텍처 프로토타입입니다.

---

##  1. 프로젝트 라이브 배포 주소
* **Production 호스팅 링크:** `https://[본인의-Vercel-발급-도메인].vercel.app`
* **소스 코드 레포지토리:** `https://github.com/WhiteBearCode02/boxiting`
> 💡 *Vercel의 Git 통합 웹훅(Webhook) 파이프라인을 구축하여 `main` 브랜치에 커밋이 유입되는 순간 글로벌 CDN 엣지 네트워크로 자동 컴파일 및 무중단 배포(Continuous Deployment)가 단행되도록 설계했습니다.*

---

##  2. 기술 스택 및 아키텍처 (Tech Stack)

### Client Side Core
* **Framework:** React (v18+)
* **Build Toolchain:** Vite (Next-generation frontend tooling)
* **Core Engine:** Monaco Editor (`@monaco-editor/react` - VSCode 동일 코어 엔진)
* **Icons:** Lucide React
* **Styling System:** 표준 인라인 스타일 시스템 (컴파일러 및 외부 CSS 도구 장애 상황에서도 레이아웃 무결성을 유지하는 샌드박스 전략 채택)

### Infrastructure & CI/CD Pipeline
* **Hosting Platform:** Vercel Architecture (Serverless 정적 자산 호스팅 및 글로벌 CDN 최적화)
* **Version Control:** Git / GitHub (단방향 형상 제어 스코프 적용)

---

##  3. 주요 핵심 요구사항 및 구현 기술 (Core Features)

###  [필수] 직관적인 레이아웃 및 반응형 UI 설계
* **공간 분할 알고리즘:** Flexbox 기반 동적 그리드를 채택하여 메인 에디터 영역에 `flex-1` 및 `min-w-0`를 부여했습니다. 이로 인해 브라우저 창 크기가 조절될 때 복잡한 JavaScript 연산 없이 CSS 엔진 단에서 가용 영역을 실시간 계산하여 화면 깨짐을 방지합니다.
* **오버레이 패널 제어:** 소형 디바이스 화면(태블릿/모바일) 대응을 위해 React State(`isSidebarOpen`, `isChatOpen`)와 트랜지션 그래픽을 결합한 슬라이드 인(Slide-in) 오버레이 UX를 구축했습니다.

###  [선택] 계정 인증 시스템 및 조건부 렌더링 (Login.jsx)
* **세션 보호 프로토콜:** 사용자의 세션 인증 상태(`user`)를 최상위 단일 소스 저장소(Single Source of Truth)인 `App.jsx`에서 오케스트레이션합니다. 
* 로그인이 완료되기 전까지는 하위 비즈니스 자산 컴포넌트(`FileTree`, `Chat`, `Editor`)를 메모리에 마운트하지 않는 **조건부 렌더링(Conditional Rendering)**을 통해 자원 낭비를 막고 프론트엔드 보안성을 확보했습니다.

###  [선택] 가상 파일 시스템 및 데이터 영속성 (FileTree.jsx)
* **VFS(Virtual File System) 매핑:** 파일 리스트 구조를 객체 배열 상태 데이터로 정형화하여 사용자가 실시간으로 파일을 추가할 수 있는 동적 런타임 노드를 구현했습니다.
* **영속성(Persistence) 동기화:** 새로고침이나 브라우저 비정상 종료 시 데이터 유실을 방지하기 위해 클라이언트 사이드 샌드박스 스토리지인 `localStorage` API 동기화 알고리즘을 결합했습니다. 타임스탬프(`Date.now()`) 기반 고유 식별자 추출 및 중복 파일명 생성 차단 유효성 검사(Validation)가 내장되어 있습니다.

###  [선택] 실시간 팀 채팅 및 문자열 고속 검색 (Chat.jsx)
* **고속 검색 인덱싱 엔진:** 협업 메시지 데이터 트래픽 증가 상황을 극복하기 위해 `Array.prototype.filter()` 연산과 대소문자를 무시하는 `String.prototype.includes()` 문자열 서칭 알고리즘을 통합했습니다. 본문 내용 또는 발신자 필터링 시 $O(N)$ 복잡도로 수만 건의 메시지를 메모리 릭 없이 실시간 인덱싱합니다.

---

##  4. 핵심 기술 방어 논리 (Technical Deep Dive)

### Q. 프로젝트 초기 빌드 과정에서 발생한 외부 의존성 분석 오류(`import-analysis`, `failed to resolve import`)의 원인과 트러블슈팅 과정은?
**A.** "Vite 개발 서버 환경과 달리 프로덕션 빌드 단계에서는 번들러(Vite 내부의 Rolldown 엔진)가 `package.json` 명세서와 로컬 `node_modules` 간의 의존성 그래프를 엄격하게 정적 분석(Static Analysis)합니다. 트러블슈팅 과정 중 CLI의 현재 작업 디렉토리(CWD) 컨텍스트가 프로젝트 루트 레이어가 아닌 최상위 시스템 경로(`C:\`)로 이탈하여 모듈 참조 무결성이 깨졌음을 인과관계 체인으로 추론해 냈습니다. 즉시 쉘의 작업 스코프를 제한하고 타깃 폴더 내에 `@monaco-editor/react` 종속 관계를 강제 재설치하여 번들러가 트리 셰이킹(Tree Shaking) 명세를 무사히 확보하도록 유도함으로써 빌드 파이프라인을 복구했습니다."

### Q. AWS S3 호스팅 구조 검토 후 Vercel 플랫폼으로 인프라 우회 전략을 세운 기술적 타당성은?
**A.** "AWS S3를 활용한 객체 스토리지 정적 호스팅 아키텍처는 수동으로 압축 자산(`dist`)을 업로드하고 루트 도메인 인덱싱 알고리즘을 맞추기 위해 버킷 정책(Bucket Policy)을 직접 가다듬어야 하는 인프라 공수가 존재합니다. 반면, Vercel 플랫폼은 GitHub Webhook 프로토콜과 다이렉트로 바인딩되어 형상 관리가 정착되는 순간 실시간 통합 및 무중단 배포가 완수되는 **자동화된 CI/CD 파이프라인**을 제공합니다. 금융 신원 인증 절차 등의 진입 장벽을 논리적으로 우회하면서도 애자일(Agile)한 웹 어플리케이션 검증 단계를 만족시키는 최적의 가성비 아키텍처라고 판단하여 피보팅(Pivoting)을 단행했습니다."

---

##  5. 로컬 개발 환경 가동법 (How to Run)

본 프로젝트를 로컬 환경에서 재복구하고 디버깅하기 위한 스크립트 명세입니다.

```bash
# 1. 원격지 레포지토리 클론 및 디렉토리 진입
git clone [https://github.com/WhiteBearCode02/boxiting.git](https://github.com/WhiteBearCode02/boxiting.git)
cd web_ide

# 2. package.json에 명시된 필수 의존성 패키지 복구 설치
npm install

# 3. 로컬 Vite 개발 실행 서버 구동 (HMR 활성화)
npm run dev

# 4. 프로덕션 배포용 정적 최적화 파일 컴파일 (dist 생성)
npm run build