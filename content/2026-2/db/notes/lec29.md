---
title: 동시성 제어
label: lec29
course: db
type: 정리본
order: 29
tags: [직렬 가능성, dependency graph, 2PL, strict 2PL, deadlock, intent lock]
visibility: public
summary: conflict serializable 판별법, 2PL과 strict 2PL이 보장하는 것, deadlock 회피와 탐지, 다중 단위 락
---

## 직렬 가능성

| 용어 | 뜻 |
|---|---|
| serial | 트랜잭션을 하나씩 끼어들기 없이 실행 |
| equivalent | 같은 트랜잭션, 각 트랜잭션 안 순서 같음, 최종 DB 상태 같음 |
| serializable | 어떤 serial schedule과 equivalent |
| **conflict** | **다른 트랜잭션 + 같은 객체 + 적어도 하나는 write** (read끼리는 충돌 아님) |
| **conflict serializable** | 모든 충돌 쌍의 순서가 어떤 serial schedule과 같음 |

serial ⊂ conflict serializable ⊂ view serializable ⊂ serializable. view serializable은 blind write까지 허용해서 더 넓지만 효율적으로 강제하기 어려워서 실제로는 conflict 기준을 쓴다.

## Dependency graph로 판별하기

1. 트랜잭션마다 노드.
2. Ti의 연산이 Tj의 충돌 연산보다 먼저 나오면 **Ti → Tj**.
3. **사이클이 없으면 conflict serializable.** 위상 정렬한 순서가 동등한 직렬 순서다.

```
T1: R(A) W(A)                R(B) W(B)
T2:           R(A) W(A) R(B) W(B)
```

A에서 W1(A) < R2(A) → T1 → T2, B에서 W2(B) < R1(B) → T2 → T1 → 사이클 → **conflict serializable 아님**.

## 2PL

락: 읽기 전 **S**, 쓰기 전 **X**. 같이 가질 수 있는 건 S–S뿐.

| | 2PL | Strict 2PL |
|---|---|---|
| 규칙 | **락을 하나라도 풀면 새 락을 못 얻음** (늘리는 단계 → 줄이는 단계) | 모든 락을 **트랜잭션이 끝날 때 한꺼번에** 해제 |
| conflict serializable 보장 | ✓ | ✓ |
| cascading abort 방지 | ✗ | ✓ |
| deadlock 방지 | ✗ | ✗ |

- 2PL이 직렬 가능성을 보장하는 이유: 락을 다 잡은 시점(**lock point**)의 순서가 그대로 동등한 직렬 순서가 된다. 충돌 간선이 항상 lock point가 빠른 쪽에서 느린 쪽으로만 나서 사이클이 생길 수 없다.
- 2PL에서는 T1이 쓰고 락을 일찍 풀면 T2가 커밋 안 된 값을 읽을 수 있다. T1이 abort하면 T2도 같이 abort해야 한다 (**cascading abort**). Strict 2PL은 끝까지 안 풀어서 이걸 막는다.

예 (A = 1000, B = 2000, T1: A에서 50을 B로 / T2: A, B, A+B 출력)

| 방식 | 출력 |
|---|---|
| 2PL 아님 (A를 풀고 나서 B를 잠금) | 950, 2000, **2950** (50이 사라짐) |
| 2PL | 950, 2050, 3000 |
| Strict 2PL | 950, 2050, 3000 |

## Deadlock

| 방법 | 내용 | 성격 |
|---|---|---|
| prevention | 자원에 순서 정하기 | OS 방식. DB는 무엇을 잠글지 미리 몰라서 부적합 |
| **avoidance** | wait-die / wound-wait (나이 = 우선순위) | pessimistic (불필요한 abort가 있음) |
| **detection** | waits-for graph의 사이클을 찾아 하나 abort | optimistic |

Ti가 Tj가 쥔 락을 원할 때:

| | Ti가 더 늙음 | Ti가 더 젊음 |
|---|---|---|
| **wait-die** | Ti 기다림 | **Ti abort** |
| **wound-wait** | **Tj abort** | Ti 기다림 |

- **죽는 건 항상 젊은 쪽.** wait-die는 늙은 쪽만 기다리고, wound-wait는 젊은 쪽만 기다린다. 기다림이 한 방향으로만 생겨서 사이클이 안 생긴다.
- 재시작해도 **원래 timestamp를 유지**한다. 안 그러면 계속 가장 젊어서 영원히 죽는다.
- waits-for graph에서 사이클 밖에 있는 트랜잭션은 계속 진행할 수 있다.
- 두 트랜잭션이 같은 객체에 S를 쥐고 동시에 X로 올려 달라고 하면 서로 기다리는 deadlock이 된다.

## 다중 단위 락 (intent lock)

DB > 테이블 > 페이지 > 튜플. 아래를 S나 X로 잠그려면 **조상에 intent lock을 먼저** 건다. 획득은 위 → 아래, 해제는 아래 → 위.

- S, IS를 걸려면 부모에 IS 또는 IX
- X, IX, SIX를 걸려면 부모에 IX 또는 SIX

| | IS | IX | S | SIX | X |
|---|---|---|---|---|---|
| IS | ✓ | ✓ | ✓ | ✓ | ✗ |
| IX | ✓ | ✓ | ✗ | ✗ | ✗ |
| S | ✓ | ✗ | ✓ | ✗ | ✗ |
| SIX | ✓ | ✗ | ✗ | ✗ | ✗ |
| X | ✗ | ✗ | ✗ | ✗ | ✗ |

외우는 법: X는 전부 ✗, IS는 X만 ✗, S는 IS·S하고만, SIX는 IS하고만. 테이블 전체를 읽으면서 일부만 고치면 SIX. 페이지에 쓰려면 DB와 테이블에는 **IX**면 된다.

## 헷갈렸던 것

- 방향이 반대: **2PL이면 conflict serializable**이지, conflict serializable이면 2PL로 만든 게 아니다. 2PL은 충분조건.
- cascading abort를 막는 건 2PL이 아니라 **strict 2PL**. 둘 다 deadlock은 못 막는다.
- wait-die와 wound-wait도 불필요한 abort가 있다. deadlock을 회피할 뿐.
- 2PL의 두 단계는 획득과 해제(acquisition, release). prepare/commit은 2-phase **commit**이라는 다른 개념이다.
- 다중 단위 락은 위에서 아래로 잡고 **아래에서 위로** 푼다.
