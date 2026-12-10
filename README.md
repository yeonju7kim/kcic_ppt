# KCIC 말씀 슬라이드

설교 원고에서 성경구절을 찾아 한글·영문 본문이 들어간 PowerPoint를 만드는 브라우저 앱입니다. 기존 `sermon-ppt-automation` 데스크톱 앱의 작업 흐름을 웹에 맞게 다시 만들었습니다.

## 주요 기능

- 원고 없이 성경구절을 직접 추가해 PPT 생성
- 영어/한국어 UI 전환 (첫 방문 시 영어 기본, 선택 언어 기억)
- DOCX, PDF, TXT 원고에서 성경구절 자동 추출
- 한글/영문 책 이름과 약어, `요 3:16`, `시 23편 1-3절` 표기 지원
- 구절 블록 드래그 정렬, 선택 위치 삽입, 복사·붙여넣기·복제
- 블록별 영문/한글 역본 선택
- 제목 슬라이드 선택 생성
- 구절에서 강조할 문구를 영문·한글 따로 볼드 처리
- 기존 KCIC 16:9 템플릿 디자인으로 `.pptx` 다운로드
- 원고를 서버로 전송하지 않고 브라우저 안에서만 처리
- DOCX, 텍스트형 PDF, TXT 악보에서 코드 라인을 제거하고 Verse·Chorus 그룹을 편집해 TXT로 저장
- 가사 그룹 시퀀스 정렬과 `[Verse]` 태그 표시/숨김

> PDF가 스캔 이미지로만 되어 있으면 텍스트를 추출할 수 없습니다. 이 경우 구절을 직접 추가하면 됩니다.

## 로컬 실행

Node.js 24 이상을 권장합니다.

```bash
npm install
npm run dev
```

테스트와 프로덕션 빌드:

```bash
npm test
npm run build
```

## 사용 방법

1. 원고가 있다면 DOCX/PDF/TXT 파일을 놓습니다. 원고가 없어도 괜찮습니다.
2. `요 3:16-17, 롬 8:28`처럼 입력해 구절을 추가합니다.
3. 블록의 손잡이를 끌어 순서를 바꾸고, 필요하면 각 블록의 역본을 변경합니다.
4. 강조할 문구가 있으면 블록의 **영문 볼드 / 한글 볼드** 칸에 적습니다. 여러 개는 `/`로 구분합니다.
5. 제목과 파일 이름을 정한 뒤 **PPT 다운로드**를 누릅니다.

블록을 선택한 상태에서는 `Ctrl/Cmd+C`, `Ctrl/Cmd+V`, `Ctrl/Cmd+D` 단축키도 사용할 수 있습니다.

## JSON 파일로 PPT 만들기

웹 화면 없이 구절·볼드·제목을 적은 JSON으로 같은 PPT를 만들 수 있습니다.

```bash
npm run sermon -- sermons/261211.json
```

```json
{
  "fileName": "2026-12-11 FPN Daniel 3_16-18",
  "titleEn": "Before the Furnace",
  "titleKo": "풀무불 앞에서",
  "mainPassage": "Daniel 3:16-18",
  "english": "NIV",
  "korean": "GAE",
  "blocks": [
    { "ref": "Daniel 3:16-18" },
    { "ref": "Daniel 3:18", "boldEn": "But even if he does not", "boldKo": "그렇게 하지 아니하실지라도" }
  ]
}
```

## 악보에서 가사 TXT 만들기

상단의 **Lyrics TXT** 링크 또는 `#/lyrics`에서 DOCX·PDF·TXT 악보를 가져올 수 있습니다.

- 빈 줄 없이 이어지는 `곡 제목 (Key: G)`, `곡 제목 (E)`도 곡별로 분리합니다.
- `C(2x)`, `C2x`, `Bx3`, `Option 1: I-V1-C-V2-C-C(ending)` 같은 순서 표기와 반복을 지원합니다.
- `[Extra]`, `[Coda]`, `[Last Bridge]`, `[Verse 3, starts quiet]`, `[Chorus, Loud/Full]x2`도 가사 그룹으로 읽습니다.
- 코드 진행, 연주 지시와 참고 메모를 제거하고, 실제 가사 안의 반복되는 줄은 보존합니다.
- 같은 그룹에서 가사가 달라지는 부분은 `alt` 그룹으로 나누고 원래 위치에 배치합니다.
- 순서표에만 있고 가사를 찾을 수 없는 구간은 편집 화면에 표시합니다. 필요한 가사와 출력 순서를 확인한 뒤 TXT로 저장하세요.
- TXT 미리보기에서 **시퀀스 + 파트별 1회**를 선택하면, 곡마다 `Sequence: Verse1 - Chorus - Verse2 - Chorus`를 먼저 쓰고 순서에 사용한 각 파트의 가사를 `[Verse1]` 같은 이름과 함께 한 번씩 출력합니다. OBS 입력에 쓸 수 있도록 복사와 TXT 저장에도 같은 형식을 적용합니다.

## 기술 구성

- React + Vite
- JSZip + 브라우저 XML 파서 (DOCX 텍스트 추출)
- PDF.js (PDF 텍스트 추출)
- dnd-kit (드래그 정렬)
- PptxGenJS (브라우저에서 PowerPoint 생성)
- United Bibles의 장별 JSON을 런타임에 조회하며 성경 본문은 저장소에 포함하지 않습니다.

`main` 브랜치에 푸시하면 GitHub Actions가 테스트와 빌드를 실행한 후 GitHub Pages에 배포합니다.
