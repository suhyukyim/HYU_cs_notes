---
title: 구조체, 네임스페이스, 함수 오버로딩
label: 3주
course: csp
type: 정리본
order: 3
tags: [struct, typedef, 화살표 연산자, namespace, overloading, const 포인터, 기본 매개변수]
visibility: public
summary: C 구조체에서 C++ struct·class로, 이름 충돌을 막는 namespace, 같은 이름 함수를 여러 개 두는 오버로딩, const 포인터와 기본 매개변수
---

## C의 구조체

여러 값을 하나로 묶는 사용자 정의 타입이다. 학생 이름, 학번, 점수를 배열 여러 개로 따로 들고 다니는 대신 하나로 묶는다.

```c
typedef struct { int xpos; int ypos; } Point;
Point p1 = {10, 20};          // 배열처럼 초기화
Point* pp = &p1;
pp->xpos = 5;                 // (*pp).xpos 와 같음
```

- 구조체를 함수에 **값으로** 넘기면 복사본이 간다. 원본을 바꾸려면 포인터로 넘긴다.
- 바꿀 생각이 없으면 `const Point*`로 넘겨서 복사도 피하고 실수도 막는다.

## C의 struct vs C++의 struct

| | C | C++ |
|---|---|---|
| typedef | 보통 필요 | 필요 없음, 이름이 바로 타입 |
| 멤버 함수 | 없음 | 있음 |
| 접근 제어 | 전부 공개 | public / private / protected |

## struct vs class (C++)

**거의 같다.** 차이는 하나, **기본 접근 권한**뿐이다.

- `struct`: 아무것도 안 쓰면 **public**
- `class`: 아무것도 안 쓰면 **private**

private 멤버는 밖에서 못 건드리니 public 함수(setter, getter)를 통해 바꾼다. 멤버 함수를 클래스 밖에서 정의할 때는 `void Stock::buy(...)`처럼 `::`로 소속을 적는다.

## namespace

라이브러리 두 개가 같은 이름 `func()`를 가지면 어느 걸 부를지 모른다. 그래서 이름에 **성(姓)**을 붙인다.

```cpp
namespace first  { void func(); }
namespace second { void func(); }
first::func();
using namespace first;   // 이후로는 func()만 써도 first 것
```

표준 라이브러리는 전부 `std` 안에 있다. `std::cout`, `std::string`.

## 함수 오버로딩

이름은 같고 **매개변수의 개수, 타입, 순서**가 다른 함수를 여러 개 둘 수 있다.

- **반환형만 다른 건 안 된다.** 반환형은 시그니처에 안 들어간다.
- 딱 맞는 게 없으면 **형 변환**으로 맞출 수 있는 걸 찾는다. `print(int, int)`만 있으면 `print(1990.3, 10)`도 불린다.
- 포인터의 `const`는 구분된다. `f(char*)`와 `f(const char*)`는 다른 함수.

## const와 포인터

```cpp
const char* p;      // 가리키는 값을 못 바꿈, 주소는 바꿀 수 있음
char* const p = &c; // 주소를 못 바꿈, 값은 바꿀 수 있음 (선언할 때 초기화 필수)
```

## 기본 매개변수

```cpp
void printDate(int year = 2021, int month = 1, int day = 1);
printDate();          // 셋 다 기본값
printDate(2020, 8);   // day만 기본값
```

- 기본값은 **오른쪽부터** 채운다. 중간을 건너뛰는 `printDate(, , 30)`은 안 된다.
- 기본값은 **선언에** 쓴다.
- `printDate()`라는 매개변수 없는 함수가 따로 있으면 `printDate()` 호출이 **모호해서 에러**.

## 헷갈렸던 것

- 중간 오답에서 **struct와 class의 기본 접근을 반대로** 외워서 여러 번 틀렸다. "class는 비밀(private)"로 외웠다.
- `const`의 위치는 **`*` 기준으로 옆에 있는 걸 못 바꾼다**. `const int* | p`면 값, `int* | const p`면 주소가 고정.
- 기본값이 있는 함수도 오버로딩 후보에 들어간다. 그래서 위처럼 모호해질 수 있다.
