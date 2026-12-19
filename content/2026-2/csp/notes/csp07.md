---
title: 상속
label: 7주
course: csp
type: 정리본
order: 7
tags: [inheritance, protected, 생성 순서, 소멸 순서, overriding, 상속 접근, is-a]
visibility: public
summary: 부모의 멤버를 물려받는 상속, protected, 생성·소멸 순서, 오버라이딩과 부모 함수 부르기, 상속 방식에 따른 접근 권한
---

## 상속이란

이미 있는 클래스(부모, base)의 멤버를 물려받아 새 클래스(자식, derived)를 만든다. **is-a** 관계일 때 쓴다. 학생은 사람이다.

```cpp
class Person { protected: string name; public: void talk(); };
class Student : public Person { int id; public: void study(); };
```

## 접근 권한

| | 클래스 안 | 자식 클래스 안 | 밖 |
|---|---|---|---|
| public | O | O | O |
| protected | O | O | X |
| private | O | **X** | X |

부모의 private 멤버도 자식 객체 안에 **존재는 하지만** 자식이 직접 이름으로 쓸 수는 없다. 부모의 public/protected 함수를 거쳐야 한다.

### 상속 방식

`class C : 방식 P`의 방식에 따라, 부모 멤버가 자식 안에서 **최대 그 수준까지 낮아진다**.

| 부모에서 | public 상속 | protected 상속 | private 상속 |
|---|---|---|---|
| public | public | protected | private |
| protected | protected | protected | private |
| private | 접근 불가 | 접근 불가 | 접근 불가 |

실제로 쓰는 건 거의 public 상속이다.

## 생성과 소멸 순서

생성: **부모 생성자 → 멤버 객체 생성자 → 자기 생성자 본문**
소멸: 정확히 **반대**. 자기 소멸자 본문 → 멤버 → 부모.

부모 생성자에 인자를 넘기려면 초기화 리스트에서 부른다.

```cpp
Student(string n, int i) : Person(n), id(i) {}
```

안 쓰면 부모의 **기본 생성자**가 불린다. 부모에 기본 생성자가 없으면 에러.

## 오버라이딩

자식이 부모와 **같은 이름, 같은 매개변수**의 함수를 다시 정의하는 것. 자식 객체로 부르면 자식 것이 불린다. 부모 것을 부르고 싶으면 `Person::talk();`.

오버로딩(같은 이름, 다른 매개변수, 같은 범위)과 헷갈리지 말 것. 그리고 자식이 같은 이름 함수를 하나라도 정의하면 부모의 **같은 이름 함수들이 전부 가려진다**(name hiding).

## 헷갈렸던 것

- 생성 순서를 "부모 → 자기"로만 외웠다가 **멤버 객체**를 빼먹었다. 부모 → **멤버** → 본문.
- 소멸자가 몇 번 불리는지 세는 문제: 객체마다, 그리고 부모 부분과 멤버 부분까지 각각 불린다.
- "public/private/protected 상속에서의 차이"는 중간 기출이었다. 표의 대각선이 아니라 **둘 중 더 엄한 쪽**을 고르면 된다.
