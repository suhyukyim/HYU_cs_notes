---
title: STL 1 — vector와 iterator
label: 13주
course: csp
type: 정리본
order: 13
tags: [STL, container, vector, iterator, auto, 2차원 vector, vector of pointer]
visibility: public
summary: 컨테이너·반복자·알고리즘으로 이루어진 STL, 크기가 저절로 늘어나는 vector와 그 함수들, 반복자로 순회하기
---

## STL

**Standard Template Library**. 템플릿으로 만든 표준 자료구조와 알고리즘 모음이다.

- **컨테이너**: 원소를 담고 관리하는 객체 (vector, list, set, map ...)
- **반복자**: 컨테이너 안의 원소를 가리키는 포인터 같은 객체
- **알고리즘**: 반복자 범위를 받아 일하는 함수 (sort, find ...)

## vector

크기가 **실행 중에 저절로 늘어나는 배열**이다. 원소가 메모리에 **연속으로** 놓인다.

```cpp
#include <vector>
vector<int> v;          // 빈 것
vector<int> w(5, 0);    // 0이 5개
v.push_back(3);         // 끝에 추가
v.pop_back();           // 끝에서 제거
v[0]; v.at(0);          // at은 범위 밖이면 예외
v.size(); v.empty(); v.clear();
v.front(); v.back();
```

- `size`는 들어 있는 개수, `capacity`는 다시 할당하지 않고 담을 수 있는 개수.
- 중간 삽입·삭제 `insert`, `erase`는 뒤 원소를 다 밀어야 해서 느리다.

## 반복자

```cpp
for (vector<int>::iterator it = v.begin(); it != v.end(); ++it)
  cout << *it;

for (auto it = v.begin(); it != v.end(); ++it) ...   // auto로 짧게
for (int x : v) ...                                   // 범위 기반 for
```

- `begin()`은 첫 원소, `end()`는 **마지막 원소의 다음** 위치다. `*v.end()`는 쓰면 안 된다.
- `++`, `--`로 이동, `*`로 값, `==`, `!=`로 비교.
- `erase(it)`는 지운 원소의 **다음** 원소를 가리키는 반복자를 돌려준다. 지우면서 돌 때는 `it = v.erase(it);`.

## 클래스와 포인터를 담기

- `vector<Student>`: 객체를 **복사해서** 담는다.
- `vector<Student*>`: 주소만 담는다. 원소를 `new`로 만들었다면 vector가 사라질 때 **직접 delete**해야 한다. vector는 포인터만 지우고 가리키는 객체는 안 지운다.

## 2차원 vector

```cpp
vector<vector<int>> m(3, vector<int>(4, 0));   // 3×4, 0으로
m[1][2] = 5;
```

## 헷갈렸던 것

- `end()`는 마지막 원소가 아니라 **그 다음**이다.
- `erase`는 다음 원소를 돌려준다. `erase` 후 원래 반복자를 계속 쓰면 안 된다.
- 포인터를 담은 vector는 `clear()`해도 객체는 안 지워진다. 메모리 누수 문제로 나오기 좋다.
