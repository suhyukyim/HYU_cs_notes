---
title: 복사 생성자, 연산자 오버로딩, static
label: 11주
course: csp
type: 정리본
order: 11
tags: [copy constructor, 얕은 복사, 깊은 복사, operator=, operator overloading, friend, static 멤버]
visibility: public
summary: 복사 생성자가 불리는 때와 얕은 복사의 위험, 대입 연산자와의 차이, 멤버·비멤버 연산자 오버로딩, 클래스가 공유하는 static 멤버
---

## 복사 생성자

같은 클래스 객체로 **새 객체를 만들 때** 불린다.

```cpp
MyString(const MyString& other);
```

불리는 때:

1. `MyString b = a;` 또는 `MyString b(a);` (초기화)
2. 함수에 객체를 **값으로** 넘길 때
3. 함수가 객체를 **값으로** 돌려줄 때

매개변수는 반드시 **참조**다. 값으로 받으면 받는 순간 또 복사 생성자가 필요해서 끝없이 불린다.

## 얕은 복사 vs 깊은 복사

직접 안 만들면 컴파일러가 **멤버를 그대로 복사하는** 복사 생성자를 만들어 준다. 멤버가 포인터면 **주소만** 복사된다(얕은 복사).

- 두 객체가 같은 heap 메모리를 가리킨다.
- 한쪽을 바꾸면 다른 쪽도 바뀐다.
- 둘 다 소멸될 때 **같은 메모리를 두 번 delete** → 프로그램이 죽는다.

그래서 포인터 멤버가 있으면 **깊은 복사**를 직접 쓴다.

```cpp
MyString(const MyString& o) {
  len = o.len;
  str = new char[len + 1];
  strcpy(str, o.str);
}
```

## 대입 연산자

**이미 있는 객체**에 다른 객체를 넣을 때 불린다. `b = a;`

```cpp
MyString& operator=(const MyString& o) {
  if (this == &o) return *this;   // 자기 대입
  delete[] str;                   // 원래 것 해제
  len = o.len;
  str = new char[len + 1];
  strcpy(str, o.str);
  return *this;                   // a = b = c 를 위해
}
```

`MyString b = a;`는 `=`가 보여도 **복사 생성자**다. 새로 만드는 중이니까.

## 연산자 오버로딩

`a + b`는 사실 `a.operator+(b)` 또는 `operator+(a, b)`다.

| | 멤버 함수 | 비멤버 함수 |
|---|---|---|
| 모양 | `V operator+(const V& r) const` | `V operator+(const V& l, const V& r)` |
| 왼쪽 피연산자 | 자기 자신(`this`) | 첫 번째 매개변수 |
| private 접근 | 됨 | `friend`로 선언해야 됨 |

`cout << p`는 왼쪽이 `ostream`이라 내 클래스의 멤버로 만들 수 없다. 그래서 비멤버 + friend로 만든다.

```cpp
friend ostream& operator<<(ostream& os, const Point& p) {
  os << p.x << " " << p.y;
  return os;   // cout << a << b 를 위해
}
```

### ++ 앞과 뒤

```cpp
Date& operator++();      // ++d : 바꾸고 자기 자신을 참조로
Date  operator++(int);   // d++ : 복사본을 남기고 바꾼 뒤 복사본을 값으로
```

뒤쪽 `int`는 값이 없는 **구분용** 매개변수다.

`!=`는 `return !(*this == r);`처럼 `==`를 재사용하면 된다.

## static 멤버

모든 객체가 **하나를 공유하는** 멤버. 예금 상품의 이자율처럼 한 번 바꾸면 모든 계좌에 적용돼야 하는 값.

```cpp
class Date {
  static int count;          // 선언
public:
  static int getCount() { return count; }
};
int Date::count = 0;         // 클래스 밖에서 정의 (static 안 붙임)
```

- 객체가 없어도 `Date::getCount()`로 부를 수 있다.
- static 함수에는 `this`가 없어서 **일반 멤버 변수를 못 쓴다**. static 멤버와 매개변수는 쓸 수 있다.

## 헷갈렸던 것

- `MyString b = a;`가 대입이 아니라 복사 생성이라는 것. **새로 만들면 복사 생성자, 이미 있으면 대입**.
- 개수를 세는 static 변수가 있으면 **복사 생성자에서도** `count++` 해야 한다. 기말 Date 손코딩에서 빼먹기 쉬운 곳이었다.
- static 함수가 못 쓰는 건 "일반 멤버 변수"뿐이다. 매개변수로 받은 객체의 멤버는 쓸 수 있다.
- `++`는 `return *this;`, `<<`는 `return os;`. 반환을 빼먹으면 이어 쓰기가 안 된다.
- 기말 족보에 "복사 생성자의 얕은 복사 오류 찾고 고치기"가 있었다.
