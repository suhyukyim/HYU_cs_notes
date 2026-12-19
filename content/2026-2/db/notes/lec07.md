---
title: 개념 설계와 ER 다이어그램
label: lec07
course: db
type: 정리본
order: 7
tags: [ER, 개념 설계, 제약]
visibility: public
summary: DB 설계 단계, 엔터티·관계·제약을 ER 다이어그램으로 그리기
source: lec07.md
---
- relation moedel로 데이터를 어떻게 조직화할 수 있는지의 매케니즘만 규정하고 어떻게 조직화해야하는지 규정하지 않음(phycisal data independence)

## **Database Deign**

- 무엇이 저장되어야 하는지 그리고 그 데이터들 사이의 상호관계를 고려해서 데이터를 조직화하는 것 ( Arbitray Data -> DATABASE / 아직 정리되지 않는 data를 DB로 만든느 것이 설계)

## **ER Diagrams**

- ER Diagram으로 애플리케이션의 data와 상호관계를 comceptualize(개념화)하고 communicate(소통)한다.
- ER이 유용한 이유 :

  - rigorous(엄밀)해서 코드로 깔끔히 매핑 가능
  - standardized돼서 아이디어 전달과 디자인 피드백에 좋다 (여러 dialects(방언)가 있음 )

![1791419504284](image/lec07/1791419504284.png)

* 
* **Component**

  * **Entity Sets** :
    * Entity Set :  클래스와 같음 ,데이터에 대한 기술
    * Attribute : Class의 field
    * Entity : 실제 데이터 한 건 ,특정 object
    * 규칙 : 모든 entity set 는 PK(유도된 key)를 가져야함 / 표기방법은 attribute에 밑줄 -> 해당 attribute가 PK의 일부임을 의미
    * ![1791419823106](image/lec07/1791419823106.png)
  * **Relationships** :
    * A,B가 entity set이면 Relationship Rd은 AXB의 부분 집합이다
    * 관계에도 attribute를 붙일 수 있음
      * ![1791421159835](image/lec07/1791421159835.png)
        * Mul	tiplicity(다중성)
          * one-to-one : 제품 하나 <-> 회사 하나

            * ![1791421395478](image/lec07/1791421395478.png)
            * * unique를 써서 1대1 대응이 가능하게 함
          * Many-to-one : 제품 여러개 <-> 회사하나 or 제품 하나 <-> 회사 여러 개

            * ![1791422032411](image/lec07/1791422032411.png)
            * 보통 회사가 여러 제품을 만듬, 화살표가 가르키는게 하나로 정의 그래서 회사로 화살표 촉으로 함
            * ![1791422142673](image/lec07/1791422142673.png)
            * 꼭 Makes 테이블을 만들 필여 없이 product에는 하나의 회사만 있으므로 product에 그냥 회사를 참조시키는 경우도 있음
          * Many-to-many : 제품고 여러 회사 , 회사도 여러 제품과 연결

            * ![1791421446432](image/lec07/1791421446432.png)
              * unique를 써서 1대1 대응 X 없애고 PK 정의를 해서 같은 쌍은 두 번 못나오게 함
            * 정리
              * N:1 : 관계 테이블(make)불필요 , many쪽 테이블에 FK 컬럼으로 흡수
              * 1:1 관계 테이블 불필요 . 한쪽 테이블에 FK컬럼으로 흡수(UNIQUE로 붙여야함 안붙이면 N:1됨 )
              * N:M 관계 테이블 필수 ( 양쪽 key를 FK로 가진 관계 테이블)
          * 관계에 attribute가 붙으면 Product테이블로 흡수 어처피 제품 하나 당 회사가 하나라 가능 (N:M은 안된다)
          * ![1791434508596](image/lec07/1791434508596.png)
          * -) -> NOT NULL을 의미

            - ![1791434616006](image/lec07/1791434616006.png)
          * ER diagramd은 SQL보다 표현력이 더 넓은 경우가 있음 -> ER -> SQL 변환에서 일부 제약은 손실 될 수 있음 , ER에서는 <= 20 이라는 조건을 걸어서 구체적인 개수 제한을 걸 수 있지만 SQL에서는 0,1,여러 개를 구분하는 정도까지 가능하고 20개까지라는 숫자는 못담음
        * Muti-Way-Relationships
          * 보통의 관계는 엔티티 2개(예: 학생-과목) 사이에 형성되지만, 3개 이상의 엔티티가 하나의 사건으로 묶이는 경우
          * 화살표가 없을 때
            * 모든 조합에 대해서 자유롭게 중복 확장 가능
            * ```SQL
              CREATE TABLE Purchase (
                  cname VARCHAR(100) REFERENCES Company,
                  pname VARCHAR(100) REFERENCES Product,
                  bname INT REFERENCES Buyer,
                  PRIMARY KEY (cname, pname, bname) -- 세 외래키 모두를 묶어 PK로 지정
              );
              ```
          * 화살표가 하나 있을 때  Company 방향 -> company 오직 한 곳이므로 FK에서 뺌
          * ```SQL
            CREATE TABLE Purchase (
                cname VARCHAR(100) REFERENCES Company,
                pname VARCHAR(100) REFERENCES Product,
                bname INT REFERENCES Buyer,
                PRIMARY KEY (bname, pname) -- (Buyer, Product) 조합이 PK
            );
            ```
          * 화살표가 두 개 일 때 Company ,Product 다있을 때
          * 한 조합은 FK로 묶고 하나는 UNIQUE로 묶음 -> 중복이 없게끔
          * ```SQL
            CREATE TABLE Purchase (
                bname INT REFERENCES Buyer,
                pname VARCHAR(100) REFERENCES Product,
                cname VARCHAR(100) REFERENCES Company,

                -- 1) (Buyer, Product) 조합으로 Company가 단 1개만 결정됨
                PRIMARY KEY (bname, pname),

                -- 2) (Buyer, Company) 조합으로 Product가 단 1개만 결정됨
                UNIQUE (bname, cname)
            );
            ```
          * ![1791436092815](image/lec07/1791436092815.png)
  * **Subclassing : 클래스 상속이랑 같은 아이디어**
    * subclass는 superclass의 세가지를 암묵적으로 받음
      * attribute
      * key

        * ![1791436514989](image/lec07/1791436514989.png)
        * PK name을 상속 받기 때문에 Candy에서 M&M이 milk이면서 dark일 수 없음 차서로 다른 제품 milk M&M , dark M&M 두 개를 넣는게 맞음
        * ```SQL
          CREATE TABLE Product (
          name VARCHAR(100) PRIMARY KEY,
          price INTEGER);

          CREATE TABLE Toy (
          pname REFERENCES Product PRIMARY KEY,
          ...);

          CREATE TABLE Candy (
          pname REFERENCES Product PRIMARY KEY,
          ...);

          # PK이면서 FK
          ```
      * relationship
    * 상속을 지원하는 DBMS가 있지만 표준 코어 SQL에서는 없어서 FK 방식으로만 표현한다
  * **Weak Entity Set : 자기 속성만으로는 key가 안되고 다른 entity set의 key를 빌려와야 유일해지는 entity set**
    * 위 그릠의 Toy,Candy 가 그럼
    * ![1791437120626](image/lec07/1791437120626.png)
    * 대학 축구 팀으로는 key가 안되므로 대학 이름까지 가져와서 PK가 되는 것
    * weak entity 는 이중선으로 표현
* **Union Types : 어떤 entity가 맺는 관계의 상대방이 A종류이거나 B 종류 일 때  A|B 인 상황**

  * 예시 : 윈도우하고 맥을 직원한테 나눠줄 때 직원한테 한 대를 줄 때 어떻게 설계를 하지 ownsW 하고 ownsM에 row 추가 -> 총 두 대
  * 해결 방법 : 위에 labtop이라는 부모 entity set을 만듬
  * ![1791437462868](image/lec07/1791437462868.png)
  * ```SQL
    CREATE TABLE Laptop   (id INT PRIMARY KEY);
    CREATE TABLE Windows  (id INT REFERENCES Laptop PRIMARY KEY, make VARCHAR(64), model VARCHAR(64));
    CREATE TABLE Mac      (id INT REFERENCES Laptop PRIMARY KEY, processor VARCHAR(64));
    CREATE TABLE Employee (eid INT PRIMARY KEY, name VARCHAR(100), laptopId INT REFERENCES Laptop);
    ```
* **Integrity constraints**

  * CHECK(condition)
    * 해당 조건은 항상 참이어야한다고 DBMS한테 약속시키는 것 어기는 INSERT/UPDATE는 거부
    * 종류
      * Attribute constraint : ex -> age INT CHECK(age >12 AND age <120 ) ,컬럼 하나의 값
      * Tuple constraint : ex CHECK(email IS NOT NULL) , 한 row 안의 여러 컬럼 관계
      * ![1791446677706](image/lec07/1791446677706.png)
      * 컴럼 정의 안에 쓰면 attribute-level , 컬럼 목록 맨 끝에 따로 한 줄로 쓰면 tuple
    * 해당 제약은 row하나만 보면 돼서 DBMS가 쉽게(싸게) 검사함
  * Gloabl Assertions
    * ![1791446871569](image/lec07/1791446871569.png)
    * row만 보지 않고 여러 테이블 여러 row에 걸친 DB전체 조건을 검사한다.
    * 비쌈 , 그래서 실무에는 안씀 , 드물게 trigger 연습으로 쓰임
    * Referential Constraints

      * 참조하는 쪽과 참조당하는 쪽에서 서로 PK하고 FK쪽을 건들이면 값이 깨짐 그래서 어떤 약속을 통해서 지키는 지에 대한 내용
      * 4가지 약속
        * 복붙하기
        * CASADE
          * ![1791447200987](image/lec07/1791447200987.png)
* **Getting Design Wrong**
* 
* 
* 
* 
* 
* 
* 
* 

---
