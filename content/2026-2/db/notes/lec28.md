---
title: 트랜잭션
label: lec28
course: db
type: 정리본
order: 28
tags: [트랜잭션, ACID, 이상 현상, 격리 수준, WAL]
visibility: public
summary: ACID 네 가지와 각각을 보장하는 방법, 동시 실행에서 생기는 이상 현상 네 가지, 격리 수준별로 막는 것
---

## 트랜잭션이란

- DBMS 입장에서 트랜잭션은 DB에 대한 **read와 write의 나열**이다. 프로그램 로직은 못 보고 read/write만 본다.
- `BEGIN TRANSACTION; … COMMIT;` 또는 `ROLLBACK;`(= abort). 따로 묶지 않은 SQL 문장은 **문장 하나가 트랜잭션 하나**(autocommit).
- 개발자는 **경계만 선언**하고, 동시에 실행될 때의 충돌은 DBMS가 처리한다.
- 끝은 commit 아니면 abort. 실행 중에 시스템이 죽으면 abort로 취급한다.

동시에 여러 트랜잭션을 돌리는 이유는 처리량(throughput)과 응답 시간(latency) 때문이다. 짧은 쓰기가 많은 OLTP와 큰 분석 쿼리의 OLAP는 원하는 게 다르다.

## ACID

| 성질 | 한 줄 | 보장 방법 |
|---|---|---|
| **Atomicity** | 전부 실행되거나 하나도 안 되거나 | 로그로 **undo** (WAL) |
| **Consistency** | 일관된 상태에서 시작하면 일관된 상태로 끝남 | 무결성 제약 위반 시 abort |
| **Isolation** | 혼자 실행되는 것처럼 | 동시성 제어 (**2PL**, lec29) |
| **Durability** | 커밋된 건 장애가 나도 남음 | 로그로 **redo** (WAL) |

계좌 이체(R에서 S로 100)로 보면:

- **원자성**: write(R)과 write(S) 사이에 장애가 나면 100이 사라진다 → 반쯤 된 갱신은 로그로 되돌린다.
- **일관성**: 일관성은 무결성 제약으로 표현되고, DBMS가 자동으로 검사할 수 있는 것도 **무결성 제약뿐**이다. 나머지 비즈니스 규칙은 애플리케이션 몫.
- **고립성**: 섞어서 실행해도 결과는 어떤 직렬 순서와 같아야 한다. write(R)과 write(S) 사이에 다른 트랜잭션이 R + S를 읽으면 합이 100 작게 보인다.
- **지속성**: 커밋 후 장애가 나도 로그로 다시 반영한다.

**"Informally ACID, formally serializable."** ACID는 외우기 좋은 이름이고, 형식적인 정의는 직렬 가능성(lec29)이다.

원자성과 지속성은 WAL로 보장하고, WAL은 로그를 원하는 시점에 강제로 디스크에 써야 한다. 그래서 DBMS는 OS 버퍼 캐시에 맡기지 않는다 (lec18).

## 이상 현상 네 가지

| 현상 | 상황 | 충돌 |
|---|---|---|
| **dirty read** | 커밋 안 된 값(나중에 abort될 수도)을 읽음 | WR |
| **unrepeatable read** | 읽은 뒤 다른 트랜잭션이 **같은 행의 값**을 바꿈 → 다시 읽으면 다름 | RW |
| **phantom read** | 조건에 맞는 **행이 새로 생기거나 사라짐** | RW (삽입·삭제) |
| **lost update** | 내가 쓴 값을 다른 트랜잭션이 덮어씀 | WW |

구분 포인트: **같은 행의 값이 바뀜 = unrepeatable**, **행 집합이 바뀜 = phantom**.

## 격리 수준

| 수준 | dirty | unrepeatable | phantom | 속도 |
|---|---|---|---|---|
| READ UNCOMMITTED | 허용 | 허용 | 허용 | 가장 빠름 |
| READ COMMITTED | 막음 | 허용 | 허용 | |
| REPEATABLE READ | 막음 | 막음 | **허용** | |
| SERIALIZABLE | 막음 | 막음 | 막음 | 가장 느림 |

- 한 단계 올라갈 때마다 **dirty → unrepeatable → phantom** 순서로 하나씩 막힌다.
- `SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;`
- 약한 수준이 있는 이유는 serializable을 구현하는 비용이 크기 때문이다.

## 헷갈렸던 것

- phantom은 허용하지만 unrepeatable read는 막는 수준 = **REPEATABLE READ**.
- Consistency는 DBMS가 "모든 규칙"을 지켜주는 게 아니다. 선언된 무결성 제약만.
- undo는 원자성, redo는 지속성. 둘 다 같은 로그(WAL)로 한다.
