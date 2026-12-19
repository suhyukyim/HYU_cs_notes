---
title: 해시 인덱스
label: lec22
course: db
type: 정리본
order: 22
tags: [해시 인덱스, extendible hashing, linear hashing, 디렉터리]
visibility: public
summary: static·extendible·linear hashing이 넘칠 때 하는 일, 디렉터리를 두 배로 늘리는 조건, 해시 인덱스로 못 하는 것
---

## 해시 인덱스의 성격

- **등호 검색이 O(1)**: 버킷 하나 + 데이터 하나 = 2 I/O 정도.
- **범위 검색은 불가.** 해시는 순서를 섞어버리니까 범위 조건이면 결국 전체를 봐야 한다.
- 복합 키 해시 인덱스는 **모든 키 속성에 등호**가 있어야 쓸 수 있다.

## 세 가지 방식

| | Static | Extendible (EH) | Linear (LH) |
|---|---|---|---|
| 넘치면 | overflow 체인을 붙임 | **넘친 버킷**을 분할 | overflow를 붙이고 **Next가 가리키는 버킷**을 분할 (순서대로 돌아가며) |
| 디렉터리 | 없음 | **있음** (크기 2^global) | **없음** |
| 약점 | 체인이 길어짐 | skew나 중복이 많으면 디렉터리가 폭증 | 공간 활용도가 조금 낮음 |

## Extendible hashing

- 해시값의 **끝 비트(LSB)**로 디렉터리 칸을 고른다.
- **global depth**: 디렉터리가 보는 비트 수. **local depth**: 그 버킷이 실제로 구분하는 비트 수.
- 버킷이 넘치면:
  - local = global → **디렉터리를 2배로** 늘리고 버킷 분할.
  - local < global → 디렉터리는 그대로, 버킷만 나누고 포인터를 고침.
- 한 버킷을 가리키는 디렉터리 칸 수 = 2^(global − local).
- 끝 비트를 쓰기 때문에 디렉터리 2배는 **배열을 그대로 복사**하면 된다.
- 디렉터리가 메모리에 있으면 등호 검색은 1 I/O.

## Linear hashing

- 찾을 때: b = h_Level(key). **b < Next이면 이미 분할된 버킷**이니 h_Level+1을 다시 적용한다.
- 넘칠 때마다 Next 버킷을 분할하고 Next를 1 늘린다. Next가 끝에 닿으면 Level을 1 올리고 Next = 0.
- 디렉터리가 없어서 skew에도 디렉터리가 폭증하지 않는다.

## 비용 (lec20 표에 이어서)

| 연산 | Hash |
|---|---|
| 스캔 | B |
| 등호 | **2** |
| 범위 | **B** (범위 불가) |
| 삽입·삭제 | 3 |

## 헷갈렸던 것

- EH에서 디렉터리가 커지는 건 **local = global인 버킷이 넘칠 때만**이다.
- LH는 넘친 버킷이 아니라 **Next 버킷**을 나눈다. 넘친 버킷은 일단 overflow로 버틴다.
- 해시 삽입·삭제 비용은 자료마다 3과 4가 섞여 있었다. 이 수업은 **3**으로 정리했다.
