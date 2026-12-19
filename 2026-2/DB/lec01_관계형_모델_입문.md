[데이터베이스시스템](README.md) › 1. 질의

# lec01 관계형 모델 입문

> DB와 DBMS, 데이터 모델의 세 부분, 관계형 모델의 네 가지 성질<br>
> `관계형 모델` `스키마` `인스턴스` `set semantics`

DB란 : 관련된(related) 데이터를 저장하는 파일들의 모음

DBMS 란 : 남이 만들어준 거대한 프로그램 , 대용량 DB를 효율적으로 관리,유지하게 해줌 

Date Models : 데이터에 대한 수학적 정의 (mathematical definition of data)

ex : relational , semi-structed, key-value pairs , Graph , OO


- Relational model

1. 데이터는 simple,flat relation(간단하고 평평한 테이블에) 저장된다.
2. 데이터는 한 번에 집합 단위로 동작하는 질의 언어로 검색한다
3. 물리적 표현(디스크에 어떻게 저장할지)는 규정하지 않음

데이터 모델의 세 부분

Instance : 실제 데이터  (123,345 , Jack , Dan)

schema :  데이터의 타입 (형태) Payroll (UserId , Name)

Query Language :  데이터를 가져오는 방법  -> SQL문


표 전체 : tlable,relation

가로 한 줄 : rows tuples records

세로 한 줄 : columns , attributes , fields


- Relational Model의 네 가지 성질

1. Set semantics : order doent matter -> 순서는 상관없다

   1. 릴레이션은 튜플의 집합(set) 이다. 그래서 어떤 순서든 간에 값이 같으면 같은 릴레이션임 (ORDER BY 없이 조회하면 instance 값들 순서 보장 x )
2. Duplicates not allowed (중복 불허) -> set이기 때문에

   1. 어떤 시스템은 허용하지만 허용하는 모음은 set이 아닌 bag이라고함
   2. SQL도 해당 시스템임-> 중복 허용을 하지만 필요시에는 primary key를 이용해서 중복 방지를 시킴
3. Attributes habe types (속성에는 타입이 있다)

   1. 한 속성에 있는 값은 모두 같은 타입이어야한다
4. Tables are flat ( 테이블은 평평하다)

	1. no sub tables allowed 


Database ──(관리)── DBMS ──(필요)── Data Model
                                       									│
          ┌───────────┬────────	┴──────┬────────┬─────┐
      Relational  Semi-struct  Key-value    Graph     OO    …
       (이 수업)
          │
   ┌──────┼─────────────┬──────────────────────────┐
 flat relations        set-at-a-time 질의 언어        물리 표현 미규정
   │                         (→ SQL, 다음 강의)       (➕ 물리적 데이터 독립성)
   │
   ├─ 3요소: Instance(실제 데이터) / Schema(타입) / Query Language(가져오는 법)
   ├─ 용어: Relation·Tuple·Attribute
   └─ 성질: 순서 무관 / 중복 불허 / 타입 / flat

---

[DB 목차](README.md) · [lec02 SQL 기초 →](lec02_SQL_기초.md)
