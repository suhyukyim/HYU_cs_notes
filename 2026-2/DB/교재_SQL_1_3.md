[데이터베이스시스템](README.md) › 1. 질의

# 교재 SQL 1~3

> DDL과 DML, 쿼리의 뼈대와 작성 순서, 중첩 NOT EXISTS, 참조 무결성<br>
> `SQL` `NOT EXISTS` `참조 무결성`

## SQL1

SQL은 선언적(declarative) 언어 : 무엇을 원하는지만 말해주면 됨

- SQL의 장단점

  1. Declarative  || 선억적이다 ( what -> O , how -> XX)
  2. Implemented widely || 널리 구현돼 있지만 구현체마다 효율/완정성 차이 있음
  3. constrained || 제약적이지만 그래서 최적화 여지가 있음
  4. General-purpose and feature-rich ,extnesible || 오랜 기간 범용적 기능 풍부 -> 확장 기능이 있음
- relation = schenma(고정된 구조) + instance(자주 바뀌는 데이터)
- SQL Language

  - DDL 과 DML이 있음
    - DDL (Data Definition Language)
      - CREATE,ALTER,DROP,RENAME,TRUNCATE
    - DML(Data Manipulation Language)
      - SELECT , INSERT, UPDATE ,DELETE
  - DBMS는 효율적으로 실행할 알고리즘을 선택 , 결과는 항상 동일해야함
  - LIMIT : ORDER BY 와 같이 써야 의미가 있음 , 없이 LIMIT만 쓰는 것은 실행 알고리즘에 따라 달라 질 수 있어서 순수하게 선언적인 구성이 아니다.
  - DISTINCT : COUNT(DISTINCT S.name) 과 DISTINCNT COUNT(S.name)은 다름 , 같으면 우연
  - GROPU BY: GROUP BY 를 쓴 쿼리의 SELECT에는 그룹핑에 쓴 열과 집계함수만 허용한다 그룹 안에서 여러 값이 나올 수 있는 열을 넣으면 그냥 불법쿼리임
  - HAVING : WHERE은 그룹 짓기 전, HAVING은 그룹 짓기 후를 거름 , HAVING은 GROUP BY 있는 쿼리에서만 사용 가능 , 그룹핑을 한 후에 하는 행위이므로

## SQL2

- SQL의 기본 뼈대

• SELECT [DISTINCT] &lt;column expression list>
FROM &lt;single table>
[WHERE &lt;predicate>]
[GROUP BY &lt;column list>
	[HAVING &lt;predicate>] ]
[ORDER BY &lt;column list>]
[LIMIT &lt;integer>];

- 작성 순서 : SELECT -> FROM -> WHERE -> GROUP BY -> HAVING -> ORDER BY -> LIMIT
- 개념적 평가 순서 : FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT // 의미가 정해지는 순서지 실제 실행 순서는 아님 실제로는 query optimizer가 훨씬 효율적으로 계획을 바꿔서 실행한다.
- JOIN -> cross product -> 조건 필터 -> 투영 // 교차곱을 실제로는 다 만들지 X ,선언형 언어이다 SQL은
- SELECT 목록에는 column뿐만아니라 식도 쓸 수 있음 S.age-5 이런 식, WHERE절에도 식을 쓸 수 있음  -> FROM절 없이 SELECT만으로
- LIKE :  _ 임의의 한 글자 , % 임의의 0글자 이상  B_%는 B로 시작하고 뒤에는 최소 한 글자가 더 있는 이름 ( ex Bob ) -> Old school SQL -> B 안됨
- 정규 표현 :  . 이 한 글자 .* 0회 이상 반복 ~B.* -> B가능

```SQL
// LIKE와 정규표현 차이 점 비교

SELECT S.sname
FROM
Sailors S
WHERE S.sname LIKE 'B_%'

SELECT S.sname
FROM
Sailors S
WHERE S.sname ~ 'B.*'
```

- uncorrelated : 한 번 계산하고 재사용함
- correlated : 바깥 튜플마다 재계산 (바깥 내용이 안쪽에 있을 때) , 개념상은 그러지만 실제로는 Optimizer가 조인으로 바꾸기도 함
- EXISITS 는 행의 존재만 판정하고 컬럼 목록은 무의미한 있으면 TRUE 없으면 FALSE
- VIEW:
  - 개발이 단순해짐 (복잡한 질의 한 번 정의하고 재사용)
  - 보안에 쓰임 ( 원본 테이블 접근을 막고 뷰만 허용해 일부 컬럼 행만 노출)
  - not materialized : materialized(구체화) 되지 않음 , 결과를 저장해두는 것이 아닌 , 뷰를 조회할 떄마다 정의된 질의가 다시 실행 -> 그래서 결과 저장이 아닌 질의 그 자체이므로 원본 테이블이 변하면 VIEW 결과도 바뀜

| 방식            | 범위             | 특징                              |
| --------------- | ---------------- | --------------------------------- |
| `CREATE VIEW` | DB에 영구 저장   | 재사용·권한 관리, 실행 시 재계산 |
| FROM 서브쿼리   | 그 쿼리 안에서만 | 중첩되면 가독성 나쁨              |
| `WITH`(CTE)   | 그 쿼리 안에서만 | 앞에 정의, 여러 개 체이닝 가능    |

- avg(rating) 과 sum(rating)/count(*) 은 다를 수 있음 avg 는 NULL을 아예 없는 셈으로 치고 함
- 집계 대상이 전부 NULL이거나 행이 0일 때 SUM, AVG , MAX ,MIN은 NULL을 돌려주지만 COUNT는 0을 돌려준다

## **SQL3**

- GROUP BY의 개념적 실행 순서 : join -> where -> grouping -> aggregation // 결과가 무엇이어야 하는지를 정의하는 논리적 순서임
- ```SQL
  SELECT S.sname
  FROM Sailors S
  WHERE NOT EXISTS (SELECT B.bid
  											FROM Boats B
  											WHERE NOT EXISTS (SELECT R.bid
  																						FROM Reserves R
  																						 WHERE R.bid=B.bid AND R.sid=S.sid))
  					)
  )


    읽는 법: "S가 예약하지 않은 보트 B가 하나도 존재하지 않는 sailor S" = "모든 보트를 예약한 sailor".
  안쪽 NOT EXISTS: "S가 B를 예약했다는 Reserves 튜플이 없다" → B를 예약 안 함.
  바깥쪽 NOT EXISTS: 그런 B(안 예약한 보트)가 존재하지 않음.
  ```

```SQL
GRANT privileges ON object TO users [WITH GRANT OPTION]
```

- object : table or view
- 나중에 REVOKE로 회수 가능

INSERT

- INSERT INTO Boats VALUES (105,'purple')
- INSERT INTO Boats  (bid,color) Values(99,'yellow')

DELETE

- DELET FROM Boats b
- WHERE b.bid = ( SELECT  r.bid FROM~~~)

UPDATE

- UPDATE Boats
- SET Color = "green"
- WHERE bid = 103;

KEY

* **superkey** : 그 필드 집합 값으로 서로 다른 두 튜플이 같은 값을 가질 수 없는 필드 집합.
* **key** : superkey이면서 **minimal**한 것 — 즉 그 자신은 superkey이지만, 어떤 부분집합도 superkey가 아님.
* 하나의 릴레이션에 key가 여러 개 있을 수 있음 → DBA가 그중 하나를 **primary key**로 지정, 나머지는 **candidate key**라 부름.
* 예: Students(sid, name, login, age, gpa)에서 `sid`는 key. `name`은 key가 아님(동명이인 가능). `{sid, gpa}`는 superkey(당연히 sid만으로 유일성 보장되므로)이지만 minimal하지 않으므로 key는 아님.
* Candidate key는 SQL에서 `UNIQUE`로 지정.

### 참조 무결성 강제 시나리오 ----> ???

Enrolled.sid가 Students를 참조하는 FK일 때: 원래 있었는데 없어질 때 어떻게 할지 참조하는 쪽에서 없어져서 참조당하는 쪽이 어떻게 할지 

* 존재하지 않는 sid로 Enrolled에 insert? → 기본적으로 거부됨(FK 위반).
* Students 튜플을 delete하려는데 그걸 참조하는 Enrolled 튜플이 있다면?
  * **CASCADE** : 참조하는 Enrolled 튜플도 함께 삭제.
  * **NO ACTION** : 참조되고 있으면 삭제 자체를 거부.
  * **SET DEFAULT** : 참조하던 sid를 기본값으로 변경.
  * **SET NULL** : 참조하던 sid를 NULL로 변경("알 수 없음/해당 없음" 의미).
* Students의 PK가 update되는 경우도 동일한 이슈 발생.

---

[← lec06 서브쿼리](lec06_서브쿼리.md) · [DB 목차](README.md) · [교재 데이터 모델링 →](교재_데이터_모델링.md)
