import { expect, test } from "vitest";
import * as z from "zod/v4";

test("locales - eu", () => {
  z.config(z.locales.eu());

  const invalidType = z.number().safeParse("a");
  expect(invalidType.error!.issues[0].code).toBe("invalid_type");
  expect(invalidType.error!.issues[0].message).toBe("Sarrera baliogabea: zenbakia espero zen, katea jaso da");

  const invalidType2 = z.string().safeParse(1);
  expect(invalidType2.error!.issues[0].message).toBe("Sarrera baliogabea: katea espero zen, zenbakia jaso da");

  const infinite = z.number().safeParse(Number.POSITIVE_INFINITY);
  expect(infinite.error!.issues[0].message).toBe("Sarrera baliogabea: zenbakia espero zen, Infinity jaso da");

  const invalidValue = z.enum(["a", "b"]).safeParse(1);
  expect(invalidValue.error!.issues[0].code).toBe("invalid_value");
  expect(invalidValue.error!.issues[0].message).toBe('Aukera baliogabea: hauetako bat espero zen: "a"|"b"');

  const invalidLiteral = z.literal("a").safeParse("b");
  expect(invalidLiteral.error!.issues[0].message).toBe('Sarrera baliogabea: "a" espero zen');

  const tooBig = z.number().max(10).safeParse(15);
  expect(tooBig.error!.issues[0].code).toBe("too_big");
  expect(tooBig.error!.issues[0].message).toBe("Handiegia (zenbakia): <=10 espero zen");

  const tooSmall = z.number().min(10).safeParse(5);
  expect(tooSmall.error!.issues[0].code).toBe("too_small");
  expect(tooSmall.error!.issues[0].message).toBe("Txikiegia (zenbakia): >=10 espero zen");

  // nouns after numerals stay singular in Basque
  const tooShort = z.string().min(5).safeParse("hi");
  expect(tooShort.error!.issues[0].message).toBe("Txikiegia (katea): >=5 karaktere espero ziren");

  const tooManyItems = z.array(z.number()).max(2).safeParse([1, 2, 3]);
  expect(tooManyItems.error!.issues[0].message).toBe("Handiegia (array): <=2 elementu espero ziren");

  const exactLength = z.string().length(3).safeParse("abcd");
  expect(exactLength.error!.issues[0].message).toBe("Handiegia (katea): zehazki 3 karaktere espero ziren");

  const invalidEmail = z.string().email().safeParse("ez");
  expect(invalidEmail.error!.issues[0].code).toBe("invalid_format");
  expect(invalidEmail.error!.issues[0].message).toBe("helbide elektroniko baliogabea");

  const invalidStart = z.string().startsWith("ab").safeParse("xy");
  expect(invalidStart.error!.issues[0].message).toBe('Kate baliogabea: hasiera hau izan behar du: "ab"');

  const invalidRegex = z.string().regex(/^a/).safeParse("b");
  expect(invalidRegex.error!.issues[0].message).toBe("Kate baliogabea: eredu honekin bat etorri behar du: /^a/");

  const notMultiple = z.number().multipleOf(3).safeParse(4);
  expect(notMultiple.error!.issues[0].message).toBe("Zenbaki baliogabea: honen multiploa izan behar du: 3");

  const unrecognized = z.strictObject({ a: z.string() }).safeParse({ a: "x", b: 1, c: 2 });
  expect(unrecognized.error!.issues[0].message).toBe('Gako ezezagunak: "b", "c"');

  const unrecognizedOne = z.strictObject({ a: z.string() }).safeParse({ a: "x", b: 1 });
  expect(unrecognizedOne.error!.issues[0].message).toBe('Gako ezezaguna: "b"');

  const invalidUnion = z.union([z.string(), z.number()]).safeParse(true);
  expect(invalidUnion.error!.issues[0].message).toBe("Sarrera baliogabea");

  z.config(z.locales.en());
});
