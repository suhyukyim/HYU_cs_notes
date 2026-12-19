---
title: 관계 대수와 division
label: 교재
course: db
type: 정리본
order: 11.5
tags: [관계 대수, division, set semantics, Sailors]
visibility: public
summary: 기본 연산자 다섯 개와 compound 연산자, "모든 ~에 대해"를 division으로 쓰고 이중 NOT EXISTS로 옮기기
---

## lec10–11과 무엇이 다른가

교재(R&G) 관계 대수는 **set semantics**라 π가 중복을 없앤다. lec10–11은 SQL처럼 **bag semantics**라서 중복 제거용 δ가 따로 있다.

## 기본 연산자와 compound 연산자

| 기본 | 뜻 |
|---|---|
| σ | 행 고르기 (WHERE) |
| π | 열 고르기 (SELECT) |
| × | 카테시안 곱 |
| ∪ | 합집합 |
| − | 차집합 |
| ρ | 이름 바꾸기 |

∩, ⋈, ÷(division)은 위 다섯 개로 만들 수 있는 **compound** 연산자다. 예: R ∩ S = R − (R − S).

- ∪, −, ∩는 **union-compatible**(필드 수와 타입이 같음)이어야 한다. ×, ⋈는 상관없다.
- 타입 확인: `π_sname(σ_rating>8(S))`는 되지만 `σ_rating>8(π_sname(S))`는 안 된다. π 뒤에는 rating이 없다.
- −는 **non-monotone**이다. 오른쪽에 튜플이 늘면 결과가 줄 수 있다.

## Sailors 예제로 감 잡기

`Sailors(sid, sname, rating, age)`, `Boats(bid, bname, color)`, `Reserves(sid, bid, day)`

| 질문 | RA |
|---|---|
| 103번 보트를 예약한 선원 이름 | π_sname(σ_bid=103(Reserves) ⋈ Sailors) |
| 빨간 보트를 예약한 선원 이름 | π_sname(σ_color='red'(Boats) ⋈ Reserves ⋈ Sailors) |
| 빨강 **그리고** 초록 둘 다 | 빨강 예약 sid ∩ 초록 예약 sid, 그다음 Sailors와 조인 |
| 예약 안 한 선원 sid | π_sid(Sailors) − π_sid(Reserves) |

"빨강 그리고 초록"을 σ_color='red' ∧ color='green'으로 쓰면 **공집합**이다. 보트 하나가 두 색일 수는 없다.

## Division

A(x, y) / B(y) = **B의 모든 y와 짝을 이루는 x**.

외우지 말고 만들어 보면:

1. 모든 x가 B의 모든 y를 가졌다면: π_x(A) × B
2. 그중 A에 없는 쌍 = 빠진 쌍: (π_x(A) × B) − A
3. 하나라도 빠진 x = 탈락자: π_x(빠진 쌍)
4. 전체에서 탈락자를 뺀다

$$
A / B = \pi_x(A) - \pi_x\big((\pi_x(A) \times B) - A\big)
$$

**"모든 보트를 예약한 선원"** = π_sid,bid(Reserves) / π_bid(Boats). Reserves에는 day가, Boats에는 bname과 color가 있으니 **나누기 전에 π로 (sid, bid)와 (bid)로 맞춰야 한다.**

## Division을 SQL로

"예약 안 한 보트가 존재하지 않는 선원" = 이중 NOT EXISTS.

```sql
SELECT S.sname
FROM Sailors S
WHERE NOT EXISTS (
    SELECT B.bid
    FROM Boats B
    WHERE NOT EXISTS (
        SELECT R.bid
        FROM Reserves R
        WHERE R.bid = B.bid
          AND R.sid = S.sid));
```

| SQL 조각 | RA 조각 |
|---|---|
| 바깥 `FROM Sailors S` | π_x(A), 후보 전체 |
| `Boats B`와 각 선원 | π_x(A) × B |
| 안쪽 NOT EXISTS | − A (빠진 쌍) |
| 가운데가 참이면 탈락 | π_x(...) 탈락자 |
| 바깥 NOT EXISTS | π_x(A) − 탈락자 |

집계로도 쓸 수 있다: `GROUP BY S.sid HAVING COUNT(DISTINCT R.bid) = (SELECT COUNT(*) FROM Boats)`. DISTINCT가 빠지면 같은 보트를 두 번 예약한 게 개수를 부풀린다.

## 헷갈렸던 것

- "둘 다"는 ∩ 또는 self-join이지 σ의 AND가 아니다.
- division 전에 스키마 맞추기를 자주 빼먹었다.
- NOT EXISTS와 NOT IN은 RA로 가면 **차집합(−)**이 된다.
