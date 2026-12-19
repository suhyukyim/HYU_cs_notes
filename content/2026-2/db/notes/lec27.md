---
title: 쿼리 최적화 2 — 비용 추정과 System R
label: lec27
course: db
type: 정리본
order: 27
tags: [selectivity, 카디널리티, 접근 경로, System R, 동적 계획법, interesting order]
visibility: public
summary: 조건별 선택도 공식, 단일 테이블 접근 비용, System R이 left-deep 플랜을 DP로 고르는 과정과 interesting order
---

## 선택도 (reduction factor)

| 조건 | 선택도 |
|---|---|
| col = 값 | **1 / V(col)** |
| col1 = col2 (조인) | **1 / max(V(R,A), V(S,B))** |
| col > 값 | (High − 값) / (High − Low + 1) |
| col ≥ 값 | (High − 값 + 1) / (High − Low + 1) |
| 통계 없음 | **1/10** |
| AND | 곱 (독립 가정) |
| OR | **s1 + s2 − s1·s2** |
| NOT | 1 − s |

정수 범위는 "맞는 값 개수 / 전체 값 개수"로 세면 항상 안전하다. 예: 1~4 중 ≥ 3 → 2/4.

**결과 크기 = 입력 크기의 곱 × 모든 선택도의 곱**

예 (T = 8,000, V(major) = 40, age 18~33):

| 조건 | 계산 | 결과 |
|---|---|---|
| major = 'CS' | 1/40 | 200 |
| age > 29 | (33−29)/16 = 1/4 | 2,000 |
| major = 'CS' OR age > 29 | 1/40 + 1/4 − 1/160 | **2,150** (그냥 더하면 2,200으로 틀림) |
| name = 'Kim' (통계 없음) | 1/10 | 800 |

- **PK–FK 조인 결과 = FK 쪽 테이블 크기.**
- 추정 가정 네 가지: uniformity(균등), independence(독립), containment(V가 작은 쪽 값은 큰 쪽에 다 있음), preservation(조인에 안 쓰인 속성의 V는 유지). 가정에 따라 같은 쿼리도 플랜마다 추정치가 다를 수 있지만, 옵티마이저는 정확한 값이 아니라 **플랜끼리의 순위**를 보는 거라 괜찮다.

## 단일 테이블 접근 비용

| 접근 방법 | 비용 |
|---|---|
| PK 등호 (B+ tree) | 높이 + 1 |
| clustered 인덱스 | (인덱스 페이지 + 테이블 페이지) × 선택도 |
| unclustered 인덱스 | (인덱스 페이지 + **테이블 튜플 수**) × 선택도 |
| 순차 스캔 | 테이블 페이지 수 |

예: Sailors 40,000튜플, 500페이지, rating 인덱스 50페이지, V(rating) = 10, `rating = 8`
- clustered: (50 + 500)/10 = **55**
- unclustered: (50 + 40,000)/10 = **4,005** (스캔 500보다 8배 나쁨)
- 스캔: **500**

조건에 안 맞는 인덱스(sid 인덱스로 rating 조건)는 전부 읽어야 하지만, 결과가 **sid 순서**로 나온다는 장점이 있다. 이게 아래 interesting order다.

## System R (Selinger) 옵티마이저

**left-deep 플랜만**, **동적 계획법(DP)**으로 찾는다.

1. **pass 1**: 테이블마다 모든 접근 경로(스캔, 인덱스)의 비용을 계산한다. **그 테이블만 쓰는 조건은 여기서 적용**한다. 테이블마다 **가장 싼 것 + interesting order별 가장 싼 것**을 남긴다.
2. **pass i (2~N)**: pass i−1에서 살아남은 플랜(outer) ⋈ 베이스 테이블 하나(inner). **조인 조건이 있는 쌍만** 만든다. 카테시안 곱은 다른 방법이 없을 때만.
3. 테이블 부분집합마다 "순서 없는 최선 + interesting order별 최선"을 따로 보관한다. 비싸도 순서가 쓸모 있으면 남기니까 **greedy가 아니라 DP**다.
4. ORDER BY, GROUP BY, 집계는 마지막에. interesting order로 나온 플랜이면 정렬이 공짜.

**interesting order** = ORDER BY 속성, GROUP BY 속성, **아직 안 한 조인의 조인 속성**. 이미 끝난 조인의 키는 더 이상 interesting하지 않다.

| 부분집합 | interesting order | 최선 플랜 | 비용 |
|---|---|---|---|
| {R, S} | 없음 | hash join | 1,000 |
| {R, S} | ⟨R.a⟩ | sort-merge join | 1,500 ← 비싸도 남김 |

### 문제 풀 때 자주 틀리는 것

- **두 테이블을 OR로 묶은 조건**(`S.major = 'EECS' OR C.open_roles <= 50`)은 단일 테이블 조건이 아니다. 두 테이블 사이에 조인 조건이 없으면 pass 2에서 만나지 않으니 **pass 3**에서야 적용된다. AND였다면 쪼개서 각각 pass 1.
- pass 2 후보는 조인 조건 있는 쌍만, **양방향 둘 다** (S ⋈ A, A ⋈ S).
- pass 3 후보의 outer는 **pass 2에서 살아남은 것만**. 버려진 플랜, inner가 조인 결과인 것(bushy), 카테시안 곱이 낀 것은 후보가 아니다.
- 인덱스 스캔이 더 비싸도 interesting order를 주면 남긴다. 그렇지 않은 비싼 인덱스 스캔은 버린다.

### 알아둘 사실

- 부분집합이 2ⁿ개라 **테이블 수에 대해 지수적**이지만 n!보다는 훨씬 낫다. 조인 10~15개까지 잘 돈다.
- left-deep과 카테시안 곱 회피는 휴리스틱이라 비용 추정이 완벽해도 **최적을 보장하지 않는다.**
- 통계가 없으면 멈추는 게 아니라 1/10을 쓴다.

## 인덱스를 쓸지 판단하는 답안 쓰는 법

문제에 없는 조건을 가정하지 말고 **"이 값이 이러면 이렇게 된다"** 식으로 쓴다.

| 조건 | 결론 |
|---|---|
| unclustered, 버퍼 작음 | 매칭 튜플 수 < 테이블 페이지 수일 때만 이득 (페이지당 100튜플이면 선택도 약 1% 미만) |
| clustered | 선택도가 꽤 커도 인덱스가 이득 |
| 버퍼 ≥ 테이블 페이지 수 | 같은 페이지 재방문이 hit → unclustered도 상한이 페이지 수 |
| 필요한 컬럼이 다 인덱스 키에 | index-only → 항상 스캔보다 쌈 |

`WHERE quantity = 3 AND price BETWEEN 10 AND 20`이면 B+ (quantity, price)가 최고다. 등호 prefix + 범위 하나라 리프에서 연속 구간만 읽는다. Hash (quantity, price)는 price가 범위라 못 쓴다.

## 헷갈렸던 것

- OR 선택도에서 교집합을 빼는 걸 자주 빼먹었다.
- "조인 컬럼 순서로 나오면 무조건 interesting"은 F. **아직 안 한** 조인, ORDER BY, GROUP BY에 쓰일 때만.
- System R은 카테시안 곱을 "절대" 안 보는 게 아니라 다른 방법이 없으면 본다.
