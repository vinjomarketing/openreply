/**
 * Keyword Matcher — Traditional / Simplified Chinese coverage.
 *
 * A campaign keyed on "剪辑" silently dropped every "剪輯" comment before
 * foldChineseScript existed: the two look like the same word to the commenter
 * and differ only by codepoint.
 */

import { describe, it, expect } from "vitest";
import {
  foldChineseScript,
  matchKeywords,
} from "../lib/utils/keyword-matcher";

const matches = (comment: string, keyword: string, wholeWord = true) =>
  matchKeywords(comment, [keyword], wholeWord).matched;

describe("foldChineseScript", () => {
  it("folds Traditional characters onto Simplified", () => {
    expect(foldChineseScript("剪輯")).toBe("剪辑");
    expect(foldChineseScript("短視頻")).toBe("短视频");
  });

  it("leaves Simplified text, shared characters and other scripts alone", () => {
    expect(foldChineseScript("剪辑")).toBe("剪辑");
    expect(foldChineseScript("音效")).toBe("音效");
    expect(foldChineseScript("link 08 señor")).toBe("link 08 señor");
    expect(foldChineseScript("ガード")).toBe("ガード");
  });
});

describe("matchKeywords across Chinese scripts", () => {
  it("matches a Traditional comment against a Simplified keyword", () => {
    expect(matches("剪輯", "剪辑")).toBe(true);
    expect(matches("剪輯！", "剪辑")).toBe(true);
    expect(matches("短視頻", "短视频")).toBe(true);
  });

  it("matches a Simplified comment against a Traditional keyword", () => {
    expect(matches("剪辑", "剪輯")).toBe(true);
    expect(matches("短视频", "短視頻")).toBe(true);
  });

  it("matches inside a longer comment in partial mode", () => {
    expect(matches("我要剪輯工具包", "剪辑", false)).toBe(true);
    expect(matches("想學短視頻剪輯", "剪辑", false)).toBe(true);
  });

  it("keeps whole-word mode strict for Chinese, as before", () => {
    expect(matches("我要剪輯工具包", "剪辑", true)).toBe(false);
    expect(matches("我要剪辑工具包", "剪辑", true)).toBe(false);
  });

  it("keeps characters shared by both scripts matching", () => {
    expect(matches("音效", "音效")).toBe(true);
    expect(matches("音效 🔥", "音效")).toBe(true);
  });

  it("does not match a different word", () => {
    expect(matches("剪刀", "剪辑")).toBe(false);
    expect(matches("音樂", "音效")).toBe(false);
  });

  it("reports the keyword as configured", () => {
    expect(matchKeywords("剪輯", ["音效", "剪辑"]).matchedKeyword).toBe("剪辑");
  });
});
