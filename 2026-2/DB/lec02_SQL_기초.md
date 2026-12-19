[데이터베이스시스템](README.md) › 1. 질의

# lec02 SQL 기초

> 선언적 언어로서의 SQL, SELECT-FROM-WHERE, DISTINCT, 테이블 정의와 변경<br>
> `SQL` `SELECT-FROM-WHERE` `DISTINCT` `DDL`

- SQL Basics

1. Domain-specific : 파이썬 같은 범용 언어가 아님 (not general purpose)
   1. 범용 언어는 뭐든 만들 수 있는 대신 다 직접 짜아햠
   2. SQL은 관계형 DB질의 하나로 좁은 대신 그 좁은 영역에서 극도로 짧게 표현할 수 있음
2. Declaratuve(선언적) : set at a time (집합 단위)
   1. 우리는 원하는 데이터가 무엇인지 말만하고 (what)
   2. 시스템이 해당 결과를 위해 어떻게 실행할지 알아서 정한다 (how)


SQL 문법에서 나오는 명칭 및 규칙들 모르면 찾아서 보충하기

- SELCT FROM WHERE

- alias 별칭

- 문자 literal은 'TA' 작은 따옴표 씀

- OREDER BY  A,B : colum A에 대해서 정렬 A가 같으면 B를 기준으로 정렬

아무말이 없으면 정렬은 오름차순임 

- DISTINCT : SQL의 기본 동작은 중복을  허용하는 bag 인데 DISTINCT를 붙이면 set semantic(집합 의미)가  됨  / 중복은 전체 정렬 or 헤시를 해야하는 비싼 연산자라 필요하면 명시적으로 DISTINCT 선언
- CREATE TABLE

      SQL LITE에 비해 타입을 정적으로 강제 -> INT 에 char넣으면 에러

      키워드는 대소문자 무관이지만 가독성을 위해 대문자 관례

- INSERT  : table is persistent  , 포르그램을 종료,컴퓨터를 꺼도 테이블은 남아있음  , 프로그래밍 언어의 변수(휘발성)와 결정적으로 다른 점
- DELETE -> where없이 쓰면 전체 행 삭제 -> 테이블 구조는 남음, 값만 삭제
- DROP : 전체 테이블을 삭제



- keys : key is one or more attributes that uniquely identify a row (키는 행 하나를 유일하게 식별하는 하나 이상의 attribute임)

1. 키는 지금 들어있는 데이터에서 안겹치더라로 정해지는 것이 아니라 현실 세계에서그 값이 유일할 수 밖에 없다로 정해짐 - > 키는 인스턴스 수준의 관찰이 아니라 스키마 수준의 제약임
2. 키의 선언 방법은 컴럼 인라인  Name TEXT PRIMARY KEY  , 테이블 끝에 따로  두 가지가 있음
3. PK가 여러 개라면 인라인 키는 쓰지 못함 테이블 끝에 같이 쓰기만 가능 PK는 한 테이블 당 하나이므로 인라인으로 여러 개 쓰면 하나로 인식이 XXX


- Foreign Keys  : 다른 테이블의 행 하나를 유일하게 식별하는 하나 이상의 속성

1. 방향이 중요
2. FK는 PK를 가르킴




SQL이란 무엇인가 (declarative, what vs how)
        │
        ├─ 질의 (DML - 읽기)
        │     SELECT-FROM-WHERE ──── 의미는 for-each로 정의됨
        │            │                      │
        │            │              실행 방법은 시스템이 선택
        │            │              (scan / index / bitmap …)
        │            │
        │            ├─ ORDER BY : 순서를 명시적으로 지정
        │            └─ DISTINCT : bag → set
        │
        ├─ 구조 정의 (DDL)
        │     CREATE TABLE / DROP TABLE
        │            └─ 타입, persistence
        │
        ├─ 데이터 변경 (DML - 쓰기)
        │     INSERT / DELETE      (대량은 COPY)
        │
        └─ 무결성 제약 (constraints)
              PRIMARY KEY ── 한 테이블 안에서 행을 식별
                    │
              FOREIGN KEY ── 테이블 사이의 관계를 표현
                             (반드시 unique한 대상을 참조)

---

[← lec01 관계형 모델 입문](lec01_관계형_모델_입문.md) · [DB 목차](README.md) · [lec03 조인 →](lec03_조인.md)
