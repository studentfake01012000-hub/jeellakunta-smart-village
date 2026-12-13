import { describe, expect, it } from "vitest";
import { validateEvidence } from "./evidence";

describe("complaint evidence validation", () => {
  it("allows a complaint without an attachment", () => {
    expect(validateEvidence(null)).toBeNull();
  });

  it("accepts supported image and video formats within the size limit", () => {
    expect(validateEvidence({ size: 1024, type: "image/jpeg" })).toBeNull();
    expect(validateEvidence({ size: 1024, type: "video/mp4" })).toBeNull();
  });

  it("rejects files larger than 25 MB before a complaint is created", () => {
    expect(validateEvidence({ size: 25 * 1024 * 1024 + 1, type: "image/jpeg" }))
      .toMatch(/25 MB or smaller/);
  });

  it("rejects unsupported evidence formats", () => {
    expect(validateEvidence({ size: 1024, type: "application/pdf" }))
      .toMatch(/JPG, PNG, WEBP, MP4, WEBM or MOV/);
  });

  it("rejects empty files with a clear empty-file message", () => {
    expect(validateEvidence({ size: 0, type: "" })).toMatch(/must not be empty/);
  });

  it("rejects unknown file types with the supported-format message", () => {
    expect(validateEvidence({ size: 1024, type: "" })).toMatch(/JPG, PNG, WEBP, MP4, WEBM or MOV/);
  });
});
