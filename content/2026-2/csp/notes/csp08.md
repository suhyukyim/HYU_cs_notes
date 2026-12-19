---
title: 다형성 1 — 가상 함수
label: 8주
course: csp
type: 정리본
order: 8
tags: [polymorphism, 부모 포인터, object slicing, virtual, 정적 바인딩, 동적 바인딩, 가상 소멸자]
visibility: public
summary: 부모 포인터로 자식 객체를 가리키기, 객체 슬라이싱, virtual로 실행 중에 함수를 고르는 동적 바인딩, 가상 소멸자
---

## 부모 포인터와 참조

**부모 타입 포인터/참조는 자식 객체를 가리킬 수 있다.** 학생은 사람이니까. 반대(자식 포인터로 부모 객체)는 안 된다.

```cpp
Student st;
Person* p = &st;    // OK
Person& r = st;     // OK
p->study();         // 에러: Person에는 study가 없음
```

부모 포인터로는 **부모에 있는 멤버만** 보인다.

여러 종류 객체를 부모 포인터 배열 하나에 담아 한꺼번에 다룰 수 있다는 게 이 장의 출발점이다.

## 객체 슬라이싱

```cpp
Dog dog;
Animal bad = dog;   // 복사: 자식 부분이 잘려 나감
bad.makeSound();    // Animal 것이 불림
```

포인터나 참조가 아니라 **값으로 복사**하면 부모 부분만 남는다.

## 바인딩

어떤 함수를 부를지 정하는 것.

| | 정적 바인딩 | 동적 바인딩 |
|---|---|---|
| 정하는 때 | **컴파일 때** | **실행 때** |
| 기준 | 포인터/참조의 **타입** | 가리키는 **실제 객체** |
| 조건 | 기본 | 함수가 `virtual` + 포인터·참조로 호출 |

```cpp
class Animal { public: virtual void makeSound() { cout << "(none)"; } };
class Dog : public Animal { public: void makeSound() { cout << "bark"; } };

Animal* a = new Dog;
a->makeSound();     // virtual이라 "bark"
```

부모에서 `virtual`이면 자식에서 같은 함수는 `virtual`을 안 써도 자동으로 가상 함수다.

## 가상 소멸자

```cpp
A* pa = new AA;
delete pa;   // ~A가 virtual이면 ~AA → ~A, 아니면 ~A만
```

부모 포인터로 자식 객체를 `delete`할 일이 있거나 가상 함수가 하나라도 있으면 **부모 소멸자를 virtual로** 해야 한다. 안 하면 자식 소멸자가 안 불려서 자식이 잡은 메모리가 샌다.

생성자는 virtual이 될 수 없다. 만들 때는 정확한 타입을 알아야 하니까.

## 헷갈렸던 것

- 중간 오답에서 **정적/동적 바인딩을 반대로** 외웠다. 정적 = 컴파일 때 = 포인터 타입, 동적 = 실행 때 = 실제 객체.
- "가상 함수일 때 생성자·소멸자 출력 순서"가 중간 기출이었다. 생성은 부모 → 자식, `delete` 부모포인터는 virtual이면 자식 → 부모, 아니면 부모만.
- 다형성 종류: 오버로딩(ad hoc), 템플릿(parametric), 가상 함수(subtype). 템플릿과 캐스팅을 바꿔 골라 여러 번 틀렸다.
