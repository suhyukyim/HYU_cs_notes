---
title: 정규화
label: lec08
course: db
type: 정리본
order: 8
tags: [FD, 클로저, BCNF, 정규화]
visibility: public
summary: 이상 현상, 함수 종속성, 클로저, BCNF 분해
source: lec08.md
---
## Recap
- EF diagrams
  - 개념 모델을 전달하는데 씀 ( 그래서 피드백을 받을 수  있음)
  - 스키마 설계를 쉽게 해줌 (엄밀하기 때문에)


## Data Anomalies
- **중복 종류**

  - Redundancy anomaly(중복 이상)
    - 일부 컬럼이 행마다 반복
    - ID NAME에 차가 여러개면 ID NAME이 행마다 반복
    - 저장 공간 낭비 (작은 문제)
  - Update anomaly(갱신 이상)
    - 중복된 행에서 하나를 바꾸려면 모든 중복된 행들을 고쳐야함
  - Deletion anomaly(삭제 이상)
    - 하나를 지우지 못하고 관련이 없어도 같은 테이블에 있어도 같이 삭제 됨
- **Preventing Data Anomalies**

  - 관련 없는 컬럼들을 분리 , 공통 속성을 남겨서 다시 조인할 수 있게함
- **Infromal Design Guidlines (비형식적 설계 지침)**

  - 속성의 의미가 자명 (semantics of attributes should be self-evident)
    - 테이블 하나는 한 가지 개념만 표현하도록, 섞으면 의미가 흐려짐
  - 튜플 안에 중복 정보를 피하라
    - 중복,갱신 이상을 피하라
  - 튜플 안에 NULL 값을 피하라
    - NULL은 모름 해당 없음 아직 없음 중 무엇인지 애매하고 3치 논리로 쿼리 결과가 꼬이게 함
  - 가짜 튜플이 생기지 않게 하라(Disallow the generation of spurious tuples)
    - spurious tuple : 테이블을 잘못 쪼갠 뒤 다시 조인했을 때 생기는 원래 없던 행 -> 제대로 쪼개는 규칙 -> 뒤의 BCNF
- **Design Theory**

  - 설계 이론은 이상 현상을 찾아내고 그걸 어떻게 제거할지 알려주는 형식 체계
  - Functional Dependencies (함수 종속성)을 사용
    - FD는 우리가 눈으로 문제를 인식하는 것을 알고리즘화 하는 것


## Funtional Depdencies
- **FD 전체 과정** -> 관계 스키마 R(A1,A2,...,An)에서 시작 -> 스키마의 FD를 찾음 -> FD를 이용해 스키마를 정규화한다
- **FD의 정의**

  - ![1791503191443](image/lec08/1791503191443.png)
  - R에서 아무 두 행 t1,t2를 골랐을 때 A들이 전부 같으면 B들도 전부 같아야한다. (B->A도 성립할 필요는 X )
  - 종속성은 인과관계를 의미하지 않음 dependence == causation xxxx
    - userid로 name을 만드는 게 아니고 userid 값이 정해지면 name이 하나로 정해진다 의 의미
  - A->B에서
    - A는 antecedent(전건) , determinant(결정자)
    - B는 consequent(후건)
    - antecedent가 consequent를 yield(산출)한다고 말한다
- **FD Terminology**

  - FD가 holds(성립) -> 지금 들어있는 instance ->  데이터를 보고 확인가능
  - R이 FD를 satisfies(만족) -> 앞으로 들어올 수 있는 모든 데이터 -> 데이터로 증명 불가 , 도메인 지식/설계 결정
- **EX**

  - ![1791504208262](image/lec08/1791504208262.png)
  - 위에 두 개 예시는 해당 테이블에서 A->B일 때 A가 같은 건 B도 같다가 성립
  - 아래는 성립을 안함
- **Reasoning about FDs**

  - A -> B , B,C->D 가 성립하면 A,C->D도 성립한다
  - rec?  ( recommend?) 추천 여부를 기계적으로 하는 방식이 옛날 방식Armstrong(r공리) , 현대 방식 Closure 가 있음
- **Armstrong's Axioms(공리)**

  반사 공리 (Reflexivity , trivial FD)

  - If 𝐵 ⊆ 𝐴 then 𝐴 → 𝐵
    • name ⊆ {name job} , s
    - {name, job} → {name}

  증가 공리 (Augmentation)

  - A->B이면 모든 C에 대해 AC->BC성립

  이행 공리 (Transitivity)

  - A->B이고 B->C이면 A->C

  의사 이행 (Pseudo Transitivity)

  - A -> BC 이고 C -> D 이면 A -> BD

  확장성 (Extensivity)

  - A -> B이면 A-> AB

  분해

  - A -> BC 이면 A -> B , A -> B

  합집합

  - A -> B , A -> C 이면 A ->BC

  정리 :왼쪽은 늘리고 오른쪽을 줄이는 것은 가능 하지만 그 반대는 안됨



## Closure
- ![1791505450104](image/lec08/1791505450104.png)
- 클로저는 어떤 속성 집합이 결정하는 모든 것을 찾아준다
- 
- 클로저 알고리즘
- ![1791505505828](image/lec08/1791505505828.png)
- consequent (오른쪽)에 추가할 속성 C를 찾음 -> 추가 -> FD 목록 다시 보면서 추가할 C를 찾음  / 아무것도 추가되지 않을 때 멈춤

**Closure and FD**

- A -> B를 확인하려면 𝐵 ⊆ 𝐴+ 인지만 확인하면 된다
  - A+를 구해서 B가 안에 있는지만 확인하면 됨
  - 공리로 증명하려면 공리를 어떤 순서로 해야할 지 고민해야하지만 클로저는 기계적으로 됨

**Finding Keys**

- superkey :  {𝐴1, … , 𝐴𝑛}+ = R의 모든 속성일 때
- key  : 최소 슈퍼키 , 해당 키의 어떤 부분 집합도 슈퍼키가 될 수 없음
- candiate key : 관계에 키가 여러 개 있으면 각각을 후보키라고 함
- ![1791507382941](image/lec08/1791507382941.png)

**keys in SQL**

- relation에는 키가 여러 개 있을 수 있다
- SQL로 테이블을 만들 때 그 중 하나를 PK로 지정함
- 나머지는 UNIQUE로
- FD에서 antecedent가 슈퍼키가 아니면 중복을 암시함

```SQL
-- Name -> Job
SELECT COUNT(*)
FROM R AS R1, R AS R2
WHERE R1.Name = R2.Name
  AND R1.Job <> R2.Job;
-- 결과: 0  → 이 인스턴스에서 성립

-- UserID -> Name
SELECT COUNT(*)
FROM R AS R1, R AS R2
WHERE R1.UserID = R2.UserID
  AND R1.Name <> R2.Name;
-- 결과: 0  → 이 인스턴스에서 성립
```

- Name -> job 하고 userID -> Name 이 성립하는지 파악하는 코드 성립을 파악하는거지 제약을 뜻하는 것이 아님


## Normalization
**	 Introduction**

* ![1791509029772](image/lec08/1791509029772.png)
* 1NF : 관계 R의 모든 속성 값이 원자적 (atomic) 일 때  중첩관계,다치 허용 X ,flat하다라고 부름
* BCNF : 모든 non-trivial 함수 종속성 X->C에 대해 X가 슈퍼키다 즉 R의 모든 X에 대해 X+ = X 이거나 X+ = A (A는 R의 전체 속성 집합)
  * 정의 1 . 결정자는 전부 슈퍼키
    * non -trivial = 오른쪽이 왼쪽에 포함되지 않는 FD (trivial FD는 반사 공리로 항상 성립하므로 검사 의미 X)
    * 무언가 새로운 걸 결정하는 속성 집합은 반드시 슈퍼키
  * 정의 2. 클로저 버전 , 모든 부분 집합 X에 대해
    * X+ = X (X는 아무것도 결정하지 않음->문제 X)
    * X+ = A (X가 다 결정함 -> 슈퍼키 -> 문제 X)
    * 이 두 개 사이(뭔가 결정은 하는데 전부는 아니다)이면 슈퍼키가 아닌 결정자 -> BCNF 위반
    * BCNF분해 알고리즘은 정의 2번 버전을 씀

**	BCNF**

* why BCNF :관계가 BCNF면 이상 현상이 없고 BCNF가 아니면 이상현상이 생기기 떄문 (위에 있는 중복 갱신 삭제 이상) , 중복이 없는 건 아닌데 FD 때문에 생기는 이상 현상이 없는 것
* ![1791510335248](image/lec08/1791510335248.png)
* ![1791510354068](image/lec08/1791510354068.png)

## BCNF Decomposition Algorithm
- ![1791510841133](image/lec08/1791510841133.png)
- 

BCNF 분해(Decomposition) 알고리즘은 "슈퍼키가 아닌 결정자를 찾아 테이블을 계속 반으로 쪼개는 방식"입니다. 전체적인 단계와 적용 규칙은 다음과 같습니다.

### BCNF 분해 알고리즘의 3단계 규칙

#### 1단계: 전체 속성에 대해 후보키(Superkey)와 FD 목록 확인

* 관계 **$R$**과 주어진 모든 함수 종속성(FD) 집합 **$F$**를 나열합니다.
* 각 FD의 결정자 **$X$**에 대해 Closure(**$X^+$**)를 구하여, **$X$**가 슈퍼키인지 판단합니다.

#### 2단계: BCNF 위반 FD(**$X \rightarrow Y$**) 검색

* **규칙:** **$X \rightarrow Y$**가 비자명(non-trivial) 함수 종속성이고, **$X$가 슈퍼키가 아닌 경우** BCNF를 위반한 것입니다.
* 여러 개가 있다면 아무 위반 FD 하나를 선택하여 분해를 진행합니다.

#### 3단계: BCNF 위반 FD를 기준으로 테이블 분할

위반하는 FD **$X \rightarrow Y$**에 대해, $X^+$를 구한 뒤 기존 관계 **$R$**을 두 개의 서브 관계(**$R_1, R_2$**)로 분할합니다.

* **$R_1$ (종속성 추출 테이블):** **$X^+$** 에 포함된 속성들로 구성
  $$
  R_1 = X^+
  $$
* **$R_2$ (남은 속성 및 연결키 테이블):** 결정자 **$X$** 와 $X^+$에 포함되지 않은 나머지 속성들로 구성
  $$
  R_2 = (R - X^+) \cup X
  $$

### 반복 적용 조건 (재귀)

분할된 **$R_1$**과 **$R_2$** 각각에 대해 다시 **1~3단계를 재귀적으로 적용**합니다.

모든 분할된 테이블 내의 **모든 FD의 결정자가 슈퍼키**가 되면 분해 과정을 종료합니다.


예시 

![1791511580526](image/lec08/1791511580526.png)

### 단계: 첫 번째 BCNF 위반(**$\text{rating} \rightarrow \text{popularity}$**)을 찾아서 쪼갬

* **$\text{rating}^+$** **$= \{\text{rating}, \text{popularity}, \text{rec?}\}$**
* **$R_1$ (추출)** : **$\{\text{rating}, \text{popularity}, \text{rec?}\}$**
* **$R_2$ (남은 것 + 연결키)** : **$\{\text{id}, \text{name}, \text{rating}\}$**

이 시점에서 **$R_2$**는 더 이상 위반하는 FD가 없어서 통과지만, **$R_1$은 아직 안 끝났습니다.**

### 2단계: **$R_1$** 내부에서 또 BCNF 위반(**$\text{popularity} \rightarrow \text{rec?}$**)이 남아서 한 번 더 쪼갬

**$R_1$** 안에 여전히 슈퍼키가 아닌 `popularity`가 `rec?`를 결정짓는 위반 FD가 남아있습니다.

* **$\text{popularity}^+$** **$= \{\text{popularity}, \text{rec?}\}$**
* **$R_{11}$ (추출)** : **$\{\text{popularity}, \text{rec?}\}$**
* **$R_{12}$ (남은 것 + 연결키)** : **$\{\text{rating}, \text{popularity}\}$**

### 최종 결과

더 이상 어떤 테이블에도 위반하는 FD가 없으므로 멈추고, 최종적으로 **$R_{11}, R_{12}, R_2$ 3개**로 깔끔하게 쪼개지게 됩니다!


예시2 :

### BCNF 분해 과정

#### 1. 초기 상태

* **전체 속성 집합 (**$C$**):** `{FName, LName, Initials, Major, PredictedGPA, ActualGPA}`
* **주어진 FD:**
  1. `FName, LName` **$\rightarrow$** `Initials`
  2. `Major` **$\rightarrow$** `PredictedGPA`

#### 2. 위반 검사 및 1차 분해

알고리즘 조건: **$X^+ \neq X$** 이면서 **$X^+ \neq C$** 인 결정자 **$X$** 찾기

* **선택 FD:** `Major` **$\rightarrow$** `PredictedGPA`
* **Closure 계산:** **$\text{Major}^+ = \{\text{Major}, \text{PredictedGPA}\}$**
* 조건 검증:
  * **$\text{Major}^+ \neq \{\text{Major}\}$** (속성 도출됨)
  * **$\text{Major}^+ \neq C$** (**$C$** 전체가 아님, 즉 슈퍼키가 아님)
* **분해:**
  * **$R_1(\text{Major}^+)$:** `(Major, PredictedGPA)`
  * **$R_2((C - \text{Major}^+) \cup \{\text{Major}\})$:** `(FName, LName, Initials, Major, ActualGPA)`

#### 3. 2차 분해 (**$R_2$** 검사 및 분해)

**$R_2$** 테이블에서 남은 FD `FName, LName` **$\rightarrow$** `Initials` 검사

* **선택 FD:** `FName, LName` **$\rightarrow$** `Initials`
* **Closure 계산:** **$\{\text{FName}, \text{LName}\}^+ = \{\text{FName}, \text{LName}, \text{Initials}\}$**
* 조건 검증:
  * **$\{\text{FName}, \text{LName}\}^+ \neq \{\text{FName}, \text{LName}\}$**
  * **$\{\text{FName}, \text{LName}\}^+ \neq R_2$** (**$R_2$** 전체가 아님, `ActualGPA`와 `Major`가 안 나옴)
* **분해:**
  * **$R_{21}(\{\text{FName}, \text{LName}\}^+)$:** `(FName, LName, Initials)`
  * **$R_{22}$:** `(FName, LName, Major, ActualGPA)`

### 최종 BCNF 스키마 결과 (3개 테이블)

1. **$R_1(\underline{\text{Major}}, \text{PredictedGPA})$**
2. **$R_{21}(\underline{\text{FName}, \text{LName}}, \text{Initials})$**
3. **$R_{22}(\underline{\text{FName}, \text{LName}, \text{Major}}, \text{ActualGPA})$**


- Discussion

  - Data anomalies (데이터 이상 현상)
    - 실무에서 심각한 문제
    - 피해야함
  - BCNF
    - 이상 현상 제거가 보장
    - 단순하고 우아한 정규화 알고리즘
    - 일부 FD를 잃을 수 있음 ( A와 B가 서로 다른 테이블로 쪼개지면 AB->C를 잃을 수 있다)
  - 3NF(제3정규형)
    - 모든 FD를 보존한다.
    - 여전히 일부 데이터 이상현상이 남을 수 있다.
    - 복잡하고 지저분한 정규화 알고리즘
  - ![1791512516050](image/lec08/1791512516050.png)
  - FD 가 없어지는 예시
  - ![1791512592843](image/lec08/1791512592843.png)
