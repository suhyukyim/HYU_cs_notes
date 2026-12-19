---
title: 템플릿
label: 12주
course: csp
type: 정리본
order: 12
tags: [function template, class template, 타입 추론, 특수화, 멤버 템플릿, this->]
visibility: public
summary: 타입을 매개변수로 받는 함수·클래스 템플릿, 타입이 정해지는 때, 특수화, 템플릿 부모의 멤버를 쓸 때 this->가 필요한 이유
---

## 왜 템플릿인가

`int`용, `double`용 `max`를 따로 쓰면 코드가 똑같이 반복된다. 타입을 **매개변수**로 빼 두면 컴파일러가 필요한 타입마다 코드를 찍어 낸다.

```cpp
template <typename T>
T myMax(T a, T b) { return a > b ? a : b; }

myMax(3, 5);          // T = int
myMax(2.5, 1.0);      // T = double
myMax<double>(3, 2.5);// 직접 지정
myMax(3, 2.5);        // 에러: T가 int인지 double인지 모호
```

## 클래스 템플릿

```cpp
template <typename T>
class Box {
  T value;
public:
  Box(T v) : value(v) {}
  T get() const;
};

template <typename T>
T Box<T>::get() const { return value; }   // 밖에서 정의할 때도 template 줄과 <T>

Box<int> b(3);   // 객체를 만들 때 T를 정함
```

- 클래스 템플릿은 보통 T를 **직접** 적는다. `Box<int>`.
- 멤버 함수 정의도 **헤더에** 둔다. 쓰는 곳에서 타입이 정해져야 코드를 만들 수 있으니까.

### 멤버 함수 템플릿

클래스 템플릿 안에 또 템플릿 함수를 둘 수 있다. 클래스의 T는 **객체를 만들 때**, 멤버 함수의 U는 **부를 때마다** 정해진다.

## 특수화

특정 타입만 다르게 처리하고 싶을 때.

```cpp
template <>
const char* myMax<const char*>(const char* a, const char* b) {
  return strcmp(a, b) > 0 ? a : b;   // 주소 말고 글자로 비교
}
```

## 템플릿과 상속

```cpp
template <typename T>
class Level : public Experience<T> {
  void up() { this->exp += 1; }   // 그냥 exp 라고 쓰면 에러
};
```

T가 정해지기 전에는 부모 `Experience<T>`가 어떤 모습일지 몰라서, 컴파일러가 이름을 찾을 때 **부모 안을 보지 않는다**. `this->`를 붙이면 "내 멤버니까 T가 정해진 뒤에 찾아라"가 된다.

| 부모 | `exp`만 쓰면 |
|---|---|
| `Experience<T>` | 에러 → `this->exp` |
| `Experience<int>` | 됨 |
| 일반 클래스 | 됨 |

## 헷갈렸던 것

- `myMax("Mary", "Mine")`은 글자가 아니라 **주소**를 비교한다. 큰따옴표는 `const char*`라서. 특수화가 필요한 이유.
- `'exp' was not declared in this scope` 에러가 나오면 템플릿 부모의 멤버에 `this->`를 빼먹은 것.
- 이름이 내 클래스에도 있고 부모에도 있으면 `부모<T>::이름`, 부모에만 있으면 `this->이름`.
- 기말 직전 오답이 계속 템플릿에서 나왔다. 오류 예시를 가리고 맞혀 보는 게 가장 효과가 좋았다.
