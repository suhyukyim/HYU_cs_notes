---
title: 예외 처리
label: 15주
course: csp
type: 정리본
order: 15
tags: [try, throw, catch, 표준 예외, what, stack unwinding, rethrow, 메모리 누수]
visibility: public
summary: 오류를 던지고 받는 try·throw·catch, 타입으로 catch를 고르는 규칙, 표준 예외, 스택 되감기와 예외 중 메모리 정리
---

## 왜 예외인가

오류를 반환값으로 알리면 호출하는 쪽이 매번 검사해야 하고, 정상 값과 오류 값이 섞인다. 예외는 오류가 난 곳에서 **던지고**, 처리할 수 있는 곳에서 **받는다**.

```cpp
try {
  if (denom == 0) throw runtime_error("division by zero");
  cout << num / denom;
} catch (const runtime_error& e) {
  cout << e.what();
}
```

## 실행 흐름

1. `throw`를 만나면 **그 아래 줄은 건너뛴다**.
2. 블록을 빠져나가며 그 사이 **지역 객체의 소멸자**가 불린다.
3. 위에서부터 타입이 맞는 **첫 번째 catch 하나만** 실행된다.
4. 그다음 try-catch **뒤의 줄**로 이어진다.

## catch 고르기

- **타입**으로 고른다. `throw 3`은 `catch(int)`, `throw "msg"`는 `catch(const char*)`.
- 자식 예외는 부모 타입 catch로 잡힌다. 그래서 **자식 catch를 먼저** 써야 한다. 부모가 위에 있으면 자식 catch까지 못 간다.
- `catch(...)`은 모든 예외를 받는다. 맨 마지막에 둔다.
- 참조로 받는다(`const T&`). 값으로 받으면 복사되고 슬라이싱이 생긴다.

## 표준 예외

`<stdexcept>`의 `exception`을 부모로 하는 계층이다. `what()`이 메시지를 돌려준다.

- `runtime_error`, `overflow_error` 등: 실행해 봐야 아는 오류
- `logic_error` → `invalid_argument`, `out_of_range` 등: 코드 논리 오류
- `vector::at`은 범위 밖이면 `out_of_range`, `stoi("abc")`는 `invalid_argument`, `new`가 실패하면 `bad_alloc`.

## 잡히지 않은 예외

어느 catch에도 안 맞으면 호출한 함수로 계속 올라가고, `main`까지 올라가도 안 잡히면 `terminate()`로 프로그램이 끝난다.

## 스택 되감기와 정리

예외가 함수들을 거슬러 올라가는 동안 각 함수의 지역 객체는 소멸자가 불린다(**stack unwinding**). 하지만 **`new`로 잡은 메모리는 자동으로 해제되지 않는다**.

```cpp
void f() {
  int* p = new int[100];
  try {
    g();                 // 여기서 예외가 나면
  } catch (...) {
    delete[] p;          // 정리하고
    throw;               // 그 예외를 그대로 다시 던짐
  }
  delete[] p;
}
```

`throw;`는 받은 예외를 **그대로 다시** 던진다(rethrow).

## 헷갈렸던 것

- `throw "에러"`는 `catch(string)`으로 안 잡힌다. 큰따옴표는 `const char*`.
- `int`끼리 나누면 `return num / denom;`의 결과가 double 반환형이어도 이미 정수 나눗셈이다. `7/2`는 3이고, `cout`은 `3.0`을 `3`으로 찍는다.
- 예외 출력 순서 문제는 위의 4단계(아래 줄 건너뜀 → 소멸자 → 첫 catch 하나 → 뒤 줄)로 풀면 된다.
- 기말 족보에 "throw 이후 delete 호출로 메모리 누수 해결하기"가 있었다. `catch(...) { delete p; throw; }` 패턴.
