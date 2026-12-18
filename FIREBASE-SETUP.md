# AM INTERNATIONAL 관리자 연결 안내

관리자 페이지: `admin.html`. Firebase 프로젝트 `aminter-d1ef4`의 웹 SDK 설정을 반영했습니다. Authentication 및 Firestore 보안 설정이 완료된 후 관리자 로그인을 검증합니다.

1. Firebase Console 프로젝트 `aminter-d1ef4` 생성 완료.
2. 웹 SDK 설정은 `firebase-config.js`에 반영 완료. 서비스 계정 비밀키와 관리자 비밀번호는 저장소에 넣지 않습니다.
3. Authentication → Sign-in method → Email/Password 활성화. Users에서 관리자 계정 생성. Authorized domains에 `jyhome1228-cyber.github.io`, `aminternational.co.kr`, `www.aminternational.co.kr` 등록.
4. Cloud Firestore → 데이터베이스 생성(프로덕션 모드). Rules 탭에 저장소 `firestore.rules` 내용을 게시. 다른 프로젝트에 덮어쓰지 않도록 확인합니다.
5. Firestore에서 `admins` 컬렉션 생성. 관리자 Authentication UID를 문서 ID로 입력, `role` 문자열 필드 `admin` 추가. 계정을 제거할 때는 해당 문서도 삭제.
6. 보안 규칙 및 관리자 로그인 검증 후 `firebase-config.js`의 `enablePublicWrites`를 `true`로 변경하고 실환경 테스트: 비로그인 사용자 조회 거부, 일반 인증 사용자 조회 거부, 관리자 로그인/조회/상태 변경/삭제, 문의 제출, 방문 세션 집계. 요청 실패 시 기존 입력을 유지.
7. 운영 전 Firebase App Check(웹 reCAPTCHA Enterprise), 사용량/예산 알림과 개인정보 처리방침 및 보존 기간 안내를 검토. App Check enforcement는 실제 테스트 후 활성화. 공개 생성 규칙만으로 스팸/봇/과도한 요청을 완전히 방지할 수 없으므로 필요하면 서버측 검증 및 속도 제한 추가.

## 통계 기준
한국 시간 기준. 브라우저 탭 세션별 같은 날 같은 페이지 방문은 한 번만 기록. 실제 인원/고유 사용자가 아니라 무작위 세션 ID 기반의 추정치이며 IP/기기 지문/전체 URL/검색어를 저장하지 않습니다. Do Not Track 및 GPC 신호가 있는 경우 집계하지 않습니다. 최근 30일 최대 5000개의 기록을 집계하고, 문의 목록은 최근 500건을 표시합니다. 사용량이 커지면 서버 집계 및 페이지네이션 확장 권장.

## 문의
공개 저장 활성화 전에는 기존 이메일 작성 기능 유지. 활성화 후에는 Firestore 저장 및 접수 결과를 표시. 자동 이메일 알림은 아직 연결하지 않음. 관리자 페이지에서는 새 문의 수신 팝업과 상태 관리/삭제 기능을 제공합니다. 
