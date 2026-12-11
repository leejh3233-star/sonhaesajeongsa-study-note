// AI 작업별 JSON 스키마 — 프록시(api/ai.ts)가 provider에게 "이 모양의
// JSON으로만 답하라"고 넘기는 정의다. src/lib/schemas.ts의 zod 스키마와
// 같은 모양이며, OpenAI json_schema / Anthropic tool input_schema /
// Gemini responseSchema 세 곳에서 공용으로 쓴다.
// (Gemini responseSchema가 안 받는 additionalProperties/format은 쓰지 않는다.)

export type JsonSchema = Record<string, unknown>;

const partEasy: JsonSchema = {
  type: "array",
  description: "원문 조각 번호 순서대로, 각 조각의 쉬운 말. 조각 수만큼 빠짐없이",
  items: {
    type: "object",
    properties: {
      n: { type: "integer", description: "원문 조각 번호" },
      easy: { type: "string", description: "그 조각만 아주 쉬운 말로 바꾼 것" },
    },
    required: ["n", "easy"],
  },
};

const annotation: JsonSchema = {
  type: "object",
  properties: {
    word: { type: "string", description: "어려운 단어" },
    easy: { type: "string", description: "그 단어의 쉬운 뜻" },
    here: {
      type: "string",
      description: "이 지문에서 그 단어가 무슨 역할을 하는지 한 줄",
    },
    category: {
      type: "string",
      enum: ["contract", "people", "money", "accident", "ending", "system"],
      description:
        "contract=계약의 기본, people=사람과 역할, money=돈 계산, accident=사고와 보상, ending=계약의 상태, system=종류와 제도",
    },
  },
  required: ["word", "easy", "here", "category"],
};

export const TASK_SCHEMAS: Record<string, JsonSchema> = {
  paperSolution: {
    type: "object",
    properties: {
      answer: { type: "string", description: "학습용 답안. 판단할 수 없는 항목은 이유와 함께 명시" },
      explanation: { type: "string", description: "문제 조건에 따라 정답과 오답을 구분하는 근거 또는 소문항별 풀이와 계산" },
      check: { type: "string", description: "오답을 막기 위해 대조할 조건과 불확실한 전제" },
    },
    required: ["answer", "explanation", "check"],
  },

  ping: {
    type: "object",
    properties: { ok: { type: "boolean" } },
    required: ["ok"],
  },

  decodeGen: {
    type: "object",
    properties: {
      oneLine: {
        type: "string",
        description: "이 지문이 결국 무슨 말인지 한 문장으로, 아주 쉽게",
      },
      partEasy,
      annotations: {
        type: "array",
        description: "지문 속 어려운 단어 필기. 정말 어려운 단어만",
        items: annotation,
      },
      questionAsk: {
        type: "string",
        description: "문제 지문이면 무엇을 묻는지 쉽게. 문제가 아니면 빈 문자열",
      },
      choices: {
        type: "array",
        description: "보기가 있을 때만 채우고, 없으면 빈 배열",
        items: {
          type: "object",
          properties: {
            label: { type: "string", description: "보기 번호나 기호" },
            easy: { type: "string", description: "보기를 쉬운 말로 풀어 쓴 것" },
            note: {
              type: "string",
              description:
                "이 보기가 왜 맞게/틀리게 읽히는지 짧게. 단정하기 어려우면 책 확인이 필요하다고 적는다",
            },
          },
          required: ["label", "easy", "note"],
        },
      },
      answerWhy: {
        type: "string",
        description:
          "정답을 확실히 알 수 있을 때만, 왜 정답인지 쉬운 말과 일상 예시로 짧게. 확실하지 않으면 빈 문자열",
      },
      traps: {
        type: "array",
        description: "헷갈리기 쉬운 곳: 다만 뒤 예외, 부정 표현, 숫자·기간",
        items: { type: "string" },
      },
      keywords: {
        type: "array",
        description: "외워 둘 핵심 단어",
        items: { type: "string" },
      },
    },
    required: [
      "oneLine",
      "partEasy",
      "annotations",
      "questionAsk",
      "choices",
      "answerWhy",
      "traps",
      "keywords",
    ],
  },

  breakdownGen: {
    type: "object",
    properties: {
      askEasy: {
        type: "string",
        description: "이 문제가 결국 무엇을 묻는지, 아주 쉬운 말 한두 문장",
      },
      partEasy,
      choices: {
        type: "array",
        description: "보기 ①②③④ 순서대로 네 개",
        items: {
          type: "object",
          properties: {
            easy: { type: "string", description: "보기를 아주 쉬운 말로 풀어 쓴 것" },
            verdict: {
              type: "string",
              description:
                "'맞아요' 또는 '틀려요'로 시작해 왜 그런지 짧은 문장 두 개 이내로. 공식 정답과 어긋나지 않게",
            },
          },
          required: ["easy", "verdict"],
        },
      },
      answerWhy: {
        type: "string",
        description:
          "왜 공식 정답이 정답인지 일상 예시로 짧게 설명. 다른 보기가 왜 안 되는지도 한 줄씩",
      },
      memoryPoint: {
        type: "string",
        description: "이 문제에서 외워 둘 핵심 한 줄",
      },
      traps: {
        type: "array",
        description: "헷갈리기 쉬운 지점",
        items: { type: "string" },
      },
    },
    required: [
      "askEasy",
      "partEasy",
      "choices",
      "answerWhy",
      "memoryPoint",
      "traps",
    ],
  },

  photo: {
    type: "object",
    properties: {
      extractedText: {
        type: "string",
        description: "사진에서 읽어 낸 원문 전체. 문제와 보기가 있으면 그대로 옮긴다",
      },
      oneLine: {
        type: "string",
        description: "이 지문이 결국 무슨 말인지 한 문장으로, 아주 쉽게",
      },
      parts: {
        type: "array",
        description: "원문을 짧은 조각으로 나눈 목록. 지문 순서대로 빠짐없이",
        items: {
          type: "object",
          properties: {
            original: { type: "string", description: "읽어 낸 원문의 한 조각" },
            easy: { type: "string", description: "그 조각만 아주 쉬운 말로 바꾼 것" },
          },
          required: ["original", "easy"],
        },
      },
      annotations: {
        type: "array",
        description: "어려운 단어 필기. 정말 어려운 단어만",
        items: annotation,
      },
      questionAsk: {
        type: "string",
        description: "문제 지문이면 무엇을 묻는지 쉽게. 문제가 아니면 빈 문자열",
      },
      choices: {
        type: "array",
        description: "보기가 있을 때만 채우고, 없으면 빈 배열",
        items: {
          type: "object",
          properties: {
            label: { type: "string", description: "보기 번호나 기호" },
            easy: { type: "string", description: "보기를 쉬운 말로 풀어 쓴 것" },
            note: {
              type: "string",
              description:
                "이 보기가 왜 맞게/틀리게 읽히는지 짧게. 단정하기 어려우면 책 확인이 필요하다고 적는다",
            },
          },
          required: ["label", "easy", "note"],
        },
      },
      answerWhy: {
        type: "string",
        description:
          "정답을 확실히 알 수 있을 때만, 왜 정답인지 쉬운 말과 일상 예시로 짧게. 확실하지 않으면 빈 문자열",
      },
      traps: {
        type: "array",
        description: "헷갈리기 쉬운 곳: 다만 뒤 예외, 부정 표현, 숫자·기간",
        items: { type: "string" },
      },
      keywords: {
        type: "array",
        description: "외워 둘 핵심 단어",
        items: { type: "string" },
      },
    },
    required: [
      "extractedText",
      "oneLine",
      "parts",
      "annotations",
      "questionAsk",
      "choices",
      "answerWhy",
      "traps",
      "keywords",
    ],
  },

  essay: {
    type: "object",
    properties: {
      score: {
        type: "number",
        description: "10점 만점 기준 추정 점수. 0부터 10 사이, 소수점 한 자리까지",
        minimum: 0,
        maximum: 10,
      },
      verdict: {
        type: "string",
        description: "답안 전체를 한두 문장으로 평가. 쉬운 말로, 과장 없이",
      },
      strengths: {
        type: "array",
        description: "잘 쓴 부분. 답안에 실제로 있는 내용만",
        items: { type: "string" },
      },
      missing: {
        type: "array",
        description: "빠진 핵심 쟁점·요건·숫자. 채점자가 찾을 목차 항목 단위로",
        items: { type: "string" },
      },
      wrong: {
        type: "array",
        description: "틀렸거나 부정확한 부분과 바른 내용. 없으면 빈 배열",
        items: { type: "string" },
      },
      modelOutline: {
        type: "array",
        description: "모범 답안 목차. 시험 답안지에 그대로 쓸 수 있는 순서로",
        items: { type: "string" },
      },
      modelAnswer: {
        type: "string",
        description:
          "모범 답안 본문. 약술형 답안답게 목차 번호를 붙이고, 핵심 요건·숫자·구별 포인트를 빠짐없이. 너무 길지 않게",
      },
      nextDrill: {
        type: "string",
        description: "다음에 연습하면 좋을 한 가지. 구체적으로 한 문장",
      },
    },
    required: [
      "score",
      "verdict",
      "strengths",
      "missing",
      "wrong",
      "modelOutline",
      "modelAnswer",
      "nextDrill",
    ],
  },
};
