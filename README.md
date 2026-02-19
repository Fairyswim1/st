# 정수론 과목세특 시스템

정수론 수업에 대한 학생 피드백을 수집하고, AI를 활용하여 자동으로 과목세부능력특기사항(세특)을 생성하는 웹 애플리케이션입니다.

## 주요 기능

✨ **학생 설문 시스템**
- 학번, 이름 입력
- 4개의 과목세특 관련 질문
- 2개의 증명 순서 맞추기 프로그램 설문
- 자동 저장 (초안 기능)
- 실시간 진행률 표시

📊 **구글 시트 자동 저장**
- 모든 응답이 실시간으로 구글 시트에 저장
- 체계적인 데이터 관리
- 별도의 세특 생성 시트

🤖 **AI 세특 자동 생성**
- Google Gemini API 활용
- 학생 응답 기반 맞춤형 세특 생성
- 개별 생성 및 일괄 생성 지원

🎨 **관리자 대시보드**
- 전체 응답 현황 통계
- 학번/이름 검색 기능
- 세특 생성 상태 필터링
- 응답 상세 보기
- 세특 복사 기능

## 시작하기

### 1. 파일 구조

```
st/
├── index.html              # 메인 페이지
├── student-form.html       # 학생 설문 페이지
├── admin-dashboard.html    # 관리자 대시보드
├── styles.css              # 디자인 시스템
├── config.js               # 설정 파일
├── student-form.js         # 설문 폼 로직
├── admin.js                # 관리자 대시보드 로직
├── setech-generator.js     # AI 세특 생성기
├── google-apps-script.gs   # 구글 앱스 스크립트
└── README.md               # 이 파일
```

### 2. Google Apps Script 설정

#### 2.1 구글 시트 생성
1. [Google Sheets](https://sheets.google.com)에서 새 스프레드시트 생성
2. 원하는 이름으로 저장 (예: "정수론 과목세특 데이터")

#### 2.2 Apps Script 설정
1. 구글 시트에서 **확장 프로그램 > Apps Script** 클릭
2. 기존 코드를 모두 삭제
3. `google-apps-script.gs` 파일의 내용을 복사하여 붙여넣기
4. 프로젝트 이름 설정 (예: "정수론 세특 시스템")
5. **저장** 클릭

#### 2.3 웹 앱으로 배포
1. Apps Script 편집기에서 **배포 > 새 배포** 클릭
2. 유형 선택: **웹 앱**
3. 설정:
   - **실행 계정**: 나
   - **액세스 권한**: 모든 사용자
4. **배포** 클릭
5. **웹 앱 URL** 복사 (예: `https://script.google.com/macros/s/...`)

#### 2.4 권한 승인
1. 처음 배포 시 권한 승인 필요
2. **권한 검토** 클릭
3. Google 계정 선택
4. **고급** > **[프로젝트 이름](안전하지 않은 페이지)로 이동** 클릭
5. **허용** 클릭

### 3. Gemini API 키 발급

1. [Google AI Studio](https://makersuite.google.com/app/apikey) 접속
2. **API 키 만들기** 클릭
3. 생성된 API 키 복사

### 4. 설정 파일 수정

`config.js` 파일을 열고 다음 값을 수정하세요:

```javascript
const CONFIG = {
  // 2.3에서 복사한 웹 앱 URL
  GOOGLE_SCRIPT_URL: 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec',
  
  // 3에서 복사한 Gemini API 키
  GEMINI_API_KEY: 'YOUR_GEMINI_API_KEY_HERE',
  
  // 나머지 설정은 그대로 유지
  ...
};
```

### 5. 웹 서버 실행

로컬에서 테스트하려면 웹 서버가 필요합니다.

#### 방법 1: Python 사용
```bash
# Python 3
python -m http.server 8000

# 브라우저에서 http://localhost:8000 접속
```

#### 방법 2: Node.js 사용
```bash
# npx를 사용하여 간단한 서버 실행
npx serve

# 또는 http-server 사용
npx http-server
```

#### 방법 3: VS Code Live Server
1. VS Code에서 프로젝트 폴더 열기
2. Live Server 확장 프로그램 설치
3. `index.html` 우클릭 > **Open with Live Server**

## 사용 방법

### 학생용

1. 메인 페이지에서 **학생 설문 작성** 클릭
2. 학번과 이름 입력
3. 4개의 과목세특 질문에 답변
4. 2개의 설문 질문에 답변
5. **제출하기** 클릭

**참고**: 작성 중인 내용은 자동으로 저장되어, 나중에 다시 작성할 수 있습니다.

### 교사용 (관리자)

1. 메인 페이지에서 **관리자 대시보드** 클릭
2. 학생 응답 목록 확인
3. 특정 학생의 **상세보기** 클릭하여 응답 확인
4. **세특 생성** 클릭하여 AI 세특 생성
5. 생성된 세특 확인 및 복사
6. 또는 **전체 세특 생성**으로 일괄 생성

## 데이터 구조

### 학생 응답 시트
구글 시트의 "학생 응답" 시트에 다음 정보가 저장됩니다:

| 열 | 설명 |
|---|---|
| 제출 시간 | 응답 제출 시간 |
| 학번 | 학생 학번 |
| 이름 | 학생 이름 |
| 질문1 | 기억에 남는 수업과 배운 점 |
| 질문2 | 자기 평가 |
| 질문3 | 친구의 도움 |
| 질문4 | 느낀점과 성장 |
| 설문1 | 프로그램 도움 정도 (1-5) |
| 설문1 레이블 | 척도 레이블 |
| 설문2 | 프로그램 소감 |
| 세특 생성 여부 | 미생성/생성완료 |

### 세특 생성 시트
"세특 생성" 시트에 생성된 세특이 저장됩니다:

| 열 | 설명 |
|---|---|
| 학번 | 학생 학번 |
| 이름 | 학생 이름 |
| 생성 시간 | 세특 생성 시간 |
| 과목세부능력특기사항 | AI가 생성한 세특 |

## 문제 해결

### 설문이 제출되지 않아요
1. `config.js`에서 `GOOGLE_SCRIPT_URL`이 올바르게 설정되었는지 확인
2. Google Apps Script가 올바르게 배포되었는지 확인
3. 브라우저 콘솔(F12)에서 오류 메시지 확인

### 세특이 생성되지 않아요
1. `config.js`에서 `GEMINI_API_KEY`가 올바르게 설정되었는지 확인
2. Gemini API 키가 유효한지 확인
3. 인터넷 연결 상태 확인
4. API 할당량 초과 여부 확인

### 데이터가 구글 시트에 저장되지 않아요
1. Google Apps Script 권한이 올바르게 승인되었는지 확인
2. Apps Script 편집기에서 **실행 로그** 확인
3. 스크립트 코드가 올바르게 붙여넣기 되었는지 확인

### 로컬에서 파일을 열면 작동하지 않아요
- 보안상의 이유로 `file://` 프로토콜에서는 일부 기능이 작동하지 않습니다
- 반드시 웹 서버를 통해 접속해야 합니다 (위의 "웹 서버 실행" 참조)

## 기술 스택

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Design**: Custom CSS with glassmorphism and gradients
- **Fonts**: Google Fonts (Inter)
- **Backend**: Google Apps Script
- **Database**: Google Sheets
- **AI**: Google Gemini API

## 보안 고려사항

⚠️ **중요**: 
- `config.js` 파일에는 API 키가 포함되어 있습니다
- 이 파일을 공개 저장소에 업로드하지 마세요
- 실제 배포 시에는 환경 변수를 사용하는 것을 권장합니다

## 라이선스

이 프로젝트는 교육 목적으로 제작되었습니다.

## 지원

문제가 발생하거나 질문이 있으시면 개발자에게 문의하세요.

---

Made with ❤️ for Number Theory Students
