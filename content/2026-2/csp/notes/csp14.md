---
title: STL 2 — 여러 컨테이너와 알고리즘
label: 14주
course: csp
type: 정리본
order: 14
tags: [list, stack, queue, deque, set, map, sort, find, string]
visibility: public
summary: 순서대로 담는 list·stack·queue·deque, 값으로 찾는 set·map, sort와 find 같은 알고리즘, string 변환 함수
---

## 순서 컨테이너

| | 특징 | 넣고 빼기 | `[]` |
|---|---|---|---|
| vector | 연속 메모리, 끝에서 빠름 | `push_back`, `pop_back` | O |
| deque | 양쪽 끝에서 빠름 | `push_front/back`, `pop_front/back` | O |
| list | 이중 연결 리스트, **중간 삽입·삭제가 빠름** | `push_front/back`, `insert`, `erase` | X |
| stack | 나중에 넣은 게 먼저 나옴 (LIFO) | `push`, `pop`, `top` | X |
| queue | 먼저 넣은 게 먼저 나옴 (FIFO) | `push`, `pop`, `front`, `back` | X |

- stack과 queue는 **반복자도 없다**. 하나씩 꺼내면서 봐야 한다.
- `pop()`은 값을 **돌려주지 않는다**. `top()`이나 `front()`로 본 다음 `pop()`.

### stack으로 괄호 검사

```cpp
bool check(const string& s) {
  stack<char> st;
  for (char c : s) {
    if (c == '(' || c == '{' || c == '[') st.push(c);
    else if (c == ')' || c == '}' || c == ']') {
      if (st.empty()) return false;
      char t = st.top(); st.pop();
      if ((c == ')' && t != '(') || (c == '}' && t != '{') || (c == ']' && t != '[')) return false;
    }
  }
  return st.empty();
}
```

## 연관 컨테이너

### set

중복 없이, **자동으로 정렬된** 상태로 값을 담는다. 내부는 이진 탐색 트리.

```cpp
set<int> s;
s.insert(20); s.insert(15); s.insert(20);   // 15, 20 (중복 무시)
if (s.find(15) != s.end()) ...
```

- `[]`가 없다. 반복자로 돌거나 `find`로 찾는다.
- 중복 판단은 `==`가 아니라 **`<`**로 한다. `a < b`도 아니고 `b < a`도 아니면 같은 것으로 본다. 그래서 직접 만든 클래스를 넣으려면 `operator<`가 있어야 한다.

### map

**키 → 값** 쌍을 키 순으로 정렬해 담는다.

```cpp
map<string, int> m;
m["kim"] = 90;                 // 없으면 새로 만들고 넣음
m.insert(make_pair("lee", 80));
for (auto& p : m) cout << p.first << p.second;
```

- `m[3]`은 "세 번째"가 아니라 **"키가 3인 것"**이다. 없는 키로 `[]`를 쓰면 기본값으로 **새로 생긴다**.
- 키는 중복 불가. 중복이 필요하면 `multimap`(이건 `[]`가 없음).

## 알고리즘

```cpp
#include <algorithm>
sort(v.begin(), v.end());                 // 오름차순
sort(v.begin(), v.end(), isBetter);       // 비교 함수 이름만, 괄호 없이
auto it = find(v.begin(), v.end(), 7);    // 없으면 v.end()
```

## string 변환

- `stoi("123")` → 123, `stod`, `to_string(3.5)`.
- `stoi("3abc")`는 앞의 숫자까지 읽어 3. **첫 글자부터 숫자가 아니면 예외**(`invalid_argument`).

## 헷갈렸던 것

- `[]`가 되는 건 vector, deque, **map(키로)** 뿐. list, set, stack, queue, multimap은 안 된다.
- set이 `<`로 중복을 판단한다는 게 처음엔 이상했다. "서로 작지 않으면 같다"로 이해했다.
- `sort`에 비교 함수를 넘길 때 `isBetter()`라고 괄호를 붙이면 호출 결과를 넘기는 게 돼서 에러다.
- 함수마다 무엇을 돌려주는지(`pop`은 void, `insert`는 위치, `erase`는 다음 반복자, `find`는 반복자)를 따로 표로 정리해서 외웠다.
- 기말 족보에 "stack으로 괄호 검사"와 "원형 연결 리스트 구현"이 있었다.
