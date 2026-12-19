---
title: DB 애플리케이션 개발
label: 교재
course: db
type: 정리본
order: 6.9
tags: [embedded SQL, JDBC, ODBC, cursor, impedance mismatch, host variable]
visibility: public
summary: 프로그램 안에서 SQL을 쓸 때 풀어야 할 세 문제, Embedded·API·CLI 세 방식 비교, 커서 4단계
---

## 왜 필요한가

SQL은 데이터를 꺼내고 바꾸는 데 특화된 언어라 그것만으로 앱 전체를 만들 수는 없다. 그래서 C나 Java 같은 **호스트 언어 안에서 SQL을 부르는데**, 이때 풀어야 할 문제가 세 가지 있다.

1. **Connection**: 어느 DB에 붙을지
2. **Host variable**: SQL이 프로그램 변수를 쓰고, 결과를 변수로 받기
3. **Impedance mismatch**: SQL 결과는 개수 제한 없는 레코드 집합인데, C 같은 언어엔 그런 자료구조가 없다 → **cursor**로 한 번에 한 튜플씩 받는다

## 세 가지 방식

| | Embedded SQL | API (JDBC) | CLI (ODBC) |
|---|---|---|---|
| SQL 넣는 법 | 코드에 `EXEC SQL ...;` → **전처리기**가 함수 호출로 바꿈 | 라이브러리에 **SQL 문자열** 전달 | DBMS에 독립적인 **함수 호출**, 드라이버가 번역 |
| connection | `EXEC SQL CONNECT TO ...` | `DriverManager.getConnection(...)` | handle 할당 → `SQLConnect` |
| host variable | DECLARE SECTION에 선언, SQL 안에서 `:var` | `?` 자리표시자 + `setInt(1, sid)` | `SQLBindCol`로 결과 컬럼을 버퍼에 연결 |
| impedance mismatch | DECLARE CURSOR → OPEN → FETCH INTO → CLOSE | **ResultSet이 커서**, `while (rs.next())` | `SQLFetch` 반복 |
| 장점 | 정적 쿼리를 컴파일 때 검사, 보통 빠름 | 전처리기가 없어 디버깅 쉬움 | 특정 DBMS·OS에 안 묶임 |
| 단점 | 디버깅 어려움, 전처리기가 벤더에 묶임 | 라이브러리가 언어에 묶임 | 저수준 최적화 어려움 |

한 줄로: **API 방식은 컴파일러를 바꾸지 않고 DB 호출 라이브러리를 더하는 것**, Embedded는 전처리기가 SQL을 호출 코드로 바꿔주는 것.

## 커서 4단계 (Embedded SQL)

```c
EXEC SQL BEGIN DECLARE SECTION;
  char  c_sname[20];
  short c_minrating;
  float c_age;
EXEC SQL END DECLARE SECTION;

EXEC SQL DECLARE sinfo CURSOR FOR          /* 1. 선언 */
  SELECT S.sname, S.age
  FROM Sailors S
  WHERE S.rating > :c_minrating
  ORDER BY S.sname;

EXEC SQL OPEN sinfo;                        /* 2. 열기 */
do {
  EXEC SQL FETCH sinfo INTO :c_sname, :c_age;   /* 3. 한 튜플씩 */
} while (strcmp(SQLSTATE, "02000") != 0);   /* 02000 = 더 없음 */
EXEC SQL CLOSE sinfo;                       /* 4. 닫기 */
```

- 결과가 한 행이면 커서 없이 `SELECT ... INTO :변수`.
- NULL을 받을 땐 indicator 변수를 같이 쓴다 (음수면 NULL). C 변수엔 NULL 개념이 없으니까.
- **ORDER BY는 커서에서만** 의미가 있고, ORDER BY에 쓴 필드는 SELECT에도 있어야 한다.
- 컴파일 때 쿼리를 모르면 dynamic SQL: `PREPARE ... FROM :문자열` → `EXECUTE`.

## JDBC 핵심

```java
Connection con = DriverManager.getConnection(url, user, password);

PreparedStatement pstmt = con.prepareStatement("INSERT INTO Sailors VALUES(?,?,?,?)");
pstmt.setInt(1, sid);
pstmt.setString(2, sname);
pstmt.setInt(3, rating);
pstmt.setFloat(4, age);
int numRows = pstmt.executeUpdate();     // 바뀐 행 수

ResultSet rs = con.createStatement().executeQuery("SELECT * FROM Sailors");
while (rs.next()) {
    String name = rs.getString(2);
}
```

- `executeUpdate`는 행 수(int), `executeQuery`는 ResultSet.
- `setAutoCommit(false)`면 `commit()`, `rollback()`을 직접 부른다.

## 헷갈렸던 것

- 세 문제 중 커서가 푸는 건 **impedance mismatch**다. host variable과 헷갈리지 말 것.
- 강의 슬라이드 예제 코드는 OPEN이 빠져 있었다. 답안에는 선언, 열기, 가져오기, 닫기 네 단계를 다 쓴다.
- JDBC는 슬라이드에서 "모듈 방식 예시"로도, "API 방식"으로도 불렸다. 같은 것이다.
