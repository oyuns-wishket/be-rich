# 테스트 가이드

## 테스트 전략

### 핵심 원칙

- **동작**을 테스트한다. 구현 세부사항이 아니라 입력 -> 출력을 검증
- 테스트는 리팩토링 후에도 깨지지 않아야 한다
- 순수 비즈니스 로직 함수를 **단위 테스트**. 가장 가치 높은 테스트 대상
- API 라우트, 외부 API 연동 등 시스템 경계를 **통합 테스트**
- 사용자 시나리오를 **E2E 테스트**
- 직접 제어하는 코드는 mock하지 않음. 외부 의존성(외부 API, 단위 테스트의 DB)만 mock

---

## Vitest -- 단위 테스트

### 파일 구조

- 테스트 파일: `*.test.ts` 또는 `*.test.tsx`
- 테스트 대상 파일과 **같은 디렉토리에 위치** (코로케이션 원칙)
- `__tests__/` 폴더 사용 금지

```
features/card-transactions/
├── model/
│   ├── transactionUtils.ts
│   └── transactionUtils.test.ts      # 같은 디렉토리
├── ui/
│   ├── TransactionList.tsx
│   └── TransactionList.test.tsx
└── index.ts
```

### 작성 규칙

- `describe`로 테스트 대상 그룹화, `it`으로 개별 케이스 기술
- 테스트명은 **동작 기술**: `it('유효하지 않은 날짜 범위이면 에러를 반환한다')`
- **AAA 패턴**: Arrange(준비) -> Act(실행) -> Assert(검증)
- 테스트 간 상태 공유 금지. 각 테스트는 독립적으로 실행 가능해야 함
- `beforeEach`/`afterEach`로 공통 설정/정리. `beforeAll`은 최소한만

```typescript
describe('calculateMonthlyTotal', () => {
  it('이번 달 거래 금액의 합계를 정확히 계산한다', () => {
    // Arrange
    const transactions = [
      { amount: 10000, date: '2025-05-01' },
      { amount: 20000, date: '2025-05-15' },
    ];

    // Act
    const total = calculateMonthlyTotal(transactions, '2025-05');

    // Assert
    expect(total).toBe(30000);
  });

  it('거래가 없으면 0을 반환한다', () => {
    expect(calculateMonthlyTotal([], '2025-05')).toBe(0);
  });
});
```

### Mock 규칙

- 직접 제어하는 코드는 mock 금지
- 외부 의존성(Codef API 호출, 현재 시각)만 mock 대상
- `vi.mock()`으로 모듈 mock, `vi.fn()`으로 함수 mock
- mock은 테스트 종료 후 `vi.restoreAllMocks()`로 복원
- 과도한 mock은 테스트 가치를 떨어뜨린다. mock 대상 최소화

---

## Playwright -- E2E 테스트

### 파일 구조

- 테스트 파일: `*.spec.ts`
- `e2e/` 또는 `tests/` 디렉토리에 위치

```
e2e/
├── dashboard/
│   ├── overview.spec.ts
│   └── asset-summary.spec.ts
├── card/
│   └── card-transactions.spec.ts
└── bank/
    └── bank-accounts.spec.ts
```

### 선택자 전략 (우선순위)

1. **`data-testid`** 속성 (가장 안정적, 리팩토링에 강함)
2. **접근성 역할** (`getByRole('button', { name: '조회' })`)
3. **텍스트 내용** (`getByText('거래 내역')`)
4. **CSS 선택자** (최후의 수단, 깨지기 쉬움)

### 작성 규칙

- 실제 사용자 시나리오 기반으로 작성
- 네트워크 요청은 실제 서버 사용 (mock 최소화)
- Playwright의 auto-waiting 활용. 하드코딩된 `setTimeout` 금지
- 테스트 데이터는 테스트 전 설정, 테스트 후 정리
- 각 테스트는 독립적. 다른 테스트의 결과에 의존하지 않음

---

## 비즈니스 로직 테스트

### 금융 데이터 계산 테스트

```typescript
describe('금융 계산', () => {
  it('월별 지출 합계를 정확히 계산한다');
  it('카드별 결제 금액을 정확히 집계한다');
  it('잔액이 음수일 때 적절히 표시한다');
  it('외화 금액을 원화로 변환한다');
});
```

### API 응답 파싱 테스트

```typescript
describe('Codef API 응답 변환', () => {
  it('카드 거래 내역을 올바른 형태로 변환한다');
  it('계좌 잔액 응답을 숫자로 파싱한다');
  it('API 에러 응답을 사용자 친화적 메시지로 변환한다');
  it('빈 거래 내역 응답을 처리한다');
});
```

### 엣지 케이스

| 시나리오 | 검증 항목 |
|----------|----------|
| Codef API 타임아웃 | 에러 메시지 표시, 재시도 옵션 |
| 빈 거래 내역 | 적절한 빈 상태 UI 표시 |
| 날짜 범위 초과 조회 | 유효성 검증 에러 반환 |
| 금액 0원 거래 | 정상 표시 |
| 음수 금액 (환불) | 음수 표시, 색상 구분 |

---

## 테스트 데이터

### Factory 패턴

동적 테스트 데이터는 factory 함수로 생성. 기본값 제공 + 오버라이드 가능:

```typescript
function createTestTransaction(
  overrides?: Partial<CardTransaction>
): CardTransaction {
  return {
    id: crypto.randomUUID(),
    cardName: '테스트 카드',
    merchantName: '테스트 가맹점',
    amount: 10000,
    date: '2025-05-01',
    category: '식비',
    ...overrides,
  };
}
```

- `createTestBankAccount()`, `createTestCard()` 등 도메인별 factory 준비
- 관계가 있는 테스트 데이터는 함께 생성하는 헬퍼 제공

---

## 테스트 명령어

```bash
npm run test              # vitest 전체 실행
npm run test -- --watch   # vitest watch 모드
npm run test -- path/file # 특정 파일만 실행
npm run test:e2e          # playwright E2E 실행
npm run test:e2e -- --ui  # playwright UI 모드
```
