[데이터베이스시스템](README.md) › 1. 질의

# lec05 집계

> 집계 함수와 NULL, GROUP BY, HAVING, 개념적 실행 순서<br>
> `집계` `GROUP BY` `HAVING`

- 조인은 중첩 루프다
- 행 단위 -> 집합 단위 사고
- 집계가 왜 필요한가 -> 의사결정에 쓰려면 요약해야함 -> 집계를 해야함
- COUNT SUM AVG MAX MIN 은 모든 DBMS 공통 그 외는 DB마다 다름
- 집계함수는 NULL이 아닌 값들에 대해서만 동작한다. 0으로도 안보고 NULL그냥 없는 것으로 취급
- COUNT(*) 는 예외적으로 NULL 도 셈
- 대상 행이 다 NULL이면 SUM MIN MAX는 NULL은 반환 , COUNT만 0을 돌려줌


## **group by**

- group by는 복잡한 과정을 하나의 질의로 해결해줌
- group by 이후 살아남는 거는 두 종류
  - 그룹핑 키 , 그룹으로 묶는  키
  - 집계 함수의 결과
- SELECT 절에는 GROUP BY에 적힌 것 아니면 집계함수로 감싼 것만 올 수 있다
- 다중 컬럼 : 그룹핑으로 그룹을 더 세세하게 나누기 + SELECT에 더 쓸 수 있게 할 수 있음
- 다중 집계 : 한 그룹에 여러 집계를 동시에 적용할 수 있음


## **HAVING**

- 그룹 전체를 그 그룹의 집계값을 기준으로 걸러낼 때 쓰임 -> WHERE은 그룹핑 전에 있기 때문에 걸러낼 수 없음
- SELECT 가 FHWGHOS에서 마지막이기 떄문에 SELECT에 없는 집계함수를 HAVING에 쓸 수 있음


## **개념적 실행순서 FJWGHOS(TM)**

F  FROM      테이블 가져오기
J  JOIN      테이블 합쳐서 composite tuple 만들기
W  WHERE     튜플 필터링
G  GROUP BY  그룹으로 묶고 집계 계산
H  HAVING    그룹 필터링
O  ORDER BY  정렬
S  SELECT    컬럼 변환 / 버리기


- 우리가 쓰는 순서 :  SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY

- DB가 생각하는 순서:  FROM → JOIN → WHERE → GROUP BY → HAVING → ORDER BY → SELECT



| 현상                                               | 이유                             |
| -------------------------------------------------- | -------------------------------- |
| WHERE에 집계 함수 못 씀                            | W가 G보다 앞 → 집계가 아직 없음 |
| HAVING에 집계 함수 씀                              | H가 G보다 뒤 → 집계가 이미 있음 |
| SELECT에 그룹핑 키 아닌 컬럼 못 씀                 | S가 G보다 뒤 → 이미 버려짐      |
| SELECT 별칭을 WHERE에서 못 씀                      | S가 맨 뒤 → 별칭이 아직 없음    |
| SELECT 별칭을 ORDER BY에서는 쓸 수 있음(대부분 DB) | 표준 예외. 아래 참고             |


- COUNT(*) = 0인 그룹은 안나온다
- 개체 하나당 한 줄을 원하면 그 개체의 기본키로 그룹핑해라
-

---

[← lec04 NULL과 외부 조인](lec04_NULL과_외부_조인.md) · [DB 목차](README.md) · [lec06 서브쿼리 →](lec06_서브쿼리.md)
