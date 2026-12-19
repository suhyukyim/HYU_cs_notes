---
title: 서브쿼리
label: lec06
course: db
type: 정리본
order: 6
tags: [서브쿼리, NOT EXISTS, 단조성]
visibility: public
summary: 서브쿼리 문법, 표현력을 늘리는 NOT EXISTS·NOT IN·ALL, 단조성
source: lec06.md
---
SQL의 세 가지 팁

1. 세 가지 크기의 데이터셋을 쓸 것
   1. 아주 작은 수작업 data(5~20행) -> 문법,엣지케이스 검증 + 손으로 정답 계산
   2. 중간 규모 (100 ~500행) -> 실제 데이터 특성 파악
   3. 전체 데이터 셋 -> 결과 검증이 어려움
2. <쿼리> LIMIT n;
3. SELECT COUNT(*) FROM (<쿼리>)

전체적 흐름 : 문법 (어떻게 쓰는가) -> 최적화(성능은 누가 책임지는가) -> 이론(애초에 무엇을 표현할 수 있는가)

- subqueries : 다른 쿼리 안에 있는 쿼리  , 보통 바깥 쿼리의 일부를 단순화 or 분리(factor out) 하는 용도
- 서브쿼리를 쓴다고 없던 표현력이 생기는 건 X  , 진짜 표현력을 늘려주는 것은 WHERE 절의 NOT EXISTS , NOT IN , ALL
- subquert syntax (문법)

  - 서브쿼리가 정확히 하나의 값 (1*1)을 반환하면 필드가 쓰이는 어디든 쓸 수 있다.
  - 그게 아니라면 서브쿼리를 추가 테이블로 생각 , 테이블하고 컬럼에 이름을 붙여서 사용
  - WITH는 문법적인 설탕이다. 새로운 능력은 주지 않고 표기만 편하게 해줌 , 더 테이블처럼 보이게해줌 -> WITH가 서브쿼리보다 성능이 좋다? --> XX -> 실행 의미는 똑같음
- WITH (정식명칭 CTE , Common Table Expression)

  - 서브쿼리가 길거나 여러 번 쓰일 때 이름으 붙여 재사용
  - 쿼리를 위에서 아래로 읽을 수 있음 (중첩은 안쪽부터)
  - 여러 CTE를 콤마로 이어 붙여 단계적으로 문제를 풀 수 있음
- subqueries는 테이블을 쓰는 곳 어디든 들어갈 수 있음
- 강의에서는 FROM , SELECT , WHERE/HAVING 을 설명

| 위치         | 반환 형태 제약                                       | 주 용도                   |
| ------------ | ---------------------------------------------------- | ------------------------- |
| FROM         | 제약 없음 (테이블)                                   | 중간 결과 캐싱, 단계 분해 |
| SELECT       | **반드시 단일 값**                             | 행마다 딸린 계산값        |
| WHERE/HAVING | 연산자에 따라 다름 (IN/ANY/ALL은**1 column** ) | 필터링                    |

- FROM에서의 서브쿼리

  - 임시 결과를 캐싱할 수 있음 (나중에 쓰거나 join할 수 있는 하위문제) -> 캐싱이 보장되는 것은 아님
  - 쿼리가 더 자연스럽게 읽힘 ( 진짜 테이블처럼 행과 열을 가지기 때문)
  - 규칙
    - 대부분 DBMS에서 별칭 (AS)가 필수
    - 서브쿼리 안에서는 바깥 테이블을 참조할 수 없음 , FROM절은 바깥 테이블 전에 평가됨 -> FROM절 서브쿼리는 원칙적으로 correlated 될 수 없음
- SELECT에서의 서브쿼리

  - 반드시 단일값을 반환해야한다
  - correlated인지 판별법 -> 서브쿼리를 뗴어내서 단독으로 실행해보면 됨 -> 실행되면 non , 실행 불가면 correlated -> 그래서 별칭(AS)를 잘설정해야함
  - correlated subquery의 의미론은 서브쿼리 전체가 매 튜플마다 다시 계산 된다는 것 , 서브쿼리가 helper method라면 correlated subquery는 파라미터가 있는 helper method임  -> 의미론이지 실제 실행은? -> DBMS가 알아서 한다
- DIscussion - decorrelate

  - 좋은 옵티마이저는 서브쿼리를 decorrelate한다.
  - correlated -> 그대로 실행 -> n*n -> O(n^2)) // 바깥 n 안쪽 n 실행해야함
  - decorrelate ( self-join + GROUP BY)후 정렬이나 해시로 그룹을 한 번에 만들면 O(nlogn) or O(n) -> 테이블처럼 결과값을 한 번 만들어서 쓰는 느낌
- DIcsussion2 - correlate

  - 덜 효율적일 수 있음
  - 현대 엔진은 자동으로 decorrelate함
  - 성능이 걱정되는데 옵티저마이저를 믿을 수 없다면 상관쿼리를 피해라
  - 보통은 괜찮지만 최후의 수단으로는 피할 줄도 알아야한다.
- WHERE / HAVING 에서의 서브쿼리

  - WHERE과 HAVING에 서브쿼리를 쓰면 결과를 필터링하는 데 쓸 수 있음
  - 연산자 6종 : EXISTS / NOT EXISTS / IN / NOT iN / ANY / ALL
  - 앞의 FROM , SELECT는 데이터를 가져오는 용도면 WHERE에서의 서브쿼리는 행을 걸러내는 용도이다 -> 진짜 새로운 능력이 생김
  - ![1791270607852](image/lec06/1791270607852.png)
  - 표현력 서열 : IN ( ANY/ALL ( EXISTS/NOT EXISTS
- SQL은 존재 한정사E를 자연스럽게 지원함 , SQL의 EXISTS,IN,ANY는 그냥 변장한 join일 뿐
- 전칭 한정사는 다르다 그래서 전칭 한정사 ALL을 드모르간으로 바꿔 NOT EXISTS, NOT IN으로 바꿔서 품
- 명제 -> 이중 부정 -> 드모르간 -> 부등호 정리


## **Montonicity**

![1791368421708](image/lec06/1791368421708.png)

단조함수 증가

- Q가 서브쿼리도 집계함수도 없는 SELECT-FROM-WHERE 쿼리라면, Q는 monotone이다.
- 쿼리가 monotone이 아니면 SELECT FROM WHERE로 표현할 수 없다. 서브쿼리나 NOT EXISTS ALL NOT IN을 써야함
