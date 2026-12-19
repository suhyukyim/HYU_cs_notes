---
title: 특징 매칭과 평가
label: 6-2장
course: cv
type: 정리본
order: 6.5
tags: [SURF, integral image, NNDR, ratio test, Hungarian, precision, recall, ROC, AUC]
visibility: public
summary: SURF로 빠르게 기술자 만들기, L2 거리 대신 ratio로 애매한 짝 거르기, greedy와 Hungarian, precision·recall과 ROC로 매칭 채점하기
---

## SURF: SIFT를 빠르게

- Gaussian 대신 **box filter**로 근사한다.
- box filter의 합은 **integral image**로 칸 크기와 상관없이 덧셈·뺄셈 4번에 구한다.

$$
S(x,y) = \sum_{x' \le x,\ y' \le y} I(x', y'),\qquad \text{영역 합} = S(D) - S(B) - S(C) + S(A)
$$

## 거리 재기

SIFT 기술자는 128차원 벡터라서 두 벡터의 **L2 거리**가 가장 작은 쪽을 짝으로 고르면 된다. 문제는 창문처럼 **같은 무늬가 반복될 때**다. 틀린 창문도 거리가 짧게 나온다.

그래서 **ratio distance (NNDR)**를 쓴다.

$$
\text{ratio} = \frac{\lVert f_1 - f_2 \rVert}{\lVert f_1 - f_2' \rVert}
$$

f₂는 1등, f₂′는 2등으로 가까운 기술자.

- 유일한 무늬: 2등이 많이 달라 분모가 큼 → ratio가 **0에 가까움** → 믿음
- 반복 무늬: 1등과 2등이 비슷 → ratio가 **1에 가까움** → 버림

## 한 점에 짝이 몰릴 때

| | Greedy | Hungarian |
|---|---|---|
| 방법 | 가장 좋은 쌍부터 확정하고 두 점을 제거, 반복 | 전체 거리 합이 최소인 짝 |
| 결과 | 빠르지만 최적 보장 없음 | 최적 |
| 비용 | 작음 | O(n³) |

실습은 greedy 방식이었다.

## 채점

- **Precision**: 짝이라고 한 것 중 진짜 비율
- **Recall**: 진짜 짝 중에서 찾아낸 비율

threshold를 **빡빡하게** 하면 확실한 것만 남아 precision ↑ recall ↓, **느슨하게** 하면 반대다. threshold 하나는 점 하나이고, 여러 값으로 바꿔 가며 찍으면 곡선(ROC)이 된다. 곡선 아래 면적 **AUC**가 1에 가까울수록 좋은 매처다.

## 교수님이 짚은 것

- 기술자가 버티는 변화를 하나씩 짚었다: 이동은 검출기가 다시 찾고, 회전은 주방향으로 돌려 놓고, 밝기는 그래디언트 **방향**이라 괜찮고, **스케일은 취약**하다고 했다. 그래서 영상을 여러 크기로 만들어 비교한다는 설명.
- precision과 recall을 **다이아몬드 찾기**에 비유했다. 5000개 찾았다고 했는데 4900개가 진짜면 precision 0.98, 세상의 다이아몬드 5000개 중 2000개 찾았으면 recall 0.4.
- 설정 하나는 그래프의 **점 하나**일 뿐이고, threshold를 바꿔 가며 찍어야 곡선이 된다는 걸 강조했다.

## 헷갈렸던 것

- 교수님 말씀의 "스케일에 약하다"는 **Harris 코너에 고정 크기 기술자만 붙인 실습 상황** 이야기다. 원래 SIFT는 DoG 덕분에 스케일에 강하다.
- 슬라이드 ROC는 x축이 **1 − precision**이다. 일반적인 ROC는 false positive rate를 쓴다. 시험은 슬라이드 기준.
- Greedy가 최적이 아닌 이유: 그 순간 가장 좋은 쌍을 먼저 가져가서 나머지 점들이 나쁜 짝을 받을 수 있다. 전체 합을 보지 않는다.
