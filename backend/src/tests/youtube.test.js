const assert = require("assert");
const { extractYouTubeId } = require("../services/youtube");

const TESTCASES = [
  "http://www.youtube.com/watch?v=ABCDEFGHIJK",
  "https://www.youtube.com/watch?v=ABCDEFGHIJK",
  "https://m.youtube.com/watch?v=ABCDEFGHIJK",
  "https://www.youtube.com/embed/ABCDEFGHIJK",
  "https://youtu.be/ABCDEFGHIJK"
];

describe("YouTube Video ID Extractor", () => {
  it("should extract video ID when valid YouTube URL is given", async () => {
    for (let i = 0; i < TESTCASES.length; i++) {
      assert.strictEqual(extractYouTubeId(TESTCASES[i]), "ABCDEFGHIJK");
    }
  });
});
