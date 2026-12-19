---
title: 물리 설계와 인덱스
label: lec09
course: db
type: 정리본
order: 9
tags: [인덱스, B+ tree, 디스크 I/O]
visibility: public
summary: 디스크 위의 릴레이션, 인덱스 종류, B+ 트리, 클러스터드와 언클러스터드
source: lec09.md
---
지금까지

Conceptual Model (개념 모델) - ER 다이어그램

Relaitonal Model (관계형 모델) - 스키마 + 제약 조건

-> Conceptual schema(개념 스키마) , 정규화

-> 이제 Physical Schenma(물리 스키마) -인덱싱

## **From Relation to Files**

- **Hard Reality of Hard DIsks**

  - ![1791692396240](image/lec09/1791692396240.png)
  - 회전 속도 ( ~ 7200RPM) , 플래터(원판) 수 (1~30) , 트랙 수 ( <= 10000) , 트랙방 바이트 수 ( 105MB)
    - 디스크 접근 특성
      - Disk latency(디스크 지연) = 요청한 시점부터 데이터가 메모리에 올라오기까지 걸리는 시간
        - Seek time(탐색 시간) : 헤드가 원하는 트랙에 도달하는 시간 -> 10~40ms
        - Rotational latency(회전 지연) : 원하는 섹터가 밑으로 들어오는 시간 -> 약 5ms
        - Bandwidth(대역폭) : 보통 40~80 ms
        - 디스크 지연은 메모리보다 훨씬 크다
        - 한 번 읽기 비용 = seek+rotational + transfer (앞에 두 개가 대부분)
        - 메모리 접근은 100ns  , 슬라이드 상 비용은 대략 5ms -> 메모리 접근이 약 10만 번 일어남
        - DB 성능 = 디스크 I/O를 몇 번 하느냐로 거의 결정된다
    - 디스크는 어떻게 조직되는가
      - page 또는 block 으로 덩어리 단위로 조직
      - 디스크에서 가까이 있는(같은 블록에 있는) 데이터는 함께 읽힌다 -> 블로 통째로 한 번에 메인 메모리에 올림
      - 디스크는 1바이트만 달라고 해도 블록 전체를 줌 -> 어처피 해당 블록 찾는데 seek/roatiotion 비용을 치렀으니 다 줌
      - 그래서 비용단위는 튜플 몇 개가 아닌 블록 몇 개 (I/O 몇번)
      - 블록 단위니깐 같이 쓰일 데이터를 같은 블록에 넣으면 효율이 좋아진다(결론)
    - Caching , Buffering ( 캐싱 / 버퍼링)
      - 블록 전체를 읽어서 메인 메모리의 캐시 영역에 저장해놨다가 필요할 때 씀
      - 인덱스 설계의 목표 = 디스크 I/O 줄이기 + 한 번 올린 블록 최대한 활용하기
- **Representing Relations**

  - lots of representing , 표현 방식은 많음
    - Physical data in independence (물리적 데이터 독립성)-> 저장 방식을 바꿔도 SQL은 안변함 -> 선택할 수 있는 저장 방식이 많다
    - Row-store (행 저장) : 한 튜플을 통째로 읽기 좋음 -> SELECT *   가능
    - Column- store (열 저장)  : 특정 컬럼만 쭉 읽기 좋음 -> SELECT AVG(price) 같은 분석(OLAP) 유용
  - Representing Relaion
    - ![1791693473072](image/lec09/1791693473072.png)
    - Heap File : 파일이 정렬되지 않음 , 새 튜플을 아무 빈곳이나 끝에 넣음 -> 삽입이 빠르지만 찾으려면 전부 봐야함
    - Sequential File : 파일이 무언가를 기준으로 정렬됨 (포통 PK 기준) -> 정렬 기준으로 컬럼을 찾거나 범위를 읽을 때 유용 하지만 삽입할 때 순서 유지 비용이 있다
    - 해당 file 구조가 나중에 clustered(sequence) , unclustered (heap)으로 이어짐
    - 릴레이션 표현의목표
      - DBMS는 테이블 파일을 디스크의 contiguous chunks(연속된 덩어리)에 저장하려고함 , 순차가 랜덤보다 읽기가 빨라서
      - DBMS는 불필요하게 테이블 데이터를 메모리에 복사하는 걸 최소화함 -> 한 번에 블록 하나 씩 , 메모리에 올린 블록은 알뜰하게 다 써서 디스크에 다시 가져오지 않게 한다.
      - 순차 읽기: 헤드가 한 번 자리 잡으면 원판이 돌면서 쭉 읽힘 ( seek 1회)
      - 랜덤 읽기 : 블록마다 헤드를 옮겨야함 -> 블록마다 seek
- **Querying a Relation**
- ![1791694075017](image/lec09/1791694075017.png)

  - linear search
  - Q에 대한 이유 :

    - 1. 테이블은 디스크에 있음 , 모든 블록은 디스크에서 읽어와야하고 디스크 I/O 한 번은 메모리 접근의 약 10만 배 비용
      2. 결과가 한 두개 여도 조건과 무관한 블록까지 전부 I/O 함
      3. 테이블이 메모리보다 크면 캐시에 다 못담아서 매번 디스크에 가야함
      4. 문제는 비교연산 N번이 아니라 디스크 블록 I/O를 테이블 크기 / 블록 크기 만큼 해야하는 것
  - 정리 : 같은 O(N) 이라도 N개를 메모리에서 비교하는 것과 N개를 디스크에서 가져와 비교를 하는 것이 더더욱 크다 -> 그래서 indexing을 하는 것

## **Using indices**

- **indexing** : 속성들을 기준으로 행에 직접 접근할 수 있게 해주는 별도의 파일 (원래 저장 방식은 바꾸지 않음)
- **index 파일의 저장 방식** : B+ tree(가장 흔함) , Hash table , bit-map , R-tree , 기타 등등
- **create indices**

  - ```SQL
    CREATE INDEX myIndex ON Flights(date)
    ```
  - 위처럼 SQL문을 입력하면 date에 대한 index file이 생김
  - ![1791694870787](image/lec09/1791694870787.png)
- **using an index**

  - Discussion

    1. 한 테이블에 인덱스를 0개 이상 만들 수 있다.
    2. CREATE INDEX는 한 번만 실행한다 -> 생성하고 저장하는 데 시간이 걸림
    3. 이후 SQL 쿼리들은 빨리지거나 느려지거나 그대로임 -> 결과는 모름 -> 느려질 수 있는 이유 : 데이터가 바뀌면 인덱스도 같이 갱신을 해야하기 때문에 (유지보수)
  - Index Impact
  - ![1791695159326](image/lec09/1791695159326.png)
  - ![1791695217516](image/lec09/1791695217516.png)

    date < - 2001 /01 ~~ -        > 이 부분 모르긴함

* **Multi Indices (다중 인덱스)**
  * ```SQL
    SELECT *
    FROM Flights
    WHERE date = '2010/01/03'
    AND origin = 'SEA';
    ```
  * 인덱스가 origin하고 date 두 개 있음
    * 둘 중 하나만 사용해서 해야함 두 개의 인덱스를 동시에 사용할 수는 없음 -> 조건이 두 컬럼에 걸쳐 있는데 인덱스가 컬럼 별로 있기 때문에 오류 발생 가능성 농후
    * 아니면 다중 속성 인덱스를 이용

      * ```SQL
        CREATE INDEX myIndex12 ON Flights(date, origin);
        ```
      * 이렇게 하면 인덱스를 고를 필요를 없음
  * 다중 속성 인덱스 -> 속성 이어 붙이기한거다
    * ```SQL
      CREATE INDEX myIndex3 ON Flights(date, origin, dest);
      ```
    * 긴 값도 인덱스화 돼서 사전식이 정렬됨
    * date 먼저 정렬 -> 같으면 origin -> dest ->,,,,
    * ![1791696181303](image/lec09/1791696181303.png)
    * 해당 경우 인덱스 정의 순서를 잘지켜야함
    * data , (date,origin) , (date,origin,dest) 처럼 앞에 있는게 있는 상태에서 뒤에 있는 것을 인덱싱 하는 거는 효과가 있지만
    * dest , origin , (origin dest) 이렇게 돼있는거는 효과 x data prefix가 빠져있다
    * where절에서의 순서는 상관없음 그냥 prefix가 있으면 된다 \

## **Implementing Indices**

- **In memory structures**
  - ![1791696631528](image/lec09/1791696631528.png)
- **B+ Trees**
- ![1791696652287](image/lec09/1791696652287.png)
  - B+ tree는 n진(n-ary) 탐색 트리
  - 구성 (노드 크기 등)은 디스크 파라미터에 맞춰 정해진다
  - 인덱스 된 속성은 전부 탐색 트리 안에 있다 ( 그러므로 메모리에 있음)
  - 나머지 속성은 디스크에 있다
  - 노드 크기를 디스크 블록 크기에 맞춘다 -> 한 번 읽을 때 최대한 많이 가져오려고 n진 트리를 씀
- **ON disk (Clustered vs Unclustered)**
  - scans vs selections
    - selection : 비교적 작은 적은 수의 튜프로 충족
      - ex : attribute = 40인 튜플 찾기
      - 보통 성능 목표는 순차 스캔 (full talbe scan)을 이기는 것
    - range scan : 많은 튜플로 충족된다
      - ex : attribute가 (40,85] 인 튜플 찾기
      - 인덱스를 쓸 때 목표는 불필요한 디스크 I/O 최소화
      - 전형적인 트리 기반 구현 : 조건을 만족하는 첫 튜플을 찾은 뒤 , 그 이후 튜플들을 메모리로 로드
    - Clutered index -> 데이터가 이미 정렬된 속성에서 만든 인덱스
      - ```SQL
        CREATE CLUSTERED INDEX DateIndex ON Flights(date)
        ```
      - 테이블 당 clustered index는 하나밖에 못가진다
      - 만드는 법 : 위 코드를 치면 RDBMS가 테이블을 컬럼 순으로 재배치해서 상태를 만듬
      - ![1791698404801](image/lec09/1791698404801.png)
    - Unclustered index : 데이터를 정렬된 순서로 저장하지 않음
      - 구현 시 튜플을 복사 x , 포인터를 저장해서 튜플을 재사용 할 수 있게 함
      - ```SQL
        CREATE UNCLUSTERED INDEX DateIndex ON Flights(date)
        ```
      - 인덱스 자체는 data 순으로 정렬돼있지만 데이터 파일 다른 순서 , 튜플을 복사하지 않고 어디 있는지 포인터만 만들고 있음
      - ![1791698423484](image/lec09/1791698423484.png)
      - range scan을 하면 linear 보다 안좋은 결과가 나올 수도 있음
    - 69pg??
- **Using indices**
  - 인덱스 선택 문제
    - 워크로드(빈도 ,범위 , 읽기 ,쓰기) 를 보고 설계
