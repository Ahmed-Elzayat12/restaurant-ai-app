import { errorHandler } from "../../src/api/error-handler";

describe("error safety", () => {
  it("exports the shared error handler", () => {
    expect(typeof errorHandler).toBe("function");
  });
});
