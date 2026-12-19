[데이터베이스시스템](README.md) › 1. 질의

# lec04 NULL과 외부 조인

> 3치 논리, LEFT·RIGHT·FULL OUTER JOIN, 집합과 백 연산<br>
> `NULL` `OUTER JOIN` `3치 논리` `bag`

## **NULLs in SQL**

NULL의 의미 :  missing(누락) , unknown(모름), undefined(정의안됨) , inapplicable(해당없음)


NULL 해석은 데이터 설계자의 몫이고 SQL은 unknown으로만 다룸

만약 WHERE에서 값이 NULL인 것을 비교하면? unknown은 0.5로 반환 X

TRUE : 1 , NILL : 0.5 , FALSE : 0  

피연산자 중 하나라도 NULL이 있다면 unknown , SQL은 true만 반환해서 unknown과 false는 똑같이 버려진다.


A OR NOT(A) ≠ True 

A이거나 A가 아닌 것 -> 항상 참이어야함 

하지만 unknown 때문에 이 명제가 꺠짐

그래서 A OR NOT(A) OR (A ISNULL) 를 통해 항상 참이게 할 수 있음 


NULL 때문에 항상 참인 거는 지우고 넘어가는 옴티마이저가 최적화를 하는데 힘듬

그래서 처음부터 NOT NULL을 씀으로서 NULL이 값에 들어가는 것을 방지해줌 



## **Outer join and NULL**

1. Outer join의 존재 이유: **짝이 없는 행을 버리지 않고 살리기 위해서**
2. 살린 행의 빈 칸은 SQL이 NULL로 채운다
3. LEFT OUTER JOIN = inner join + "짝 없는 왼쪽 행은 NULL을 채워 출력"
4. 결과 행 수 ≥ 왼쪽 테이블 행 수
5. ON 절 필수 (WHERE로 대체 불가)



| 종류                       | 보존되는 행                      |
| -------------------------- | -------------------------------- |
| **LEFT OUTER JOIN**  | 왼쪽 테이블의**모든 행**   |
| **RIGHT OUTER JOIN** | 오른쪽 테이블의**모든 행** |
| **FULL OUTER JOIN**  | **양쪽 모든 행**           |
| (INNER JOIN)               | 양쪽에서 짝이 맞은 행만          |



- self join : 동일 relation이 FROM에 2회 이상 등장하는 질의

별칭(alias)으로 구분 — 논리적으로 "복사본 두 개"를 만드는 것

* `R1.UserID = R2.UserID` → 같은 엔티티 내부의 쌍으로 제한
* `R1.Car <> R2.Car` → **자기 자신과의 쌍(자명한 중복) 제거**

	


## **Set-like Operations — 집합과 백(Bag)**

SQL은 이론적 집합(set)을 흉내 내지만 **중복(duplicates)을 허용**한다.


그래서 집합 연산자마다 두 가지 버전이 있다. `ALL`을 붙이면 bag 버전이다.

| 집합(set) 버전 | 의미                      | 백(bag) 버전      | 의미             |
| -------------- | ------------------------- | ----------------- | ---------------- |
| `UNION`      | set union (합집합)        | `UNION ALL`     | bag union        |
| `INTERSECT`  | set intersection (교집합) | `INTERSECT ALL` | bag intersection |
| `EXCEPT`     | set difference (차집합)   | `EXCEPT ALL`    | bag difference   |

**핵심: `ALL`이 없으면 중복이 제거된다.**



- Set Operations — 정의

| 연산           | 예시                           | 형식 정의                              |
| -------------- | ------------------------------ | -------------------------------------- |
| UNION (∪)     | {A,B,C} ∪ {B,C,D} = {A,B,C,D} | X = Y ∪ Z : ∀e. e∈X ⟺ e∈Y ∨ e∈Z |
| INTERSECT (∩) | {A,B,C} ∩ {B,C,D} = {B,C}     | X = Y ∩ Z : ∀e. e∈X ⟺ e∈Y ∧ e∈Z |
| EXCEPT (\)     | {A,B,C} \ {B,C,D} = {A}        | X = Y \ Z : ∀e. e∈X ⟺ e∈Y ∧ e∉Z  |

정리: 집합 연산은 "원소가 있느냐 없느냐"만 따진다 → 논리 연산 ∨, ∧, ¬ 에 그대로 대응된다.



- Bag Operations — 정의

C(S, e) = 집합 S 안에 원소 e가 들어 있는 **개수(count)**로 정의한다. bag 연산은 이 개수에 대한 산술이다.

| 연산               | 예시                                                   | 개수 규칙                           |
| ------------------ | ------------------------------------------------------ | ----------------------------------- |
| UNION ALL (⊎)     | {A,A,B,B,C} ⊎ {B,B,B,C,D,D} = {A,A,B,B,B,B,B,C,C,D,D} | C(X,e) = C(Y,e) + C(Z,e)            |
| INTERSECT ALL (∩) | {A,A,B,B,C} ∩ {B,B,C,C,C,C,D,D} = {B,B,C}             | C(X,e) = min( C(Y,e), C(Z,e) )      |
| EXCEPT ALL (−)    | {A,A,B,B,C,C} − {B,C,C,C,D,D} = {A,A,B}               | C(X,e) = max( 0, C(Y,e) − C(Z,e) ) |




-  Discussion — 왜 SQL은 bag 의미론을 쓰는가

**해석**

* **관계 모델(relational model)은 set semantics에 기반한다.** 한 relation 안에 완전히 동일한 레코드가 중복으로 있는 건 이론적으로 말이 안 된다
* 그런데 **SQL이 중간 결과(intermediate results)를 계산하다 보면 중복이 자주 생긴다**
* 그 중복이 중요할 때가 있다. **특히 집계(aggregates)에서** — 같은 값이 세 번 나온 걸 한 번으로 줄여버리면 AVG나 SUM이 완전히 틀어진다
* 그래서 **SQL은 기본적으로 bag semantics를 가정한다**

용어 약속:

* **"set semantics"** = 중복 없이(without duplicates)
* **"bag semantics"** = 중복 포함(with duplicates)

**정리**

* 이론(관계 모델) = set, 구현(SQL) = bag
* 중복 제거는 공짜가 아니다(정렬/해싱 필요) + 집계에 필요하다 → 기본값이 bag
* 중복을 없애고 싶으면 명시적으로 `DISTINCT` 또는 `ALL` 없는 집합 연산자를 써야 한다

---

[← lec03 조인](lec03_조인.md) · [DB 목차](README.md) · [lec05 집계 →](lec05_집계.md)
